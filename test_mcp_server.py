import subprocess
import sys
import json
import os


def test_server():
    # Run the server module
    cmd = [sys.executable, "-m", "chatbot_mcp.server"]

    print(f"🚀 Launching MCP Server: {' '.join(cmd)}")
    print(
        "This simulates an MCP Client (like Claude Desktop) connecting to your server."
    )

    # Start process with pipes
    process = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )

    try:
        # 1. INITIALIZE Handshake
        # The first message an MCP server expects is 'initialize'
        init_payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "initialize",
            "params": {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "test-client", "version": "1.0"},
            },
        }

        print("\n1️⃣  Sending 'initialize' request...")
        process.stdin.write(json.dumps(init_payload) + "\n")
        process.stdin.flush()

        # Read Init Response
        response = process.stdout.readline()
        if not response:
            print("❌ No response received. Error output:")
            print(process.stderr.read())
            return

        print(f"✅ Received Header: {response.strip()}")

        # 2. LIST TOOLS
        # Now ask the server what tools it has
        list_tools_payload = {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/list",
            "params": {},
        }

        print("\n2️⃣  Sending 'tools/list' request...")
        process.stdin.write(json.dumps(list_tools_payload) + "\n")
        process.stdin.flush()

        # Read Tools Response
        response = process.stdout.readline()
        data = json.loads(response)

        print("✅ Received Tools List:")
        tools = data.get("result", {}).get("tools", [])
        for tool in tools:
            print(
                f"   - 🔧 {tool['name']}: {tool.get('description', 'No description')[:50]}..."
            )

    except Exception as e:
        print(f"\n❌ Test Failed: {e}")
        # Print stderr if any
        if process.poll() is None:
            print("Server stderr output:")
            print(process.stderr.read())

    finally:
        print("\n🛑 Closing server process.")
        process.terminate()


if __name__ == "__main__":
    test_server()
