#!/bin/bash
# Runs before each push (this Mac's pre-push hook sends the changed file names on standard input).
# By hand: scripts/check.sh </dev/null checks every page.
cd "$(dirname "$0")/.." || exit 1
python3 scripts/check_no_google_data.py || exit 1
exec python3 scripts/check_pages.py
