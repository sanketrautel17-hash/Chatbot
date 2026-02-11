import asyncio
import os
from mcp.server.fastmcp import FastMCP
from dotenv import load_dotenv

# Import usage of existing tools
# We use relative imports assuming this is run as a module or from the package
try:
    from .tools import web_search, web_extract, web_crawl
except ImportError:
    # If run directly as a script from the mcp folder
    from tools import web_search, web_extract, web_crawl

# Load environment variables (to ensure API keys are available)
load_dotenv()

# create the MCP server
# Validating host 0.0.0.0 disables DNS rebinding protection which allows ngrok
mcp = FastMCP("Chatbot Tools", host="0.0.0.0", port=8100)


@mcp.tool()
async def search(query: str, search_depth: str = "advanced") -> str:
    """
    Search the web for up-to-date information using Tavily.

    Args:
        query: The search query to find information about
        search_depth: The depth of the search. Defaults to "advanced".
    """
    result = await web_search(query, search_depth)
    return str(result)


@mcp.tool()
async def extract(urls: list[str]) -> str:
    """
    Extract content from specific URLs using Tavily.

    Args:
        urls: List of URLs to extract content from
    """
    result = await web_extract(urls)
    return str(result)


@mcp.tool()
async def crawl(url: str) -> str:
    """
    Crawl (deep search) a specific website domain.

    Args:
        url: The root URL or domain to crawl
    """
    result = await web_crawl(url)
    return str(result)


if __name__ == "__main__":
    # This runs the server over stdio
    mcp.run(
        transport="streamable-http",
    )
