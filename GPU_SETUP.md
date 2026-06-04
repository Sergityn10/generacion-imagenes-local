# =============================================================================
# NVIDIA Container Toolkit - GPU Support Setup
# =============================================================================

**PREREQUISITE**: NVIDIA GPU with drivers installed

## Ubuntu 22.04 / Debian

```bash
# Add NVIDIA package repository
distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
curl -s -L https://nvidia.github.io/libnvidia-container/$distribution/libnvidia-container.list | sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | tee /etc/apt/sources.list.d/nvidia-container.list

# Install NVIDIA container toolkit
apt-get update
apt-get install -y nvidia-container-toolkit

# Configure Docker runtime
nvidia-ctk runtime configure --runtime=docker
systemctl restart docker
```

## CentOS / RHEL

```bash
curl -s -L https://nvidia.github.io/libnvidia-container/rhel8/libnvidia-container.repo | tee /etc/yum.repos.d/nvidia-container-toolkit.repo
yum install -y nvidia-container-toolkit
nvidia-ctk runtime configure --runtime=docker
systemctl restart docker
```

## Windows (WSL2 + Docker Desktop)

1. Install NVIDIA drivers for Windows
2. Install WSL2 with Ubuntu 22.04
3. Enable Docker Desktop with WSL2 integration
4. Install NVIDIA Container Toolkit in WSL:
   ```bash
   distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
   curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
   curl -s -L https://nvidia.github.io/libnvidia-container/$distribution/libnvidia-container.list | sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | tee /etc/apt/sources.list.d/nvidia-container.list
   apt-get update
   apt-get install -y nvidia-container-toolkit
   ```

## Verify GPU access in container

```bash
docker run --rm --gpus all nvidia/cuda:12.1.0-runtime-ubuntu22.04 nvidia-smi
```

You should see your GPU listed in the output.

---

## Quick Start

```bash
# Build and run with GPU
docker-compose up --build api

# Run in development mode (hot-reload)
docker-compose up --build api-dev

# View logs
docker-compose logs -f api

# Stop containers
docker-compose down
```

---

## Troubleshooting

### "NVIDIA Container Toolkit not found"

1. Verify installation:
   ```bash
   nvidia-ctk --version
   ```

2. Check Docker runtime:
   ```bash
   docker info | grep nvidia
   ```

3. If not configured, run:
   ```bash
   nvidia-ctk runtime configure --runtime=docker
   systemctl restart docker
   ```

### "GPU not detected"

1. Check NVIDIA driver:
   ```bash
   nvidia-smi
   ```

2. Verify CUDA installation:
   ```bash
   nvcc --version
   ```

3. Check GPU availability:
   ```bash
   docker run --rm --gpus all nvidia/cuda:12.1.0-runtime-ubuntu22.04 nvidia-smi
   ```

### "CUDA out of memory"

- Reduce batch size or inference steps
- Close other GPU processes:
  ```bash
  nvidia-smi
  nvidia-smi --id=0 --reset
  ```

---

## CPU-only fallback

If you don't have an NVIDIA GPU, the container will automatically use CPU mode:

```bash
# Edit docker-compose.yml and remove GPU configuration
# The container will run slower but will work

docker-compose up --build api
```

However, running Stable Diffusion on CPU is very slow (minutes per image) and requires 16GB+ RAM.