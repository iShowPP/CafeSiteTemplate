#!/usr/bin/env bash
# ─── Maya Portfolio — Local Dev Server ───
# Serves the project on http://localhost:8000 and opens the browser.

PORT=8000
echo "🚀  Starting server on http://localhost:$PORT"
open "http://localhost:$PORT" 2>/dev/null || xdg-open "http://localhost:$PORT" 2>/dev/null &
python3 -m http.server "$PORT"
