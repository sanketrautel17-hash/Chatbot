# Architecture Decision Records (ADR)

This document records the architectural decisions made for the project. Each decision includes the context, the decision itself, and the consequences.

## 1. Monorepo Project Structure
**Date:** 2026-02-11
**Status:** Accepted

### Context
The project requires building both a backend API service and a frontend user interface. Managing separate repositories for a tightly coupled full-stack application can introduce friction in development and deployment workflows, especially for smaller teams.

### Decision
We will adopt a monorepo structure:
- The backend resides in the root directory.
- The frontend resides in the `frontend/` subdirectory.

### Consequences
- **Positive:** Simplifies development setup, easier to coordinate changes across the stack, unified version control history.
- **Negative:** Build pipelines may need specific configuration to handle multiple projects within a single repository.

---

## 2. Backend Framework: FastAPI
**Date:** 2026-02-11
**Status:** Accepted

### Context
The project requires a high-performance backend capable of handling asynchronous tasks, particularly for AI interactions and API endpoints. Type safety and automatic documentation are also desired.

### Decision
We will use **FastAPI** as the backend framework.
- **Server:** Uvicorn for ASGI server implementation.
- **API Structure:** Defined in `core/apis/api.py` and exposed via `main.py`.

### Consequences
- **Positive:** High performance (async support), automatic OpenAPI documentation, Python type hints for validation.
- **Negative:** Requires understanding of Python's async/await patterns.

---

## 3. Frontend Stack: Vite + React + TypeScript
**Date:** 2026-02-11
**Status:** Accepted

### Context
The frontend requires a modern, responsive user interface with a fast development feedback loop. Type safety is critical for maintainability as the application grows.

### Decision
We will use the following stack for the frontend:
- **Build Tool:** Vite (for fast HMR and optimized builds).
- **Library:** React (for component-based UI).
- **Language:** TypeScript (for type safety).

### Consequences
- **Positive:** extremely fast development server, robust ecosystem, improved code quality through static typing.
- **Negative:** Initial setup complexity (configured via template).

---

## 4. State Management: TanStack Query & Zustand
**Date:** 2026-02-11
**Status:** Accepted

### Context
Managing server state (API responses, caching, loading states) and client state (UI interactions, user preferences) requires distinct approaches to avoid complexity and bugs.

### Decision
- **Server State:** Use **TanStack Query** (React Query) for data fetching, caching, and synchronization.
- **Client State:** Use **Zustand** for lightweight, global client-side state management.

### Consequences
- **Positive:** clear separation of concerns, automatic caching/refetching, reduced boilerplate compared to Redux.
- **Negative:** Learning curve for React Query concepts (stale time, cache invalidation).

---

## 5. UI Components & Styling: Tailwind CSS + Radix UI
**Date:** 2026-02-11
**Status:** Accepted

### Context
Building accessible, consistent, and responsive UI components from scratch is time-consuming. We need a solution that offers flexibility in design but ensures accessibility compliance.

### Decision
- **Styling:** Use **Tailwind CSS** (v4 via `@tailwindcss/vite`) for utility-first styling.
- **Components:** Use **Radix UI** primitives for unstyled, accessible component logic.
- **Icons:** Lucide React.

### Consequences
- **Positive:** Rapid UI development, highly customizable design system, built-in accessibility.
- **Negative:** HTML can become cluttered with utility classes.

---

## 6. AI & Tooling Architecture: Hybrid Direct/MCP
**Date:** 2026-02-11
**Status:** Accepted

### Context
The application needs to expose robust tools (e.g., Web Search via Tavily) to the AI model. These tools must be accessible both internally by the application's chatbot and externally by other MCP-compliant clients (like Claude Desktop).

### Decision
We will implement a **Hybrid Tooling Architecture**:
- **Core Implementation:** Tools (search, extract, crawl) are implemented as async Python functions in `chatbot_mcp/tools.py`.
- **Internal Usage:** The `ChatController` imports and executes these functions directly.
- **External Exposure:** An **MCP Server** (`chatbot_mcp/server.py`) wraps these functions using `mcp.server.fastmcp` to expose them over a standard protocol.

### Consequences
- **Positive:** Code reuse (write once, use everywhere), standardized external interface (MCP), efficient internal execution (direct function calls).
- **Negative:** Need to maintain dual-compatibility layers (Python function signature vs MCP definition).

---

## 7. AI Model Integration: Google Gemini
**Date:** 2026-02-11
**Status:** Accepted

### Context
The application requires a powerful multimodal Large Language Model (LLM) for generating responses and reasoning about tools.

### Decision
We will use **Google Gemini** (specifically `gemini-2.5-flash`) via the `google-genai` Python SDK.
- **Reasoning:** High performance, cost-effective, and strong tool-use capabilities.

### Consequences
- **Positive:** Fast inference, native tool calling support.
- **Negative:** Vendor lock-in to Google's ecosystem and API.

---

## 8. Data Persistence: In-Memory (Provisional)
**Date:** 2026-02-11
**Status:** Provisional

### Context
For the initial prototype phase, rapid iteration on the chat logic and UI is prioritized over persistent storage infrastructure.

### Decision
We will use **In-Memory Storage** (Python dictionaries) for maintaining conversation history and state directly within the `ChatController`.

### Consequences
- **Positive:** Zero infrastructure setup (no DB required), extremely fast read/write.
- **Negative:** Data loss on server restart, not scalable for multiple worker processes. **Migration to a persistent database (e.g., MongoDB) is required for production.**

---

## 9. Configuration Management
**Date:** 2026-02-11
**Status:** Accepted

### Context
The application requires sensitive configuration (API keys, environment settings) that must not be hardcoded.

### Decision
We will use environment variables managed via `.env` files and the `python-dotenv` library.

### Consequences
- **Positive:** Secure, standard practice for 12-factor apps.
- **Negative:** Requires local `.env` setup for development.
