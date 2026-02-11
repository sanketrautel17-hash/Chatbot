# Sanket Chatbot Project

##  Overview

This project simulates a chatbot with a distinct personality ("Sanket"), designed to be positive, enthusiastic, and helpful. It is built as a full-stack application featuring a high-performance **FastAPI** backend and a modern **React + Vite** frontend.

The system integrates with **Google Gemini (2.5 Flash)** for advanced natural language understanding and generation, and utilizes the **Model Context Protocol (MCP)** to expose powerful tools like web search and content extraction.

## Features

-   **Interactive Chat Interface**: A responsive and modern UI for seamless conversations.
-   **AI-Powered Responses**: Leveraging Google's Gemini 2.5 Flash model for intelligent and context-aware replies.
-   **Web Search Capabilities**: Integrated **Tavily Search API** allows the bot to fetch real-time information from the web.
-   **Content Extraction**: Ability to extract and summarize content from specific URLs.
-   **Persistent Conversations**: (Currently In-Memory) Maintains chat history for contextual interactions.
-   **MCP Integration**: Implements a Model Context Protocol server to standardize tool usage.

## Tech Stack

### Backend
-   **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
-   **Language**: Python 3.10+
-   **AI Model**: Google Gemini 2.5 Flash (`google-genai`)
-   **Search Tool**: Tavily API (`tavily-python`)
-   **Server**: Uvicorn (ASGI)
-   **Utilities**: `python-dotenv`, `pydantic`, `httpx`

### Frontend
-   **Framework**: [React](https://react.dev/)
-   **Build Tool**: [Vite](https://vitejs.dev/)
-   **Language**: TypeScript
-   **Styling**: [Tailwind CSS (v4)](https://tailwindcss.com/)
-   **Components**: [Radix UI](https://www.radix-ui.com/) (Headless UI primitives)
-   **State Management**: [TanStack Query](https://tanstack.com/query/latest) (Server state), [Zustand](https://zustand-demo.pmnd.rs/) (Client state)
-   **Icons**: Lucide React

## Prerequisites

Before running the project, ensure you have the following installed:

1.  **Python 3.10+**
2.  **Node.js (v18 or higher)** & **npm**
3.  **Git**

You will also need API keys for:
-   **Google Gemini API**: [Get API Key](https://aistudio.google.com/)
-   **Tavily Search API**: [Get API Key](https://tavily.com/)

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository_url>
cd aibot
```

### 2. Backend Setup
Create a virtual environment and install dependencies:

```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

Install the required Python packages:
```bash
pip install -r requirements.txt
```

Create a `.env` file in the root directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

### 3. Frontend Setup
Navigate to the frontend directory and install dependencies:

```bash
cd frontend
npm install
```

## Running the Application

You need to run both the backend and frontend servers simultaneously.

### Start the Backend Server
From the root directory (ensure your virtual environment is activated):

```bash
uvicorn main:app --reload --port 8000
```
The API will be available at `http://localhost:8000`. You can view the interactive API documentation at `http://localhost:8000/docs`.

### Start the Frontend Development Server
Open a new terminal, navigate to the `frontend` folder, and run:

```bash
cd frontend
npm run dev
```
The UI will be accessible at `http://localhost:5173`.

## Project Structure

```
aibot/
├── chatbot_mcp/         # MCP (Model Context Protocol) implementation
│   ├── server.py        # MCP Server entry point
│   └── tools.py         # Tool definitions (Search, Extract, Crawl)
├── controllers/         # Business logic for chat handling
│   └── chat_controller.py
├── core/                # Core application configuration
│   └── apis/
│       ├── api.py           # FastAPI app instance
│       ├── routers/         # API route definitions
│       └── schemas/         # Pydantic models for request/response
├── frontend/            # React + Vite frontend application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utilities (API client, etc.)
│   └── ...
├── utils/               # Helper utilities (Persona definitions)
├── main.py              # Application entry point
├── requirements.txt     # Python dependencies
└── README.md            # Project documentation
```

## API Documentation

FastAPI automatically generates interactive API documentation.
-   **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
-   **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

## License

[MIT License](LICENSE)
