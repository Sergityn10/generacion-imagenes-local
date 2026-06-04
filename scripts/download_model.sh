#!/bin/bash
# =============================================================================
# Model download script for Image Generation API
# Supports multiple models with dynamic selection
# =============================================================================

set -e

MODEL_ID=${1:-${DEFAULT_MODEL:-sd-1.5}}
CACHE_DIR="/app/.cache/huggingface"

echo "============================================================"
echo "Downloading Model"
echo "Model ID: $MODEL_ID"
echo "Cache: $CACHE_DIR"
echo "============================================================"

# Model mapping to HuggingFace IDs
declare -A MODEL_MAP
MODEL_MAP["sd-1.5"]="runwayml/stable-diffusion-v1-5"
MODEL_MAP["sd-2.1"]="stabilityai/stable-diffusion-2-1"
MODEL_MAP["sdxl-1.0"]="stabilityai/stable-diffusion-xl-base-1.0"
MODEL_MAP["z-turbo"]="Tongyi-MAI/Z-Image-Turbo"
MODEL_MAP["realistic-vision"]="stablediffusionapi/realistic-vision-v51"
MODEL_MAP["dreamshaper"]="Lykon/DreamShaper"
MODEL_MAP["anything-v5"]="andite/anything-v4.0"

HF_ID="${MODEL_MAP[$MODEL_ID]:-$MODEL_ID}"

echo "Hugging Face ID: $HF_ID"

# Create cache directory
mkdir -p "$CACHE_DIR"

# Download model using Python
python3 << EOF
from huggingface_hub import snapshot_download
import os

model_id = "${HF_ID}"
cache_dir = "${CACHE_DIR}"

print(f"Downloading {model_id}...")
print(f"This may take several minutes for large models...")

try:
    snapshot_download(
        repo_id=model_id,
        cache_dir=cache_dir,
        local_files_only=False,
        resume_download=True
    )
    print("✓ Download complete!")
except Exception as e:
    print(f"✗ Download failed: {e}")
    exit(1)
EOF

echo ""
echo "============================================================"
echo "Download complete!"
echo "============================================================"