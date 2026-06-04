#!/bin/bash
# =============================================================================
# Model update/reload script - Update model without rebuilding container
# =============================================================================

set -e

ACTION=${1:-status}
MODEL_ID=${MODEL_ID:-runwayml/stable-diffusion-v1-5}

show_help() {
    echo "Usage: ./manage_model.sh <action>"
    echo ""
    echo "Actions:"
    echo "  status      - Show current model status"
    echo "  download    - Download/update the model"
    echo "  verify      - Verify model integrity"
    echo "  clean       - Remove cached model"
    echo "  info        - Show model details"
}

case $ACTION in
    status)
        echo "============================================================"
        echo "Model Status"
        echo "============================================================"
        MODEL_DIR="/root/.cache/huggingface/diffusers/models--${MODEL_ID/\//--}"
        if [ -d "$MODEL_DIR" ]; then
            SIZE=$(du -sh "$MODEL_DIR" 2>/dev/null | cut -f1)
            echo "✓ Model installed: $MODEL_ID"
            echo "  Size: $SIZE"
            echo "  Location: $MODEL_DIR"
        else
            echo "✗ Model not installed"
            echo "  Run './manage_model.sh download' to install"
        fi
        ;;
    
    download)
        echo "============================================================"
        echo "Downloading Model"
        echo "============================================================"
        bash /app/scripts/download_model.sh
        ;;
    
    verify)
        echo "Verifying model..."
        python3 << 'EOF'
from transformers import StableDiffusionPipeline
import torch

print("Loading model for verification...")
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Device: {device}")

try:
    pipe = StableDiffusionPipeline.from_pretrained(
        "runwayml/stable-diffusion-v1-5",
        torch_dtype=torch.float16 if device == "cuda" else torch.float32,
        safety_checker=None
    )
    pipe = pipe.to(device)
    print("✓ Model loaded successfully!")
    print(f"  Device: {device}")
    print(f"  Memory: {torch.cuda.memory_allocated() / 1e9:.2f} GB allocated" if device == "cuda" else "")
except Exception as e:
    print(f"✗ Verification failed: {e}")
    exit(1)
EOF
        ;;
    
    clean)
        echo "============================================================"
        echo "Cleaning Model Cache"
        echo "============================================================"
        read -p "This will delete the model cache. Continue? (y/N) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            rm -rf /root/.cache/huggingface/diffusers/*
            echo "✓ Cache cleaned!"
        else
            echo "Cancelled."
        fi
        ;;
    
    info)
        echo "============================================================"
        echo "Model Information"
        echo "============================================================"
        echo "Model ID: $MODEL_ID"
        echo ""
        echo "URL: https://huggingface.co/$MODEL_ID"
        echo ""
        echo "Cache location:"
        echo "/root/.cache/huggingface/diffusers/models--${MODEL_ID/\//--}"
        ;;
    
    *)
        show_help
        ;;
esac