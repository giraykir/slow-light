#!/bin/bash

# Visual Journal - Start Studio
# Double-click this file to start the Studio

# Get the directory where this script is located
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Change to that directory
cd "$DIR"

# Clear the terminal
clear

echo "🚀 Starting Visual Journal Studio..."
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "✅ Studio will open in your browser automatically"
echo "✅ You can close this window when you're done"
echo ""
echo "To stop the server: Press Ctrl+C"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Wait a moment then open Studio in browser
sleep 2
open "http://localhost:4321/studio.html"

# Start the Python server
python3 serve.py
