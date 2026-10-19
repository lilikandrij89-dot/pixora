"use client";

import React, { useEffect, useState, use, useRef } from "react";
import { ArrowLeft, Link as LinkIcon, Eye, Trash2, Download, Settings, Loader2, Image as ImageIcon, Lock, Droplets, Clock, Plus, X, Check, Users, Sparkles, Globe } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { UpgradeModal } from "@/components/admin/UpgradeModal";
import { slugify } from "@/lib/slugs";

export default function GalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();

  const [gallery, setGallery] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  
  // Settings Form State
  const [slug, setSlug] = useState("");
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [watermarkText, setWatermarkText] = useState("");
  const [watermarkOpacity, setWatermarkOpacity] = useState(35);
  const [watermarkPosition, setWatermarkPosition] = useState("CENTER");
  const [expiresDays, setExpiresDays] = useState("");
  const [maxSelectionCount, setMaxSelectionCount] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [activeSection, setActiveSection] = useState<string>("all");
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");

  const handleCreateSection = async () => {
    if (!newSectionTitle.trim()) return;
    try {
      const res = await fetch(`/api/admin/galleries/${id}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newSectionTitle.trim() }),
      });
      if (res.ok) {
        setNewSectionTitle("");
        setIsAddingSection(false);
        fetchGallery();
        showToast("Секцію створено", "success");
      } else {
        showToast("Помилка створення секції", "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [uploadStats, setUploadStats] = useState({ uploaded: 0, total: 0 });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    const totalFiles = files.length;
    setUploadStats({ uploaded: 0, total: totalFiles });

    async function uploadWithConcurrencyLimit<T>(
      items: T[],
      limit: number,
      task: (item: T, index: number) => Promise<void>,
      onProgress?: (completed: number, total: number) => void
    ) {
      let activeCount = 0;
      let currentIndex = 0;
      let completedCount = 0;

      return new Promise<void>((resolve) => {
        function next() {
          if (completedCount >= items.length) {
            return resolve();
          }

          while (activeCount < limit && currentIndex < items.length) {
            const index = currentIndex++;
            const item = items[index];
            activeCount++;

            task(item, index)
              .then(() => {
                activeCount--;
                completedCount++;
                onProgress?.(completedCount, items.length);
                next();
              })
              .catch((err) => {
                console.error(`Помилка завантаження файлу #${index}:`, err);
                activeCount--;
                completedCount++;
                onProgress?.(completedCount, items.length);
                next();
              });
          }
        }
        next();
      });
    }

    async function uploadWithRetry(file: File, retries = 2) {
      if (file.size > 50 * 1024 * 1024) {
        showToast(`Файл "${file.name}" перевищує ліміт 50 МБ`, "error");
        return;
      }

      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const formData = new FormData();
          formData.append("file", file);
          if (activeSection !== "all") {
            formData.append("sectionId", activeSection);
          }

          const res = await fetch(`/api/admin/galleries/${id}/photos`, {
            method: "POST",
            body: formData,
          });

          if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            if (res.status === 403 || res.status === 413 || errorData.error === "QUOTA_EXCEEDED") {
              showToast("Сховище переповнено. Оновіть тариф для збільшення пам'яті.", "error");
              throw new Error("QUOTA_EXCEEDED");
            }
            throw new Error(errorData.error || `Upload failed for ${file.name}`);
          }
          return;
        } catch (error: any) {
          if (error.message === "QUOTA_EXCEEDED") throw error;
          if (attempt === retries) throw error;
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
    }

    try {
      const fileArray = Array.from(files);
      
      await uploadWithConcurrencyLimit(
        fileArray,
        3,
        async (file) => {
          await uploadWithRetry(file);
        },
        (completed, total) => {
          setUploadStats({ uploaded: completed, total });
          setUploadProgress(Math.round((completed / total) * 100));
        }
      );

      await fetchGallery();
      showToast("Фотографії успішно завантажено!", "success");
    } catch (err: any) {
      console.error("Upload error:", err);
      if (err?.message === "QUOTA_EXCEEDED") {
        setIsUpgradeModalOpen(true);
      }
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadStats({ uploaded: 0, total: 0 });
      if (uploadInputRef.current) {
        uploadInputRef.current.value = "";
      }
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch(`/api/admin/galleries/${id}`);
      if (res.ok) {
        const data = await res.json();
        setGallery(data);
        setSlug(data.slug || "");
        setWatermarkEnabled(data.watermarkEnabled);
        setWatermarkText(data.watermarkText || "");
        setWatermarkOpacity(data.watermarkOpacity ?? 35);
        setWatermarkPosition(data.watermarkPosition || "CENTER");
        if (data.maxSelectionCount !== null) {
          setMaxSelectionCount(data.maxSelectionCount.toString());
        }
        
        if (data.expiresAt) {
          const diff = new Date(data.expiresAt).getTime() - Date.now();
          setExpiresDays(Math.ceil(diff / (1000 * 60 * 60 * 24)).toString());
        }
      } else {
        router.push("/admin/galleries");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, [id]);

  const handleCopyLink = () => {
    if (!gallery) return;
    const url = (gallery.slug && gallery.user?.handle)
      ? `${window.location.origin}/${gallery.user.handle}/${gallery.slug}`
      : `${window.location.origin}/g/${gallery.accessToken}`;
    navigator.clipboard.writeText(url);
    showToast(gallery.slug && gallery.user?.handle ? "Персональне посилання скопійовано!" : "Посилання на галерею скопійовано!", "success");
  };

  const handleDeleteGallery = async () => {
    if (!confirm("Ви впевнені, що хочете видалити цю галерею? Дію неможливо скасувати.")) return;
    try {
      const res = await fetch(`/api/admin/galleries/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin/galleries");
      } else {
        showToast("Помилка видалення галереї", "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    try {
      const res = await fetch(`/api/admin/galleries/${id}/photos/${photoId}`, { method: "DELETE" });
      if (res.ok) {
        setGallery((prev: any) => ({
          ...prev,
          photos: prev.photos.filter((p: any) => p.id !== photoId)
        }));
        showToast("Фото видалено", "info");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    
    let expiresAt = null;
    if (expiresDays && !isNaN(parseInt(expiresDays))) {
      expiresAt = new Date(Date.now() + parseInt(expiresDays) * 24 * 60 * 60 * 1000).toISOString();
    }

    let selectionLimit: number | null = null;
    if (maxSelectionCount && !isNaN(parseInt(maxSelectionCount))) {
      selectionLimit = parseInt(maxSelectionCount);
    }

    try {
      const res = await fetch(`/api/admin/galleries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slug.trim() ? slug.trim() : null,
          maxSelectionCount: selectionLimit,
          watermarkEnabled,
          watermarkText: watermarkText || null,
          watermarkOpacity: parseInt(watermarkOpacity.toString()),
          watermarkPosition,
          expiresAt,
        }),
      });

      if (res.ok) {
        fetchGallery();
        showToast("Налаштування збережено!", "success");
      } else {
        const errJson = await res.json().catch(() => ({}));
        showToast(errJson.error || "Помилка збереження налаштувань", "error");
      }
    } catch (err: any) {
      console.error(err);
      showToast(err?.message || "Помилка збереження", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!gallery) return null;

  const hasSelection = gallery.selections && gallery.selections.length > 0;
  const latestSelection = hasSelection ? gallery.selections[0] : null;

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {/* Back button */}
      <div>
        <Link
          href="/admin/galleries"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C4E55] hover:text-[#1C1317] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>До списку галерей</span>
        </Link>
      </div>

      {/* Header bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#E8DCD5]">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1317] tracking-tight">{gallery.title}</h1>
            {gallery.watermarkEnabled && (
              <Badge variant="wine" size="sm">
                <Droplets className="w-3 h-3 text-[#5C1D2E]" /> Водяний знак
              </Badge>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#5C4E55]">
            Створено {new Date(gallery.createdAt).toLocaleDateString("uk-UA")} • Токен доступу: <span className="font-mono text-[#1C1317] font-semibold">{gallery.accessToken}</span>
          </p>

          {/* Quick permissions toggles */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#1C1317]">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(gallery.allowSelection)}
                onChange={async (e) => {
                  const val = e.target.checked;
                  setGallery((prev: any) => ({ ...prev, allowSelection: val }));
                  await fetch(`/api/admin/galleries/${gallery.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ allowSelection: val }),
                  });
                  showToast("Доступ до відбору оновлено", "info");
                }}
                className="w-4 h-4 rounded border-[#E8DCD5] bg-white text-[#5C1D2E] focus:ring-[#5C1D2E]"
              />
              <span className="font-medium">Дозволити клієнту відбір фото</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(gallery.allowDownload)}
                onChange={async (e) => {
                  const val = e.target.checked;
                  setGallery((prev: any) => ({ ...prev, allowDownload: val }));
                  await fetch(`/api/admin/galleries/${gallery.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ allowDownload: val }),
                  });
                  showToast("Дозвіл на завантаження ZIP оновлено", "info");
                }}
                className="w-4 h-4 rounded border-[#E8DCD5] bg-white text-[#5C1D2E] focus:ring-[#5C1D2E]"
              />
              <span className="font-medium">Дозволити завантаження ZIP</span>
            </label>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            leftIcon={<LinkIcon className="w-4 h-4" />}
            onClick={handleCopyLink}
          >
            Скопіювати лінк
          </Button>

          <a href={gallery.slug && gallery.user?.handle ? `/${gallery.user.handle}/${gallery.slug}` : `/g/${gallery.accessToken}`} target="_blank" rel="noreferrer">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Відкрити як клієнт
            </Button>
          </a>

          <Button
            variant="destructive"
            size="md"
            leftIcon={<Trash2 className="w-4 h-4" />}
            onClick={handleDeleteGallery}
          >
            Видалити
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Photo Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick stats plaque */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E8DCD5] p-5 rounded-2xl shadow-sm">
              <p className="text-[#5C4E55] text-xs mb-1">Усього фотографій</p>
              <p className="text-3xl font-extrabold text-[#1C1317] font-mono">{gallery.photos.length}</p>
            </div>
            <div className="bg-white border border-[#E8DCD5] p-5 rounded-2xl shadow-sm">
              <p className="text-[#5C4E55] text-xs mb-1">Переглядів клієнтом</p>
              <p className="text-3xl font-extrabold text-[#1C1317] font-mono">{gallery._count?.activities || 0}</p>
            </div>
            <div className={`p-5 rounded-2xl border shadow-sm ${hasSelection ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-white border-[#E8DCD5] text-[#1C1317]"}`}>
              <p className="text-xs mb-1 text-[#5C4E55]">Відбір клієнтом</p>
              {hasSelection ? (
                <div>
                  <p className="text-2xl font-extrabold text-emerald-800 font-mono">{latestSelection.photoIds.length} кадрів</p>
                  <p className="text-xs text-emerald-700 mt-1 truncate">Клієнт: {latestSelection.clientName}</p>
                  <div className="mt-3">
                    <Link href={`/admin/galleries/${gallery.id}/selections`}>
                      <Button variant="primary" size="sm" leftIcon={<Download className="w-3.5 h-3.5" />}>
                        Lightroom експорт
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#7A6B72] mt-2 font-medium">Очікує відбору клієнтом</p>
              )}
            </div>
          </div>

          {/* Photo Management Card */}
          <div className="bg-white border border-[#E8DCD5] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#1C1317]">Фотографії зйомки</h2>
                <p className="text-xs text-[#5C4E55] mt-0.5">Організуйте кадри за категоріями для зручного відбору</p>
              </div>

              <div>
                <input
                  ref={uploadInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <Button
                  variant="primary"
                  size="md"
                  disabled={isUploading}
                  loading={isUploading}
                  leftIcon={<Plus className="w-4 h-4" />}
                  onClick={() => uploadInputRef.current?.click()}
                >
                  {isUploading ? `Завантаження... ${uploadProgress}%` : "Додати фотографії"}
                </Button>
              </div>
            </div>

            {/* Upload progress indicator */}
            {isUploading && uploadStats.total > 0 && (
              <div className="mb-6 p-4 rounded-2xl border border-blue-500/20 bg-blue-500/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-blue-300">
                    Завантаження: {uploadProgress}% ({uploadStats.uploaded} з {uploadStats.total} фото)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Sections Pills */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveSection("all")}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeSection === "all" ? "bg-[#5C1D2E] text-white shadow-sm" : "bg-white text-[#5C4E55] border border-[#E8DCD5] hover:text-[#1C1317] hover:bg-[#F5EFEB]"
                }`}
              >
                Всі фото ({gallery.photos.length})
              </button>

              {gallery.sections?.map((s: any) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSection(s.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeSection === s.id ? "bg-[#5C1D2E] text-white shadow-sm" : "bg-white text-[#5C4E55] border border-[#E8DCD5] hover:text-[#1C1317] hover:bg-[#F5EFEB]"
                  }`}
                >
                  {s.title}
                </button>
              ))}

              {isAddingSection ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSectionTitle}
                    onChange={(e) => setNewSectionTitle(e.target.value)}
                    placeholder="Назва категорії..."
                    className="px-3 py-1.5 rounded-xl text-xs bg-white border border-[#E8DCD5] text-[#1C1317] focus:outline-none focus:border-[#5C1D2E]"
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleCreateSection()}
                  />
                  <Button variant="primary" size="sm" onClick={handleCreateSection}>
                    OK
                  </Button>
                  <button type="button" onClick={() => setIsAddingSection(false)} className="text-[#7A6B72] hover:text-[#1C1317] p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingSection(true)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap bg-white border border-dashed border-[#E8DCD5] text-[#5C4E55] hover:text-[#1C1317] hover:border-[#5C1D2E] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Додати категорію
                </button>
              )}
            </div>

            {/* Photo Grid */}
            {(() => {
              const filteredPhotos = activeSection === "all"
                ? gallery.photos
                : gallery.photos.filter((p: any) => p.sectionId === activeSection);

              return filteredPhotos.length === 0 ? (
                <div className="py-16 flex flex-col items-center justify-center text-center border-2 border-dashed border-[#E8DCD5] rounded-2xl bg-[#FCFAF8]">
                  <ImageIcon className="w-10 h-10 text-[#9E8E95] mb-3" />
                  <p className="text-sm font-semibold text-[#1C1317] mb-1">У цій секції ще немає фотографій</p>
                  <p className="text-xs text-[#5C4E55]">Натисніть кнопку «Додати фотографії» вище</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filteredPhotos.map((photo: any) => (
                    <div
                      key={photo.id}
                      className="group relative aspect-square bg-[#F5EFEB] rounded-2xl overflow-hidden border border-[#E8DCD5] shadow-xs"
                    >
                      <img
                        src={photo.thumbUrl || photo.previewUrl}
                        alt={photo.originalName}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo.id)}
                          className="bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-xl transition-colors cursor-pointer shadow-md"
                          title="Видалити фото"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-md text-[10px] text-[#1C1317] font-medium font-mono px-2 py-1 rounded-md truncate text-center border border-[#E8DCD5] shadow-xs">
                        {photo.originalName}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Settings Sidebar */}
        <div className="space-y-6">
          <div className="bg-white border border-[#E8DCD5] rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-serif font-bold text-[#1C1317] mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#5C1D2E]" />
              Налаштування доступу
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              {/* URL Slug Setting */}
              <div>
                <label className="block text-xs font-semibold text-[#1C1317] mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#5C1D2E]" /> Персональна адреса (URL slug)
                  </span>
                  {gallery.user?.subscriptionTier === "FREE" && (
                    <span className="text-[10px] bg-[#EAE2DC] text-[#5C4E55] px-2 py-0.5 rounded-full font-semibold">
                      Тарифи Профі/Студія
                    </span>
                  )}
                </label>

                {gallery.user?.subscriptionTier !== "FREE" ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center rounded-xl bg-[#FCFAF8] border border-[#E8DCD5] focus-within:border-[#5C1D2E] focus-within:ring-2 focus-within:ring-[#5C1D2E]/20 overflow-hidden text-xs">
                      <span className="pl-3 pr-1 text-[#7A6B72] font-mono select-none">
                        /{gallery.user?.handle || "username"}/
                      </span>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(slugify(e.target.value))}
                        placeholder="wedding-2026"
                        className="flex-1 bg-transparent py-2.5 pr-3 text-xs text-[#1C1317] font-mono placeholder:text-[#9E8E95] focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-[#5C4E55]">
                      Адреса: <strong className="text-[#5C1D2E] font-mono">pixora.com/{gallery.user?.handle || "username"}/{slug || "..."}</strong>
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-1.5">
                    <p className="text-xs text-[#5C4E55] leading-relaxed">
                      Персональні красиві посилання доступні на тарифах <strong>«Профі»</strong> та <strong>«Студія»</strong>. На «Старт» діє технічне посилання.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsUpgradeModalOpen(true)}
                      className="text-xs font-semibold text-[#5C1D2E] hover:underline cursor-pointer"
                    >
                      Оновити тариф →
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1317] mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#5C1D2E]" /> Термін доступу (днів від сьогодні)
                </label>
                <input
                  type="number"
                  value={expiresDays}
                  onChange={(e) => setExpiresDays(e.target.value)}
                  className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl px-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
                  placeholder="30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1317] mb-2 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#5C1D2E]" /> Ліміт на відбір (фотографій)
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxSelectionCount}
                  onChange={(e) => setMaxSelectionCount(e.target.value)}
                  className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl px-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
                  placeholder="Наприклад: 25. Залиште порожнім для безліміту"
                />
              </div>

              {/* Watermark Section */}
              <div className="border-t border-[#E8DCD5] pt-6">
                <div className="flex items-center justify-between mb-4">
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={watermarkEnabled}
                      onChange={(e) => setWatermarkEnabled(e.target.checked)}
                      className="w-4 h-4 text-[#5C1D2E] rounded border-[#E8DCD5] bg-white focus:ring-[#5C1D2E]"
                    />
                    <span className="font-semibold text-sm text-[#1C1317] flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-[#5C1D2E]" /> Водяний знак
                    </span>
                  </label>
                </div>

                {watermarkEnabled && (
                  <div className="space-y-4 pl-6 border-l-2 border-[#E8DCD5] ml-2">
                    <div>
                      <label className="block text-xs text-[#5C4E55] mb-1">Текст водяного знака</label>
                      <input
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl px-3 py-2 text-xs text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E]"
                        placeholder="Наприклад: © Studio Name"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#5C4E55] mb-1">Прозорість ({watermarkOpacity}%)</label>
                        <input
                          type="range"
                          min="5"
                          max="90"
                          value={watermarkOpacity}
                          onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                          className="w-full accent-[#5C1D2E]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#5C4E55] mb-1">Позиція</label>
                        <select
                          value={watermarkPosition}
                          onChange={(e) => setWatermarkPosition(e.target.value)}
                          className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl px-2 py-1.5 text-xs text-[#1C1317] focus:outline-none focus:border-[#5C1D2E]"
                        >
                          <option value="CENTER">По центру</option>
                          <option value="BOTTOM_RIGHT">У кутку</option>
                          <option value="REPEAT">Сітка</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                fullWidth
                size="md"
                loading={savingSettings}
              >
                Зберегти налаштування
              </Button>
            </form>
          </div>
        </div>
      </div>

      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
      />
    </div>
  );
}
