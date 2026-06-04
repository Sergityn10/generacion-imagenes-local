"""
Image Generation API - FastAPI Backend
Uses Stable Diffusion via Diffusers library with model registry
"""

import os
import uuid
import torch
from datetime import datetime
from typing import Optional, List
import gc
import base64
import io

import httpx

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from PIL import Image
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Float
from sqlalchemy.orm import declarative_base, sessionmaker

from model_registry import ModelRegistry, ModelConfig

# =============================================================================
# CONFIGURATION
# =============================================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static", "images")
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "image_history.db"))

_default_ollama_base_url = "http://host.docker.internal:11434" if os.path.exists("/app") else "http://localhost:11434"
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", _default_ollama_base_url)
OLLAMA_VISION_MODEL = os.environ.get("OLLAMA_VISION_MODEL", "llava")

# Create directories with proper permissions
os.makedirs(STATIC_DIR, exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "static"), exist_ok=True)

# Ensure database directory exists
db_dir = os.path.dirname(DB_PATH)
if db_dir and not os.path.exists(db_dir):
    os.makedirs(db_dir, exist_ok=True)

# Aspect ratio configurations (width, height)
ASPECT_RATIOS = {
    "1:1": (512, 512),
    "16:9": (768, 512),
    "9:16": (512, 768),
    "4:3": (512, 384),
    "3:4": (384, 512),
    # SDXL and Z-Turbo support higher resolutions
    "1:1_hd": (1024, 1024),
    "16:9_hd": (1344, 768),
    "9:16_hd": (768, 1344),
}

# Default model
DEFAULT_MODEL = os.environ.get("DEFAULT_MODEL", "sd-1.5")

# =============================================================================
# DATABASE SETUP (SQLite)
# =============================================================================

Base = declarative_base()

class ImageGeneration(Base):
    __tablename__ = "image_generations"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    generation_id = Column(String(36), unique=True, nullable=False)
    model_id = Column(String(50), nullable=False)
    prompt = Column(Text, nullable=False)
    context_prompt = Column(Text, default="")
    aspect_ratio = Column(String(10), nullable=False)
    width = Column(Integer, nullable=False)
    height = Column(Integer, nullable=False)
    quality_steps = Column(Integer, nullable=False)
    guidance_scale = Column(Float, default=7.5)
    output_format = Column(String(10), nullable=False)
    image_path = Column(String(500), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

engine = create_engine(f"sqlite:///{DB_PATH}", echo=False)
Base.metadata.create_all(engine)
SessionLocal = sessionmaker(bind=engine)

# =============================================================================
# MODEL REGISTRY INITIALIZATION
# =============================================================================

print("=" * 60)
print("Initializing Model Registry...")
print("=" * 60)

registry = ModelRegistry()

# Load default model
try:
    registry.load_model(DEFAULT_MODEL)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"\n✓ Default model loaded on {device}")
except Exception as e:
    print(f"\n✗ Failed to load default model: {e}")
    print("API will be available but generation requires a model to be loaded")
    device = "cpu"

# =============================================================================
# PYDANTIC MODELS
# =============================================================================

class GenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=1, description="Main prompt for image generation")
    context_prompt: Optional[str] = Field("", description="Style/negative prompt")
    aspect_ratio: str = Field("1:1", description="Aspect ratio: 1:1, 16:9, 9:16, etc.")
    quality_steps: int = Field(25, ge=1, le=100, description="Inference steps (1-100)")
    guidance_scale: Optional[float] = Field(None, description="Guidance scale (auto based on model)")
    output_format: str = Field("PNG", description="Output format: PNG, JPEG, WEBP")
    model_id: Optional[str] = Field(None, description="Model to use (uses default if not specified)")
    seed: Optional[int] = Field(None, description="Random seed for reproducibility")

class GenerateResponse(BaseModel):
    generation_id: str
    image_url: str
    model_id: str
    model_name: str
    prompt: str
    aspect_ratio: str
    width: int
    height: int
    quality_steps: int
    guidance_scale: float
    created_at: str

class DescribeResponse(BaseModel):
    description: str
    model: str

class OllamaModelInfo(BaseModel):
    name: str
    modified_at: Optional[str] = None
    size: Optional[int] = None
    details: Optional[dict] = None

class OllamaModelsResponse(BaseModel):
    models: List[OllamaModelInfo]

class ModelInfo(BaseModel):
    id: str
    name: str
    huggingface_id: str
    description: str
    default_params: dict
    requirements: dict
    is_loaded: bool

class HistoryItem(BaseModel):
    generation_id: str
    image_url: str
    model_id: str
    model_name: str
    prompt: str
    context_prompt: str
    aspect_ratio: str
    width: int
    height: int
    quality_steps: int
    guidance_scale: float
    output_format: str
    created_at: str

# =============================================================================
# FASTAPI APP SETUP
# =============================================================================

app = FastAPI(
    title="Image Generation API",
    description="Multi-model image generation with FastAPI and Diffusers",
    version="2.0.0"
)

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")

# =============================================================================
# ENDPOINTS
# =============================================================================

@app.get("/")
async def root():
    """Health check endpoint"""
    current_model = registry.get_current_model_id()
    model_info = registry.get_model_info(current_model) if current_model else None
    
    return {
        "status": "online",
        "device": device,
        "database": "sqlite",
        "default_model": DEFAULT_MODEL,
        "current_model": current_model,
        "current_model_name": model_info.get("name") if model_info else None,
    }

@app.get("/models")
async def get_models():
    """Get all available models"""
    models = registry.get_all_models_info()
    return {"models": models}

@app.get("/models/{model_id}")
async def get_model_info(model_id: str):
    """Get information about a specific model"""
    info = registry.get_model_info(model_id)
    if not info:
        raise HTTPException(status_code=404, detail=f"Model not found: {model_id}")
    return info

@app.post("/models/{model_id}/load")
async def load_model(model_id: str):
    """Load a specific model"""
    try:
        registry.load_model(model_id)
        info = registry.get_model_info(model_id)
        return {
            "status": "loaded",
            "model_id": model_id,
            "model_name": info.get("name") if info else None,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate", response_model=GenerateResponse)
async def generate_image(request: GenerateRequest):
    """
    Generate an image using the selected model
    
    - **prompt**: Main text prompt
    - **context_prompt**: Style or negative prompt
    - **aspect_ratio**: Image dimensions (1:1, 16:9, 9:16, etc.)
    - **quality_steps**: Inference steps (1-100)
    - **guidance_scale**: CFG scale (auto based on model)
    - **output_format**: PNG, JPEG, or WEBP
    - **model_id**: Specific model to use (optional)
    - **seed**: Random seed for reproducibility (optional)
    """
    try:
        # Determine which model to use
        target_model_id = request.model_id or DEFAULT_MODEL
        
        # Get model config for parameter validation
        model_config = registry.get_model_info(target_model_id)
        if not model_config:
            raise HTTPException(
                status_code=400,
                detail=f"Unknown model: {target_model_id}. Available: {registry.get_model_ids()}"
            )
        
        # Load model if not already loaded
        if registry.get_current_model_id() != target_model_id:
            registry.load_model(target_model_id)
        
        pipeline = registry.get_current_pipeline()
        if not pipeline:
            raise HTTPException(status_code=500, detail="No model loaded")
        
        # Validate aspect ratio
        if request.aspect_ratio not in ASPECT_RATIOS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid aspect ratio. Choose from: {list(ASPECT_RATIOS.keys())}"
            )
        
        # Get dimensions
        width, height = ASPECT_RATIOS[request.aspect_ratio]
        
        # Get guidance scale (model-specific defaults)
        default_params = model_config.get("default_params", {})
        guidance_scale = request.guidance_scale if request.guidance_scale is not None else default_params.get("guidance_scale", 7.5)
        
        # Combine prompts
        combined_prompt = request.prompt
        if request.context_prompt:
            combined_prompt = f"{request.context_prompt}, {request.prompt}"
        
        print(f"\n[Model: {model_config['name']}]")
        print(f"Generating: {combined_prompt[:80]}...")
        print(f"Dimensions: {width}x{height}, Steps: {request.quality_steps}, CFG: {guidance_scale}")
        
        # Prepare generation kwargs
        gen_kwargs = {
            "prompt": combined_prompt,
            "num_inference_steps": request.quality_steps,
            "height": height,
            "width": width,
            "guidance_scale": guidance_scale,
        }
        
        # Add seed if specified
        if request.seed is not None:
            gen_kwargs["generator"] = torch.Generator("cuda" if torch.cuda.is_available() else "cpu").manual_seed(request.seed)
        
        # Generate image
        result = pipeline(**gen_kwargs)
        image = result.images[0]
        
        # Generate unique ID and filename
        generation_id = str(uuid.uuid4())
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Determine file extension
        ext_map = {"PNG": "png", "JPEG": "jpg", "WEBP": "webp"}
        ext = ext_map.get(request.output_format, "png")
        
        filename = f"{timestamp}_{generation_id[:8]}.{ext}"
        filepath = os.path.join(STATIC_DIR, filename)
        
        # Save with specified format
        save_kwargs = {}
        if request.output_format == "JPEG":
            image = image.convert("RGB")
            save_kwargs["quality"] = 95
        elif request.output_format == "WEBP":
            save_kwargs["quality"] = 90
        
        image.save(filepath, format=request.output_format, **save_kwargs)
        
        # Save to database
        db = SessionLocal()
        try:
            record = ImageGeneration(
                generation_id=generation_id,
                model_id=target_model_id,
                prompt=request.prompt,
                context_prompt=request.context_prompt or "",
                aspect_ratio=request.aspect_ratio,
                width=width,
                height=height,
                quality_steps=request.quality_steps,
                guidance_scale=guidance_scale,
                output_format=request.output_format,
                image_path=f"images/{filename}",
                created_at=datetime.utcnow()
            )
            db.add(record)
            db.commit()
        finally:
            db.close()
        
        return GenerateResponse(
            generation_id=generation_id,
            image_url=f"/static/images/{filename}",
            model_id=target_model_id,
            model_name=model_config["name"],
            prompt=request.prompt,
            aspect_ratio=request.aspect_ratio,
            width=width,
            height=height,
            quality_steps=request.quality_steps,
            guidance_scale=guidance_scale,
            created_at=datetime.utcnow().isoformat()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history", response_model=List[HistoryItem])
async def get_history(limit: int = 50, offset: int = 0):
    """Retrieve generation history"""
    db = SessionLocal()
    try:
        records = db.query(ImageGeneration)\
            .order_by(ImageGeneration.created_at.desc())\
            .offset(offset)\
            .limit(limit)\
            .all()
        
        return [
            HistoryItem(
                generation_id=r.generation_id,
                image_url=f"/static/{r.image_path}",
                model_id=r.model_id,
                model_name=registry.get_model_info(r.model_id).get("name", r.model_id) if registry.get_model_info(r.model_id) else r.model_id,
                prompt=r.prompt,
                context_prompt=r.context_prompt or "",
                aspect_ratio=r.aspect_ratio,
                width=r.width,
                height=r.height,
                quality_steps=r.quality_steps,
                guidance_scale=r.guidance_scale or 7.5,
                output_format=r.output_format,
                created_at=r.created_at.isoformat()
            )
            for r in records
        ]
    finally:
        db.close()

@app.delete("/history/{generation_id}")
async def delete_history_item(generation_id: str):
    """Delete a specific history item"""
    db = SessionLocal()
    try:
        record = db.query(ImageGeneration).filter(
            ImageGeneration.generation_id == generation_id
        ).first()
        
        if not record:
            raise HTTPException(status_code=404, detail="Generation not found")
        
        # Delete file
        filepath = os.path.join(BASE_DIR, "static", record.image_path)
        if os.path.exists(filepath):
            os.remove(filepath)
        
        # Delete from database
        db.delete(record)
        db.commit()
        
        return {"status": "deleted", "generation_id": generation_id}
    finally:
        db.close()

@app.get("/stats")
async def get_stats():
    """Get generation statistics"""
    db = SessionLocal()
    try:
        total = db.query(ImageGeneration).count()
        
        # Model usage stats
        from sqlalchemy import func
        model_stats = db.query(
            ImageGeneration.model_id,
            func.count(ImageGeneration.id).label("count")
        ).group_by(ImageGeneration.model_id).all()
        
        return {
            "total_generations": total,
            "by_model": {ms.model_id: ms.count for ms in model_stats}
        }
    finally:
        db.close()

@app.post("/memory/clear")
async def clear_memory():
    """Clear GPU memory and unload all models"""
    registry.unload_all()
    gc.collect()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
    return {"status": "memory cleared"}

@app.post("/describe", response_model=DescribeResponse)
async def describe_image(
    image: UploadFile = File(...),
    prompt: str = Form(
        default=(
            "Describe this image with extreme visual accuracy for recreating it with Stable Diffusion. "
            "Include subject, composition, camera angle, lighting, colors, environment, style, mood, details, and any text present."
        )
    ),
    model: str = Form(default=""),
):
    """Describe an uploaded image using a multimodal Ollama model (e.g. llava)."""

    content = await image.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty image")

    try:
        pil_img = Image.open(io.BytesIO(content))
        pil_img = pil_img.convert("RGB")
        max_side = 1024
        if max(pil_img.size) > max_side:
            pil_img.thumbnail((max_side, max_side))

        buf = io.BytesIO()
        pil_img.save(buf, format="JPEG", quality=90, optimize=True)
        content = buf.getvalue()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image: {str(e)}")

    selected_model = model.strip() or OLLAMA_VISION_MODEL
    image_b64 = base64.b64encode(content).decode("utf-8")

    generate_payload = {
        "model": selected_model,
        "prompt": prompt,
        "images": [image_b64],
        "stream": False,
    }

    chat_payload = {
        "model": selected_model,
        "messages": [
            {
                "role": "user",
                "content": prompt,
                "images": [image_b64],
            }
        ],
        "stream": False,
    }

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp_generate = await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json=generate_payload,
            )
            if resp_generate.status_code < 400:
                data = resp_generate.json()
                description = (data.get("response") or "").strip()
                if description:
                    return DescribeResponse(description=description, model=selected_model)

            resp_chat = await client.post(
                f"{OLLAMA_BASE_URL}/api/chat",
                json=chat_payload,
            )
    except httpx.RequestError as e:
        raise HTTPException(
            status_code=502,
            detail=(
                f"Failed to reach Ollama at {OLLAMA_BASE_URL}. "
                f"Is Ollama running and reachable from the backend container? Error: {str(e)}"
            ),
        )

    if resp_chat.status_code >= 400:
        generate_info = f"/api/generate -> {resp_generate.status_code}: {resp_generate.text}" if "resp_generate" in locals() else "/api/generate -> not attempted"
        chat_info = f"/api/chat -> {resp_chat.status_code}: {resp_chat.text}"
        raise HTTPException(
            status_code=502,
            detail=f"Ollama describe failed. {generate_info}. {chat_info}",
        )

    data = resp_chat.json()
    description = ((data.get("message") or {}).get("content") or "").strip()
    if not description:
        raise HTTPException(status_code=502, detail="Ollama returned an empty description")

    return DescribeResponse(description=description, model=selected_model)

@app.get("/ollama/models", response_model=OllamaModelsResponse)
async def list_ollama_models():
    """List locally installed Ollama models (tags)."""

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
    except httpx.RequestError as e:
        raise HTTPException(
            status_code=502,
            detail=(
                f"Failed to reach Ollama at {OLLAMA_BASE_URL}. "
                f"Is Ollama running and reachable from the backend container? Error: {str(e)}"
            ),
        )

    if resp.status_code >= 400:
        raise HTTPException(
            status_code=502,
            detail=f"Ollama error ({resp.status_code}): {resp.text}",
        )

    data = resp.json()
    models = data.get("models") or []

    return {
        "models": [
            {
                "name": m.get("name"),
                "modified_at": m.get("modified_at"),
                "size": m.get("size"),
                "details": m.get("details"),
            }
            for m in models
            if m.get("name")
        ]
    }

# =============================================================================
# MAIN ENTRY POINT
# =============================================================================

if __name__ == "__main__":
    import uvicorn
    
    available_models = registry.get_model_ids()
    current = registry.get_current_model_id()
    
    print("\n" + "=" * 60)
    print("Image Generation API v2.0")
    print("=" * 60)
    print(f"Available models: {len(available_models)}")
    for mid in available_models:
        info = registry.get_model_info(mid)
        marker = "←" if mid == current else " "
        print(f"  {marker} {mid}: {info.get('name')}")
    print(f"\nCurrent model: {current}")
    print(f"Device: {device}")
    print(f"API: http://localhost:8000")
    print("=" * 60 + "\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)