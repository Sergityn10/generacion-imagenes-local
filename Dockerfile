# =============================================================================
# Image Generation API v2.0 - Dockerfile
# GPU-enabled container with multi-model support
# =============================================================================

# Base image with CUDA support
FROM nvidia/cuda:12.1.0-runtime-ubuntu22.04

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV DEBIAN_FRONTEND=noninteractive
ENV HF_HOME=/app/.cache/huggingface
ENV DB_PATH=/data/image_history.db

# Install system dependencies
RUN apt-get update && apt-get install -y \
    python3.10 \
    python3-pip \
    python-is-python3 \
    python3.10-venv \
    libgl1-mesa-glx \
    libglib2.0-0 \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy requirements first (for caching)
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY backend/ ./backend/
COPY scripts/ ./scripts/

# Create directories with proper permissions
RUN mkdir -p /app/backend/static/images && \
    mkdir -p /app/.cache/huggingface && \
    mkdir -p /data && \
    chmod -R 777 /app/.cache/huggingface /data

# Create non-root user
RUN useradd -m -u 1000 appuser

# Set ownership for app directory
RUN chown -R appuser:appuser /app

# Ensure data directory is writable
RUN chmod -R 777 /data

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8000/ || exit 1

# Entrypoint script handles model loading and permissions
ENTRYPOINT ["bash", "scripts/entrypoint.sh"]