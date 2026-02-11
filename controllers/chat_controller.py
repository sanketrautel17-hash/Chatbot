from dotenv import load_dotenv
import os
import uuid
import asyncio
import time
import re
import json
from datetime import datetime
from google import genai
from google.genai import types
from google.genai.errors import ClientError
from core.apis.schemas.requests.chat_request import ChatRequest
from utils.persona import SANKET_PERSONA
from chatbot_mcp.tools import AVAILABLE_TOOLS, execute_tool

# Load environment variables from .env file
load_dotenv()


# Convert our tool definitions to Gemini's format
def get_gemini_tools():
    """Convert MCP tool definitions to Gemini Tool format"""
    tool_declarations = []

    for tool in AVAILABLE_TOOLS:
        # Create proper schema for Gemini
        schema = types.Schema(
            type=types.Type.OBJECT,
            properties={
                name: types.Schema(
                    type=types.Type.STRING, description=prop.get("description", "")
                )
                for name, prop in tool["parameters"].get("properties", {}).items()
            },
            required=tool["parameters"].get("required", []),
        )

        tool_declarations.append(
            types.FunctionDeclaration(
                name=tool["name"], description=tool["description"], parameters=schema
            )
        )

    return types.Tool(function_declarations=tool_declarations)


class ChatController:
    # In-memory storage for conversations
    # Structure: {conversation_id: {messages: [], created_at: str}}
    conversations: dict = {}
    last_request_time: float = 0
    MIN_REQUEST_INTERVAL: float = 2.0  # Minimum seconds between requests

    def __init__(self):
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        self.tools = get_gemini_tools()

    async def _wait_for_rate_limit(self):
        """Ensure minimum time between API requests"""
        current_time = time.time()
        time_since_last = current_time - ChatController.last_request_time
        if time_since_last < self.MIN_REQUEST_INTERVAL:
            await asyncio.sleep(self.MIN_REQUEST_INTERVAL - time_since_last)
        ChatController.last_request_time = time.time()

    async def _process_tool_calls(self, response, contents: list) -> str:
        """
        Process tool calls from the model response.
        Returns the final text response after handling all tool calls.
        """
        # Check if the response has function calls
        if not response.candidates or not response.candidates[0].content.parts:
            return (
                response.text
                if response.text
                else "I'm not sure how to respond to that."
            )

        # Get the parts from the response
        parts = response.candidates[0].content.parts

        # Check if any part has a function call
        function_calls = [
            p for p in parts if hasattr(p, "function_call") and p.function_call
        ]

        if not function_calls:
            # No function calls, return the text response
            return (
                response.text
                if response.text
                else "I'm here to help! What would you like to know? 😊"
            )

        # Process each function call
        function_responses = []
        for part in function_calls:
            func_call = part.function_call
            tool_name = func_call.name
            tool_args = dict(func_call.args) if func_call.args else {}

            print(f"🔧 Executing tool: {tool_name} with args: {tool_args}")

            # Execute the tool
            result = await execute_tool(tool_name, tool_args)

            print(f"📋 Tool result: {result}")

            # Create function response
            function_responses.append(
                types.Part.from_function_response(name=tool_name, response=result)
            )

        # Add the model's response (with function calls) to contents
        contents.append(response.candidates[0].content)

        # Add function responses to contents
        contents.append(types.Content(role="user", parts=function_responses))

        # Call the model again with the function results
        await self._wait_for_rate_limit()

        # Run the sync Gemini client in a thread to avoid blocking the event loop
        final_response = await asyncio.to_thread(
            self.client.models.generate_content,
            model="gemini-2.5-flash",
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SANKET_PERSONA, tools=[self.tools]
            ),
        )

        # Recursively process if there are more tool calls
        return await self._process_tool_calls(final_response, contents)

    async def create_chat(self, request: ChatRequest) -> dict:
        """Create a new chat message in a conversation"""

        # Use existing conversation_id or create new one
        if request.conversation_id and request.conversation_id in self.conversations:
            conversation_id = request.conversation_id
        else:
            conversation_id = str(uuid.uuid4())
            self.conversations[conversation_id] = {
                "messages": [],
                "created_at": datetime.now().isoformat(),
            }

        # Build conversation history for context
        conversation = self.conversations[conversation_id]

        # Create contents list with previous messages for context
        contents = []
        for msg in conversation["messages"]:
            # Add user message
            contents.append(
                types.Content(role="user", parts=[types.Part(text=msg["user_message"])])
            )
            # Add assistant response
            contents.append(
                types.Content(
                    role="model", parts=[types.Part(text=msg["assistant_response"])]
                )
            )

        # Add current user message
        contents.append(
            types.Content(role="user", parts=[types.Part(text=request.message)])
        )

        # Generate response from Gemini with conversation context, persona, and tools
        max_retries = 3
        retry_count = 0
        response_text = ""

        while retry_count < max_retries:
            try:
                # Wait to respect rate limits
                await self._wait_for_rate_limit()

                # Run the sync Gemini client in a thread
                response = await asyncio.to_thread(
                    self.client.models.generate_content,
                    model="gemini-2.5-flash",
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=SANKET_PERSONA, tools=[self.tools]
                    ),
                )

                # Process any tool calls and get final response
                response_text = await self._process_tool_calls(response, contents)
                break  # Success, exit the retry loop

            except ClientError as e:
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                    retry_count += 1
                    if retry_count >= max_retries:
                        # Handle rate limit error with a friendly message after all retries
                        return {
                            "conversation_id": conversation_id,
                            "message_id": None,
                            "response": "Hey buddy! 😅 I'm a bit overwhelmed right now (API quota exceeded). Please wait a minute and try again. The free tier has limited requests per minute. Stay positive! 💪",
                            "error": "rate_limit_exceeded",
                        }
                    # Extract retry delay from error message if available
                    error_str = str(e)
                    delay_match = re.search(r"retryDelay.*?(\d+)s", error_str)
                    if delay_match:
                        wait_time = int(delay_match.group(1)) + 1
                    else:
                        wait_time = 20  # Default wait time
                    print(
                        f"Rate limited. Waiting {wait_time} seconds before retry {retry_count}/{max_retries}..."
                    )
                    await asyncio.sleep(wait_time)
                else:
                    raise e

        # Store message in conversation history
        message_id = str(uuid.uuid4())
        message_entry = {
            "id": message_id,
            "user_message": request.message,
            "assistant_response": response_text,
            "timestamp": datetime.now().isoformat(),
        }
        conversation["messages"].append(message_entry)

        return {
            "conversation_id": conversation_id,
            "message_id": message_id,
            "response": response_text,
        }

    def get_all_conversations(self) -> dict:
        """Get all conversations"""
        return {"conversations": self.conversations}

    def get_conversation_by_id(self, conversation_id: str) -> dict:
        """Get a specific conversation by ID"""
        if conversation_id in self.conversations:
            return {
                "conversation_id": conversation_id,
                **self.conversations[conversation_id],
            }
        return {"error": "Conversation not found"}

    def delete_conversation(self, conversation_id: str) -> dict:
        """Delete a conversation"""
        if conversation_id in self.conversations:
            del self.conversations[conversation_id]
            return {"message": "Conversation deleted successfully"}
        return {"error": "Conversation not found"}
