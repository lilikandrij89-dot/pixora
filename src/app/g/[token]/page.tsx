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
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4 px-3 sm:px-8 py-6">
        {photos.slice(0, visibleCount).map((photo) => {
          const globalIdx = allPhotos.findIndex((p) => p.id === photo.id);
          const isFav = selectedIds.has(photo.id);
          const srcUrl = photo.previewUrl || photo.thumbUrl || "";
          
          return (
            <div key={photo.id} onClick={() => onOpen(globalIdx)}
              className={`break-inside-avoid relative rounded-2xl overflow-hidden group bg-white shadow-xs hover:shadow-md transition-all duration-300 cursor-zoom-in border-[3px] ${isFav ? "border-primary" : "border-transparent"}`}>
              {srcUrl ? (
                <img src={srcUrl} alt={photo.originalName} loading="lazy" decoding="async"
                  style={{ aspectRatio: photo.width && photo.height ? `${photo.width}/${photo.height}` : 'auto' }}
                  className="w-full h-auto object-cover block transition-transform duration-500 group-hover:scale-[1.02]" />
              ) : (
                <div className="w-full aspect-[3/2] flex items-center justify-center text-muted-foreground text-xs">
                  Без фото
                </div>
              )}
              
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onToggle(photo.id); }}
                aria-label={isFav ? "Видалити з обраних" : "Додати до обраних"}
                className={`absolute top-3 right-3 min-h-[44px] min-w-[44px] w-11 h-11 rounded-full transition-all duration-200 z-10 flex items-center justify-center cursor-pointer shadow-md ${
                  isFav 
                    ? "bg-primary text-white scale-105" 
                    : "bg-black/35 backdrop-blur-md text-white/90 hover:bg-black/60 md:opacity-0 md:group-hover:opacity-100"
                }`}
              >
                <Heart className={`w-5 h-5 ${isFav ? "fill-white" : ""}`} />
              </button>
            </div>
          );
        })}
      </div>
      {visibleCount < photos.length && (
        <div ref={observerRef} className="h-20 w-full flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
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
  const touchStartX = useRef<number | null>(null);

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

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (diff > 50) prev(); // swipe right -> previous
    if (diff < -50) next(); // swipe left -> next
    touchStartX.current = null;
  };

  const photo = photos[current];
  const isFav = selectedIds.has(photo.id);

  return (
    <div
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-xl flex items-center justify-center select-none"
    >
      {/* Top Header Bar */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 sm:px-6 py-4 z-20"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-white/60 text-xs sm:text-sm font-medium tracking-wide">
          {current + 1} / {photos.length}
        </span>
        <div className="flex items-center gap-2 sm:gap-3">
          {allowDownload && (
            <a
              href={`/api/client/galleries/${galleryToken}/photos/${photo.id}/download`}
              className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center gap-2 text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Завантажити</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(photo.id)}
            className={`min-h-[44px] px-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
              isFav
                ? "bg-primary border-primary text-white shadow-md shadow-primary/30"
                : "bg-white/10 hover:bg-white/20 border-white/15 text-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
            <span className="hidden sm:inline">{isFav ? "В обраному" : "В обране"}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Previous Arrow */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); prev(); }}
        aria-label="Попереднє фото"
        className="absolute left-2 sm:left-4 z-20 min-h-[48px] min-w-[48px] w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 border border-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      {/* Image container */}
      <div onClick={(e) => e.stopPropagation()} className="mt-14 px-4 flex flex-col items-center">
        {photo.previewUrl ? (
          <img
            src={photo.previewUrl}
            alt={photo.originalName}
            className="max-w-[92vw] max-h-[80vh] object-contain rounded-lg shadow-2xl block"
          />
        ) : (
          <div className="w-80 h-56 bg-white/5 rounded-lg flex items-center justify-center text-white/40 text-xs">
            Немає прев'ю
          </div>
        )}
        <p className="text-center text-white/40 text-xs mt-3 tracking-wide truncate max-w-xs sm:max-w-md">
          {photo.originalName}
        </p>
      </div>
      
      {/* Next Arrow */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); next(); }}
        aria-label="Наступне фото"
        className="absolute right-2 sm:right-4 z-20 min-h-[48px] min-w-[48px] w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 border border-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  );
}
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

      {/* Clean Header based on Screenshot 1 */}
      <div className="pt-8 px-6 max-w-[1400px] mx-auto">
        <div className="flex items-center gap-3 mb-6">
          {data.photographer.logoUrl ? (
            <img src={data.photographer.logoUrl} className="h-8 object-contain" alt={photographerName} />
          ) : data.photographer.avatarUrl ? (
            <img src={data.photographer.avatarUrl} className="w-8 h-8 rounded-full object-cover" alt={photographerName} />
          ) : (
            <div className="w-8 h-8 rounded-full bg-brand-primary text-white font-bold flex items-center justify-center text-xs">
              {(photographerName || "?").charAt(0).toUpperCase()}
            </div>
          )}
          {!data.photographer.logoUrl && (
             <span className="text-brand-text font-serif font-bold tracking-widest text-lg">PIXORA</span>
          )}
        </div>

        <h1 className="text-brand-primary font-serif text-3xl sm:text-4xl md:text-5xl mb-4 font-medium">{data.title}</h1>

        {data.maxSelectionCount !== null ? (
          <div className="flex flex-col gap-2 max-w-sm mb-8">
            <div className="flex items-center gap-2 text-brand-primary text-sm font-semibold">
              <Heart className="w-4 h-4 fill-current" />
              <span>{selectedIds.size} з {data.maxSelectionCount}</span>
            </div>
            <div className="h-1.5 w-full bg-brand-border rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-primary transition-all duration-300"
                style={{ width: `${Math.min((selectedIds.size / data.maxSelectionCount) * 100, 100)}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-brand-primary text-sm font-semibold mb-8">
            <Heart className="w-4 h-4 fill-current" />
            <span>{selectedIds.size} обрано</span>
          </div>
        )}
      </div>

      {/* Filters & Tabs */}
      <div className="sticky top-0 z-40 bg-brand-bg/95 backdrop-blur-md pt-4 pb-2 border-b border-brand-border shadow-sm mb-6">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 flex flex-col sm:flex-row items-center gap-4 justify-between">
          
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-hide">
            <button
              onClick={() => setActiveSection("all")}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap border ${
                activeSection === "all"
                  ? "bg-brand-primary text-white border-brand-primary shadow-md"
                  : "bg-white text-brand-text border-brand-border hover:border-brand-primary/50"
              }`}
            >
              Усі
            </button>
            <button
              onClick={() => setActiveSection("favorites")}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap flex items-center gap-2 border ${
                activeSection === "favorites"
                  ? "bg-brand-primary text-white border-brand-primary shadow-md"
                  : "bg-white text-brand-text border-brand-border hover:border-brand-primary/50"
              }`}
            >
              <Heart className="w-4 h-4" /> Обрані
            </button>
            
            {sections.map((s) => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap border ${
                  activeSection === s.id
                    ? "bg-brand-primary text-white border-brand-primary shadow-md"
                    : "bg-white text-brand-text border-brand-border hover:border-brand-primary/50"
                }`}>
                {s.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
             <div className="relative w-full sm:w-64">
               <input type="text" placeholder="Пошук за назвою..." className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-brand-border text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary" />
               <svg className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
             </div>
          </div>
        </div>
      </div>

      {/* Photo Grid */}
      <div className="max-w-[1400px] mx-auto px-4 py-8 pb-32">
        {sections.length > 0 && activeSection === "all" ? (
          <div className="space-y-12">
            {sections.map((section) => {
              const sp = data.photos.filter((p) => p.sectionId === section.id);
              if (sp.length === 0) return null;
              return (
                <div key={section.id} ref={(el) => { sectionRefs.current[section.id] = el; }}>
                  <h2 className="text-2xl font-bold text-brand-text mb-6 pb-3 border-b border-brand-border">{section.title}</h2>
                  <PhotoGrid photos={sp} allPhotos={data.photos} selectedIds={selectedIds} onToggle={toggleFavorite} onOpen={setLightboxIndex} />
                </div>
              );
            })}
            {(() => {
              const un = data.photos.filter((p) => !p.sectionId);
              if (!un.length) return null;
              return (
                <div>
                  <h2 className="text-2xl font-bold text-brand-text mb-6 pb-3 border-b border-brand-border">Інші фото</h2>
                  <PhotoGrid photos={un} allPhotos={data.photos} selectedIds={selectedIds} onToggle={toggleFavorite} onOpen={setLightboxIndex} />
                </div>
              );
            })()}
          </div>
        ) : displayPhotos.length === 0 ? (
          <p className="text-center text-brand-muted py-20">Немає фотографій у цьому розділі</p>
        ) : (
          <PhotoGrid photos={displayPhotos} allPhotos={data.photos} selectedIds={selectedIds} onToggle={toggleFavorite} onOpen={setLightboxIndex} />
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-brand-border bg-white py-12 text-center px-6">
        <div className="max-w-lg mx-auto">
          <p className="text-brand-muted text-xs uppercase tracking-widest font-semibold mb-4">ЗАЛИШІТЬ ВІДГУК АБО НАПИШІТЬ НАМ</p>
          <button onClick={() => setShowContactsModal(true)}
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold px-8 py-3 rounded-full shadow-sm transition mb-12">
            <MessageCircle className="w-4 h-4" /> Контакти
          </button>
          
          <div className="flex flex-col items-center gap-3">
            {data.photographer.logoUrl ? (
              <img src={data.photographer.logoUrl} className="h-12 object-contain opacity-70" alt={photographerName} />
            ) : data.photographer.avatarUrl ? (
              <img src={data.photographer.avatarUrl} className="w-12 h-12 rounded-full opacity-80" alt={photographerName} />
            ) : (
              <img src="/logo.png" width={40} height={40} className="rounded-full shadow-sm opacity-60" alt="Pixora" />
            )}
            <p className="text-brand-muted text-xs font-medium">
              {data.photographer.customFooter || `© ${new Date().getFullYear()} ${photographerName}. Всі права захищено.`}
            </p>
            {data.expiresAt && (
              <p className="text-brand-muted/70 text-[10px] mt-1">
                Фото зберігаються до {new Date(data.expiresAt).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>
            {data.photographer.subscriptionTier === "FREE" || !data.photographer.subscriptionTier ? (
              <div className="flex flex-col items-center gap-1 mt-4">
                <a href="https://pixora.app" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 transition text-brand-muted text-[10px] font-semibold uppercase tracking-wider">
                  <img src="/logo.png" width={14} height={14} alt="Pixora" className="opacity-80" />
                  Powered by Pixora
                </a>
              </div>
            ) : null}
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
