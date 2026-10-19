"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { 
  X, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  RefreshCw, 
  Check, 
  Crop, 
  Sparkles, 
  Loader2,
  AlertTriangle
} from "lucide-react";
import { Button } from "./Button";

export interface ImageCropperModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string | null;
  type: "avatar" | "logo";
  onCropSave: (croppedDataUrl: string, croppedBlob: Blob) => Promise<void> | void;
}

type AspectRatioOption = "1:1" | "free" | "3:1" | "16:9" | "original";

export function ImageCropperModal({
  isOpen,
  onClose,
  imageSrc,
  type,
  onCropSave,
}: ImageCropperModalProps) {
  // Image element & dimensions
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  // Transform states
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // in degrees: 0, 90, 180, 270
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>(
    type === "avatar" ? "1:1" : "3:1"
  );
  const [saving, setSaving] = useState(false);

  // Drag interaction refs
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Load image safely using local blob URL / proxy when imageSrc changes
  useEffect(() => {
    if (!imageSrc || !isOpen) {
      setImageObj(null);
      setIsImageLoaded(false);
      setIsLoading(false);
      setLoadError(null);
      return;
    }

    let isCancelled = false;
    let localBlobUrl: string | null = null;

    async function prepareAndLoadImage() {
      setIsLoading(true);
      setLoadError(null);
      setIsImageLoaded(false);

      try {
        let finalSrc = imageSrc!;

        // Перевіряємо, чи це віддалений URL або ключ сховища S3/R2
        const isRemote =
          finalSrc.startsWith("http://") ||
          finalSrc.startsWith("https://") ||
          finalSrc.startsWith("branding/") ||
          finalSrc.startsWith("galleries/");

        if (isRemote) {
          // Завантажуємо через захищений proxy бекенду для уникнення CORS-блокування
          // та запобігання "Tainted canvas may not be exported"
          const proxyUrl = `/api/admin/proxy-image?url=${encodeURIComponent(finalSrc)}`;
          try {
            const res = await fetch(proxyUrl);
            if (!res.ok) {
              const errJson = await res.json().catch(() => null);
              throw new Error(errJson?.error || `Помилка завантаження файлу (${res.status})`);
            }
            const blob = await res.blob();
            localBlobUrl = URL.createObjectURL(blob);
            finalSrc = localBlobUrl;
          } catch (proxyErr) {
            console.warn("Proxy loading encountered issue, trying direct fetch...", proxyErr);
            if (finalSrc.startsWith("http")) {
              try {
                const directRes = await fetch(finalSrc, { mode: "cors" });
                if (directRes.ok) {
                  const directBlob = await directRes.blob();
                  localBlobUrl = URL.createObjectURL(directBlob);
                  finalSrc = localBlobUrl;
                }
              } catch {
                // Fallback to direct src if blob creation fails
              }
            }
          }
        }

        if (isCancelled) return;

        const img = new Image();
        if (!finalSrc.startsWith("blob:") && !finalSrc.startsWith("data:")) {
          img.crossOrigin = "anonymous";
        }

        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Не вдалося завантажити зображення для кадрування"));
          img.src = finalSrc;
        });

        if (isCancelled) return;

        setImageObj(img);
        setIsImageLoaded(true);
        setIsLoading(false);

        // Reset transforms
        setZoom(1);
        setRotation(0);
        setPan({ x: 0, y: 0 });
        setAspectRatio(type === "avatar" ? "1:1" : "3:1");
      } catch (err: any) {
        if (isCancelled) return;
        console.error("ImageCropperModal load error:", err);
        setLoadError(err?.message || "Помилка завантаження зображення");
        setIsLoading(false);
      }
    }

    prepareAndLoadImage();

    return () => {
      isCancelled = true;
      if (localBlobUrl) {
        URL.revokeObjectURL(localBlobUrl);
      }
    };
  }, [imageSrc, isOpen, type, loadAttempt]);

  // Handle Pan Drag
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - lastMousePosRef.current.x;
    const deltaY = e.clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    setPan((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  // Touch Support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      lastMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - lastMousePosRef.current.x;
    const deltaY = e.touches[0].clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setPan((prev) => ({ x: prev.x + deltaX, y: prev.y + deltaY }));
  }, []);

  const handleTouchEnd = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isOpen, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  // Handle Zoom Wheel
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((z) => Math.min(Math.max(0.5, z + factor), 4));
  };

  const handleRotate = (dir: 1 | -1 = 1) => {
    setRotation((r) => (r + dir * 90 + 360) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  // Crop Box Dimensions in Viewport
  const getCropDimensions = () => {
    if (type === "avatar") {
      return { width: 280, height: 280, borderRadius: "50%" };
    }
    switch (aspectRatio) {
      case "1:1":
        return { width: 300, height: 300, borderRadius: "16px" };
      case "3:1":
        return { width: 390, height: 130, borderRadius: "16px" };
      case "16:9":
        return { width: 384, height: 216, borderRadius: "16px" };
      case "original":
        if (imageObj) {
          const natW = imageObj.naturalWidth || imageObj.width || 1;
          const natH = imageObj.naturalHeight || imageObj.height || 1;
          const ratio = natW / natH;
          const w = Math.min(380, Math.max(160, 240 * ratio));
          const h = w / ratio;
          return { width: Math.round(w), height: Math.round(h), borderRadius: "16px" };
        }
        return { width: 360, height: 200, borderRadius: "16px" };
      case "free":
      default:
        return { width: 360, height: 220, borderRadius: "16px" };
    }
  };

  const cropDim = getCropDimensions();

  // Обчислення базового масштабу, щоб зображення ідеально заповнювало вікно кадрування
  const natW = imageObj?.naturalWidth || imageObj?.width || 1;
  const natH = imageObj?.naturalHeight || imageObj?.height || 1;
  const baseScale = imageObj
    ? Math.max(cropDim.width / natW, cropDim.height / natH)
    : 1;

  const displayWidth = Math.round(natW * baseScale);
  const displayHeight = Math.round(natH * baseScale);

  // Final Output Crop generation
  const handleSaveCrop = async () => {
    if (!imageObj) return;
    setSaving(true);

    try {
      const outputCanvas = document.createElement("canvas");
      const ctx = outputCanvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize 2D context");

      // Define target output size based on type
      let targetWidth = 512;
      let targetHeight = 512;

      if (type === "avatar") {
        targetWidth = 512;
        targetHeight = 512;
      } else {
        const ratio = cropDim.width / cropDim.height;
        targetWidth = Math.min(800, Math.round(400 * ratio));
        targetHeight = Math.round(targetWidth / ratio);
      }

      outputCanvas.width = targetWidth;
      outputCanvas.height = targetHeight;

      // Enable high quality bicubic interpolation
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Clear with transparent background
      ctx.clearRect(0, 0, targetWidth, targetHeight);

      // Save context for transform
      ctx.save();

      // Translate to center of output canvas
      ctx.translate(targetWidth / 2, targetHeight / 2);

      // Scale ratio between crop viewport and target output
      const scaleToOutput = targetWidth / cropDim.width;

      // Apply Pan (scaled to target canvas)
      ctx.translate(pan.x * scaleToOutput, pan.y * scaleToOutput);

      // Apply Rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply Zoom with baseScale to guarantee 100% pixel matching with preview
      const totalCanvasScale = zoom * scaleToOutput * baseScale;
      ctx.scale(totalCanvasScale, totalCanvasScale);

      // Draw original image centered
      ctx.drawImage(
        imageObj,
        -natW / 2,
        -natH / 2,
        natW,
        natH
      );

      ctx.restore();

      // Export format: WebP for avatar, PNG for logo (to preserve transparency)
      const exportMime = type === "avatar" ? "image/webp" : "image/png";
      const exportQuality = type === "avatar" ? 0.9 : 1.0;

      const blob = await new Promise<Blob>((resolve, reject) => {
        outputCanvas.toBlob(
          (b) => {
            if (b) resolve(b);
            else reject(new Error("Помилка генерації зображення"));
          },
          exportMime,
          exportQuality
        );
      });

      const dataUrl = outputCanvas.toDataURL(exportMime, exportQuality);
      await onCropSave(dataUrl, blob);
      onClose();
    } catch (err) {
      console.error("Crop error:", err);
      alert("Не вдалося обрізати зображення");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2600] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white border border-[#E8DCD5] rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8DCD5] bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 flex items-center justify-center text-[#5C1D2E]">
              <Crop className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-[#1C1317]">
                {type === "avatar" ? "Кадрування аватара" : "Налаштування логотипу"}
              </h2>
              <p className="text-[11px] text-[#5C4E55]">
                {type === "avatar" 
                  ? "Перетягуйте та масштабуйте фото для ідеального круглого аватара" 
                  : "Підготуйте логотип для клієнтських галерей та водяних знаків"}
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#7A6B72] hover:text-[#1C1317] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Viewport Area */}
        <div 
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onWheel={handleWheel}
          className="relative w-full h-[360px] sm:h-[420px] bg-[#140F11] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing select-none"
        >
          {/* Subtle Grid backdrop */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Loading Indicator */}
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#140F11]/90 z-20 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-white" />
              <span className="text-xs text-white/90 font-medium">Завантаження зображення...</span>
            </div>
          )}

          {/* Error State */}
          {loadError && !isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#140F11]/95 z-20 gap-3 p-6 text-center">
              <AlertTriangle className="w-8 h-8 text-amber-400" />
              <p className="text-sm text-white/95 max-w-sm">{loadError}</p>
              <button
                type="button"
                onClick={() => setLoadAttempt((c) => c + 1)}
                className="mt-2 px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Спробувати знову
              </button>
            </div>
          )}

          {/* Movable & Transformable Image */}
          {isImageLoaded && imageObj && (
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg) scale(${zoom})`,
                transformOrigin: "center center",
                transition: isDraggingRef.current ? "none" : "transform 0.1s ease-out",
              }}
              className="pointer-events-none will-change-transform"
            >
              <img
                src={imageObj.src}
                alt="Source preview"
                className="max-w-none select-none pointer-events-none"
                style={{
                  width: `${displayWidth}px`,
                  height: `${displayHeight}px`,
                  maxHeight: "none",
                  maxWidth: "none",
                }}
                draggable={false}
              />
            </div>
          )}

          {/* Dark Overlay with cutout for Crop Area */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {/* Crop Boundary Box */}
            <div
              style={{
                width: `${cropDim.width}px`,
                height: `${cropDim.height}px`,
                borderRadius: cropDim.borderRadius,
              }}
              className="relative ring-[9999px] ring-black/75 shadow-[0_0_0_2px_rgba(255,255,255,0.85)] border-2 border-[#5C1D2E]/80 transition-all duration-200"
            >
              {/* Rule of thirds grid lines (subtle) */}
              <div className="absolute inset-0 pointer-events-none opacity-40">
                <div className="absolute left-1/3 top-0 bottom-0 w-[1px] bg-white/40" />
                <div className="absolute right-1/3 top-0 bottom-0 w-[1px] bg-white/40" />
                <div className="absolute top-1/3 left-0 right-0 h-[1px] bg-white/40" />
                <div className="absolute bottom-1/3 left-0 right-0 h-[1px] bg-white/40" />
              </div>

              {type === "avatar" && (
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] uppercase font-mono tracking-wider text-white/80 whitespace-nowrap bg-black/60 px-2.5 py-0.5 rounded-full border border-white/20">
                  Кругле прев&apos;ю (512×512)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="p-4 sm:p-5 bg-white space-y-4">
          {/* Aspect Ratio Selector for Logos */}
          {type === "logo" && (
            <div className="flex items-center justify-between gap-2 border-b border-[#E8DCD5] pb-3">
              <span className="text-xs font-semibold text-[#1C1317] flex items-center gap-1.5">
                <Crop className="w-3.5 h-3.5 text-[#5C1D2E]" />
                Пропорції:
              </span>
              <div className="flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-xl border border-[#E8DCD5]">
                <button
                  type="button"
                  onClick={() => setAspectRatio("3:1")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    aspectRatio === "3:1"
                      ? "bg-[#5C1D2E] text-white shadow-xs"
                      : "text-[#5C4E55] hover:text-[#1C1317]"
                  }`}
                >
                  3:1 Горизонт
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio("16:9")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    aspectRatio === "16:9"
                      ? "bg-[#5C1D2E] text-white shadow-xs"
                      : "text-[#5C4E55] hover:text-[#1C1317]"
                  }`}
                >
                  16:9
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio("1:1")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    aspectRatio === "1:1"
                      ? "bg-[#5C1D2E] text-white shadow-xs"
                      : "text-[#5C4E55] hover:text-[#1C1317]"
                  }`}
                >
                  1:1 Квадрат
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio("original")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    aspectRatio === "original"
                      ? "bg-[#5C1D2E] text-white shadow-xs"
                      : "text-[#5C4E55] hover:text-[#1C1317]"
                  }`}
                >
                  Оригінал
                </button>
              </div>
            </div>
          )}

          {/* Sliders and Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Zoom Slider */}
            <div className="flex items-center gap-3 flex-1 max-w-sm">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}
                className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] flex items-center justify-center transition-colors cursor-pointer"
                title="Зменшити"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <input
                type="range"
                min="0.5"
                max="4"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-[#5C1D2E] cursor-pointer"
              />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(4, z + 0.15))}
                className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] flex items-center justify-center transition-colors cursor-pointer"
                title="Збільшити"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <span className="text-xs font-mono text-[#7A6B72] min-w-[36px]">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            {/* Quick action buttons (Rotate, Reset) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRotate(1)}
                className="px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-semibold text-[#1C1317] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Повернути на 90°"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#5C1D2E]" />
                <span>Поворот</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-semibold text-[#5C4E55] hover:text-[#1C1317] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Скинути положення"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Скинути</span>
              </button>
            </div>
          </div>

          {/* Bottom Dialog Action Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-[#E8DCD5]">
            <div className="text-[11px] text-[#7A6B72] hidden sm:flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#5C1D2E]" />
              <span>Стиснення та захисна санітизація Sharp на виході</span>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onClose}
                disabled={saving}
              >
                Скасувати
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                loading={saving}
                disabled={!isImageLoaded || isLoading}
                leftIcon={<Check className="w-4 h-4" />}
                onClick={handleSaveCrop}
              >
                Зберегти кадрування
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
