"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { 
  Download, 
  Share2, 
  Heart, 
  Send, 
  Lock, 
  Clock, 
  CheckCircle2, 
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Menu,
  AtSign,
  Phone,
  Globe,
  Instagram,
  Play,
  UploadCloud,
  Monitor,
  Mail,
  Cloud
} from "lucide-react";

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
  fileSize: number;
  sectionId: string | null;
}

interface Section {
  id: string;
  title: string;
  position: number;
}

interface GalleryData {
  id: string;
  title: string;
  clientName: string | null;
  shootDate: string | null;
  allowDownload: boolean;
  allowSelection: boolean;
  isSelectionLocked: boolean;
  mode: string;
  coverUrl: string | null;
  photographer: { 
    name: string; 
    studioName: string | null; 
    avatarUrl: string | null;
    logoUrl: string | null;
    phone: string | null;
    instagram: string | null;
    telegram: string | null;
    website: string | null;
    customFooter: string | null;
    subscriptionTier?: string;
  };
  photos: Photo[];
  sections: Section[];
  totalPhotos: number;
  maxSelectionCount: number | null;
  isExpired?: boolean;
  expiresAt?: string | null;
}

// ─── Expired Screen ───────────────────────────────────────────────────────────
function ExpiredScreen({ dateString }: { dateString: string | null | undefined }) {
  const d = dateString
    ? new Date(dateString).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
    : "невідомо";
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg font-sans">
      <div className="bg-white border border-brand-border rounded-2xl p-10 w-full max-w-sm text-center shadow-xl">
        <div className="mb-4 flex justify-center text-[#5C2434]"><Clock className="w-12 h-12" /></div>
        <h1 className="text-xl font-bold text-brand-text mb-2">Доступ до галереї закрито</h1>
        <p className="text-brand-muted text-sm leading-relaxed">
          Термін доступу закінчився {d}.<br />Зверніться до фотографа для продовження.
        </p>
      </div>
    </div>
  );
}

// ─── Contacts Modal ───────────────────────────────────────────────────────────
function ContactsModal({ photographer, onClose }: { photographer: GalleryData['photographer']; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-brand-text">Контакти</h2>
          <button onClick={onClose} className="text-brand-muted hover:text-brand-text transition-colors"><X className="w-6 h-6" /></button>
        </div>
        
        <div className="flex flex-col items-center mb-6">
          {photographer.avatarUrl ? (
            <img src={photographer.avatarUrl} className="w-20 h-20 rounded-full object-cover mb-4 ring-2 ring-brand-border" alt={photographer.name} />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#5C2434] text-white flex items-center justify-center text-3xl font-bold mb-4">
              {(photographer.studioName || photographer.name || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <h3 className="text-lg font-bold text-brand-text">{photographer.studioName || photographer.name}</h3>
        </div>

        <div className="space-y-3">
          {photographer.instagram && (
            <a href={`https://instagram.com/${photographer.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-xl bg-brand-bg hover:bg-brand-border/50 transition-colors text-brand-text font-medium">
              <AtSign className="w-5 h-5 text-brand-primary" /> {photographer.instagram}
            </a>
          )}
          {photographer.telegram && (
            <a href={`https://t.me/${photographer.telegram.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-xl bg-brand-bg hover:bg-brand-border/50 transition-colors text-brand-text font-medium">
              <Send className="w-5 h-5 text-brand-primary" /> {photographer.telegram}
            </a>
          )}
          {photographer.phone && (
            <a href={`tel:${photographer.phone.replace(/[^0-9+]/g, '')}`} className="flex items-center gap-3 p-3 rounded-xl bg-brand-bg hover:bg-brand-border/50 transition-colors text-brand-text font-medium">
              <Phone className="w-5 h-5 text-brand-primary" /> {photographer.phone}
            </a>
          )}
          {photographer.website && (
            <a href={photographer.website.startsWith('http') ? photographer.website : `https://${photographer.website}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-xl bg-brand-bg hover:bg-brand-border/50 transition-colors text-brand-text font-medium">
              <Globe className="w-5 h-5 text-brand-primary" /> Вебсайт
            </a>
          )}
          {!photographer.instagram && !photographer.telegram && !photographer.phone && !photographer.website && (
            <p className="text-center text-brand-muted text-sm py-4">Контакти не вказано</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Photo Grid ───────────────────────────────────────────────────────────────
function PhotoGrid({ photos, allPhotos, selectedIds, onToggle, onOpen }: {
  photos: Photo[]; allPhotos: Photo[]; selectedIds: Set<string>;
  onToggle: (id: string) => void; onOpen: (idx: number) => void;
}) {
  const [visibleCount, setVisibleCount] = useState(30);
  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisibleCount((c) => Math.min(c + 30, photos.length));
      }
    }, { rootMargin: "500px" });
    
    const current = observerRef.current;
    if (current) observer.observe(current);
    return () => { if (current) observer.disconnect(); };
  }, [photos.length]);

  useEffect(() => {
    setVisibleCount(30);
  }, [photos]);

  return (
    <>
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4 px-4 sm:px-8 py-6">
        {photos.slice(0, visibleCount).map((photo) => {
          const globalIdx = allPhotos.findIndex((p) => p.id === photo.id);
          const isFav = selectedIds.has(photo.id);
          const srcUrl = photo.previewUrl || photo.thumbUrl || "";
          
          return (
            <div key={photo.id} onClick={() => onOpen(globalIdx)}
              className={`break-inside-avoid relative rounded-[20px] overflow-hidden group bg-white shadow-sm hover:shadow-md transition-all duration-300 cursor-zoom-in border-[3px] ${isFav ? "border-brand-primary" : "border-transparent"}`}>
              {srcUrl ? (
                <img src={srcUrl} alt={photo.originalName} loading="lazy" decoding="async"
                  style={{ aspectRatio: photo.width && photo.height ? `${photo.width}/${photo.height}` : 'auto' }}
                  className="w-full h-auto object-cover block transition-transform duration-500 group-hover:scale-[1.02]" />
              ) : (
                <div className="w-full aspect-[3/2] flex items-center justify-center text-brand-muted text-xs">
                  Без фото
                </div>
              )}
              
              <button
                onClick={(e) => { e.stopPropagation(); onToggle(photo.id); }}
                aria-label={isFav ? "Видалити з обраних" : "Додати до обраних"}
                className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 z-10 ${
                  isFav 
                    ? "text-brand-primary" 
                    : "text-white/80 opacity-0 group-hover:opacity-100 hover:text-white"
                }`}
              >
                <Heart className={`w-6 h-6 ${isFav ? "fill-brand-primary" : "drop-shadow-md"}`} />
              </button>
            </div>
          );
        })}
      </div>
      {visibleCount < photos.length && (
        <div ref={observerRef} className="h-20 w-full flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </>
  );
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────
function Lightbox({ photos, index, selectedIds, onToggleFavorite, galleryToken, allowDownload, onClose }: {
  photos: Photo[]; index: number; selectedIds: Set<string>;
  onToggleFavorite: (id: string) => void; onClose: () => void;
  galleryToken: string; allowDownload: boolean;
}) {
  const [current, setCurrent] = useState(index);
  const prev = useCallback(() => setCurrent((i) => (i > 0 ? i - 1 : photos.length - 1)), [photos.length]);
  const next = useCallback(() => setCurrent((i) => (i < photos.length - 1 ? i + 1 : 0)), [photos.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "f" || e.key === "F") onToggleFavorite(photos[current].id);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose, prev, next, onToggleFavorite, photos, current]);

  const photo = photos[current];
  const isFav = selectedIds.has(photo.id);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.95)", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px" }} onClick={(e) => e.stopPropagation()}>
        <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>{current + 1} / {photos.length}</span>
        <div style={{ display: "flex", gap: 8 }}>
          {allowDownload && (
            <a href={`/api/client/galleries/${galleryToken}/photos/${photo.id}/download`}
              style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, color: "#fff", padding: "6px 12px", display: "flex", alignItems: "center", gap: 6, fontSize: 12, textDecoration: "none" }}>
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Завантажити</span>
            </a>
          )}
          <button onClick={() => onToggleFavorite(photo.id)}
            style={{ background: isFav ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.1)", border: `1px solid ${isFav ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.15)"}`, borderRadius: 8, color: "#fff", cursor: "pointer", padding: "6px 12px", display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <Heart className={`w-4 h-4 ${isFav ? "fill-red-500 text-red-500" : ""}`} />
            <span className="hidden sm:inline" style={{ color: isFav ? "#ef4444" : "rgba(255,255,255,0.6)" }}>{isFav ? "Обране" : "Обрати"}</span>
          </button>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, color: "#fff", cursor: "pointer", padding: "6px 6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <button onClick={(e) => { e.stopPropagation(); prev(); }}
        style={{ position: "absolute", left: 16, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff", padding: "10px", cursor: "pointer" }}>
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 56 }}>
        {photo.previewUrl
          ? <img src={photo.previewUrl} alt={photo.originalName} style={{ maxWidth: "90vw", maxHeight: "82vh", objectFit: "contain", borderRadius: 4, display: "block" }} />
          : <div style={{ width: 400, height: 280, background: "#1a1a1a", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "#555" }}>Немає превью</div>
        }
        <p style={{ textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: 11, marginTop: 8 }}>{photo.originalName}</p>
      </div>
      
      <button onClick={(e) => { e.stopPropagation(); next(); }}
        style={{ position: "absolute", right: 16, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#fff", padding: "10px", cursor: "pointer" }}>
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  );
}

// ─── Submission Modal ─────────────────────────────────────────────────────────
function SubmissionModal({ selectedCount, galleryId, selectedIds, onClose }: {
  selectedCount: number; galleryId: string; selectedIds: Set<string>; onClose: () => void;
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
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) { setError("Введіть ваше ім'я"); return; }
    setError(null); setIsSubmitting(true);
    try {
      const res = await fetch(`/api/client/galleries/${galleryId}/selections`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName: clientName.trim(), clientEmail: clientEmail.trim() || null, comment: comment.trim() || null, photoIds: Array.from(selectedIds) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Помилка при відправці");
      setSuccess(true);
    } catch (err: any) { setError(err.message); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
        {success ? (
          <div className="text-center py-6">
            <div className="mb-4 flex justify-center text-green-500"><CheckCircle2 className="w-12 h-12" /></div>
            <h2 className="text-xl font-bold text-brand-text mb-2">Підбірку надіслано!</h2>
            <p className="text-brand-muted text-sm mb-6">Дякуємо! Фотограф отримає ваш вибір та зв&apos;яжеться з вами.</p>
            <button onClick={onClose} className="bg-brand-primary text-white font-semibold px-8 py-3 rounded-2xl shadow-sm hover:bg-brand-primary-hover transition">Закрити</button>
          </div>
        ) : (
          <form >
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-brand-text">Надіслати підбірку</h2>
                <p className="text-brand-muted text-sm mt-1">Обрано: <strong className="text-brand-primary">{selectedCount}</strong> фото</p>
              </div>
              <button type="button" onClick={onClose} className="text-brand-muted hover:text-brand-text transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5">Ваше ім&apos;я *</label>
                <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Як до вас звертатися?" required className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5">Email або Telegram</label>
                <input type="text" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="email@example.com або @username" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-1.5">Побажання</label>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Що хочете виділити або підкреслити при ретуші..." rows={3} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all resize-none" />
              </div>
            </div>
            {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
            <button type="submit" disabled={isSubmitting} className="mt-5 w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold py-3.5 rounded-2xl shadow-sm transition disabled:opacity-50">
              {isSubmitting ? "Відправка..." : <><Send className="w-4 h-4" /> Надіслати фотографу</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── Download Modal (Bottom Sheet) ──────────────────────────────────────────────
function DownloadModal({ photos, sections, galleryId, favIds, onClose }: {
  photos: Photo[]; sections: Section[]; galleryId: string; favIds: Set<string>; onClose: () => void;
}) {
  const [selectedOpt, setSelectedOpt] = useState<string>("all");
  const [targetOpt, setTargetOpt] = useState<string>("device");
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const formatBytes = (bytes: number | bigint): string => {
    const num = Number(bytes);
    if (!num || num === 0) return "0 MB";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(num) / Math.log(k));
    return `${(num / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const totalSize = photos.reduce((acc, p) => acc + (p.fileSize || 0), 0);
  const favPhotos = photos.filter(p => favIds.has(p.id));
  const favSize = favPhotos.reduce((acc, p) => acc + (p.fileSize || 0), 0);

  const handleDownload = () => {
    setIsDownloading(true);
    let url = `/api/client/galleries/${galleryId}/download`;

    if (selectedOpt === "favorites" && favPhotos.length > 0) {
      url += `?photoIds=${favPhotos.map(p => p.id).join(",")}`;
    } else if (selectedOpt !== "all") {
      // It's a section ID
      url += `?sectionId=${selectedOpt}`;
    }

    const a = document.createElement("a");
    a.href = url;
    a.download = "archive.zip";
    a.click();

    setTimeout(() => {
      setIsDownloading(false);
      onClose();
    }, 1000);
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2000] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-stone-900">Завантажити фотографії</h2>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-700 transition-colors p-1"><X className="w-6 h-6" /></button>
        </div>

        <div className="space-y-1 mb-6 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-stone-200">
          <label className="flex items-center justify-between p-3 rounded-2xl hover:bg-stone-50 cursor-pointer transition-colors border border-transparent has-[:checked]:bg-stone-50 has-[:checked]:border-stone-200">
            <div className="flex items-center gap-3">
              <input type="radio" name="downloadOption" checked={selectedOpt === "all"} onChange={() => setSelectedOpt("all")} className="w-5 h-5 text-stone-900 focus:ring-stone-900" />
              <span className="font-semibold text-stone-900 text-sm">Всі файли</span>
            </div>
            <span className="text-xs text-stone-500 font-medium">{photos.length} шт, {formatBytes(totalSize)}</span>
          </label>

          {favPhotos.length > 0 && (
            <label className="flex items-center justify-between p-3 rounded-2xl hover:bg-stone-50 cursor-pointer transition-colors border border-transparent has-[:checked]:bg-stone-50 has-[:checked]:border-stone-200">
              <div className="flex items-center gap-3">
                <input type="radio" name="downloadOption" checked={selectedOpt === "favorites"} onChange={() => setSelectedOpt("favorites")} className="w-5 h-5 text-stone-900 focus:ring-stone-900" />
                <span className="font-semibold text-stone-900 text-sm flex items-center gap-1.5"><Heart className="w-3.5 h-3.5 fill-current" /> Обрані фото</span>
              </div>
              <span className="text-xs text-stone-500 font-medium">{favPhotos.length} шт, {formatBytes(favSize)}</span>
            </label>
          )}

          {sections.map(sec => {
            const secPhotos = photos.filter(p => p.sectionId === sec.id);
            if (secPhotos.length === 0) return null;
            const secSize = secPhotos.reduce((acc, p) => acc + (p.fileSize || 0), 0);
            
            return (
              <label key={sec.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-stone-50 cursor-pointer transition-colors border border-transparent has-[:checked]:bg-stone-50 has-[:checked]:border-stone-200">
                <div className="flex items-center gap-3">
                  <input type="radio" name="downloadOption" checked={selectedOpt === sec.id} onChange={() => setSelectedOpt(sec.id)} className="w-5 h-5 text-stone-900 focus:ring-stone-900" />
                  <span className="font-semibold text-stone-900 text-sm truncate max-w-[150px]">{sec.title}</span>
                </div>
                <span className="text-xs text-stone-500 font-medium">{secPhotos.length} шт, {formatBytes(secSize)}</span>
              </label>
            );
          })}
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Завантажити куди:</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setTargetOpt("device")} className={`flex-1 flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border-2 transition-all ${targetOpt === "device" ? "border-stone-900 bg-stone-50" : "border-stone-100 bg-white hover:border-stone-200"}`}>
              <Monitor className={`w-6 h-6 ${targetOpt === "device" ? "text-stone-900" : "text-stone-400"}`} />
              <span className={`text-[11px] font-bold ${targetOpt === "device" ? "text-stone-900" : "text-stone-500"}`}>На пристрій</span>
            </button>
            <button disabled className="flex-1 flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border-2 border-stone-50 bg-stone-50/50 opacity-60 cursor-not-allowed">
              <Mail className="w-6 h-6 text-stone-400" />
              <span className="text-[11px] font-bold text-stone-500">На пошту</span>
            </button>
            <button disabled className="flex-1 flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border-2 border-stone-50 bg-stone-50/50 opacity-60 cursor-not-allowed">
              <Cloud className="w-6 h-6 text-stone-400" />
              <span className="text-[11px] font-bold text-stone-500">На хмару</span>
            </button>
          </div>
        </div>

        <button onClick={handleDownload} disabled={isDownloading} className="w-full bg-stone-900 hover:bg-stone-800 text-white font-semibold py-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait">
          {isDownloading ? <span className="animate-pulse">Підготовка...</span> : "ЗАВАНТАЖИТИ"}
        </button>
      </div>
    </div>
  );
}

// ─── Favorites Sheet ──────────────────────────────────────────────────────────
function FavoritesSheet({ galleryId, photos, selectedIds, maxSelectionCount, allowSelectionSubmission, onToggle, onSubmit, onClear, onClose }: {
  galleryId: string; photos: Photo[]; selectedIds: Set<string>; maxSelectionCount: number | null; allowSelectionSubmission: boolean;
  onToggle: (id: string) => void; onSubmit: () => void; onClear: () => void; onClose: () => void;
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const favPhotos = photos.filter((p) => selectedIds.has(p.id));
  
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleDownload = () => {
    if (selectedIds.size === 0) return;
    setIsDownloading(true);
    const photoIds = Array.from(selectedIds).join(",");
    const a = document.createElement("a");
    a.href = `/api/client/galleries/${galleryId}/download?photoIds=${photoIds}`;
    a.download = "selected.zip";
    a.click();
    setIsDownloading(false);
    onClose();
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2000] bg-black/40 backdrop-blur-sm flex items-end justify-center">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl w-full max-w-lg p-6 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-brand-text">Обрані фото</h2>
            <p className="text-brand-muted text-sm">{selectedIds.size} {maxSelectionCount ? `/ ${maxSelectionCount}` : "фотографій"}</p>
          </div>
          <button onClick={onClose} className="text-brand-muted hover:text-brand-text transition-colors"><X className="w-6 h-6" /></button>
        </div>
        
        {favPhotos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-brand-muted py-12 gap-3">
            <Heart className="w-12 h-12 text-brand-border" />
            <p className="text-sm text-center">Виберіть найкращі фотографії, щоб зберегти їх або завантажити</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 mb-4">
            {favPhotos.map((photo) => (
              <div key={photo.id} className="relative rounded-xl overflow-hidden group bg-stone-100 aspect-square">
                <img src={photo.thumbUrl || photo.previewUrl || ""} alt={photo.originalName} className="w-full h-full object-cover" />
                <button onClick={() => onToggle(photo.id)} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold">
                  <X className="w-6 h-6" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {favPhotos.length > 0 && (
          <div className="pt-4 border-t border-brand-border space-y-3">
            <div className="flex gap-2">
              <button onClick={onClear} className="px-4 border border-brand-border text-brand-muted hover:bg-brand-bg py-3 rounded-2xl font-medium transition text-sm">Очистити</button>
              <button onClick={handleDownload} disabled={isDownloading} className="flex-1 flex items-center justify-center gap-2 bg-brand-bg text-brand-text border border-brand-border hover:border-brand-primary py-3 rounded-2xl font-semibold transition disabled:opacity-50 text-sm">
                <Download className="w-4 h-4" /> {isDownloading ? "Завантаження..." : "Завантажити вибрані фото"}
              </button>
            </div>
            
            {allowSelectionSubmission ? (
              <button onClick={onSubmit} className="w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white py-3 rounded-2xl font-semibold shadow-sm transition text-sm">
                <Send className="w-4 h-4" /> Надіслати фотографу на ретуш
              </button>
            ) : (
              <p className="text-xs text-center text-brand-muted font-medium py-2">
                Збережено для вашого зручного перегляду та завантаження
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Floating Action Bar ──────────────────────────────────────────────────────
function FloatingBar({ selectedCount, allowDownload, onShare, onFavorites, onContacts, onDownload }: {
  selectedCount: number; allowDownload: boolean; galleryId: string; activeSectionId: string;
  onShare: () => void; onFavorites: () => void; onContacts: () => void; onDownload: () => void;
}) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-white/95 backdrop-blur-md border border-[#EEDCD5]/60 rounded-full shadow-2xl px-6 py-2.5">
      <button onClick={onContacts} className="flex flex-col items-center gap-1 px-4 rounded-full hover:opacity-80 transition-opacity group min-w-[60px]">
        <Menu className="w-5 h-5 text-[#5C2434]" />
        <span className="text-[11px] font-medium text-[#7A846A] tracking-tight">Контакти</span>
      </button>
      {(allowDownload ?? true) && (
        <button
          onClick={onDownload}
          className="flex flex-col items-center justify-center text-xs text-stone-700 hover:text-stone-900 transition px-3 py-1 font-medium group min-w-[60px]"
        >
          <svg className="w-5 h-5 mb-0.5 text-[#5C2434]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span className="text-[11px] font-medium text-[#7A846A] tracking-tight">Завантажити</span>
        </button>
      )}
      <button onClick={onShare} className="flex flex-col items-center gap-1 px-4 rounded-full hover:opacity-80 transition-opacity group min-w-[60px]">
        <Share2 className="w-5 h-5 text-[#5C2434]" />
        <span className="text-[11px] font-medium text-[#7A846A] tracking-tight">Поділитися</span>
      </button>
      <button onClick={onFavorites} className="flex flex-col items-center gap-1 px-4 rounded-full hover:opacity-80 transition-opacity group min-w-[60px] relative">
        <Heart className={`w-5 h-5 transition-colors ${selectedCount > 0 ? "fill-[#5C2434] text-[#5C2434]" : "text-[#5C2434]"}`} />
        <span className="text-[11px] font-medium text-[#7A846A] tracking-tight">Обране</span>
        {selectedCount > 0 && (
          <span className="absolute -top-1.5 right-2 bg-[#5C2434] text-white text-[9px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
            {selectedCount}
          </span>
        )}
      </button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ClientGalleryPage() {
  const params = useParams();
  const token = params?.token as string;

  const [data, setData] = useState<GalleryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeSection, setActiveSection] = useState<string>("all");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showFavoritesSheet, setShowFavoritesSheet] = useState(false);
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const loadGallery = useCallback(() => {
    if (!token) return;
    setLoading(true);
    fetch(`/api/client/galleries/${token}`)
      .then(async (res) => { if (!res.ok) throw new Error("Галерею не знайдено або доступ обмежено"); return res.json(); })
      .then((json: GalleryData) => {
        setData(json);
        const title = json.photographer?.studioName
          ? `${json.title} | ${json.photographer.studioName}`
          : json.title;
        document.title = title;
        try {
          const saved = localStorage.getItem(`gallery_fav_${json.id}`);
          if (saved) setSelectedIds(new Set(JSON.parse(saved)));
        } catch { /* ok */ }
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { loadGallery(); }, [loadGallery]);

  useEffect(() => {
    if (!data) return;
    try { localStorage.setItem(`gallery_fav_${data.id}`, JSON.stringify(Array.from(selectedIds))); } catch { /* ok */ }
  }, [selectedIds, data]);

  const toggleFavorite = useCallback((photoId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(photoId)) {
        next.delete(photoId);
      } else {
        if (data?.maxSelectionCount && next.size >= data.maxSelectionCount) {
          alert(`Досягнуто ліміт відбору (${data.maxSelectionCount} шт.)`);
          return prev;
        }
        next.add(photoId);
      }
      return next;
    });
  }, [data?.maxSelectionCount]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    if (sectionId === "all") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    sectionRefs.current[sectionId]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-brand-bg font-sans">
      <div className="w-9 h-9 border-4 border-brand-border border-t-brand-primary rounded-full animate-spin" />
      <span className="text-brand-muted text-sm">Завантаження галереї...</span>
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-brand-bg font-sans text-center px-6">
      <Camera className="w-16 h-16 text-brand-muted mb-2" />
      <p className="text-brand-muted text-lg max-w-sm">{error || "Галерею не знайдено"}</p>
    </div>
  );

  if (data.isExpired) return <ExpiredScreen dateString={data.expiresAt} />;

  const shootDateStr = data.shootDate
    ? new Date(data.shootDate).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const sections = data.sections || [];
  const displayPhotos = activeSection === "all" ? data.photos : data.photos.filter((p) => p.sectionId === activeSection);
  const allTabs = [{ id: "all", label: "Всі фото" }, ...sections.map((s) => ({ id: s.id, label: s.title }))];

  const photographerName = data.photographer.studioName || data.photographer.name;

  return (
    <div className="min-h-screen bg-brand-bg font-sans">

  return (
    <div className="min-h-screen bg-brand-bg font-sans flex flex-col xl:flex-row">
      {/* Ліва колонка: Hero + Grid */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Hero Section */}
        <div className="relative h-[60vh] min-h-[400px] flex items-end">
          {data.coverUrl ? (
            <img src={data.coverUrl} alt={data.title} className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 w-full h-full bg-neutral-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/60" />

          {/* Top Bar inside Hero */}
          <div className="absolute top-0 left-0 right-0 p-6 md:p-8 flex items-center justify-between z-10">
            <div className="flex items-center gap-3">
              {data.photographer.logoUrl ? (
                <img src={data.photographer.logoUrl} className="h-8 object-contain" alt={photographerName} />
              ) : (
                <span className="text-white font-serif font-bold tracking-widest text-xl drop-shadow-md">PIXORA</span>
              )}
              <span className="text-white/60 text-sm hidden md:inline-block ml-4 drop-shadow-md">
                Галереї / {data.title}
              </span>
            </div>
          </div>

          {/* Hero Content */}
          <div className="relative z-10 w-full p-6 md:p-12 pb-10 flex items-end justify-between">
            <div>
              <h1 className="text-white font-serif text-4xl sm:text-5xl md:text-6xl mb-4 font-bold drop-shadow-lg leading-tight">{data.title}</h1>
              <p className="text-white/80 text-sm md:text-base font-medium drop-shadow-md flex items-center gap-2">
                {shootDateStr || "Фотогалерея"} {data.clientName && `— ${data.clientName}`}
              </p>
              <p className="text-white/60 text-xs mt-2 max-w-xl">
                Найкращі емоції, щирі моменти та любов у кожному кадрі.
              </p>
            </div>
            
            <div className="hidden md:flex flex-col items-end">
               <div className="text-white/80 text-sm font-semibold mb-2">
                 1 / {data.totalPhotos} <span className="ml-2">→</span>
               </div>
            </div>
          </div>
        </div>

        {/* Filters & Tabs */}
        <div className="sticky top-0 z-40 bg-brand-bg/95 backdrop-blur-md pt-6 pb-4 border-b border-brand-border shadow-sm px-6 md:px-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-x-auto w-full scrollbar-hide">
              <button
                onClick={() => setActiveSection("all")}
                className={`px-6 py-2.5 rounded-full text-sm font-bold transition whitespace-nowrap border ${
                  activeSection === "all"
                    ? "bg-brand-primary text-white border-brand-primary shadow-md"
                    : "bg-white text-brand-text border-brand-border hover:border-brand-primary/50"
                }`}
              >
                Усі
              </button>
              <button
                onClick={() => setActiveSection("favorites")}
                className={`px-6 py-2.5 rounded-full text-sm font-bold transition whitespace-nowrap flex items-center gap-2 border ${
                  activeSection === "favorites"
                    ? "bg-brand-primary text-white border-brand-primary shadow-md"
                    : "bg-white text-brand-text border-brand-border hover:border-brand-primary/50"
                }`}
              >
                <Heart className="w-4 h-4" /> Обрані
              </button>
              
              {sections.map((s) => (
                <button key={s.id} onClick={() => setActiveSection(s.id)}
                  className={`px-6 py-2.5 rounded-full text-sm font-bold transition whitespace-nowrap border ${
                    activeSection === s.id
                      ? "bg-brand-primary text-white border-brand-primary shadow-md"
                      : "bg-white text-brand-text border-brand-border hover:border-brand-primary/50"
                  }`}>
                  {s.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Photo Grid */}
        <div className="px-6 md:px-12 py-8 pb-32">
          {sections.length > 0 && activeSection === "all" ? (
            <div className="space-y-12">
              {sections.map((section) => {
                const sp = data.photos.filter((p) => p.sectionId === section.id);
                if (sp.length === 0) return null;
                return (
                  <div key={section.id} ref={(el) => { sectionRefs.current[section.id] = el; }}>
                    <h2 className="text-2xl font-serif font-bold text-brand-text mb-6">{section.title}</h2>
                    <PhotoGrid photos={sp} allPhotos={data.photos} selectedIds={selectedIds} onToggle={toggleFavorite} onOpen={setLightboxIndex} />
                  </div>
                );
              })}
              {(() => {
                const un = data.photos.filter((p) => !p.sectionId);
                if (!un.length) return null;
                return (
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-brand-text mb-6">Інші фото</h2>
                    <PhotoGrid photos={un} allPhotos={data.photos} selectedIds={selectedIds} onToggle={toggleFavorite} onOpen={setLightboxIndex} />
                  </div>
                );
              })()}
            </div>
          ) : displayPhotos.length === 0 ? (
            <p className="text-center text-brand-muted py-20 font-medium">Немає фотографій у цьому розділі</p>
          ) : (
            <PhotoGrid photos={displayPhotos} allPhotos={data.photos} selectedIds={selectedIds} onToggle={toggleFavorite} onOpen={setLightboxIndex} />
          )}
        </div>
      </div>

      {/* Права колонка: Дії (Sidebar) */}
      <div className="w-full xl:w-[380px] bg-white border-l border-brand-border flex flex-col p-8 shrink-0">
        <h3 className="text-xl font-serif font-bold text-brand-text mb-1">Замовити галерею</h3>
        <div className="text-3xl font-bold text-brand-text mb-4">$49</div>
        <p className="text-sm text-brand-muted mb-8 border-b border-brand-border pb-8">
          Доступ до всіх фото<br/>
          + завантаження в HD
        </p>

        <button className="w-full bg-brand-primary hover:bg-brand-primary-hover text-white py-3.5 rounded-xl font-bold mb-4 shadow-sm transition-colors">
          Оплатити
        </button>
        <button className="w-full bg-white border-2 border-brand-border hover:border-brand-primary text-brand-text py-3.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-2">
          <UploadCloud className="w-5 h-5" />
          Поділитися галереєю
        </button>

        {data.maxSelectionCount !== null && (
          <div className="mt-8 p-6 bg-brand-bg rounded-2xl">
            <div className="flex items-center justify-between text-brand-text text-sm font-bold mb-2">
              <span className="flex items-center gap-2"><Heart className="w-4 h-4 fill-current text-brand-primary"/> Відбір</span>
              <span>{selectedIds.size} / {data.maxSelectionCount}</span>
            </div>
            <div className="h-1.5 w-full bg-brand-border rounded-full overflow-hidden mb-4">
              <div 
                className="h-full bg-brand-primary transition-all duration-300"
                style={{ width: `${Math.min((selectedIds.size / data.maxSelectionCount) * 100, 100)}%` }}
              />
            </div>
            {selectedIds.size > 0 && (
              <button onClick={() => setShowContactsModal(true)} className="w-full bg-brand-text hover:bg-black text-white py-2.5 rounded-xl font-semibold text-sm transition-colors">
                Завершити відбір
              </button>
            )}
          </div>
        )}

        <div className="mt-auto pt-12 flex flex-col items-center text-center">
           <div className="w-32 h-32 bg-white border border-brand-border p-2 rounded-xl shadow-sm mb-4">
             {/* Імітація QR коду */}
             <div className="w-full h-full bg-brand-text/5 flex flex-wrap gap-1 p-2">
                {Array.from({length: 16}).map((_, i) => <div key={i} className="w-4 h-4 bg-brand-text rounded-sm opacity-80" style={{opacity: Math.random()}}></div>)}
             </div>
           </div>
           <p className="text-xs font-semibold text-brand-muted max-w-[180px]">
             Скануйте QR-код щоб поділитися цією галереєю
           </p>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox photos={data.photos} index={lightboxIndex} selectedIds={selectedIds}
          onToggleFavorite={toggleFavorite} onClose={() => setLightboxIndex(null)}
          galleryToken={token} allowDownload={data.allowDownload} />
      )}

      {/* Floating Bar */}
      <FloatingBar selectedCount={selectedIds.size} allowDownload={data.allowDownload} galleryId={data.id} activeSectionId={activeSection === "all" ? "" : activeSection} onShare={handleShare} onFavorites={() => setShowFavoritesSheet(true)} onContacts={() => setShowContactsModal(true)} onDownload={() => setShowDownloadModal(true)} />

      {/* Share toast */}
      {shareCopied && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-brand-text text-white px-5 py-2.5 rounded-full text-sm font-medium shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-400" /> Посилання скопійовано!
        </div>
      )}

      {/* Modals */}
      {showContactsModal && (
        <ContactsModal photographer={data.photographer} onClose={() => setShowContactsModal(false)} />
      )}
      {showSubmitModal && (
        <SubmissionModal selectedCount={selectedIds.size} galleryId={data.id} selectedIds={selectedIds} onClose={() => setShowSubmitModal(false)} />
      )}
      {showDownloadModal && (
        <DownloadModal photos={data.photos} sections={sections} galleryId={data.id} favIds={selectedIds} onClose={() => setShowDownloadModal(false)} />
      )}
      {showFavoritesSheet && (
        <FavoritesSheet galleryId={data.id} photos={data.photos} selectedIds={selectedIds} maxSelectionCount={data.maxSelectionCount} allowSelectionSubmission={data.allowSelection && !data.isSelectionLocked} onToggle={toggleFavorite} onSubmit={() => { setShowFavoritesSheet(false); setShowSubmitModal(true); }} onClear={() => { setSelectedIds(new Set()); setShowFavoritesSheet(false); }} onClose={() => setShowFavoritesSheet(false)} />
      )}
    </div>
  );
}
