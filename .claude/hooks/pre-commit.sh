#!/bin/sh
# Pre-commit hook — guards against committing sensitive files and bad JS syntax

set -e

echo "Running pre-commit checks..."

# 1. Block .env files from being committed
if git diff --cached --name-only | grep -qE '^\.env'; then
  echo "ERROR: Attempted to commit a .env file. Remove it from staging."
  exit 1
fi

# 2. Block SQLite database files from being committed
if git diff --cached --name-only | grep -qE '\.db$|\.db-journal$'; then
  echo "ERROR: Attempted to commit a .db file. These should be in .gitignore."
  exit 1
fi

# 3. Basic syntax check on staged JS files
STAGED_JS=$(git diff --cached --name-only | grep '\.js$' || true)
if [ -n "$STAGED_JS" ]; then
  for file in $STAGED_JS; do
    if [ -f "$file" ]; then
      node --check "$file" 2>&1 || {
        echo "ERROR: Syntax error in $file"
        exit 1
      }
    fi
  done
fi

echo "Pre-commit checks passed."
