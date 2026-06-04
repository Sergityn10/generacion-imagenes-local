"""
Model Registry - Centralized model management for image generation
Supports multiple model types with hot-swapping capability
"""

import os
import torch
import types
from abc import ABC, abstractmethod
from typing import Optional, Dict, Any, Tuple
from dataclasses import dataclass


if not hasattr(torch, "xpu"):
    class _XPUStub:
        @staticmethod
        def empty_cache(*args, **kwargs):
            return None

        @staticmethod
        def device_count(*args, **kwargs):
            return 0

        @staticmethod
        def is_available(*args, **kwargs):
            return False

        @staticmethod
        def manual_seed(*args, **kwargs):
            return None

        @staticmethod
        def manual_seed_all(*args, **kwargs):
            return None

        def __getattr__(self, name: str):
            return lambda *args, **kwargs: None

    torch.xpu = _XPUStub()

if hasattr(torch, "distributed") and not hasattr(torch.distributed, "device_mesh"):
    class _DeviceMeshStub:
        pass

    torch.distributed.device_mesh = types.SimpleNamespace(
        DeviceMesh=_DeviceMeshStub,
    )

from diffusers import (
    StableDiffusionPipeline,
    DPMSolverMultistepScheduler,
)

try:
    from diffusers import ZImagePipeline  # type: ignore
except ImportError:
    ZImagePipeline = None

# =============================================================================
# MODEL CONFIGURATION
# =============================================================================

@dataclass
class ModelConfig:
    """Configuration for a single model"""
    id: str                    # Unique identifier
    name: str                  # Display name
    huggingface_id: str        # Hugging Face model ID
    pipeline_class: str        # Pipeline class name
    default_params: Dict[str, Any]  # Default generation parameters
    requirements: Dict[str, Any]    # Hardware/software requirements
    description: str            # Model description
    supports_sd15_compatible: bool = True    # Compatible with SD 1.5 components


# =============================================================================
# MODEL REGISTRY
# =============================================================================

class ModelRegistry:
    """Registry of available models with lazy loading"""
    
    def __init__(self, cache_dir: Optional[str] = None):
        self.cache_dir = cache_dir or os.environ.get(
            "HF_HOME", 
            "/app/.cache/huggingface" if os.path.exists("/app") else os.path.expanduser("~/.cache/huggingface")
        )
        self._pipelines: Dict[str, Any] = {}
        self._configs: Dict[str, ModelConfig] = {}
        self._current_model_id: Optional[str] = None
        
        # Register all available models
        self._register_models()
    
    def _register_models(self):
        """Register all available models"""
        
        # Stable Diffusion 1.5
        self.register_model(ModelConfig(
            id="sd-1.5",
            name="Stable Diffusion 1.5",
            huggingface_id="runwayml/stable-diffusion-v1-5",
            pipeline_class="StableDiffusionPipeline",
            default_params={
                "num_inference_steps": 25,
                "guidance_scale": 7.5,
                "height": 512,
                "width": 512,
            },
            requirements={
                "min_vram_gb": 4,
                "dtype": "float16" if torch.cuda.is_available() else "float32",
            },
            description="Classic versatile model, great for general use",
        ))
        
        # Stable Diffusion 2.1
        self.register_model(ModelConfig(
            id="sd-2.1",
            name="Stable Diffusion 2.1",
            huggingface_id="stabilityai/stable-diffusion-2-1",
            pipeline_class="StableDiffusionPipeline",
            default_params={
                "num_inference_steps": 30,
                "guidance_scale": 7.5,
                "height": 768,
                "width": 768,
            },
            requirements={
                "min_vram_gb": 6,
                "dtype": "float16",
            },
            description="Higher resolution, more detailed outputs",
        ))
        
        # Stable Diffusion XL 1.0
        self.register_model(ModelConfig(
            id="sdxl-1.0",
            name="Stable Diffusion XL 1.0",
            huggingface_id="stabilityai/stable-diffusion-xl-base-1.0",
            pipeline_class="StableDiffusionPipeline",
            default_params={
                "num_inference_steps": 30,
                "guidance_scale": 7.5,
                "height": 1024,
                "width": 1024,
            },
            requirements={
                "min_vram_gb": 8,
                "dtype": "float16",
            },
            description="Professional quality, 1024x1024 native resolution",
        ))
        
        if ZImagePipeline is not None:
            self.register_model(ModelConfig(
                id="z-turbo",
                name="Z-Image Turbo (MAI)",
                huggingface_id="Tongyi-MAI/Z-Image-Turbo",
                pipeline_class="ZImagePipeline",
                default_params={
                    "num_inference_steps": 8,
                    "guidance_scale": 0.0,
                    "height": 1024,
                    "width": 1024,
                },
                requirements={
                    "min_vram_gb": 6,
                    "dtype": "bfloat16" if torch.cuda.is_available() else "float32",
                    "attention_backend": "flash",  # Recommended for better performance
                },
                description="Fast inference, 8 steps, 1024x1024 output, no guidance needed",
            ))
        
        # Realistic Vision v5.1
        self.register_model(ModelConfig(
            id="realistic-vision",
            name="Realistic Vision v5.1",
            huggingface_id="stablediffusionapi/realistic-vision-v51",
            pipeline_class="StableDiffusionPipeline",
            default_params={
                "num_inference_steps": 25,
                "guidance_scale": 7.5,
                "height": 512,
                "width": 512,
            },
            requirements={
                "min_vram_gb": 4,
                "dtype": "float16",
            },
            description="Photorealistic images, great for portraits and nature",
        ))
        
        # DreamShaper 8
        self.register_model(ModelConfig(
            id="dreamshaper",
            name="DreamShaper 8",
            huggingface_id="Lykon/DreamShaper",
            pipeline_class="StableDiffusionPipeline",
            default_params={
                "num_inference_steps": 25,
                "guidance_scale": 7.5,
                "height": 512,
                "width": 512,
            },
            requirements={
                "min_vram_gb": 4,
                "dtype": "float16",
            },
            description="Fantasy and concept art, smooth rendering",
        ))
        
        # Anything V5 (Anime)
        self.register_model(ModelConfig(
            id="anything-v5",
            name="Anything V5 (Anime)",
            huggingface_id="andite/anything-v4.0",
            pipeline_class="StableDiffusionPipeline",
            default_params={
                "num_inference_steps": 25,
                "guidance_scale": 7.5,
                "height": 512,
                "width": 512,
            },
            requirements={
                "min_vram_gb": 4,
                "dtype": "float16",
            },
            description="Anime and manga style, vibrant colors",
        ))
    
    def register_model(self, config: ModelConfig):
        """Register a new model"""
        self._configs[config.id] = config
        print(f"✓ Registered model: {config.name} ({config.id})")
    
    def get_model_ids(self) -> list:
        """Get list of all available model IDs"""
        return list(self._configs.keys())
    
    def get_model_info(self, model_id: str) -> Optional[Dict]:
        """Get model information"""
        config = self._configs.get(model_id)
        if not config:
            return None
        
        return {
            "id": config.id,
            "name": config.name,
            "huggingface_id": config.huggingface_id,
            "description": config.description,
            "default_params": config.default_params,
            "requirements": config.requirements,
            "is_loaded": model_id in self._pipelines,
        }
    
    def get_all_models_info(self) -> list:
        """Get information about all models"""
        return [self.get_model_info(mid) for mid in self.get_model_ids()]
    
    def load_model(self, model_id: str, force_reload: bool = False) -> Tuple[Any, str]:
        """Load a model into memory"""
        
        # Check if already loaded
        if model_id in self._pipelines and not force_reload:
            print(f"Model {model_id} already loaded")
            return self._pipelines[model_id], "cached"
        
        # Get model config
        config = self._configs.get(model_id)
        if not config:
            raise ValueError(f"Unknown model: {model_id}")
        
        print(f"\n{'='*60}")
        print(f"Loading model: {config.name}")
        print(f"Hugging Face ID: {config.huggingface_id}")
        print(f"{'='*60}")
        
        device = "cuda" if torch.cuda.is_available() else "cpu"
        dtype = self._get_dtype(config.requirements.get("dtype", "float16"), device)
        
        try:
            # Load based on pipeline class
            if config.pipeline_class == "ZImagePipeline":
                if ZImagePipeline is None:
                    raise RuntimeError(
                        "ZImagePipeline is not available in the installed diffusers version"
                    )
                pipe = self._load_zimage_pipeline(config, dtype, device)
            else:
                pipe = self._load_stable_diffusion_pipeline(config, dtype, device)
            
            # Store in cache
            self._pipelines[model_id] = pipe
            self._current_model_id = model_id
            
            print(f"✓ Model loaded successfully on {device}")
            return pipe, "loaded"
            
        except Exception as e:
            print(f"✗ Error loading model: {e}")
            raise
    
    def _get_dtype(self, dtype_str: str, device: str):
        """Convert dtype string to torch dtype"""
        dtype_map = {
            "float32": torch.float32,
            "float16": torch.float16,
            "bfloat16": torch.bfloat16,
        }
        dtype = dtype_map.get(dtype_str, torch.float16 if device == "cuda" else torch.float32)

        if device != "cuda" and dtype in (torch.float16, torch.bfloat16):
            return torch.float32

        return dtype
    
    def _load_stable_diffusion_pipeline(self, config: ModelConfig, dtype, device):
        """Load Stable Diffusion pipeline"""
        
        pipe = StableDiffusionPipeline.from_pretrained(
            config.huggingface_id,
            torch_dtype=dtype,
            safety_checker=None,
            requires_safety_checker=False,
            cache_dir=self.cache_dir,
        )
        
        pipe = pipe.to(device)
        
        # Configure scheduler
        pipe.scheduler = DPMSolverMultistepScheduler.from_config(
            pipe.scheduler.config
        )
        
        # Memory optimizations for GPU
        if device == "cuda":
            pipe.enable_attention_slicing()
            pipe.enable_vae_slicing()
        
        return pipe
    
    def _load_zimage_pipeline(self, config: ModelConfig, dtype, device):
        """Load Z-Image Turbo pipeline"""

        if ZImagePipeline is None:
            raise RuntimeError("ZImagePipeline is not available in the installed diffusers version")
        
        pipe = ZImagePipeline.from_pretrained(
            config.huggingface_id,
            torch_dtype=dtype,
            low_cpu_mem_usage=False,
            cache_dir=self.cache_dir,
        )
        
        pipe.to(device)
        
        # Optional: Enable Flash Attention if supported
        # try:
        #     pipe.transformer.set_attention_backend("flash")
        #     print("✓ Flash Attention enabled")
        # except:
        #     print("Flash Attention not available, using default")
        
        return pipe
    
    def get_current_pipeline(self) -> Optional[Any]:
        """Get currently loaded pipeline"""
        if self._current_model_id:
            return self._pipelines.get(self._current_model_id)
        return None
    
    def get_current_model_id(self) -> Optional[str]:
        """Get currently loaded model ID"""
        return self._current_model_id
    
    def unload_model(self, model_id: str):
        """Unload a specific model from memory"""
        if model_id in self._pipelines:
            del self._pipelines[model_id]
            if self._current_model_id == model_id:
                self._current_model_id = None
            print(f"✓ Unloaded model: {model_id}")
    
    def unload_all(self):
        """Unload all models from memory"""
        self._pipelines.clear()
        self._current_model_id = None
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        print("✓ All models unloaded")