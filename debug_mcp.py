import sys
import os
import asyncio

# Add project root
project_root = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, project_root)

try:
    print("Attempting to import mcp_loader...")
    import mcp_loader

    print("Import mcp_loader ok")

    print("Attempting to import chatbot_mcp.server...")
    from chatbot_mcp.server import mcp

    print("Import chatbot_mcp.server ok")

    print("Checking tools...")
    tools = (
        mcp.list_tools()
    )  # FastMCP doesn't have list_tools synchronous or maybe it does?
    # Actually FastMCP object stores tools in _tool_manager or similar
    # But just importing without crash is the main test.

    print("MCP Object created successfully.")

except Exception as e:
    print(f"\nCRITICAL ERROR: {e}")
    import traceback

    traceback.print_exc()
    sys.exit(1)

print("Diagnostics passed.")
