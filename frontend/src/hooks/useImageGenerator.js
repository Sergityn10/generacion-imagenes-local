import { useState, useEffect, useCallback } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";
const OLLAMA_BASE =
  import.meta.env.VITE_OLLAMA_URL ||
  (import.meta.env.DEV ? "/ollama" : "http://localhost:11434");
const OLLAMA_VISION_MODEL = import.meta.env.VITE_OLLAMA_VISION_MODEL || "llava";
const DEFAULT_DESCRIBE_PROMPT =
  "Describe this image with extreme visual accuracy for recreating it with Stable Diffusion. Include subject, composition, camera angle, lighting, colors, environment, style, mood, details, and any text present.";

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Failed to read file"));
        return;
      }
      const commaIndex = result.indexOf(",");
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.readAsDataURL(file);
  });

const resolveApiUrl = (pathOrUrl) => {
  if (!pathOrUrl) return pathOrUrl;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://"))
    return pathOrUrl;
  return `${API_BASE}${pathOrUrl}`;
};

export function useImageGenerator() {
  const [loading, setLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState(null);
  const [history, setHistory] = useState([]);
  const [models, setModels] = useState([]);
  const [currentModel, setCurrentModel] = useState(null);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ total_generations: 0, by_model: {} });
  const [describeLoading, setDescribeLoading] = useState(false);
  const [description, setDescription] = useState("");
  const [describeError, setDescribeError] = useState(null);
  const [ollamaModelsLoading, setOllamaModelsLoading] = useState(false);
  const [ollamaModels, setOllamaModels] = useState([]);
  const [ollamaModelsError, setOllamaModelsError] = useState(null);

  // Fetch available models
  const fetchModels = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/models`);
      if (response.ok) {
        const data = await response.json();
        setModels(data.models || []);

        // Find loaded model
        const loaded = data.models?.find((m) => m.is_loaded);
        if (loaded) {
          setCurrentModel(loaded);
        }
      }
    } catch (err) {
      console.error("Error fetching models:", err);
    }
  }, []);

  // Fetch history
  const fetchHistory = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/history?limit=100`);
      if (response.ok) {
        const data = await response.json();
        setHistory(
          (data || []).map((item) => ({
            ...item,
            image_url: resolveApiUrl(item.image_url),
          })),
        );
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  }, []);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/stats`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  }, []);

  const fetchOllamaModels = useCallback(async () => {
    setOllamaModelsLoading(true);
    setOllamaModelsError(null);
    try {
      const response = await fetch(`${OLLAMA_BASE}/api/tags`);
      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`Ollama error (${response.status}): ${text}`);
      }
      const data = await response.json();
      setOllamaModels(data.models || []);
    } catch (err) {
      setOllamaModelsError(
        `${err.message}. If this is a CORS error, set VITE_OLLAMA_URL=/ollama and use the Vite dev server proxy.`,
      );
      setOllamaModels([]);
    } finally {
      setOllamaModelsLoading(false);
    }
  }, []);

  // Load a specific model
  const loadModel = async (modelId) => {
    try {
      const response = await fetch(`${API_BASE}/models/${modelId}/load`, {
        method: "POST",
      });
      if (response.ok) {
        const data = await response.json();
        const model = models.find((m) => m.id === modelId);
        setCurrentModel(model);
        return true;
      }
    } catch (err) {
      console.error("Error loading model:", err);
      setError(`Failed to load model: ${err.message}`);
      return false;
    }
  };

  const describeImage = async ({ file, prompt, model } = {}) => {
    if (!file) {
      throw new Error("No image provided");
    }

    setDescribeLoading(true);
    setDescribeError(null);

    try {
      const selectedModel = (model && model.trim()) || OLLAMA_VISION_MODEL;
      const imageB64 = await fileToBase64(file);
      const finalPrompt = (prompt && prompt.trim()) || DEFAULT_DESCRIBE_PROMPT;

      const chatPayload = {
        model: selectedModel,
        messages: [
          {
            role: "user",
            content: finalPrompt,
            images: [imageB64],
          },
        ],
        stream: false,
      };

      const response = await fetch(`${OLLAMA_BASE}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(chatPayload),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new Error(`Ollama error (${response.status}): ${text}`);
      }

      const data = await response.json();
      const text = (data?.message?.content || data?.response || "").trim();
      if (!text) {
        throw new Error("Ollama returned an empty description");
      }

      setDescription(text);
      return { description: text, model: selectedModel };
    } catch (err) {
      setDescribeError(
        `${err.message}. If this is a CORS error, set VITE_OLLAMA_URL=/ollama and use the Vite dev server proxy.`,
      );
      throw err;
    } finally {
      setDescribeLoading(false);
    }
  };

  // Generate image
  const generateImage = async (params) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: params.prompt,
          context_prompt: params.contextPrompt || "",
          aspect_ratio: params.aspectRatio,
          quality_steps: params.qualitySteps,
          guidance_scale:
            params.guidanceScale !== undefined
              ? params.guidanceScale
              : undefined,
          output_format: params.outputFormat,
          model_id: params.modelId || undefined,
          seed: params.seed || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Generation failed");
      }

      const data = await response.json();
      setCurrentImage({
        ...data,
        image_url: resolveApiUrl(data.image_url),
      });

      // Update current model if changed
      const model = models.find((m) => m.id === data.model_id);
      if (model) {
        setCurrentModel(model);
      }

      // Refresh history
      await fetchHistory();
      await fetchStats();

      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete history item
  const deleteItem = async (generationId) => {
    try {
      const response = await fetch(`${API_BASE}/history/${generationId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchHistory();
        await fetchStats();
      }
    } catch (err) {
      console.error("Error deleting item:", err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchModels();
    fetchHistory();
    fetchStats();
    fetchOllamaModels();
  }, [fetchModels, fetchHistory, fetchStats, fetchOllamaModels]);

  return {
    loading,
    currentImage,
    history,
    models,
    currentModel,
    error,
    stats,
    describeLoading,
    description,
    describeError,
    generateImage,
    deleteItem,
    loadModel,
    describeImage,
    ollamaModelsLoading,
    ollamaModels,
    ollamaModelsError,
    refreshHistory: fetchHistory,
    refreshModels: fetchModels,
    refreshOllamaModels: fetchOllamaModels,
  };
}
