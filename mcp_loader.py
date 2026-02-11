import sys
import os

# 1. Add the current directory (project root) to sys.path
# This ensures Python can find 'chatbot_mcp' no matter how it was launched
project_root = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, project_root)

# Load environment variables explicitly from .env in project root
from dotenv import load_dotenv

load_dotenv(os.path.join(project_root, ".env"))

# 2. Run the MCP server
if __name__ == "__main__":
    from chatbot_mcp.server import mcp

    mcp.run()
