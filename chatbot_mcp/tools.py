"""
Tools module for MCP.
Contains all available tools that the chatbot can use.
"""

from typing import Any
import os
import httpx

# TavilyClient dependency removed


# ============================================
# TOOL IMPLEMENTATIONS
# ============================================


async def web_search(query: str, search_depth: str = "advanced") -> dict:
    """
    Search the web for up-to-date information using Tavily (Async).

    Args:
        query: The search query to find information about
        search_depth: The depth of the search. Defaults to "advanced".

    Returns:
        dict: Search results containing content and sources
    """
    try:
        api_key = os.getenv("TAVILY_API_KEY")
        if not api_key:
            return {"error": "Tavily API Key is missing in environment variables"}

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.tavily.com/search",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "query": query,
                    "search_depth": search_depth,
                    "include_answer": True,
                    "include_sources": True,
                },
            )
            resp.raise_for_status()
            return resp.json()
    except Exception as e:
        return {"error": f"Failed to perform web search: {str(e)}"}


async def web_extract(urls: list) -> dict:
    """
    Extract content from specific URLs using Tavily.

    Args:
        urls: List of URLs to extract content from

    Returns:
        dict: Extracted content from the URLs
    """
    try:
        api_key = os.getenv("TAVILY_API_KEY")
        if not api_key:
            return {"error": "Tavily API Key is missing in environment variables"}

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.tavily.com/extract",
                json={
                    "urls": urls,
                    "api_key": api_key,  # Try passing API key in body
                },
            )
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPStatusError as e:
        return {
            "error": f"Tavily Extract Error ({e.response.status_code}): {e.response.text}"
        }
    except Exception as e:
        return {"error": f"Failed to extract content: {str(e)}"}


async def web_crawl(url: str) -> dict:
    """
    Crawl a website to gather information using Tavily (simulated via advanced search on domain).
    Note: True crawling strictly often requires async jobs in some APIs,
    but we can simulate deep domain search here for the agent.

    Args:
        url: The root URL to start crawling/searching from

    Returns:
        dict: Gathered information from the domain
    """
    try:
        api_key = os.getenv("TAVILY_API_KEY")
        if not api_key:
            return {"error": "Tavily API Key is missing in environment variables"}

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://api.tavily.com/search",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "query": f"site:{url} comprehensive details and overview",
                    "search_depth": "advanced",
                    "include_answer": True,
                    "max_results": 5,
                },
            )
            resp.raise_for_status()
            return resp.json()
    except Exception as e:
        return {"error": f"Failed to crawl website: {str(e)}"}


# ============================================
# TOOL DEFINITIONS (for Gemini)
# ============================================

AVAILABLE_TOOLS = [
    {
        "name": "web_search",
        "description": "Search the web for up-to-date information. Use this when the user asks for current news, facts, or information that needs internet access.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "The search query to find information about",
                },
                "search_depth": {
                    "type": "string",
                    "description": "The depth of the search. Defaults to 'advanced'.",
                    "enum": ["basic", "advanced"],
                },
            },
            "required": ["query"],
        },
    },
    {
        "name": "web_extract",
        "description": "Extract full content from specific URLs. Use this when the user provides a direct link (URL) and asks you to read, summarize, or analyze its content.",
        "parameters": {
            "type": "object",
            "properties": {
                "urls": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "List of URLs to extract content from",
                },
            },
            "required": ["urls"],
        },
    },
    {
        "name": "web_crawl",
        "description": "Crawl (deep search) a specific website domain. Use this when the user asks for a comprehensive overview of a specific website or company site.",
        "parameters": {
            "type": "object",
            "properties": {
                "url": {
                    "type": "string",
                    "description": "The root URL or domain to crawl (e.g., 'www.example.com')",
                },
            },
            "required": ["url"],
        },
    },
]


# ============================================
# TOOL EXECUTION
# ============================================

# Map tool names to their implementation functions
TOOL_FUNCTIONS = {
    "web_search": web_search,
    "web_extract": web_extract,
    "web_crawl": web_crawl,
}


async def execute_tool(tool_name: str, arguments: dict = None) -> Any:
    """
    Execute a tool by name with given arguments.

    Args:
        tool_name: The name of the tool to execute
        arguments: Dictionary of arguments to pass to the tool

    Returns:
        The result of the tool execution
    """
    if arguments is None:
        arguments = {}

    if tool_name not in TOOL_FUNCTIONS:
        return {"error": f"Unknown tool: {tool_name}"}

    try:
        # Since all tools are now async def, we await them
        return await TOOL_FUNCTIONS[tool_name](**arguments)
    except Exception as e:
        return {"error": f"Tool execution failed: {str(e)}"}
