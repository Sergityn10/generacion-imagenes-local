# 🎨 Guía de Modelos y Prompts para Generación de Imágenes

Guía completa con modelos populares de Stable Diffusion y templates de prompts para obtener los mejores resultados.

---

## 📦 MODELOS RECOMENDADOS

### Modelos Estables (Oficiales)

| Modelo | ID Hugging Face | Tamaño | VRAM | Descripción |
|--------|-----------------|--------|------|-------------|
| **Stable Diffusion 1.5** | `runwayml/stable-diffusion-v1-5` | ~4GB | 4GB | El más popular, versátil y probado |
| **Stable Diffusion 2.1** | `stabilityai/stable-diffusion-2-1` | ~5GB | 6GB | Mayor resolución, más detalle |
| **Stable Diffusion XL 1.0** | `stabilityai/stable-diffusion-xl-base-1.0` | ~6.5GB | 8GB | Calidad profesional, 1024x1024 nativo |

### Modelos Artísticos Especializados

| Modelo | ID Hugging Face | Estilo | Mejor Para |
|--------|-----------------|--------|------------|
| **Realistic Vision v5.1** | `stablediffusionapi/realistic-vision-v51` | Fotorrealismo | Retratos, naturaleza |
| **DreamShaper 8** | `Lykon/DreamShaper` | Arte conceptual | Fantasy, ciencia ficción |
| **DDIM** | `ssube/controlnet-ddim` | Variante SD 1.5 | Inferencia rápida |
| **OpenJourney** | `prompthero/openjourney` | Estilo Midjourney | Arte digital, conceptos |
| **Arcane Diffusion** | `nitrosocke/arcane-diffusion` | Estilo Arcane | Anime, personajes |
| **Dreamlike Photoreal** | `dreamlike-art/dreamlike-photoreal-1.0` | Foto surreal | Arte conceptual |

### Modelos Anime / Ilustración

| Modelo | ID Hugging Face | Estilo | Características |
|--------|-----------------|--------|----------------|
| **Anything V5** | `andite/anything-v4.0` | Anime | Manga, ilustraciones |
| **Counterfeit V3** | `gsdf/Counterfeit-V3.0` | Anime realista | Personajes detallados |
| **MeinaMix** | `Meina/MeinaMix` | Anime suave | Artwork, paisajes |
| **Animagine XL 3.1** | `cagliostrolab/animagine-xl-3.1` | Anime SDXL | Anime de alta calidad |
| **Realistic Vision 5** | `stablediffusionapi/realistic-vision-v51` | Semi-realista | Anime fotorrealista |

### Modelos Especializados

| Modelo | ID Hugging Face | Propósito |
|--------|-----------------|----------|
| **Portrait+** | `wavymulder/portraitplus` | Retratos optimizados |
| **RPG** | `TheMistoAI/SD-RPG` | Mapas y juegos RPG |
| **LowPoly** | `GGHF/LowPoly` | Estilo Low Poly 3D |
| **Logo AI** | `Synthia-logos/logo-finder` | Diseño de logos |
| **Inkpunk Diffusion** | `Envvi/Inkpunk-Diffusion` | Estilo tinta/nanquín |
| **Ghibli Diffusion** | `nitrosocke/Ghibli-Diffusion` | Estilo Studio Ghibli |

---

## 🔧 Cómo Cambiar de Modelo

### Opción 1: Modificar código (main.py)

```python
# En la función load_diffusion_model(), cambia el model_id:
model_id = "runwayml/stable-diffusion-v1-5"  # Cambia esto

# Ejemplos:
model_id = "stabilityai/stable-diffusion-xl-base-1.0"  # SDXL
model_id = "stablediffusionapi/realistic-vision-v51"  # Realista
model_id = "andite/anything-v4.0"  # Anime
```

### Opción 2: Usar variables de entorno

```bash
# En Docker o .env
MODEL_ID=stabilityai/stable-diffusion-xl-base-1.0
```

### Opción 3: API Parameter (futuro)

```json
{
  "prompt": "tu prompt",
  "model_id": "stabilityai/stable-diffusion-xl-base-1.0"
}
```

---

## 📝 GUÍA DE PROMPTS

### Estructura Básica

```
[Sujeto] + [Acción/Pose] + [Entorno] + [Estilo] + [Calidad]
```

| Componente | Ejemplo |
|------------|---------|
| **Sujeto** | A majestic lion, A beautiful woman, A futuristic robot |
| **Acción** | sitting on a throne, running through forest, dancing |
| **Entorno** | in ancient ruins, at sunset, in a cyberpunk city |
| **Estilo** | digital art, oil painting, photography, anime |
| **Calidad** | 8k, highly detailed, masterpiece, best quality |

---

## 🎯 PROMPTS POR CATEGORÍA

### 1. Fotorrealismo

```
A stunning portrait of a young woman with long flowing hair,
natural lighting from the left, shallow depth of field,
golden hour at a beach, Canon 85mm f/1.4,
professional photography, 8k, hyperdetailed, cinematic

Negative: cartoon, anime, painting, illustration, blurry
```

```
A majestic mountain landscape at sunrise,
misty valleys below, snow-capped peaks,
crystal clear lake in foreground,
National Geographic photography,
aerial drone shot, 8k, highly detailed, photorealistic

Negative: painting, drawing, illustration, low quality
```

```
Close-up macro shot of a dewdrop on a rose petal,
morning light refracting through the water,
soft bokeh background with green leaves,
professional product photography,
8k, extremely detailed, hyperrealistic

Negative: cartoon, anime, sketches
```

### 2. Arte Digital y Concept Art

```
A cyberpunk street market in Neo Tokyo,
neon signs in Japanese, rain on the streets,
people in futuristic clothing walking,
volumetric fog, cinematic lighting,
digital art, 8k, artstation, detailed

Negative: photorealistic, photograph, realistic
```

```
An ancient wizard tower on a floating island,
mystical energy swirling around the spire,
flying cars in the distance, sunset sky,
fantasy concept art, matte painting,
8k, artstation, highly detailed

Negative: modern, sci-fi, low quality
```

```
A dragon emerging from volcanic mountains,
scales reflecting lava light, epic pose,
dark fantasy art, dramatic clouds,
digital painting, 8k, artstation trending

Negative: cute, cartoon, simple
```

### 3. Retratos y Personajes

```
Portrait of a noble knight in full silver armor,
intricate engravings on the armor, blue cape,
weathered face with wisdom in eyes,
dramatic side lighting, dark background,
concept art, 8k, highly detailed

Negative: female, deformed, ugly, blurry
```

```
Beautiful woman with ethereal glowing wings,
standing in an enchanted forest,
fireflies floating around, moonlight,
soft fantasy lighting, detailed hair,
artstation, 8k, masterpiece

Negative: ugly, deformed, bad anatomy
```

```
An old wise man with a long white beard,
wearing traditional robes, holding a wooden staff,
standing in a misty mountain top,
Chinese ink painting style,
8k, detailed, serene atmosphere

Negative: modern, western clothing
```

### 4. Paisajes y Naturaleza

```
A magical underwater coral reef,
colorful fish swimming around,
rays of light from the surface,
underwater photography, vibrant colors,
8k, highly detailed, nature documentary

Negative: artificial, man-made, pollution
```

```
Autumn forest path with golden leaves,
sunlight filtering through trees,
mushrooms on fallen logs, peaceful,
cinematic composition, warm tones,
photorealistic, 8k, detailed

Negative: summer, winter, snow
```

```
Snowy mountain peak at sunset,
clouds below the summit,
eagle flying in the distance,
epic scale, dramatic sky,
photography, 8k, breathtaking

Negative: summer, tropical, green
```

### 5. Anime / Ilustración

```
Beautiful anime girl with long pink hair,
standing in a cherry blossom garden,
school uniform, gentle smile,
soft lighting, Studio Ghibli style,
detailed, 8k, high quality anime

Negative: realistic, photorealistic, ugly
```

```
Epic anime battle scene,
powerful warrior with flaming sword,
dark clouds, lightning effects,
dynamic pose, detailed clothing,
anime art style, vibrant colors

Negative: realistic, photo, western cartoon
```

```
Cute anime cat girl with fluffy ears,
café background, holding a latte,
kawaii expression, pastel colors,
anime style, detailed illustration

Negative: realistic, scary, dark
```

### 6. Abstracto y Experimental

```
Abstract fluid art, vibrant colors swirling,
metallic gold and deep purple,
organic flowing shapes, 3D render,
8k, high detail, digital art

Negative: realistic, photographic
```

```
Surreal dreamscape with floating islands,
gravity-defying waterfalls,
impossible architecture,
Salvador Dalí inspired,
surrealist art, 8k, masterpiece

Negative: realistic, mundane, boring
```

```
Geometric abstract sculpture,
crystalline structure with prisms,
rainbow light refraction,
minimalist modern art,
8k, detailed, exhibition quality

Negative: organic, natural, messy
```

---

## 🎨 ESTILOS ARTÍSTICOS

| Estilo | Palabras Clave | Ejemplo de Prompt |
|--------|---------------|-------------------|
| **Óleo** | oil painting, canvas texture | `...oil painting on canvas, visible brushstrokes` |
| **Acuarela** | watercolor, soft edges | `...watercolor painting, soft edges, flowing colors` |
| **Tinta** | ink drawing, black and white | `...ink drawing, strong contrast, detailed linework` |
| **Pixel Art** | pixel art, retro, 8-bit | `...pixel art style, 16-bit, vibrant colors` |
| **3D Render** | 3D render, octane, ray tracing | `...3D render, octane render, ray tracing, 8k` |
| **Cartoon** | cartoon style, animated | `...cartoon style, animated film look` |
| **Comic** | comic book, cel shaded | `...comic book art, cel shaded, bold lines` |
| **Manga** | manga style, black screentone | `...manga style, professional manga artist` |
| **Art Nouveau** | art nouveau, organic lines | `...art nouveau style, elegant curves, floral` |
| **Art Deco** | art deco, geometric, gold | `...art deco style, geometric patterns, gold` |
| **Steampunk** | steampunk, gears, brass | `...steampunk style, brass gears, Victorian` |
| **Cyberpunk** | cyberpunk, neon, futuristic | `...cyberpunk style, neon lights, rain` |

---

## ⚙️ PARÁMETROS Y TÉCNICAS

### Aspect Ratios Recomendados

| Ratio | Dimensiones | Uso |
|-------|-------------|-----|
| 1:1 | 512×512 / 768×768 | Iconos, avatares, arte cuadrado |
| 16:9 | 768×512 | Panoramas, fondos de pantalla |
| 9:16 | 512×768 | Mobile, Stories, retratos |
| 2:3 | 512×768 | Retratos, pósters |
| 3:2 | 768×512 | Paisajes, fotografía |

### Inference Steps (Pasos de Inferencia)

| Pasos | Calidad | Tiempo | Uso Recomendado |
|-------|---------|--------|-----------------|
| 10-15 | Rápido | ~10s | Previews, iteraciones |
| 20-25 | Bueno | ~20s | Uso general |
| 30-35 | Excelente | ~30s | Producción final |
| 40-50 | Máxima | ~45s | Detalle máximo |

### Guidance Scale (Escala de Guía)

| Valor | Efecto |
|-------|--------|
| 5-7 | Más creativo, menos preciso al prompt |
| 7-9 | Balance (recomendado) |
| 10-12 | Muy preciso al prompt, menos creativo |

---

## 🚫 NEGATIVE PROMPTS

Los negative prompts mejoran la calidad evitando elementos no deseados.

### Genéricos (para casi todo)

```
lowres, bad anatomy, bad hands, text, error,
missing fingers, extra digits, fewer digits,
cropped, worst quality, low quality,
normal quality, jpeg artifacts, signature,
watermark, username, blurry, Artist name
```

### Específicos por Estilo

**Para fotorrealismo:**
```
cartoon, anime, painting, drawing, illustration,
2d, digital art, fantasy, artwork
```

**Para anime:**
```
realistic, photorealistic, 3d render,
human, person, photography, live action
```

**Para arte conceptual:**
```
photo, photograph, realistic, simple, basic
```

### Negative Prompts Avanzados

```
nsfw, nude, naked, violence, gore, blood,
disfigured, malformed, amputee, bad art,
deformed, disfigured, ugly, bad anatomy,
extra limbs, missing arms, missing legs,
extra fingers, fewer fingers, malformed hands,
bad anatomy, bad proportions, gross proportions,
missing hands, missing arms, missing legs,
extra arms, extra legs, poorly drawn face,
cloned face, mutated face, bad face,
bad fingers, missing fingers, extra digits,
fewer digits, bad nails, bad teeth
```

---

## 💡 TIPS Y TRUCOS

### 1. Orden de Palabras Importa
Las palabras al inicio tienen más peso. Pon lo más importante primero:

```
❌ A tree in a beautiful forest with sunlight
✅ Beautiful forest with tall trees, sunlight streaming through
```

### 2. Usa Weighting (Importancia)
```
(cat:1.5)  → Cat es 1.5x más importante
(dog:0.8)  → Dog es menos importante
```

### 3. Combina Estilos
```
masterpiece, best quality, 8k, highly detailed,
cinematic lighting, professional photography,
vibrant colors, sharp focus
```

### 4. Describe Materiales
```
shiny metal, matte surface, glass, water,
leather, silk, wood grain, stone texture
```

### 5. Iluminación
```
cinematic lighting, soft diffused light,
dramatic lighting, rim light, backlight,
golden hour, blue hour, studio light,
volumetric lighting, subsurface scattering
```

### 6. Cámara y Lente
```
Canon 5D Mark IV, 85mm lens, f/1.8 aperture,
shallow depth of field, wide angle, macro,
aerial shot, drone shot, bird's eye view
```

---

## 🔗 RECURSOS ÚTILES

### Búsqueda de Prompts
- [PromptHero](https://prompthero.com) - Galería de prompts
- [OpenArt](https://openart.ai) - Prompts y resultados
- [Lexica](https://lexica.art) - Buscador de imágenes IA

### Modelos
- [Hugging Face](https://huggingface.co/models?pipeline_tag=text-to-image) - Repositorio oficial
- [Civitai](https://civitai.com) - Modelos alternativos
- [Stability AI](https://stability.ai) - Modelos oficiales

### Estilos
- [Midjourney Style Library](https://docs.google.com/spreadsheets/d/1J7CggJ8fH9u6w5vM-e7kDK0dBSKNGF3v4ZNsLqT5zJU/) - Estilos
- [PromptDB](https://promptdb.com) - Base de datos de prompts

---

## ⚡ Modelos Z-Image Turbo (MAI - Alibaba DAMO)

Los modelos MAI (ModelScope Alibaba Intelligence) ofrecen inferencia ultrarrápida con excelente calidad.

### Z-Image Turbo

|属性|Valor|
|---|---|
| **ID** | `Tongyi-MAI/Z-Image-Turbo` |
| **Tipo** | DiT (Diffusion Transformer) |
| **Resolución nativa** | 1024×1024 |
| **Pasos de inferencia** | 8 (vs 25-50 de SD) |
| **Velocidad** | ~3-5 segundos en GPU moderna |
| **VRAM mínima** | 6GB |
| **Guidance Scale** | 0.0 (sin CFG) |
| **Dtype** | bfloat16 |

### Características Especiales

- ✅ **Sin CFG**: No necesita guidance scale (establecer a 0)
- ✅ **8 pasos**: Resultados excepcionales en solo 8 iteraciones
- ✅ **1024×1024 nativo**: No necesita upscaling
- ✅ **BF16**: Mejor precisión que FP16 en ciertas GPUs

### Configuración Óptima

```python
from diffusers import ZImagePipeline
import torch

# Cargar con bfloat16
pipe = ZImagePipeline.from_pretrained(
    "Tongyi-MAI/Z-Image-Turbo",
    torch_dtype=torch.bfloat16,
)

pipe.to("cuda")

# Generar (8 pasos, sin CFG)
image = pipe(
    prompt="tu prompt aquí",
    height=1024,
    width=1024,
    num_inference_steps=8,
    guidance_scale=0.0,  # CRÍTICO: debe ser 0
)
```

### Prompts Recomendados para Z-Turbo

```
# Retrato detallado
A beautiful young woman with long flowing hair, natural lighting,
professional photography, 8k, sharp focus, detailed skin texture

# Paisaje épico
Majestic mountain landscape at sunset, golden hour lighting,
crystal clear lake in foreground, dramatic clouds, photography

# Escena urbana
Busy city street at night, neon lights reflecting on wet pavement,
cinematic lighting, people walking, detailed architecture

# Producto
Elegant perfume bottle on marble surface, soft studio lighting,
product photography, 8k, highly detailed, commercial quality
```

### Prompts NO Recomendados

```
# Evitar prompts muy complejos con múltiples objetos
A woman sitting on a chair next to a table with a vase of flowers 
in a room with a window, multiple objects, busy scene
# → Simplificar a: A woman sitting on a chair, indoor setting, soft lighting

# Evitar composiciones muy específicas
A bird flying from left to right at 45 degrees angle toward a tree 
with exactly 3 branches
# → Simplificar a: A bird flying toward a tree, nature scene
```

---

## 🚀 Comparativa de Modelos

| Modelo | Pasos | Tiempo GPU | Resolución | CFG | VRAM |
|--------|-------|------------|------------|-----|------|
| SD 1.5 | 25 | ~15s | 512×512 | 7.5 | 4GB |
| SD 2.1 | 30 | ~20s | 768×768 | 7.5 | 6GB |
| SDXL 1.0 | 30 | ~40s | 1024×1024 | 7.5 | 8GB |
| **Z-Turbo** | 8 | ~5s | 1024×1024 | 0 | 6GB |

---

## 📝 Tips Específicos por Modelo

### Z-Image Turbo
- ⚡ Usa 4-12 pasos (8 es el punto óptimo)
- 🚫 NO uses CFG (guidance_scale = 0)
- 🎯 Prompts más simples funcionan mejor
- 📐 Siempre genera a 1024×1024

### SDXL
- 🌟 Excelente para arte conceptual
- 🎨 Combina con LoRA para estilos específicos
- 💾 Necesita más VRAM (8GB+)

### Realistic Vision
- 📸 Perfecto para fotorrealismo
- 👤 Genial para retratos
- 🎯 Añade "masterpiece, best quality" al final

---

## 📋 CHECKLIST RÁPIDO

```
□ Prompt claro y específico
□ Negative prompts incluidos
□ Estilo artístico definido
□ Calidad: masterpiece, best quality, 8k
□ Iluminación especificada
□ Parámetros: 25-35 pasos, guidance 7-9
□ Aspect ratio correcto para el uso
□ Modelo seleccionado según necesidad
```

---

*Última actualización: 2024*
*Z-Turbo añadido para inferencia ultrarrápida*
*Recuerda: Experimenta y ajusta según el modelo usado*