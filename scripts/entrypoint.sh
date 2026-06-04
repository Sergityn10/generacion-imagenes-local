#!/bin/bash
# =============================================================================
# Entrypoint script for production container
# Handles dynamic model loading with proper permissions
# =============================================================================

set -e

MODEL_ID=${DEFAULT_MODEL:-sd-1.5}
CACHE_DIR="${HF_HOME:-/app/.cache/huggingface}"
DATA_DIR="/data"
DB_PATH="${DB_PATH:-/data/image_history.db}"

echo "============================================================"
echo "Image Generation API v2.0 - Starting"
echo "============================================================"
echo "Default Model: $MODEL_ID"
echo "Cache: $CACHE_DIR"
echo "Database: $DB_PATH"
echo "============================================================"

# Ensure data directory exists and is writable
mkdir -p "$DATA_DIR"
chmod -R 777 "$DATA_DIR" 2>/dev/null || true

# Ensure cache directory exists
mkdir -p "$CACHE_DIR"
chmod -R 777 "$CACHE_DIR" 2>/dev/null || true

# Set Hugging Face cache directory
export HF_HOME="$CACHE_DIR"

# Change to app directory
cd /app

# Ensure database file is writable
touch "$DB_PATH" 2>/dev/null || true
chmod 666 "$DB_PATH" 2>/dev/null || true

# Start the API server
echo "Starting FastAPI server..."
exec python backend/main.py