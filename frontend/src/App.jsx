import { useState, useEffect } from "react";
import {
  Sparkles,
  Download,
  Trash2,
  Image,
  History,
  AlertCircle,
  Grid,
  X,
  Maximize2,
  Copy,
  Cpu,
  Zap,
  ChevronDown,
} from "lucide-react";
import { useImageGenerator } from "./hooks/useImageGenerator";

function App() {
  const {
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
    ollamaModelsLoading,
    ollamaModels,
    ollamaModelsError,
    generateImage,
    deleteItem,
    loadModel,
    describeImage,
    refreshOllamaModels,
  } = useImageGenerator();

  const [formData, setFormData] = useState({
    prompt: "",
    contextPrompt: "",
    aspectRatio: "1:1",
    qualitySteps: 25,
    guidanceScale: 7.5,
    outputFormat: "PNG",
    modelId: null,
  });

  const [activeTab, setActiveTab] = useState("generate");
  const [selectedImage, setSelectedImage] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [referenceImageFile, setReferenceImageFile] = useState(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState(null);
  const [referenceModel, setReferenceModel] = useState("");
  const [referencePrompt, setReferencePrompt] = useState("");

  // Set default model from loaded one
  useEffect(() => {
    if (currentModel && !formData.modelId) {
      setFormData((prev) => ({ ...prev, modelId: currentModel.id }));
    }
  }, [currentModel]);

  useEffect(() => {
    if (!referenceImageFile) {
      setReferenceImagePreview(null);
      return;
    }

    const url = URL.createObjectURL(referenceImageFile);
    setReferenceImagePreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [referenceImageFile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.prompt.trim()) return;

    try {
      await generateImage(formData);
    } catch (err) {
      // Error handled in hook
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleModelChange = async (modelId) => {
    if (modelId === currentModel?.id) {
      setModelDropdownOpen(false);
      return;
    }

    setLoadingModel(true);
    setFormData((prev) => ({ ...prev, modelId }));
    setModelDropdownOpen(false);

    // Update default quality steps based on model
    const selectedModel = models.find((m) => m.id === modelId);
    if (selectedModel?.default_params?.num_inference_steps) {
      setFormData((prev) => ({
        ...prev,
        modelId,
        qualitySteps: selectedModel.default_params.num_inference_steps,
        guidanceScale: selectedModel.default_params.guidance_scale || 7.5,
      }));
    }

    const success = await loadModel(modelId);
    setLoadingModel(false);

    if (!success) {
      // Revert to previous model
      setFormData((prev) => ({ ...prev, modelId: currentModel?.id }));
    }
  };

  const downloadImage = (imageUrl, filename) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = filename || "generated-image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyPrompt = (item) => {
    navigator.clipboard.writeText(item.prompt);
    setCopiedId(item.generation_id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyText = async (text) => {
    await navigator.clipboard.writeText(text);
    setCopiedId("description");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDescribeSubmit = async (e) => {
    e.preventDefault();
    if (!referenceImageFile) return;

    try {
      await describeImage({
        file: referenceImageFile,
        prompt: referencePrompt,
        model: referenceModel,
      });
    } catch (err) {
      // Error handled in hook
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getModelBadge = (modelId) => {
    const badges = {
      "z-turbo": { icon: Zap, color: "bg-yellow-500", text: "Turbo" },
      "sdxl-1.0": { icon: Cpu, color: "bg-purple-500", text: "SDXL" },
      "sd-1.5": { icon: Cpu, color: "bg-blue-500", text: "SD" },
    };
    return (
      badges[modelId] || { icon: Cpu, color: "bg-gray-500", text: modelId }
    );
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                Generador de Imágenes AI
              </h1>
              <p className="text-sm text-gray-400">Multi-Model • 100% Local</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setActiveTab("generate")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === "generate"
                    ? "bg-primary-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Generar
              </button>
              <button
                onClick={() => setActiveTab("describe")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === "describe"
                    ? "bg-primary-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Describir
              </button>
              <button
                onClick={() => setActiveTab("gallery")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                  activeTab === "gallery"
                    ? "bg-primary-500 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Grid className="w-4 h-4" />
                Galería ({history.length})
              </button>
            </div>

            <div className="text-right border-l border-gray-600 pl-4">
              <p className="text-2xl font-bold text-primary-400">
                {stats.total_generations}
              </p>
              <p className="text-xs text-gray-400">generaciones</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        {/* Generate Tab */}
        {activeTab === "generate" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-180px)]">
            {/* Left Panel - Controls */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 overflow-y-auto">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Image className="w-5 h-5 text-primary-400" />
                Configuración
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Model Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Modelo
                    {loadingModel && (
                      <span className="ml-2 text-primary-400">
                        (Cambiando...)
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
                      className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white flex items-center justify-between hover:bg-gray-600 transition-colors"
                      disabled={loadingModel}
                    >
                      <div className="flex items-center gap-3">
                        {currentModel && (
                          <div
                            className={`w-2 h-2 rounded-full ${
                              currentModel.id === "z-turbo"
                                ? "bg-yellow-500"
                                : currentModel.id === "sdxl-1.0"
                                  ? "bg-purple-500"
                                  : "bg-blue-500"
                            }`}
                          />
                        )}
                        <span>
                          {currentModel?.name || "Seleccionar modelo"}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 transition-transform ${modelDropdownOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {modelDropdownOpen && (
                      <div className="absolute z-10 w-full mt-2 bg-gray-700 border border-gray-600 rounded-lg shadow-xl max-h-80 overflow-y-auto">
                        {models.map((model) => (
                          <button
                            key={model.id}
                            type="button"
                            onClick={() => handleModelChange(model.id)}
                            className={`w-full px-4 py-3 text-left hover:bg-gray-600 transition-colors flex items-center justify-between ${
                              model.id === currentModel?.id ? "bg-gray-600" : ""
                            }`}
                          >
                            <div>
                              <p className="text-white font-medium">
                                {model.name}
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {model.description}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {model.id === "z-turbo" && (
                                <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded">
                                  Turbo
                                </span>
                              )}
                              {model.id === "sdxl-1.0" && (
                                <span className="px-2 py-1 bg-purple-500/20 text-purple-400 text-xs rounded">
                                  SDXL
                                </span>
                              )}
                              {model.is_loaded && (
                                <span
                                  className="w-2 h-2 rounded-full bg-green-500"
                                  title="Cargado"
                                />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Main Prompt */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Prompt Principal
                  </label>
                  <textarea
                    value={formData.prompt}
                    onChange={(e) =>
                      handleInputChange("prompt", e.target.value)
                    }
                    placeholder="Ej: A majestic lion in golden savanna at sunset, cinematic lighting..."
                    className="w-full h-32 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    required
                  />
                </div>

                {/* Context Prompt */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Context Prompt / Estilo
                  </label>
                  <textarea
                    value={formData.contextPrompt}
                    onChange={(e) =>
                      handleInputChange("contextPrompt", e.target.value)
                    }
                    placeholder="Ej: professional photography, 8k, highly detailed, photorealistic..."
                    className="w-full h-24 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                </div>

                {/* Aspect Ratio */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Relación de Aspecto
                  </label>
                  <select
                    value={formData.aspectRatio}
                    onChange={(e) =>
                      handleInputChange("aspectRatio", e.target.value)
                    }
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="1:1">1:1 (512×512) - Cuadrado</option>
                    <option value="16:9">16:9 (768×512) - Horizontal</option>
                    <option value="9:16">9:16 (512×768) - Vertical</option>
                    <option value="4:3">4:3 (512×384) - Clásico</option>
                    <option value="3:4">3:4 (384×512) - Retrato</option>
                    {(formData.modelId === "sdxl-1.0" ||
                      formData.modelId === "z-turbo") && (
                      <>
                        <option value="1:1_hd">
                          1:1 (1024×1024) - HD Cuadrado
                        </option>
                        <option value="16:9_hd">
                          16:9 (1344×768) - HD Horizontal
                        </option>
                        <option value="9:16_hd">
                          9:16 (768×1344) - HD Vertical
                        </option>
                      </>
                    )}
                  </select>
                </div>

                {/* Quality Steps */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pasos de Inferencia:{" "}
                    <span className="text-primary-400 font-bold">
                      {formData.qualitySteps}
                    </span>
                    {formData.modelId === "z-turbo" && (
                      <span className="ml-2 text-xs text-yellow-400">
                        (Optimizado para 8 pasos)
                      </span>
                    )}
                  </label>
                  <input
                    type="range"
                    min={formData.modelId === "z-turbo" ? 4 : 10}
                    max={formData.modelId === "z-turbo" ? 12 : 50}
                    value={formData.qualitySteps}
                    onChange={(e) =>
                      handleInputChange(
                        "qualitySteps",
                        parseInt(e.target.value),
                      )
                    }
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>
                      {formData.modelId === "z-turbo"
                        ? "4 (Ultra)"
                        : "10 (Rápido)"}
                    </span>
                    <span>30</span>
                    <span>
                      {formData.modelId === "z-turbo"
                        ? "12 (Max)"
                        : "50 (Calidad)"}
                    </span>
                  </div>
                </div>

                {/* Guidance Scale (hidden for Z-Turbo) */}
                {formData.modelId !== "z-turbo" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Guidance Scale (CFG):{" "}
                      <span className="text-primary-400 font-bold">
                        {formData.guidanceScale}
                      </span>
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="15"
                      step="0.5"
                      value={formData.guidanceScale}
                      onChange={(e) =>
                        handleInputChange(
                          "guidanceScale",
                          parseFloat(e.target.value),
                        )
                      }
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>1 (Creativo)</span>
                      <span>7.5 (Balance)</span>
                      <span>15 (Estricto)</span>
                    </div>
                  </div>
                )}

                {/* Output Format */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Formato de Salida
                  </label>
                  <select
                    value={formData.outputFormat}
                    onChange={(e) =>
                      handleInputChange("outputFormat", e.target.value)
                    }
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="PNG">PNG (Sin pérdida)</option>
                    <option value="JPEG">JPEG (Optimizado)</option>
                    <option value="WEBP">WEBP (Moderno)</option>
                  </select>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || !formData.prompt.trim() || loadingModel}
                  className="w-full py-4 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25 disabled:shadow-none"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generando con {currentModel?.name || "modelo"}...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generar Imagen
                    </>
                  )}
                </button>

                {/* Error Message */}
                {error && (
                  <div className="flex items-center gap-2 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-300">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}
              </form>
            </div>

            {/* Right Panel - Results */}
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 overflow-hidden flex flex-col">
              {/* Current Image */}
              <div className="flex-1 mb-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Image className="w-5 h-5 text-primary-400" />
                  Imagen Generada
                  {currentImage && currentImage.model_name && (
                    <span
                      className={`ml-2 px-2 py-1 text-xs rounded ${
                        currentImage.model_id === "z-turbo"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : currentImage.model_id === "sdxl-1.0"
                            ? "bg-purple-500/20 text-purple-400"
                            : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {currentImage.model_name}
                    </span>
                  )}
                </h2>

                <div className="bg-gray-700 rounded-lg h-64 flex items-center justify-center overflow-hidden">
                  {currentImage ? (
                    <div className="relative group animate-fade-in w-full h-full flex items-center justify-center">
                      <img
                        src={currentImage.image_url}
                        alt="Generated"
                        className="max-h-60 object-contain rounded-lg cursor-pointer"
                        onClick={() => setSelectedImage(currentImage)}
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 rounded-lg">
                        <button
                          onClick={() => setSelectedImage(currentImage)}
                          className="p-2 bg-primary-500 hover:bg-primary-600 rounded-lg text-white"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            downloadImage(
                              currentImage.image_url,
                              `generated-${currentImage.generation_id}.png`,
                            )
                          }
                          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg flex items-center gap-2 text-sm"
                        >
                          <Download className="w-4 h-4" />
                          Descargar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-400">
                      <Image className="w-16 h-16 mx-auto mb-3 opacity-30" />
                      <p>Sin imagen generada</p>
                      <p className="text-sm mt-1">
                        Ingresa un prompt y genera tu primera imagen
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* History Gallery Mini */}
              <div className="flex-shrink-0">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <History className="w-5 h-5 text-primary-400" />
                  Recientes ({Math.min(history.length, 8)})
                </h2>

                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1">
                  {history.length === 0 ? (
                    <p className="col-span-4 text-center text-gray-400 py-8 text-sm">
                      Sin generaciones previas
                    </p>
                  ) : (
                    history.slice(0, 8).map((item) => (
                      <div
                        key={item.generation_id}
                        className="relative group aspect-square bg-gray-700 rounded-lg overflow-hidden cursor-pointer"
                        onClick={() => setSelectedImage(item)}
                      >
                        <img
                          src={item.image_url}
                          alt={item.prompt}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Download className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {history.length > 8 && (
                  <button
                    onClick={() => setActiveTab("gallery")}
                    className="mt-3 w-full py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm transition-colors"
                  >
                    Ver todas las {history.length} imágenes →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Gallery Tab */}
        {activeTab === "gallery" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">
                Galería de Imágenes
              </h2>
              <p className="text-gray-400">
                {history.length} imágenes generadas
              </p>
            </div>

            {history.length === 0 ? (
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-12 text-center">
                <Grid className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                <p className="text-xl text-gray-400 mb-2">
                  No hay imágenes aún
                </p>
                <p className="text-gray-500">
                  Genera tu primera imagen para verla aquí
                </p>
                <button
                  onClick={() => setActiveTab("generate")}
                  className="mt-4 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-medium transition-colors"
                >
                  Ir a Generar
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {history.map((item) => (
                  <div
                    key={item.generation_id}
                    className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-primary-500 transition-colors group"
                  >
                    {/* Image */}
                    <div
                      className="relative aspect-square bg-gray-700 cursor-pointer"
                      onClick={() => setSelectedImage(item)}
                    >
                      <img
                        src={item.image_url}
                        alt={item.prompt}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                        <Maximize2 className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {/* Model badge */}
                      <div
                        className={`absolute top-2 left-2 px-2 py-1 text-xs rounded ${
                          item.model_id === "z-turbo"
                            ? "bg-yellow-500/80 text-yellow-100"
                            : item.model_id === "sdxl-1.0"
                              ? "bg-purple-500/80 text-purple-100"
                              : "bg-blue-500/80 text-blue-100"
                        }`}
                      >
                        {item.model_name}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <p
                        className="text-sm text-gray-300 line-clamp-2 mb-2"
                        title={item.prompt}
                      >
                        {item.prompt}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span>
                          {item.width}×{item.height}
                        </span>
                        <span>{item.quality_steps} pasos</span>
                        <span>{item.output_format}</span>
                      </div>
                      <p className="text-xs text-gray-600 mb-3">
                        {formatDate(item.created_at)}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyPrompt(item)}
                          className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-xs flex items-center justify-center gap-1 transition-colors"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedId === item.generation_id
                            ? "¡Copiado!"
                            : "Copiar"}
                        </button>
                        <button
                          onClick={() =>
                            downloadImage(
                              item.image_url,
                              `gallery-${item.generation_id}.png`,
                            )
                          }
                          className="flex-1 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-xs flex items-center justify-center gap-1 transition-colors"
                        >
                          <Download className="w-3 h-3" />
                          Descargar
                        </button>
                        <button
                          onClick={() => deleteItem(item.generation_id)}
                          className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "describe" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Image className="w-5 h-5 text-primary-400" />
                Describir Imagen (Ollama)
              </h2>

              <form onSubmit={handleDescribeSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Imagen de referencia
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setReferenceImageFile(e.target.files?.[0] || null)
                    }
                    className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-700 file:text-gray-200 hover:file:bg-gray-600"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Modelo multimodal (Ollama)
                    </label>
                    <button
                      type="button"
                      onClick={refreshOllamaModels}
                      className="text-xs text-primary-400 hover:text-primary-300"
                      disabled={ollamaModelsLoading}
                    >
                      {ollamaModelsLoading ? "Cargando…" : "Recargar"}
                    </button>
                  </div>
                  <select
                    value={referenceModel}
                    onChange={(e) => setReferenceModel(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">(Automático)</option>
                    {(ollamaModels || []).map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  {ollamaModelsError && (
                    <p className="text-xs text-red-300 mt-2">
                      {ollamaModelsError}
                    </p>
                  )}
                  {!ollamaModelsError && (ollamaModels || []).length === 0 && (
                    <p className="text-xs text-gray-500 mt-2">
                      No se detectaron modelos en Ollama. Descarga uno (ej:
                      <code>ollama pull llava</code>) y pulsa “Recargar”.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Instrucciones (opcional)
                  </label>
                  <textarea
                    value={referencePrompt}
                    onChange={(e) => setReferencePrompt(e.target.value)}
                    placeholder="Ej: Describe la imagen para recrearla con IA: sujeto, estilo, iluminación, cámara, colores, fondo..."
                    className="w-full h-28 px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!referenceImageFile || describeLoading}
                  className="w-full py-4 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25 disabled:shadow-none"
                >
                  {describeLoading
                    ? "Analizando imagen…"
                    : "Generar descripción"}
                </button>

                {describeError && (
                  <div className="flex items-center gap-2 p-4 bg-red-900/30 border border-red-700 rounded-lg text-red-300">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm">{describeError}</p>
                  </div>
                )}
              </form>
            </div>

            <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 overflow-hidden flex flex-col">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <History className="w-5 h-5 text-primary-400" />
                Resultado
              </h2>

              {referenceImagePreview ? (
                <div className="bg-gray-700 rounded-lg h-64 flex items-center justify-center overflow-hidden mb-4">
                  <img
                    src={referenceImagePreview}
                    alt="Reference"
                    className="max-h-60 object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="bg-gray-700 rounded-lg h-64 flex items-center justify-center overflow-hidden mb-4">
                  <div className="text-center text-gray-400">
                    <Image className="w-16 h-16 mx-auto mb-3 opacity-30" />
                    <p>Sube una imagen para describirla</p>
                  </div>
                </div>
              )}

              <div className="flex-1 flex flex-col">
                <div className="bg-gray-900/40 border border-gray-700 rounded-lg p-4 flex-1 overflow-y-auto">
                  <p className="text-sm text-gray-200 whitespace-pre-wrap">
                    {description || "Aquí aparecerá la descripción generada."}
                  </p>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(description)}
                    disabled={!description}
                    className="flex-1 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-700/50 text-gray-300 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    {copiedId === "description" ? "¡Copiado!" : "Copiar"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, prompt: description }))
                    }
                    disabled={!description}
                    className="flex-1 py-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-700/50 text-white rounded-lg text-sm transition-colors"
                  >
                    Usar como Prompt
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-gray-800 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-2 bg-gray-700/80 hover:bg-gray-600 text-white rounded-lg z-10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image */}
            <img
              src={selectedImage.image_url}
              alt={selectedImage.prompt}
              className="w-full max-h-[70vh] object-contain bg-gray-900"
            />

            {/* Info bar */}
            <div className="p-6 bg-gray-800 border-t border-gray-700">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-white font-medium">{selectedImage.prompt}</p>
              </div>
              {selectedImage.context_prompt && (
                <p className="text-gray-400 text-sm mb-3">
                  Estilo: {selectedImage.context_prompt}
                </p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
                    {selectedImage.model_name}
                  </span>
                  <span>
                    {selectedImage.width}×{selectedImage.height}
                  </span>
                  <span>{selectedImage.aspect_ratio}</span>
                  <span>{selectedImage.quality_steps} pasos</span>
                  <span>CFG: {selectedImage.guidance_scale}</span>
                  <span>{selectedImage.output_format}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyPrompt(selectedImage)}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm flex items-center gap-2 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    {copiedId === selectedImage.generation_id
                      ? "¡Copiado!"
                      : "Copiar Prompt"}
                  </button>
                  <button
                    onClick={() =>
                      downloadImage(
                        selectedImage.image_url,
                        `image-${selectedImage.generation_id}.png`,
                      )
                    }
                    className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Descargar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
