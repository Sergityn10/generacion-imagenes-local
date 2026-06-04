# 🎨 Generador de Imágenes AI - Guía de Instalación

Una aplicación web completa para generación de imágenes usando Stable Diffusion, ejecutándose 100% en local.

---

## 📋 Requisitos Previos

### Hardware Recomendado
- **GPU**: NVIDIA con al menos 6GB de VRAM (RTX 3060 o superior)
- **RAM**: 16GB mínimo (32GB recomendado)
- **Espacio en disco**: 30GB mínimo para el modelo

### Software Necesario
- **Docker** + **NVIDIA Container Toolkit** (para GPU)
- **Docker Compose** v2+
- **Python 3.10+** (para desarrollo local sin Docker)
- **Node.js 18+** (para desarrollo local sin Docker)

---

## 🚀 Instalación Rápida con Docker (Recomendado)

### Paso 1: Configurar NVIDIA GPU Support

```bash
# Verificar que NVIDIA Container Toolkit esté instalado
docker run --rm --gpus all nvidia/cuda:12.1.0-runtime-ubuntu22.04 nvidia-smi
```

Si no tienes NVIDIA Container Toolkit instalado, consulta [GPU_SETUP.md](./GPU_SETUP.md)

### Paso 2: Ejecutar con Docker

```bash
# En la carpeta raíz del proyecto

# Production mode
docker-compose up --build api

# Development mode (con hot-reload)
docker-compose up --build api-dev
```

### Paso 3: Ejecutar el Frontend

```bash
# Nueva terminal
cd frontend
npm install
npm run dev
```

### Paso 4: Abrir en el Navegador

```
http://localhost:5173
```

---

## 🖥️ Instalación Local (Sin Docker)

### Paso 1: Backend (Python/FastAPI)

```bash
cd backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

pip install -r ../requirements.txt
python main.py
```

### Paso 2: Frontend (React/Vite)

```bash
cd frontend
npm install
npm run dev
```

---

## 📖 Comandos Docker

```bash
# Build de la imagen
docker-compose build api

# Ejecutar en foreground (ver logs)
docker-compose up api

# Ejecutar en background
docker-compose up -d api

# Ver logs
docker-compose logs -f api

# Detener contenedores
docker-compose down

# Reiniciar
docker-compose restart api

# Actualizar modelo
docker exec image-generator-api bash /app/scripts/download_model.sh

# Verificar estado del modelo
docker exec image-generator-api bash /app/scripts/manage_model.sh status
```

---

## 🔧 API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Estado del servidor |
| POST | `/generate` | Generar nueva imagen |
| GET | `/history` | Obtener historial |
| DELETE | `/history/{id}` | Eliminar generación |
| GET | `/stats` | Estadísticas |

---

## 📁 Estructura del Proyecto

```
GEneracion-imagenes/
├── Dockerfile               # Imagen para producción
├── Dockerfile.dev           # Imagen con hot-reload
├── docker-compose.yml       # Orquestación de contenedores
├── GPU_SETUP.md             # Guía de configuración NVIDIA
├── requirements.txt         # Dependencias Python
│
├── backend/
│   ├── main.py              # API FastAPI
│   ├── static/
│   │   └── images/          # Imágenes generadas
│   └── image_history.db     # Base de datos SQLite
│
├── frontend/
│   └── src/
│       ├── App.jsx          # Componente principal
│       └── hooks/
│           └── useImageGenerator.js
│
└── scripts/
    ├── entrypoint.sh        # Punto de entrada producción
    ├── entrypoint-dev.sh    # Punto de entrada desarrollo
    ├── download_model.sh    # Descargar modelo
    └── manage_model.sh       # Gestionar modelo
```

---

## 🔧 Gestión del Modelo

```bash
# Verificar estado del modelo
docker exec image-generator-api bash /app/scripts/manage_model.sh status

# Descargar/actualizar modelo
docker exec image-generator-api bash /app/scripts/download_model.sh

# Verificar integridad del modelo
docker exec image-generator-api bash /app/scripts/manage_model.sh verify

# Limpiar caché del modelo
docker exec image-generator-api bash /app/scripts/manage_model.sh clean

# Ver información del modelo
docker exec image-generator-api bash /app/scripts/manage_model.sh info
```

---

## 🧹 Solución de Problemas

### "NVIDIA Container Toolkit not found"
Ver [GPU_SETUP.md](./GPU_SETUP.md) para instrucciones de instalación.

### "CUDA out of memory"
- Reduce los pasos de inferencia (10-15)
- Usa una resolución menor
- Cierra otras aplicaciones que usen la GPU

### Verificar GPU en contenedor
```bash
docker run --rm --gpus all nvidia/cuda:12.1.0-runtime-ubuntu22.04 nvidia-smi
```

---

## ⚡ Optimizaciones

### Memoria GPU
El contenedor está configurado para usar hasta toda la VRAM disponible. Para limitar:
```yaml
# En docker-compose.yml
environment:
  - CUDA_VISIBLE_DEVICES=0  # Usar solo GPU 0
  - PYTORCH_CUDA_ALLOC_CONF=max_split_size_mb:512
```

### Modelo en CPU
Si no tienes GPU, el contenedor usará CPU automáticamente (lento):
```bash
docker-compose up api
```

---

¡Listo! Si tienes alguna pregunta, no dudes en consultarme. 🎨