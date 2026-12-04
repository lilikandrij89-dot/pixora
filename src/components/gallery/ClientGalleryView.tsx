"use client";

import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import confetti from "canvas-confetti";
import { downloadZipInBrowser } from "@/lib/client-downloader";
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
  Search,
  Sparkles,
  Layers,
  ArrowDown,
  Trash2,
  ExternalLink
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
  accessToken?: string;
}

// ─── Expired Screen ───────────────────────────────────────────────────────────
function ExpiredScreen({ dateString, photographer }: { dateString: string | null | undefined; photographer?: GalleryData['photographer'] }) {
  const [showContacts, setShowContacts] = useState(false);
  const d = dateString
    ? new Date(dateString).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
    : "невідомо";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] font-sans px-4">
      <div className="bg-white border border-[#E8DCD5] rounded-3xl p-8 sm:p-10 w-full max-w-md text-center shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#5C1D2E] via-[#8C2B45] to-[#D48B80]" />
        <div className="w-16 h-16 rounded-2xl bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 flex items-center justify-center mx-auto mb-6 text-[#5C1D2E]">
          <Clock className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-[#1C1317] mb-3">Доступ до галереї закрито</h1>
        <p className="text-[#5C4E55] text-sm leading-relaxed mb-6">
          Термін активного доступу закінчився {d}. Зверніться до фотографа для поновлення посилання або завантаження архіву.
        </p>
        {photographer && (
          <button
            onClick={() => setShowContacts(true)}
            className="w-full py-3.5 px-6 rounded-xl bg-[#5C1D2E] hover:bg-[#8C2B45] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <MessageCircle className="w-4 h-4" /> Зв&apos;язатися з фотографом
          </button>
        )}
      </div>
      {showContacts && photographer && (
        <ContactsModal photographer={photographer} onClose={() => setShowContacts(false)} />
      )}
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

  const studioName = photographer.studioName || photographer.name || "Фотограф";

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div onClick={(e) => e.stopPropagation()} className="bg-white border border-[#E8DCD5] rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8DCD5]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#5C1D2E]" />
            <h2 className="text-lg font-serif font-bold text-[#1C1317] tracking-wide">Контакти фотографа</h2>
          </div>
          <button 
            onClick={onClose} 
            className="w-9 h-9 rounded-xl bg-[#F5EFEB] hover:bg-[#EAE2DC] text-[#7A6B72] hover:text-[#1C1317] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex flex-col items-center mb-6 text-center">
          {photographer.avatarUrl ? (
            <img 
              src={photographer.avatarUrl} 
              className="w-20 h-20 rounded-full object-cover mb-3 ring-2 ring-[#5C1D2E]/20 shadow-md" 
              alt={photographer.name} 
            />
          ) : photographer.logoUrl ? (
            <img 
              src={photographer.logoUrl} 
              className="h-16 max-w-[180px] object-contain mb-3" 
              alt={photographer.name} 
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#5C1D2E] text-white flex items-center justify-center text-2xl font-serif font-bold mb-3 shadow-md">
              {studioName.charAt(0).toUpperCase()}
            </div>
          )}
          <h3 className="text-xl font-serif font-bold text-[#1C1317]">{studioName}</h3>
          {photographer.studioName && photographer.name && (
            <p className="text-xs text-[#5C4E55] mt-0.5">{photographer.name}</p>
          )}
        </div>

        <div className="space-y-2.5">
          {photographer.instagram && (
            <a 
              href={`https://instagram.com/${photographer.instagram.replace('@', '')}`} 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#FCFAF8] hover:bg-[#F5EFEB] border border-[#E8DCD5] transition-colors text-[#1C1317] group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600">
                  <AtSign className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold">{photographer.instagram}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-[#7A6B72] group-hover:text-[#1C1317] transition-colors" />
            </a>
          )}
          {photographer.telegram && (
            <a 
              href={`https://t.me/${photographer.telegram.replace('@', '')}`} 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#FCFAF8] hover:bg-[#F5EFEB] border border-[#E8DCD5] transition-colors text-[#1C1317] group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
                  <Send className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold">{photographer.telegram}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-[#7A6B72] group-hover:text-[#1C1317] transition-colors" />
            </a>
          )}
          {photographer.phone && (
            <a 
              href={`tel:${photographer.phone.replace(/[^0-9+]/g, '')}`} 
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#FCFAF8] hover:bg-[#F5EFEB] border border-[#E8DCD5] transition-colors text-[#1C1317] group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <Phone className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold">{photographer.phone}</span>
              </div>
              <span className="text-xs text-[#5C4E55] font-medium">Зателефонувати</span>
            </a>
          )}
          {photographer.website && (
            <a 
              href={photographer.website.startsWith('http') ? photographer.website : `https://${photographer.website}`} 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#FCFAF8] hover:bg-[#F5EFEB] border border-[#E8DCD5] transition-colors text-[#1C1317] group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                  <Globe className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold">{photographer.website.replace(/^https?:\/\//, '')}</span>
              </div>
              <ExternalLink className="w-4 h-4 text-[#7A6B72] group-hover:text-[#1C1317] transition-colors" />
            </a>
          )}
          {!photographer.instagram && !photographer.telegram && !photographer.phone && !photographer.website && (
            <p className="text-center text-[#7A6B72] text-sm py-4">Контакти не вказано</p>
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
  const [visibleCount, setVisibleCount] = useState(32);
  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisibleCount((c) => Math.min(c + 32, photos.length));
      }
    }, { rootMargin: "600px" });
    
    const current = observerRef.current;
    if (current) observer.observe(current);
    return () => { if (current) observer.disconnect(); };
  }, [photos.length]);

  useEffect(() => {
    setVisibleCount(32);
  }, [photos]);

  return (
    <>
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
        {photos.slice(0, visibleCount).map((photo) => {
          const globalIdx = allPhotos.findIndex((p) => p.id === photo.id);
          const isFav = selectedIds.has(photo.id);
          const srcUrl = photo.previewUrl || photo.thumbUrl || "";
          
          return (
            <div 
              key={photo.id} 
              onClick={() => onOpen(globalIdx)}
              className={`break-inside-avoid relative rounded-2xl overflow-hidden group bg-[#FAF8F5] border transition-all duration-300 cursor-zoom-in ${
                isFav 
                  ? "border-[#5C1D2E] ring-2 ring-[#5C1D2E]/30 shadow-md" 
                  : "border-[#E8DCD5] hover:border-[#5C1D2E]/40 shadow-xs hover:shadow-lg"
              }`}
            >
              {srcUrl ? (
                <img 
                  src={srcUrl} 
                  alt={photo.originalName} 
                  loading="lazy" 
                  decoding="async"
                  style={{ aspectRatio: photo.width && photo.height ? `${photo.width}/${photo.height}` : 'auto' }}
                  className="w-full h-auto object-cover block transition-transform duration-500 group-hover:scale-[1.025]" 
                />
              ) : (
                <div className="w-full aspect-[3/2] flex items-center justify-center text-[#7A6B72] text-xs">
                  Без прев&apos;ю
                </div>
              )}
              
              {/* Subtle Vignette Gradient on Hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Bottom filename badge on hover */}
              <div className="absolute bottom-3 left-3 right-12 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                <span className="text-[11px] font-medium text-white/80 truncate block drop-shadow-md">
                  {photo.originalName}
                </span>
              </div>

              {/* Heart Button */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onToggle(photo.id); }}
                aria-label={isFav ? "Видалити з обраних" : "Додати до обраних"}
                className={`absolute top-3 right-3 min-h-[44px] min-w-[44px] w-11 h-11 rounded-full transition-all duration-200 z-10 flex items-center justify-center cursor-pointer shadow-lg backdrop-blur-md ${
                  isFav 
                    ? "bg-rose-600 text-white scale-105 shadow-rose-900/50" 
                    : "bg-black/50 border border-white/15 text-white/80 hover:text-white hover:bg-black/75 md:opacity-0 md:group-hover:opacity-100"
                }`}
              >
                <Heart className={`w-5 h-5 ${isFav ? "fill-white text-white" : ""}`} />
              </button>
            </div>
          );
        })}
      </div>
      {visibleCount < photos.length && (
        <div ref={observerRef} className="h-24 w-full flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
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
      className="fixed inset-0 z-[2500] bg-black/95 backdrop-blur-2xl flex items-center justify-center select-none"
    >
      {/* Top Header Bar */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 sm:px-8 py-5 z-20 bg-gradient-to-b from-black/80 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="text-white/60 text-xs sm:text-sm font-medium tracking-wide">
            {current + 1} / {photos.length}
          </span>
          <span className="hidden sm:inline-block text-white/30">•</span>
          <span className="hidden sm:inline-block text-white/50 text-xs truncate max-w-xs">
            {photo.originalName}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {allowDownload && (
            <a
              href={`/api/client/galleries/${galleryToken}/photos/${photo.id}/download`}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center gap-2 text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Завантажити</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(photo.id)}
            className={`min-h-[44px] px-4 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
              isFav
                ? "bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-900/40"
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
        className="absolute left-3 sm:left-6 z-20 min-h-[48px] min-w-[48px] w-12 h-12 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      {/* Image container */}
      <div onClick={(e) => e.stopPropagation()} className="px-4 max-h-[85vh] max-w-[92vw] flex flex-col items-center justify-center">
        {photo.previewUrl ? (
          <img
            src={photo.previewUrl}
            alt={photo.originalName}
            className="max-w-[92vw] max-h-[82vh] object-contain rounded-xl shadow-2xl block"
          />
        ) : (
          <div className="w-80 h-56 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center text-white/40 text-xs">
            Немає зображення
          </div>
        )}
      </div>
      
      {/* Next Arrow */}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); next(); }}
        aria-label="Наступне фото"
        className="absolute right-3 sm:right-6 z-20 min-h-[48px] min-w-[48px] w-12 h-12 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md"
      >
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
    if (!clientName.trim()) { setError("Будь ласка, вкажіть ваше ім'я"); return; }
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
          photoIds: Array.from(selectedIds) 
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Помилка при відправці відбору");
      
      // Fire celebration confetti!
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#E11D48", "#F59E0B", "#6366F1", "#10B981"]
      });

      setSuccess(true);
    } catch (err: any) { 
      setError(err.message); 
    } finally { 
      setIsSubmitting(false); 
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2200] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div onClick={(e) => e.stopPropagation()} className="bg-white border border-[#E8DCD5] rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative">
        {success ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#1C1317] mb-2">Підбірку надіслано!</h2>
            <p className="text-[#5C4E55] text-sm leading-relaxed mb-6">
              Фотограф отримав ваш список обраних знімків ({selectedCount} шт.) і невдовзі зв&apos;яжеться з вами щодо ретуші.
            </p>
            <button 
              onClick={onClose} 
              className="w-full py-3.5 rounded-xl bg-[#F5EFEB] hover:bg-[#E8DCD5] border border-[#E8DCD5] text-[#1C1317] font-semibold transition"
            >
              Закрити вікно
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="flex items-start justify-between mb-5 pb-4 border-b border-[#E8DCD5]">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#1C1317]">Надіслати підбірку</h2>
                <p className="text-[#5C4E55] text-xs mt-1">Обрано: <strong className="text-[#5C1D2E]">{selectedCount}</strong> фотографій</p>
              </div>
              <button 
                type="button" 
                onClick={onClose} 
                className="w-9 h-9 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C1317] uppercase tracking-wider mb-1.5">
                  Ваше ім&apos;я *
                </label>
                <input 
                  type="text" 
                  value={clientName} 
                  onChange={(e) => setClientName(e.target.value)} 
                  placeholder="Олена та Михайло" 
                  required 
                  className="w-full bg-[#FAF8F5] border border-[#E8DCD5] rounded-xl px-4 py-3 text-[#1C1317] placeholder-[#A8989F] focus:outline-none focus:border-[#5C1D2E] focus:ring-1 focus:ring-[#5C1D2E] transition-all text-sm font-medium" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1317] uppercase tracking-wider mb-1.5">
                  Email або Telegram
                </label>
                <input 
                  type="text" 
                  value={clientEmail} 
                  onChange={(e) => setClientEmail(e.target.value)} 
                  placeholder="email@example.com або @username" 
                  className="w-full bg-[#FAF8F5] border border-[#E8DCD5] rounded-xl px-4 py-3 text-[#1C1317] placeholder-[#A8989F] focus:outline-none focus:border-[#5C1D2E] focus:ring-1 focus:ring-[#5C1D2E] transition-all text-sm font-medium" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1317] uppercase tracking-wider mb-1.5">
                  Побажання до ретуші
                </label>
                <textarea 
                  value={comment} 
                  onChange={(e) => setComment(e.target.value)} 
                  placeholder="Особливі побажання, корекція тонів, видалення деталей..." 
                  rows={3} 
                  className="w-full bg-[#FAF8F5] border border-[#E8DCD5] rounded-xl px-4 py-3 text-[#1C1317] placeholder-[#A8989F] focus:outline-none focus:border-[#5C1D2E] focus:ring-1 focus:ring-[#5C1D2E] transition-all text-sm resize-none font-medium" 
                />
              </div>
            </div>

            {error && (
              <p className="mt-3 text-[#991B1B] text-xs bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>
            )}

            <button 
              type="submit" 
              disabled={isSubmitting} 
              className="mt-6 w-full flex items-center justify-center gap-2 bg-[#5C1D2E] hover:bg-[#4A1725] text-white font-semibold py-3.5 rounded-xl shadow-md transition disabled:opacity-50 text-sm cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Відправка...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Надіслати фотографу
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── Download Modal ────────────────────────────────────────────────────────────
function DownloadModal({ photos, sections, galleryId, favIds, onClose }: {
  photos: Photo[]; sections: Section[]; galleryId: string; favIds: Set<string>; onClose: () => void;
}) {
  const [selectedOpt, setSelectedOpt] = useState<string>("all");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{ current: number; total: number } | null>(null);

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

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadProgress(null);

    try {
      let urlsEndpoint = `/api/client/galleries/${galleryId}/download-urls`;
      if (selectedOpt === "favorites" && favPhotos.length > 0) {
        urlsEndpoint += `?photoIds=${favPhotos.map((p) => p.id).join(",")}`;
      } else if (selectedOpt !== "all") {
        urlsEndpoint += `?sectionId=${selectedOpt}`;
      }

      const res = await fetch(urlsEndpoint);
      if (!res.ok) throw new Error("Помилка отримання посилань");
      const json = await res.json();

      if (!json.photos || json.photos.length === 0) {
        throw new Error("Немає доступних фото для завантаження");
      }

      let zipName = json.galleryTitle || "archive";
      if (selectedOpt === "favorites") zipName += " - Обрані";
      else if (selectedOpt !== "all") {
        const sec = sections.find((s) => s.id === selectedOpt);
        if (sec) zipName += ` - ${sec.title}`;
      }

      await downloadZipInBrowser({
        items: json.photos,
        zipFilename: `${zipName}.zip`,
        onProgress: (current: number, total: number) => {
          setDownloadProgress({ current, total });
        },
      });
      onClose();
    } catch (err: any) {
      console.warn("Client ZIP failed:", err);
      alert("Не вдалося сформувати архів у браузері. Перевірте з'єднання або спробуйте скачати фотографії поштучно.");
    } finally {
      setIsDownloading(false);
      setDownloadProgress(null);
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2200] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div onClick={(e) => e.stopPropagation()} className="bg-white border border-[#E8DCD5] rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative">
        <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#E8DCD5]">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-[#5C1D2E]" />
            <h2 className="text-xl font-serif font-bold text-[#1C1317]">Завантажити фотографії</h2>
          </div>
          <button 
            onClick={onClose} 
            className="w-9 h-9 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-[#5C4E55] mb-4">
          Оберіть, які знімки зберегти на свій пристрій у повнорозмірному ZIP-архіві:
        </p>

        <div className="space-y-2 mb-6 max-h-[45vh] overflow-y-auto pr-1">
          <label className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all border ${
            selectedOpt === "all" 
              ? "bg-[#5C1D2E]/5 border-[#5C1D2E] text-[#1C1317] shadow-xs" 
              : "bg-[#FCFAF8] border-[#E8DCD5] text-[#1C1317] hover:bg-[#F5EFEB]"
          }`}>
            <div className="flex items-center gap-3">
              <input 
                type="radio" 
                name="downloadOption" 
                checked={selectedOpt === "all"} 
                onChange={() => setSelectedOpt("all")} 
                className="w-4 h-4 text-[#5C1D2E] focus:ring-[#5C1D2E]" 
              />
              <span className="font-semibold text-sm">Всі фотографії</span>
            </div>
            <span className="text-xs text-[#5C4E55] font-mono font-medium">{photos.length} шт • {formatBytes(totalSize)}</span>
          </label>

          {favPhotos.length > 0 && (
            <label className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all border ${
              selectedOpt === "favorites" 
                ? "bg-[#5C1D2E]/5 border-[#5C1D2E] text-[#1C1317] shadow-xs" 
                : "bg-[#FCFAF8] border-[#E8DCD5] text-[#1C1317] hover:bg-[#F5EFEB]"
            }`}>
              <div className="flex items-center gap-3">
                <input 
                  type="radio" 
                  name="downloadOption" 
                  checked={selectedOpt === "favorites"} 
                  onChange={() => setSelectedOpt("favorites")} 
                  className="w-4 h-4 text-[#5C1D2E] focus:ring-[#5C1D2E]" 
                />
                <span className="font-semibold text-sm flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 fill-[#5C1D2E] text-[#5C1D2E]" /> Тільки обрані
                </span>
              </div>
              <span className="text-xs text-[#5C4E55] font-mono font-medium">{favPhotos.length} шт • {formatBytes(favSize)}</span>
            </label>
          )}

          {sections.map(sec => {
            const secPhotos = photos.filter(p => p.sectionId === sec.id);
            if (secPhotos.length === 0) return null;
            const secSize = secPhotos.reduce((acc, p) => acc + (p.fileSize || 0), 0);
            
            return (
              <label key={sec.id} className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all border ${
                selectedOpt === sec.id 
                  ? "bg-[#5C1D2E]/5 border-[#5C1D2E] text-[#1C1317] shadow-xs" 
                  : "bg-[#FCFAF8] border-[#E8DCD5] text-[#1C1317] hover:bg-[#F5EFEB]"
              }`}>
                <div className="flex items-center gap-3">
                  <input 
                    type="radio" 
                    name="downloadOption" 
                    checked={selectedOpt === sec.id} 
                    onChange={() => setSelectedOpt(sec.id)} 
                    className="w-4 h-4 text-[#5C1D2E] focus:ring-[#5C1D2E]" 
                  />
                  <span className="font-semibold text-sm truncate max-w-[160px]">{sec.title}</span>
                </div>
                <span className="text-xs text-[#5C4E55] font-mono font-medium">{secPhotos.length} шт • {formatBytes(secSize)}</span>
              </label>
            );
          })}
        </div>

        <button 
          onClick={handleDownload} 
          disabled={isDownloading} 
          className="w-full bg-[#5C1D2E] hover:bg-[#4A1725] text-white font-semibold py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 text-sm cursor-pointer"
        >
          {isDownloading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {downloadProgress
                ? `Збирання ZIP: ${downloadProgress.current} із ${downloadProgress.total}...`
                : "Підготовка файлів..."}
            </>
          ) : (
            <>
              <Download className="w-4 h-4" /> Завантажити вибраний архів
            </>
          )}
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
  const [downloadProgress, setDownloadProgress] = useState<{ current: number; total: number } | null>(null);
  const favPhotos = photos.filter((p) => selectedIds.has(p.id));
  
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  const handleDownload = async () => {
    if (selectedIds.size === 0) return;
    setIsDownloading(true);
    setDownloadProgress(null);

    try {
      const photoIds = Array.from(selectedIds).join(",");
      const res = await fetch(`/api/client/galleries/${galleryId}/download-urls?photoIds=${encodeURIComponent(photoIds)}`);
      if (!res.ok) throw new Error("Помилка отримання посилань");
      const json = await res.json();

      if (!json.photos || json.photos.length === 0) {
        throw new Error("Немає фото для завантаження");
      }

      await downloadZipInBrowser({
        items: json.photos,
        zipFilename: "Обрані_фотографії.zip",
        onProgress: (current: number, total: number) => {
          setDownloadProgress({ current, total });
        },
      });
      onClose();
    } catch (err: any) {
      console.warn("Client ZIP favorites failed:", err);
      alert("Не вдалося сформувати архів у браузері. Перевірте з'єднання або завантажте фото поштучно.");
    } finally {
      setIsDownloading(false);
      setDownloadProgress(null);
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-[2100] bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div onClick={(e) => e.stopPropagation()} className="bg-white border border-[#E8DCD5] rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-6 shadow-2xl max-h-[85vh] flex flex-col relative">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E8DCD5]">
          <div>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 fill-[#5C1D2E] text-[#5C1D2E]" />
              <h2 className="text-lg font-serif font-bold text-[#1C1317]">Обрані фотографії</h2>
            </div>
            <p className="text-[#5C4E55] text-xs mt-0.5">
              {selectedIds.size} {maxSelectionCount ? `із ${maxSelectionCount} дозволених` : "фотографій"}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="w-9 h-9 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {favPhotos.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-[#5C4E55] py-12 gap-3">
            <div className="w-16 h-16 rounded-full bg-[#FAF8F5] border border-[#E8DCD5] flex items-center justify-center text-[#7A6B72]">
              <Heart className="w-8 h-8" />
            </div>
            <p className="text-sm text-center max-w-xs text-[#5C4E55]">
              Тисніть на сердечко на фотографіях, щоб зібрати улюблені кадри в цю колекцію
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4 pr-1">
            {favPhotos.map((photo) => (
              <div key={photo.id} className="relative rounded-xl overflow-hidden group bg-[#FAF8F5] border border-[#E8DCD5] aspect-square">
                <img 
                  src={photo.thumbUrl || photo.previewUrl || ""} 
                  alt={photo.originalName} 
                  className="w-full h-full object-cover" 
                />
                <button 
                  onClick={() => onToggle(photo.id)} 
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                  title="Видалити з обраних"
                >
                  <Trash2 className="w-6 h-6 text-red-400" />
                </button>
              </div>
            ))}
          </div>
        )}
        
        {favPhotos.length > 0 && (
          <div className="pt-4 border-t border-[#E8DCD5] space-y-2.5">
            <div className="flex gap-2">
              <button 
                onClick={onClear} 
                className="px-4 border border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] hover:bg-[#F5EFEB] py-3 rounded-xl font-medium transition text-xs cursor-pointer"
              >
                Очистити
              </button>
              <button 
                onClick={handleDownload} 
                disabled={isDownloading} 
                className="flex-1 flex items-center justify-center gap-2 bg-[#FCFAF8] hover:bg-[#F5EFEB] text-[#1C1317] border border-[#E8DCD5] py-3 rounded-xl font-semibold transition disabled:opacity-50 text-xs cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4 text-[#5C1D2E]" /> 
                {isDownloading ? (downloadProgress ? `Збирання: ${downloadProgress.current} із ${downloadProgress.total}...` : "Завантаження...") : "Завантажити обрані (ZIP)"}
              </button>
            </div>
            
            {allowSelectionSubmission ? (
              <button 
                onClick={onSubmit} 
                className="w-full flex items-center justify-center gap-2 bg-[#5C1D2E] hover:bg-[#4A1725] text-white py-3.5 rounded-xl font-semibold shadow-md transition text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" /> Надіслати фотографу на ретуш
              </button>
            ) : (
              <p className="text-[11px] text-center text-[#5C4E55] py-1">
                Відбір збережено локально на цьому пристрої для вашого комфорту
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Floating Action Dock ─────────────────────────────────────────────────────
function FloatingDock({ 
  selectedCount, 
  allowDownload, 
  onShare, 
  onFavorites, 
  onContacts, 
  onDownload 
}: {
  selectedCount: number; 
  allowDownload: boolean; 
  onShare: () => void; 
  onFavorites: () => void; 
  onContacts: () => void; 
  onDownload: () => void;
}) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 sm:gap-2 glass-dock rounded-full px-3 sm:px-5 py-2 shadow-xl border border-[#E8DCD5] bg-white/95">
      <button 
        onClick={onContacts} 
        className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-[#1C1317] hover:bg-[#F5EFEB] transition-all text-xs font-semibold cursor-pointer"
      >
        <MessageCircle className="w-4 h-4 text-[#5C1D2E]" />
        <span className="hidden sm:inline">Контакти</span>
      </button>

      {allowDownload && (
        <button
          onClick={onDownload}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-[#1C1317] hover:bg-[#F5EFEB] transition-all text-xs font-semibold cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#5C1D2E]" />
          <span className="hidden sm:inline">Завантажити</span>
        </button>
      )}

      <button 
        onClick={onShare} 
        className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-[#1C1317] hover:bg-[#F5EFEB] transition-all text-xs font-semibold cursor-pointer"
      >
        <Share2 className="w-4 h-4 text-[#5C1D2E]" />
        <span className="hidden sm:inline">Поділитися</span>
      </button>

      <button 
        onClick={onFavorites} 
        className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full transition-all text-xs font-semibold relative cursor-pointer ${
          selectedCount > 0 
            ? "bg-[#5C1D2E] hover:bg-[#4A1725] text-white shadow-md" 
            : "text-[#1C1317] hover:bg-[#F5EFEB]"
        }`}
      >
        <Heart className={`w-4 h-4 ${selectedCount > 0 ? "fill-white text-white" : "text-[#5C1D2E]"}`} />
        <span>Обране</span>
        {selectedCount > 0 && (
          <span className="ml-0.5 bg-white text-[#5C1D2E] text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-2xs">
            {selectedCount}
          </span>
        )}
      </button>
    </div>
  );
}

// ─── Main Client Gallery View ─────────────────────────────────────────────────
export interface ClientGalleryViewProps {
  token?: string;
  handle?: string;
  slug?: string;
}

export default function ClientGalleryView({ token: initialToken, handle, slug }: ClientGalleryViewProps) {
  const params = useParams();
  const token = initialToken || (params?.token as string | undefined);

  const [data, setData] = useState<GalleryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tierRestrictedInfo, setTierRestrictedInfo] = useState<{
    redirectUrl?: string;
    accessToken?: string;
    message?: string;
  } | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeSection, setActiveSection] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showFavoritesSheet, setShowFavoritesSheet] = useState(false);
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const loadGallery = useCallback(() => {
    let endpoint = "";
    if (token) {
      endpoint = `/api/client/galleries/${token}`;
    } else if (handle && slug) {
      endpoint = `/api/client/galleries/by-slug?handle=${encodeURIComponent(handle)}&slug=${encodeURIComponent(slug)}`;
    } else {
      return;
    }

    setLoading(true);
    fetch(endpoint)
      .then(async (res) => {
        const json = await res.json();
        if (res.status === 403 && json.error === "TIER_RESTRICTED") {
          setTierRestrictedInfo({
            redirectUrl: json.redirectUrl || (json.accessToken ? `/g/${json.accessToken}` : undefined),
            accessToken: json.accessToken,
            message: json.message,
          });
          return null;
        }
        if (!res.ok) throw new Error(json.error || json.message || "Галерею не знайдено або термін доступу закінчився");
        return json;
      })
      .then((json: GalleryData | null) => {
        if (!json) return;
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
  }, [token, handle, slug]);

  useEffect(() => { loadGallery(); }, [loadGallery]);

  useEffect(() => {
    if (!data) return;
    try { 
      localStorage.setItem(`gallery_fav_${data.id}`, JSON.stringify(Array.from(selectedIds))); 
    } catch { /* ok */ }
  }, [selectedIds, data]);

  const toggleFavorite = useCallback((photoId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(photoId)) {
        next.delete(photoId);
      } else {
        if (data?.maxSelectionCount && next.size >= data.maxSelectionCount) {
          alert(`Досягнуто ліміт відбору: максимум ${data.maxSelectionCount} фото`);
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
    setTimeout(() => setShareCopied(false), 2400);
  };

  // Filtered photos based on active tab and search query
  const filteredPhotos = useMemo(() => {
    if (!data) return [];
    let list = data.photos;

    if (activeSection === "favorites") {
      list = list.filter((p) => selectedIds.has(p.id));
    } else if (activeSection !== "all") {
      list = list.filter((p) => p.sectionId === activeSection);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => p.originalName.toLowerCase().includes(q));
    }

    return list;
  }, [data, activeSection, selectedIds, searchQuery]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF8F5] font-sans">
      <div className="w-10 h-10 border-2 border-[#E8DCD5] border-t-[#5C1D2E] rounded-full animate-spin" />
      <span className="text-[#5C4E55] text-sm font-medium tracking-wide">Завантаження галереї...</span>
    </div>
  );

  if (tierRestrictedInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] font-sans px-4">
        <div className="bg-white border border-[#E8DCD5] rounded-3xl p-8 sm:p-10 w-full max-w-md text-center shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#5C1D2E] via-[#8C2B45] to-[#D48B80]" />
          <div className="w-16 h-16 rounded-2xl bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 flex items-center justify-center mx-auto mb-6 text-[#5C1D2E]">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#1C1317] mb-3">Персональні посилання обмежені</h1>
          <p className="text-[#5C4E55] text-sm leading-relaxed mb-6">
            Персональні красиві посилання вигляду <code>/{handle}/{slug}</code> доступні на тарифах <strong>«Профі»</strong> та <strong>«Студія»</strong>. Ця зйомка доступна за прямим технічним посиланням галереї.
          </p>
          {tierRestrictedInfo.redirectUrl ? (
            <a
              href={tierRestrictedInfo.redirectUrl}
              className="w-full py-3.5 px-6 rounded-xl bg-[#5C1D2E] hover:bg-[#8C2B45] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              Перейти до галереї
            </a>
          ) : (
            <Link
              href="/"
              className="w-full py-3.5 px-6 rounded-xl bg-[#F5EFEB] hover:bg-[#E8DCD5] text-[#1C1317] font-semibold text-sm transition-all flex items-center justify-center"
            >
              На головну
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (error || !data) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF8F5] font-sans text-center px-6">
      <div className="w-16 h-16 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] flex items-center justify-center text-[#7A6B72] mb-2 shadow-xs">
        <Camera className="w-8 h-8 text-[#5C1D2E]" />
      </div>
      <h1 className="text-2xl font-serif font-bold text-[#1C1317]">Галерею не знайдено</h1>
      <p className="text-[#5C4E55] text-sm max-w-sm font-medium">{error || "Можливо, посилання застаріло або було видалено автором."}</p>
    </div>
  );

  if (data.isExpired) return <ExpiredScreen dateString={data.expiresAt} photographer={data.photographer} />;

  const shootDateStr = data.shootDate
    ? new Date(data.shootDate).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const sections = data.sections || [];
  const photographerName = data.photographer.studioName || data.photographer.name || "Фотограф";

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1317] font-sans selection:bg-[#5C1D2E]/20 selection:text-[#5C1D2E]">
      {/* ─── Hero Cover Section ────────────────────────────────────────── */}
      {data.coverUrl ? (
        <div className="relative h-[65vh] sm:h-[75vh] w-full overflow-hidden flex items-end">
          <img 
            src={data.coverUrl} 
            alt={data.title}
            className="absolute inset-0 w-full h-full object-cover object-center transform scale-105" 
          />
          {/* Subtle Warm Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F5] via-[#FAF8F5]/60 to-black/20" />
          
          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 pb-16 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {data.photographer.avatarUrl ? (
                  <img src={data.photographer.avatarUrl} alt={photographerName} className="w-8 h-8 rounded-full object-cover ring-2 ring-white shadow-sm" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#5C1D2E] text-white font-bold flex items-center justify-center text-xs shadow-sm">
                    {photographerName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-xs uppercase tracking-widest text-[#5C4E55] font-semibold">
                  {photographerName}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#1C1317] tracking-tight drop-shadow-xs">
                {data.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C4E55] font-medium pt-1">
                {data.clientName && <span>Клієнт: {data.clientName}</span>}
                {data.clientName && shootDateStr && <span>•</span>}
                {shootDateStr && <span>Дата зйомки: {shootDateStr}</span>}
                <span>•</span>
                <span>{data.photos.length} фотографій</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  window.scrollTo({ top: window.innerHeight * 0.65, behavior: "smooth" });
                }}
                className="px-5 py-3 rounded-full bg-white/90 hover:bg-white backdrop-blur-md border border-[#E8DCD5] text-[#1C1317] text-xs font-semibold flex items-center gap-2 transition shadow-sm"
              >
                <span>Дивитися фото</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#5C1D2E]" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Editorial Clean Header (no cover image) */
        <div className="pt-12 pb-8 px-6 sm:px-12 max-w-7xl mx-auto border-b border-[#E8DCD5]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              {data.photographer.logoUrl ? (
                <img src={data.photographer.logoUrl} className="h-9 object-contain" alt={photographerName} />
              ) : data.photographer.avatarUrl ? (
                <img src={data.photographer.avatarUrl} className="w-10 h-10 rounded-full object-cover ring-1 ring-[#E8DCD5]" alt={photographerName} />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#5C1D2E] text-white font-bold flex items-center justify-center text-sm shadow-sm">
                  {photographerName.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <span className="text-xs uppercase tracking-widest text-[#1C1317] font-semibold block">
                  {photographerName}
                </span>
                <span className="text-[11px] text-[#7A6B72]">Приватна клієнтська галерея</span>
              </div>
            </div>

            {/* Selection Progress Pill */}
            {data.allowSelection && (
              <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-white border border-[#E8DCD5] shadow-xs">
                <Heart className={`w-4 h-4 ${selectedIds.size > 0 ? "fill-[#5C1D2E] text-[#5C1D2E]" : "text-[#7A6B72]"}`} />
                <span className="text-xs font-medium text-[#5C4E55]">
                  Обрано: <strong className="text-[#1C1317]">{selectedIds.size}</strong> {data.maxSelectionCount ? `/ ${data.maxSelectionCount}` : "фото"}
                </span>
              </div>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#1C1317] mb-3">
            {data.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C4E55] font-medium">
            {data.clientName && <span>Клієнт: {data.clientName}</span>}
            {data.clientName && shootDateStr && <span>•</span>}
            {shootDateStr && <span>Дата: {shootDateStr}</span>}
            <span>•</span>
            <span>{data.photos.length} фотографій</span>
          </div>
        </div>
      )}

      {/* ─── Sticky Filter Bar ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#E8DCD5] py-3.5 mb-8 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center gap-3 justify-between">
          
          {/* Section pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveSection("all")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap border ${
                activeSection === "all"
                  ? "bg-[#5C1D2E] text-white border-[#5C1D2E] shadow-sm"
                  : "bg-white text-[#5C4E55] border-[#E8DCD5] hover:bg-[#F5EFEB] hover:text-[#1C1317]"
              }`}
            >
              Всі фото ({data.photos.length})
            </button>

            <button
              onClick={() => setActiveSection("favorites")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 border ${
                activeSection === "favorites"
                  ? "bg-[#5C1D2E] text-white border-[#5C1D2E] shadow-sm"
                  : "bg-white text-[#5C4E55] border-[#E8DCD5] hover:bg-[#F5EFEB] hover:text-[#1C1317]"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${selectedIds.size > 0 ? "fill-white text-white" : "text-[#5C4E55]"}`} /> 
              <span>Обрані ({selectedIds.size})</span>
            </button>
            
            {sections.map((s) => {
              const count = data.photos.filter((p) => p.sectionId === s.id).length;
              return (
                <button 
                  key={s.id} 
                  onClick={() => setActiveSection(s.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap border ${
                    activeSection === s.id
                      ? "bg-[#5C1D2E] text-white border-[#5C1D2E] shadow-sm"
                      : "bg-white text-[#5C4E55] border-[#E8DCD5] hover:bg-[#F5EFEB] hover:text-[#1C1317]"
                  }`}
                >
                  {s.title} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A6B72]" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Пошук за назвою..." 
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-[#E8DCD5] text-xs text-[#1C1317] placeholder-[#A8989F] focus:outline-none focus:border-[#5C1D2E] focus:ring-1 focus:ring-[#5C1D2E]/20 transition-all shadow-xs" 
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6B72] hover:text-[#1C1317]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Gallery Photos Section ────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-32">
        {filteredPhotos.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F5EFEB] border border-[#E8DCD5] flex items-center justify-center text-[#7A6B72] mx-auto mb-4">
              <Camera className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#1C1317] mb-1">Немає фотографій</h3>
            <p className="text-[#5C4E55] text-xs max-w-sm mx-auto">
              {searchQuery ? "За вашим пошуковим запитом нічого не знайдено." : "У цьому розділі наразі немає фотографій."}
            </p>
          </div>
        ) : (
          <PhotoGrid 
            photos={filteredPhotos} 
            allPhotos={data.photos} 
            selectedIds={selectedIds} 
            onToggle={toggleFavorite} 
            onOpen={setLightboxIndex} 
          />
        )}
      </div>

      {/* ─── Editorial Luxury Footer ───────────────────────────────────── */}
      <footer className="border-t border-[#E8DCD5] bg-[#F5EFEB] py-16 text-center px-6">
        <div className="max-w-md mx-auto space-y-6">
          <p className="text-[#1C1317] text-xs uppercase tracking-widest font-semibold">
            {photographerName}
          </p>
          
          <button 
            onClick={() => setShowContactsModal(true)}
            className="inline-flex items-center gap-2 bg-white hover:bg-[#FAF8F5] border border-[#E8DCD5] text-[#1C1317] font-semibold text-xs px-6 py-3 rounded-full transition shadow-sm"
          >
            <MessageCircle className="w-4 h-4 text-[#5C1D2E]" />
            <span>Контакти та зв&apos;язок</span>
          </button>
          
          <div className="pt-4 border-t border-[#E8DCD5] flex flex-col items-center gap-2">
            <p className="text-[#5C4E55] text-xs">
              {data.photographer.customFooter || `© ${new Date().getFullYear()} ${photographerName}. Всі права захищено.`}
            </p>
            {data.expiresAt && (
              <p className="text-[#7A6B72] text-[11px]">
                Термін зберігання файлів: до {new Date(data.expiresAt).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </div>

          {/* Powered by Pixora pill (hidden on Studio 100% white-label tier) */}
          {data.photographer.subscriptionTier !== "STUDIO" && (
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8DCD5] text-[10px] font-semibold text-[#7A6B72] tracking-wider uppercase shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5C1D2E]" /> Powered by Pixora
              </span>
            </div>
          )}
        </div>
      </footer>

      {/* ─── Lightbox Modal ────────────────────────────────────────────── */}
      {lightboxIndex !== null && (
        <Lightbox 
          photos={data.photos} 
          index={lightboxIndex} 
          selectedIds={selectedIds}
          onToggleFavorite={toggleFavorite} 
          onClose={() => setLightboxIndex(null)}
          galleryToken={token || data.accessToken || ""} 
          allowDownload={data.allowDownload} 
        />
      )}

      {/* ─── Floating Action Dock ──────────────────────────────────────── */}
      <FloatingDock 
        selectedCount={selectedIds.size} 
        allowDownload={data.allowDownload} 
        onShare={handleShare} 
        onFavorites={() => setShowFavoritesSheet(true)} 
        onContacts={() => setShowContactsModal(true)} 
        onDownload={() => setShowDownloadModal(true)} 
      />

      {/* ─── Link Copied Toast ─────────────────────────────────────────── */}
      {shareCopied && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-white border border-[#E8DCD5] text-[#1C1317] px-5 py-2.5 rounded-full text-xs font-semibold shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 
          <span>Посилання на галерею скопійовано!</span>
        </div>
      )}

      {/* ─── Modals ────────────────────────────────────────────────────── */}
      {showContactsModal && (
        <ContactsModal 
          photographer={data.photographer} 
          onClose={() => setShowContactsModal(false)} 
        />
      )}

      {showSubmitModal && (
        <SubmissionModal 
          selectedCount={selectedIds.size} 
          galleryId={data.id} 
          selectedIds={selectedIds} 
          onClose={() => setShowSubmitModal(false)} 
        />
      )}

      {showDownloadModal && (
        <DownloadModal 
          photos={data.photos} 
          sections={sections} 
          galleryId={data.id} 
          favIds={selectedIds} 
          onClose={() => setShowDownloadModal(false)} 
        />
      )}

      {showFavoritesSheet && (
        <FavoritesSheet 
          galleryId={data.id} 
          photos={data.photos} 
          selectedIds={selectedIds} 
          maxSelectionCount={data.maxSelectionCount} 
          allowSelectionSubmission={data.allowSelection && !data.isSelectionLocked} 
          onToggle={toggleFavorite} 
          onSubmit={() => { setShowFavoritesSheet(false); setShowSubmitModal(true); }} 
          onClear={() => { setSelectedIds(new Set()); setShowFavoritesSheet(false); }} 
          onClose={() => setShowFavoritesSheet(false)} 
        />
      )}
    </div>
  );
}
