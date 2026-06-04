#!/bin/bash
# =============================================================================
# Entrypoint script for development with hot-reload
# =============================================================================

set -e

MODEL_ID=${MODEL_ID:-runwayml/stable-diffusion-v1-5}
RELOAD=${RELOAD:-true}

echo "============================================================"
echo "Image Generation API - Development Mode"
echo "Model: $MODEL_ID"
echo "Hot-reload: $RELOAD"
echo "============================================================"

# Check for model
if [ ! -d "/root/.cache/huggingface/diffusers/models--${MODEL_ID/\//--}" ]; then
    echo "Model not found. Downloading..."
    bash /app/scripts/download_model.sh
fi

# Start with hot-reload enabled
cd /app
if [ "$RELOAD" = "true" ]; then
    echo "Starting with hot-reload enabled..."
    uvicorn backend.main:app \
        --host 0.0.0.0 \
        --port 8000 \
        --reload \
        --reload-dir /app/backend \
        --log-level debug
else
    echo "Starting without hot-reload..."
    python backend/main.py
fi