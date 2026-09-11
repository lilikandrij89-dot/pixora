"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface Photo {
  id: string;
  originalName: string;
  previewUrl: string | null;
  thumbUrl: string | null;
  width: number | null;
  height: number | null;
}

interface GalleryData {
  id: string;
  title: string;
  clientName: string | null;
  shootDate: string | null;
  allowDownload: boolean;
  mode: string;
  coverUrl: string | null;
  photographer: { name: string; studioName: string | null };
  photos: Photo[];
  totalPhotos: number;
  isPinProtected?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// PIN Lock Screen
// ─────────────────────────────────────────────────────────────────────────────

function PinScreen({ galleryId, onVerified }: { galleryId: string; onVerified: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError("Введите PIN-код");
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`/api/client/galleries/${galleryId}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim() }),
        credentials: "include", // ❗️ важно для установки HTTP-only cookie
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Неверный PIN-код");
      }
      onVerified();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a0a0a",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          background: "#141414",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 20,
          padding: "40px 30px",
          width: "100%",
          maxWidth: 380,
          textAlign: "center",
          boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#fff", margin: "0 0 8px" }}>
          Галерея защищена паролем
        </h1>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", margin: "0 0 24px" }}>
          Введите 4-значный PIN-код для просмотра фотографий.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            maxLength={4}
            autoFocus
            style={{
              width: 120,
              textAlign: "center",
              letterSpacing: "0.5em",
              fontSize: 24,
              padding: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              color: "#fff",
              outline: "none",
              marginBottom: 16,
            }}
          />
          
          {error && <p style={{ color: "#ef4444", fontSize: 13, margin: "0 0 16px" }}>{error}</p>}

          <button
            type="submit"
            disabled={isLoading || pin.length < 1}
            style={{
              width: "100%",
              padding: "12px",
              background: isLoading ? "rgba(255,255,255,0.1)" : "#fff",
              color: isLoading ? "rgba(255,255,255,0.4)" : "#000",
              border: "none",
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              cursor: isLoading ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
          >
            {isLoading ? "Проверка..." : "Открыть галерею"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Heart SVG icon
// ─────────────────────────────────────────────────────────────────────────────

function HeartIcon({ filled, size = 18 }: { filled: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "#ef4444" : "none"}
      stroke={filled ? "#ef4444" : "rgba(255,255,255,0.85)"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Lightbox
// ─────────────────────────────────────────────────────────────────────────────

function Lightbox({
  photos,
  index,
  selectedIds,
  onToggleFavorite,
  galleryToken,
  allowDownload,
  onClose,
}: {
  photos: Photo[];
  index: number;
  selectedIds: Set<string>;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  galleryToken: string;
  allowDownload: boolean;
}) {
  const [current, setCurrent] = useState(index);

  const prev = useCallback(
    () => setCurrent((i) => (i > 0 ? i - 1 : photos.length - 1)),
    [photos.length]
  );
  const next = useCallback(
    () => setCurrent((i) => (i < photos.length - 1 ? i + 1 : 0)),
    [photos.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "f" || e.key === "F") onToggleFavorite(photos[current].id);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next, onToggleFavorite, photos, current]);

  const photo = photos[current];
  const isFav = selectedIds.has(photo.id);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(0,0,0,0.93)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 20px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Counter */}
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, fontFamily: "system-ui,sans-serif" }}>
          {current + 1} / {photos.length}
        </span>

        <div style={{ display: "flex", gap: 8 }}>
          {/* Download button */}
          {allowDownload && (
            <a
              href={`/api/client/galleries/${galleryToken}/photos/${photo.id}/download`}
              title="Скачать оригинал"
              style={{
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 8,
                color: "#fff",
                cursor: "pointer",
                padding: "6px 10px",
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                textDecoration: "none",
                transition: "background 0.2s",
              }}
            >
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Скачать</span>
            </a>
          )}

          {/* Heart button */}
          <button
            onClick={() => onToggleFavorite(photo.id)}
            title="Добавить в избранное (F)"
            style={{
              background: isFav ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.1)",
              border: `1px solid ${isFav ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.15)"}`,
              borderRadius: 8,
              color: "#fff",
              cursor: "pointer",
              padding: "6px 10px",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              transition: "background 0.2s",
            }}
          >
            <HeartIcon filled={isFav} size={15} />
            <span style={{ color: isFav ? "#ef4444" : "rgba(255,255,255,0.6)" }}>
              {isFav ? "В избранном" : "В избранное"}
            </span>
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Закрыть"
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 8,
              color: "#fff",
              fontSize: 20,
              cursor: "pointer",
              padding: "4px 10px",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Prev */}
      <button
        onClick={(e) => { e.stopPropagation(); prev(); }}
        aria-label="Предыдущее"
        style={{
          position: "absolute",
          left: 16,
          background: "rgba(255,255,255,0.1)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 8,
          color: "#fff",
          fontSize: 28,
          padding: "10px 16px",
          cursor: "pointer",
        }}
      >
        ‹
      </button>

      {/* Photo */}
      <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 56 }}>
        {photo.previewUrl ? (
          <img
            src={photo.previewUrl}
            alt={photo.originalName}
            style={{ maxWidth: "90vw", maxHeight: "82vh", objectFit: "contain", borderRadius: 4, display: "block" }}
          />
        ) : (
          <div style={{ width: 400, height: 280, background: "#1a1a1a", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "#555" }}>
            Нет превью
          </div>
        )}
        <p style={{ textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 8, fontFamily: "system-ui,sans-serif" }}>
          {photo.originalName}
        </p>
      </div>

      {/* Next */}
      <button
        onClick={(e) => { e.stopPropagation(); next(); }}
        aria-label="Следующее"
        style={{
          position: "absolute",
          right: 16,
          background: "rgba(255,255,255,0.1)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 8,
          color: "#fff",
          fontSize: 28,
          padding: "10px 16px",
          cursor: "pointer",
        }}
      >
        ›
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Submission Modal
// ─────────────────────────────────────────────────────────────────────────────

function SubmissionModal({
  selectedCount,
  galleryId,
  selectedIds,
  onClose,
}: {
  selectedCount: number;
  galleryId: string;
  selectedIds: Set<string>;
  onClose: () => void;
}) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) { setError("Введите ваше имя"); return; }
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/client/galleries/${galleryId}/selections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientEmail: clientEmail.trim() || null,
          comment: comment.trim() || null,
          photoIds: Array.from(selectedIds),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Ошибка при отправке");
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 8,
    color: "#fff",
    fontSize: 14,
    fontFamily: "system-ui,sans-serif",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        background: "rgba(0,0,0,0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#141414",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 16,
          padding: 28,
          width: "100%",
          maxWidth: 460,
          fontFamily: "system-ui,sans-serif",
          boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
        }}
      >
        {success ? (
          /* Success screen */
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>✅</div>
            <h2 style={{ margin: "0 0 10px", fontSize: 20, fontWeight: 700 }}>
              Подборка отправлена!
            </h2>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, margin: "0 0 24px" }}>
              Спасибо! Фотограф получит ваш выбор и свяжется с вами.
            </p>
            <button
              onClick={onClose}
              style={{
                padding: "10px 28px",
                background: "#fff",
                color: "#000",
                border: "none",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Закрыть
            </button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                  Отправить подборку
                </h2>
                <p style={{ margin: "4px 0 0", color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                  Выбрано: <strong style={{ color: "#ef4444" }}>{selectedCount}</strong> фото
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", fontSize: 22, cursor: "pointer", lineHeight: 1, padding: 4 }}
              >
                ×
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Ваше имя *
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Как к вам обращаться?"
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Email или Telegram для связи
                </label>
                <input
                  type="text"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="email@example.com или @username"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Пожелания к кадрам
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Опишите, что хотите выделить, убрать или подчеркнуть при ретуши..."
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical", minHeight: 80 }}
                />
              </div>
            </div>

            {error && (
              <p style={{ margin: "12px 0 0", color: "#ef4444", fontSize: 13 }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                marginTop: 20,
                width: "100%",
                padding: "12px",
                background: isSubmitting ? "rgba(255,255,255,0.06)" : "#fff",
                color: isSubmitting ? "rgba(255,255,255,0.3)" : "#000",
                border: "none",
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 700,
                cursor: isSubmitting ? "not-allowed" : "pointer",
                transition: "background 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {isSubmitting ? "Отправка..." : "📨 Отправить фотографу"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Bottom Action Bar
// ─────────────────────────────────────────────────────────────────────────────

function ActionBar({
  selectedCount,
  totalCount,
  allowDownload,
  showOnlySelected,
  onToggleFilter,
  onClear,
  onDownload,
  onSubmit,
  isDownloading,
}: {
  selectedCount: number;
  totalCount: number;
  allowDownload: boolean;
  showOnlySelected: boolean;
  onToggleFilter: () => void;
  onClear: () => void;
  onDownload: () => void;
  onSubmit: () => void;
  isDownloading: boolean;
}) {
  if (selectedCount === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 500,
        background: "rgba(20,20,20,0.96)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 14,
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
        boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
        maxWidth: "calc(100vw - 32px)",
      }}
    >
      {/* Count */}
      <span style={{ color: "rgba(255,255,255,0.85)", fontSize: 13, fontFamily: "system-ui,sans-serif", whiteSpace: "nowrap" }}>
        ❤️ Выбрано: <strong>{selectedCount}</strong> из {totalCount}
      </span>

      <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.1)" }} />

      {/* Show only selected toggle */}
      <button
        onClick={onToggleFilter}
        style={{
          padding: "6px 12px",
          background: showOnlySelected ? "rgba(255,255,255,0.15)" : "transparent",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: 8,
          color: "rgba(255,255,255,0.8)",
          fontSize: 12,
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        {showOnlySelected ? "Все фото" : "Только выбранные"}
      </button>

      {/* Clear */}
      <button
        onClick={onClear}
        style={{
          padding: "6px 12px",
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 8,
          color: "rgba(255,255,255,0.5)",
          fontSize: 12,
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        Очистить
      </button>

      {/* Send to photographer */}
      <button
        onClick={onSubmit}
        style={{
          padding: "7px 14px",
          background: "rgba(255,255,255,0.12)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 8,
          color: "#fff",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
          whiteSpace: "nowrap",
          transition: "background 0.2s",
        }}
      >
        📨 Отправить фотографу
      </button>

      {/* Download selected */}
      {allowDownload && (
        <button
          onClick={onDownload}
          disabled={isDownloading}
          style={{
            padding: "7px 14px",
            background: isDownloading ? "rgba(255,255,255,0.05)" : "#ef4444",
            border: "none",
            borderRadius: 8,
            color: isDownloading ? "rgba(255,255,255,0.3)" : "#fff",
            fontSize: 12,
            fontWeight: 600,
            cursor: isDownloading ? "not-allowed" : "pointer",
            whiteSpace: "nowrap",
            transition: "background 0.2s",
          }}
        >
          {isDownloading ? "Подготовка..." : `↓ Скачать (ZIP)`}
        </button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function ClientGalleryPage() {
  const params = useParams();
  const token = params?.token as string;

  const [data, setData] = useState<GalleryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Favorites state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showOnlySelected, setShowOnlySelected] = useState(false);

  // Download states
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);
  const [isDownloadingSelected, setIsDownloadingSelected] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Fetch gallery
  const loadGallery = useCallback(() => {
    if (!token) return;
    setLoading(true);
    fetch(`/api/client/galleries/${token}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Галерея не найдена или доступ ограничен");
        return res.json();
      })
      .then((json: GalleryData) => {
        setData(json);
        // Restore favorites from localStorage
        try {
          const saved = localStorage.getItem(`gallery_fav_${json.id}`);
          if (saved) {
            setSelectedIds(new Set(JSON.parse(saved)));
          }
        } catch {
          // ignore
        }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  // Sync favorites to localStorage
  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(`gallery_fav_${data.id}`, JSON.stringify(Array.from(selectedIds)));
    } catch {
      // ignore
    }
  }, [selectedIds, data]);

  const toggleFavorite = useCallback((photoId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(photoId)) {
        next.delete(photoId);
      } else {
        next.add(photoId);
      }
      return next;
    });
  }, []);

  const clearFavorites = useCallback(() => {
    setSelectedIds(new Set());
    setShowOnlySelected(false);
  }, []);

  const triggerDownload = async (photoIds?: string[]) => {
    if (!data) return;
    const body = photoIds ? { photoIds } : {};
    const res = await fetch(`/api/client/galleries/${data.id}/download-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Не удалось получить ссылку");
    const json = await res.json();
    if (json.downloadUrl) {
      window.location.href = json.downloadUrl;
    }
  };

  const handleDownloadAll = async () => {
    if (isDownloadingAll) return;
    setIsDownloadingAll(true);
    try {
      await triggerDownload();
    } catch {
      alert("Ошибка при подготовке архива. Попробуйте позже.");
    } finally {
      setIsDownloadingAll(false);
    }
  };

  const handleDownloadSelected = async () => {
    if (isDownloadingSelected || selectedIds.size === 0) return;
    setIsDownloadingSelected(true);
    try {
      await triggerDownload(Array.from(selectedIds));
    } catch {
      alert("Ошибка при подготовке архива. Попробуйте позже.");
    } finally {
      setIsDownloadingSelected(false);
    }
  };

  // ── States ──────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a", color: "#fff", fontFamily: "system-ui,sans-serif", flexDirection: "column", gap: 16 }}>
        <div style={{ width: 36, height: 36, border: "3px solid #222", borderTop: "3px solid #fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Загрузка галереи...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a", color: "#fff", fontFamily: "system-ui,sans-serif", textAlign: "center", flexDirection: "column", gap: 12 }}>
        <div style={{ fontSize: 52 }}>📷</div>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 16, maxWidth: 340 }}>{error || "Галерея не найдена"}</p>
      </div>
    );
  }

  const shootDateStr = data.shootDate
    ? new Date(data.shootDate).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const displayPhotos = showOnlySelected
    ? data.photos.filter((p) => selectedIds.has(p.id))
    : data.photos;

  // ── Render ───────────────────────────────────────────────────────────────────

  if (data.isPinProtected && data.photos.length === 0) {
    return <PinScreen galleryId={data.id} onVerified={loadGallery} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", fontFamily: "system-ui,-apple-system,sans-serif" }}>

      {/* ── Hero ── */}
      <div style={{ position: "relative", height: "52vh", minHeight: 300, overflow: "hidden", display: "flex", alignItems: "flex-end" }}>
        {data.coverUrl && (
          <img
            src={data.coverUrl}
            alt={data.title}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.38)" }}
          />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(10,10,10,1) 0%, rgba(10,10,10,0.25) 60%, transparent 100%)" }} />

        <div style={{ position: "relative", width: "100%", padding: "36px 28px", maxWidth: 1200, margin: "0 auto", boxSizing: "border-box" }}>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.1em" }}>
            {data.photographer.studioName || data.photographer.name}
            {shootDateStr ? ` · ${shootDateStr}` : ""}
          </p>
          <h1 style={{ fontSize: "clamp(24px,5vw,48px)", fontWeight: 700, margin: "0 0 6px" }}>{data.title}</h1>
          {data.clientName && (
            <p style={{ margin: "0 0 14px", color: "rgba(255,255,255,0.5)", fontSize: 14 }}>Для: {data.clientName}</p>
          )}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 12, background: "rgba(255,255,255,0.09)", padding: "4px 12px", borderRadius: 20, color: "rgba(255,255,255,0.6)" }}>
              {data.totalPhotos} фото
            </span>
            {data.allowDownload && (
              <button
                onClick={handleDownloadAll}
                disabled={isDownloadingAll}
                style={{
                  padding: "8px 18px",
                  background: isDownloadingAll ? "rgba(255,255,255,0.07)" : "#fff",
                  color: isDownloadingAll ? "rgba(255,255,255,0.3)" : "#000",
                  border: "none",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: isDownloadingAll ? "not-allowed" : "pointer",
                  transition: "background 0.2s",
                }}
              >
                {isDownloadingAll ? "Загрузка..." : "↓ Скачать всё"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Photo grid ── */}
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 10px 120px", boxSizing: "border-box" }}>
        {displayPhotos.length === 0 ? (
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", paddingTop: 80 }}>
            {showOnlySelected ? "Нет выбранных фотографий" : "В этой галерее пока нет фотографий"}
          </p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 6 }}>
            {displayPhotos.map((photo, idx) => {
              // Find real index in full array for lightbox navigation
              const realIdx = data.photos.indexOf(photo);
              const isFav = selectedIds.has(photo.id);

              return (
                <div
                  key={photo.id}
                  onClick={() => setLightboxIndex(realIdx)}
                  style={{
                    position: "relative",
                    aspectRatio: photo.width && photo.height ? `${photo.width}/${photo.height}` : "3/2",
                    overflow: "hidden",
                    borderRadius: 5,
                    cursor: "zoom-in",
                    background: "#161616",
                    outline: isFav ? "2px solid rgba(239,68,68,0.6)" : "none",
                    outlineOffset: -2,
                  }}
                >
                  {(photo.thumbUrl || photo.previewUrl) ? (
                    <img
                      src={(photo.thumbUrl || photo.previewUrl)!}
                      alt={photo.originalName}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.3s ease" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLImageElement).style.transform = "scale(1.05)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLImageElement).style.transform = "scale(1)"; }}
                    />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#333", fontSize: 12 }}>нет превью</div>
                  )}

                  {/* Heart button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(photo.id); }}
                    aria-label={isFav ? "Убрать из избранного" : "Добавить в избранное"}
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      background: isFav ? "rgba(239,68,68,0.2)" : "rgba(0,0,0,0.45)",
                      border: `1px solid ${isFav ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.15)"}`,
                      borderRadius: 6,
                      padding: "4px 5px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      opacity: isFav ? 1 : 0,
                      transition: "opacity 0.2s, background 0.2s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
                    onMouseLeave={(e) => { if (!isFav) (e.currentTarget as HTMLButtonElement).style.opacity = "0"; }}
                    // Make the parent card also show the button on hover
                  >
                    <HeartIcon filled={isFav} size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div style={{ textAlign: "center", padding: "18px 16px", borderTop: "1px solid rgba(255,255,255,0.05)", fontSize: 12, color: "rgba(255,255,255,0.18)" }}>
        {data.photographer.studioName || data.photographer.name} · Pixora
      </div>

      {/* ── Lightbox ── */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={data.photos}
          index={lightboxIndex}
          selectedIds={selectedIds}
          onToggleFavorite={toggleFavorite}
          onClose={() => setLightboxIndex(null)}
          galleryToken={token}
          allowDownload={data.allowDownload}
        />
      )}

      {/* ── Action bar ── */}
      <ActionBar
        selectedCount={selectedIds.size}
        totalCount={data.totalPhotos}
        allowDownload={data.allowDownload}
        showOnlySelected={showOnlySelected}
        onToggleFilter={() => setShowOnlySelected((v) => !v)}
        onClear={clearFavorites}
        onDownload={handleDownloadSelected}
        onSubmit={() => setShowSubmitModal(true)}
        isDownloading={isDownloadingSelected}
      />

      {/* ── Submission Modal ── */}
      {showSubmitModal && (
        <SubmissionModal
          selectedCount={selectedIds.size}
          galleryId={data.id}
          selectedIds={selectedIds}
          onClose={() => setShowSubmitModal(false)}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
