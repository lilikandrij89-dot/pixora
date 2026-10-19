"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { 
  Camera, 
  Sparkles, 
  MessageCircle, 
  ExternalLink, 
  AtSign, 
  Send, 
  Phone, 
  Globe, 
  ArrowRight, 
  X,
  Lock,
  Layers
} from "lucide-react";
import { RESERVED_HANDLES } from "@/lib/slugs";

interface PhotographerData {
  id: string;
  name: string | null;
  studioName: string | null;
  avatarUrl: string | null;
  logoUrl: string | null;
  phone: string | null;
  instagram: string | null;
  telegram: string | null;
  website: string | null;
  customFooter: string | null;
  subscriptionTier: string;
  handle: string;
}

interface GalleryItem {
  id: string;
  title: string;
  slug: string | null;
  accessToken: string;
  shootDate: string | null;
  photoCount: number;
  coverUrl: string | null;
}

export default function PhotographerPortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);

  // Guard against reserved routes
  if (RESERVED_HANDLES.has(username.toLowerCase())) {
    notFound();
  }

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tierRestricted, setTierRestricted] = useState(false);
  const [photographer, setPhotographer] = useState<PhotographerData | null>(null);
  const [galleries, setGalleries] = useState<GalleryItem[]>([]);
  const [showContacts, setShowContacts] = useState(false);

  useEffect(() => {
    fetch(`/api/client/portfolio/${username}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.status === 403 && data.error === "TIER_RESTRICTED") {
          setTierRestricted(true);
          return null;
        }
        if (!res.ok) throw new Error(data.error || "Портфоліо не знайдено");
        return data;
      })
      .then((data) => {
        if (!data) return;
        setPhotographer(data.photographer);
        setGalleries(data.galleries || []);
        const title = data.photographer.studioName || data.photographer.name || username;
        document.title = `${title} | Портфоліо Pixora`;
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF8F5]">
        <div className="w-10 h-10 border-2 border-[#E8DCD5] border-t-[#5C1D2E] rounded-full animate-spin" />
        <span className="text-[#5C4E55] text-sm font-medium">Завантаження портфоліо...</span>
      </div>
    );
  }

  if (tierRestricted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] px-4 font-sans">
        <div className="bg-white border border-[#E8DCD5] rounded-3xl p-8 sm:p-10 w-full max-w-md text-center shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#5C1D2E] to-amber-500" />
          <div className="w-16 h-16 rounded-2xl bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 flex items-center justify-center mx-auto mb-6 text-[#5C1D2E]">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#1C1317] mb-3">Персональна адреса призупинена</h1>
          <p className="text-[#5C4E55] text-sm leading-relaxed mb-6">
            Персональні адреси портфоліо та красиві посилання на зйомки доступні виключно на тарифах «Профі» та «Студія».
          </p>
          <Link
            href="/"
            className="w-full py-3.5 px-6 rounded-xl bg-[#5C1D2E] hover:bg-[#8C2B45] text-white font-semibold text-sm transition-all inline-block shadow-md"
          >
            На головну Pixora
          </Link>
        </div>
      </div>
    );
  }

  if (error || !photographer) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#FAF8F5] text-center px-6 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8DCD5] flex items-center justify-center text-[#5C1D2E] mb-2 shadow-xs">
          <Camera className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-[#1C1317]">Портфоліо не знайдено</h1>
        <p className="text-[#5C4E55] text-sm max-w-sm">
          {error || "Фотограф із таким нікнеймом не існує або змінив адресу."}
        </p>
        <Link
          href="/"
          className="mt-4 px-6 py-2.5 rounded-full bg-white border border-[#E8DCD5] text-[#1C1317] hover:bg-[#F5EFEB] text-xs font-semibold transition"
        >
          На головну
        </Link>
      </div>
    );
  }

  const studioName = photographer.studioName || photographer.name || username;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1317] font-sans selection:bg-[#5C1D2E]/20 selection:text-[#5C1D2E]">
      {/* ─── Top Bar ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-[#E8DCD5]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={`/${username}`} className="flex items-center gap-3">
            {photographer.logoUrl ? (
              <img src={photographer.logoUrl} alt={studioName} className="h-9 max-w-[140px] object-contain" />
            ) : (
              <span className="font-serif font-bold text-lg text-[#1C1317] tracking-tight hover:text-[#5C1D2E] transition-colors">
                {studioName}
              </span>
            )}
          </Link>

          <button
            onClick={() => setShowContacts(true)}
            className="flex items-center gap-2 bg-[#5C1D2E] hover:bg-[#8C2B45] text-white text-xs font-semibold px-4 py-2 rounded-full transition-all shadow-xs cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Контакти</span>
          </button>
        </div>
      </header>

      {/* ─── Profile Hero ───────────────────────────────────────────────────── */}
      <section className="py-14 sm:py-20 px-6 border-b border-[#E8DCD5] bg-gradient-to-b from-white to-[#FAF8F5]">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          {photographer.avatarUrl ? (
            <img
              src={photographer.avatarUrl}
              alt={studioName}
              className="w-24 h-24 sm:w-28 sm:sem-28 rounded-full object-cover mb-5 ring-4 ring-[#5C1D2E]/10 shadow-md"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#5C1D2E] text-white font-serif font-bold text-3xl flex items-center justify-center mb-5 shadow-md">
              {studioName.charAt(0).toUpperCase()}
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1C1317] tracking-tight mb-2">
            {studioName}
          </h1>

          {photographer.studioName && photographer.name && (
            <p className="text-sm font-medium text-[#5C4E55] mb-4">
              Фотограф: {photographer.name}
            </p>
          )}

          {/* Social quick links */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
            {photographer.instagram && (
              <a
                href={`https://instagram.com/${photographer.instagram.replace("@", "")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-medium text-[#1C1317] transition shadow-2xs"
              >
                <AtSign className="w-3.5 h-3.5 text-pink-600" />
                <span>{photographer.instagram}</span>
              </a>
            )}
            {photographer.telegram && (
              <a
                href={`https://t.me/${photographer.telegram.replace("@", "")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-medium text-[#1C1317] transition shadow-2xs"
              >
                <Send className="w-3.5 h-3.5 text-sky-600" />
                <span>Telegram</span>
              </a>
            )}
            {photographer.phone && (
              <a
                href={`tel:${photographer.phone.replace(/[^0-9+]/g, "")}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-medium text-[#1C1317] transition shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>{photographer.phone}</span>
              </a>
            )}
            {photographer.website && (
              <a
                href={photographer.website.startsWith("http") ? photographer.website : `https://${photographer.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-medium text-[#1C1317] transition shadow-2xs"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                <span>Вебсайт</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ─── Galleries Grid ─────────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E8DCD5]">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317]">
              Опубліковані зйомки
            </h2>
            <p className="text-xs text-[#5C4E55] mt-0.5">
              Всього доступно галерей: {galleries.length}
            </p>
          </div>
        </div>

        {galleries.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-[#E8DCD5] rounded-3xl bg-white">
            <div className="w-14 h-14 rounded-2xl bg-[#F5EFEB] flex items-center justify-center mx-auto mb-4 text-[#7A6B72]">
              <Camera className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#1C1317] mb-1">Немає відкритих галерей</h3>
            <p className="text-xs text-[#5C4E55] max-w-sm mx-auto">
              Наразі фотограф ще не опублікував відкриті для перегляду фотосесії.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {galleries.map((gallery) => {
              const shootDate = gallery.shootDate
                ? new Date(gallery.shootDate).toLocaleDateString("uk-UA", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : null;
              
              const galleryLink = gallery.slug
                ? `/${username}/${gallery.slug}`
                : `/g/${gallery.accessToken}`;

              return (
                <Link
                  key={gallery.id}
                  href={galleryLink}
                  className="group rounded-3xl overflow-hidden bg-white border border-[#E8DCD5] hover:border-[#5C1D2E]/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Image */}
                    <div className="relative aspect-[3/2] bg-[#F5EFEB] overflow-hidden">
                      {gallery.coverUrl ? (
                        <img
                          src={gallery.coverUrl}
                          alt={gallery.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#7A6B72] text-xs">
                          Без обкладинки
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {/* Meta info */}
                    <div className="p-6">
                      <h3 className="text-lg font-serif font-bold text-[#1C1317] group-hover:text-[#5C1D2E] transition-colors mb-1.5">
                        {gallery.title}
                      </h3>
                      <p className="text-xs text-[#5C4E55]">
                        {shootDate ? `${shootDate} • ` : ""}{gallery.photoCount} знімків
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E8DCD5] flex items-center justify-between text-xs font-semibold text-[#5C1D2E] group-hover:text-[#8C2B45] transition-colors">
                    <span>Відкрити галерею</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* ─── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#E8DCD5] bg-[#F5EFEB] py-14 text-center px-6">
        <div className="max-w-md mx-auto space-y-4">
          <p className="text-xs text-[#5C4E55]">
            {photographer.customFooter || `© ${new Date().getFullYear()} ${studioName}. Всі права захищено.`}
          </p>

          {photographer.subscriptionTier !== "STUDIO" && (
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8DCD5] text-[10px] font-semibold text-[#7A6B72] tracking-wider uppercase shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5C1D2E]" /> Powered by Pixora
              </span>
            </div>
          )}
        </div>
      </footer>

      {/* ─── Contacts Modal ─────────────────────────────────────────────────── */}
      {showContacts && (
        <div
          onClick={() => setShowContacts(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E8DCD5] rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8DCD5]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#5C1D2E]" />
                <h3 className="text-lg font-serif font-bold text-[#1C1317]">Контакти фотографа</h3>
              </div>
              <button
                onClick={() => setShowContacts(false)}
                className="w-8 h-8 rounded-xl bg-[#FAF8F5] text-[#5C4E55] hover:text-[#1C1317] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {photographer.instagram && (
                <a
                  href={`https://instagram.com/${photographer.instagram.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#1C1317] text-sm font-medium transition"
                >
                  <div className="flex items-center gap-3">
                    <AtSign className="w-4 h-4 text-pink-600" />
                    <span>{photographer.instagram}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#7A6B72]" />
                </a>
              )}

              {photographer.telegram && (
                <a
                  href={`https://t.me/${photographer.telegram.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#1C1317] text-sm font-medium transition"
                >
                  <div className="flex items-center gap-3">
                    <Send className="w-4 h-4 text-sky-600" />
                    <span>{photographer.telegram}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#7A6B72]" />
                </a>
              )}

              {photographer.phone && (
                <a
                  href={`tel:${photographer.phone.replace(/[^0-9+]/g, "")}`}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#1C1317] text-sm font-medium transition"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-emerald-600" />
                    <span>{photographer.phone}</span>
                  </div>
                  <span className="text-xs text-[#5C4E55]">Зателефонувати</span>
                </a>
              )}

              {photographer.website && (
                <a
                  href={photographer.website.startsWith("http") ? photographer.website : `https://${photographer.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-[#1C1317] text-sm font-medium transition"
                >
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-indigo-600" />
                    <span>{photographer.website}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#7A6B72]" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
