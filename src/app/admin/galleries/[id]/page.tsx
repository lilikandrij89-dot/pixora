"use client";

import React, { useEffect, useState, use , useRef } from "react";
import { ArrowLeft, Link as LinkIcon, Eye, Trash2, Download, Settings, Loader2, Image as ImageIcon, Lock, Droplets, Clock, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function GalleryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [gallery, setGallery] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });
  
  // Settings Form State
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
      } else {
        alert("Помилка створення секції");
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

    // Допоміжний метод черги з контролем паралелізму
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

    async function uploadWithRetry(file: File, retries = 2): Promise<void> {
      for (let attempt = 1; attempt <= retries; attempt++) {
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
              alert(errorData.error || "Сховище переповнено. Перейдіть на тариф Pro або Studio для збільшення обсягу пам'яті.");
              throw new Error("QUOTA_EXCEEDED");
            }
            throw new Error(`Upload failed for ${file.name}`);
          }
          return;
        } catch (error: any) {
          if (error.message === "QUOTA_EXCEEDED") throw error; // Не ретраїмо, якщо ліміт
          if (attempt === retries) throw error;
          await new Promise(r => setTimeout(r, 1000 * attempt));
        }
      }
    }

    try {
      const fileArray = Array.from(files);
      
      await uploadWithConcurrencyLimit(
        fileArray,
        3, // 3 паралельні потоки
        async (file) => {
          await uploadWithRetry(file);
        },
        (completed, total) => {
          setUploadStats({ uploaded: completed, total });
          setUploadProgress(Math.round((completed / total) * 100));
        }
      );

      await fetchGallery();
    } catch (err) {
      console.error("Upload error:", err);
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

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: "" }), 3000);
  };

  const handleCopyLink = () => {
    if (!gallery) return;
    const url = `${window.location.origin}/g/${gallery.accessToken}`;
    navigator.clipboard.writeText(url);
    showToast("Клиентская ссылка скопирована");
  };

  const handleDeleteGallery = async () => {
    if (!confirm("Вы уверены, что хотите удалить эту галерею? Это действие необратимо.")) return;
    try {
      const res = await fetch(`/api/admin/galleries/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin/galleries");
      } else {
        alert("Ошибка при удалении галереи");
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
          maxSelectionCount: selectionLimit,
          watermarkEnabled,
          watermarkText: watermarkText || null,
          watermarkOpacity: parseInt(watermarkOpacity.toString()),
          watermarkPosition,
          expiresAt,
        }),
      });

      if (res.ok) {
        showToast("Настройки успешно сохранены");
        fetchGallery();
      } else {
        alert("Ошибка сохранения настроек");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm("Удалить это фото?")) return;
    try {
      const res = await fetch(`/api/admin/galleries/${id}/photos/${photoId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchGallery();
        showToast("Фото удалено");
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || "Ошибка удаления");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.checked;
    
    // Оптимистичное обновление
    setGallery((prev: any) => prev ? { ...prev, allowSelection: nextValue } : prev);
  
    try {
      const res = await fetch(`/api/admin/galleries/${gallery.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowSelection: nextValue }),
      });
  
      if (!res.ok) {
        throw new Error("Не вдалося зберегти налаштування");
      }
      showToast("Налаштування відбору оновлено");
    } catch (error) {
      console.error(error);
      // Откат при ошибке
      setGallery((prev: any) => prev ? { ...prev, allowSelection: !nextValue } : prev);
      alert("Помилка збереження налаштувань");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center text-brand-muted">
        <Loader2 className="animate-spin mr-3" size={24} />
        Загрузка галереи...
      </div>
    );
  }

  if (!gallery) return null;

  const hasSelection = gallery.selections && gallery.selections.length > 0;
  const latestSelection = hasSelection ? gallery.selections[0] : null;

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans">
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <img src="/logo.png" width={32} height={32} className="rounded-full shadow-sm" alt="Pixora" />
              <Link href="/admin/galleries" className="inline-flex items-center text-sm text-brand-muted hover:text-brand-primary transition-colors">
                <ArrowLeft size={16} className="mr-2" />
                Назад ко всем галереям
              </Link>
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3 text-brand-text">
              {gallery.title}
            </h1>
            <p className="text-brand-muted mb-4">
              Создано: {new Date(gallery.createdAt).toLocaleDateString("ru-RU")} 
              {gallery.clientName ? ` • Клиент: ${gallery.clientName}` : ""}
            </p>
            
            <div className="bg-white border border-brand-border p-4 rounded-xl shadow-sm inline-flex flex-col gap-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(gallery?.allowSelection)}
                  onChange={handleToggleSelection}
                  className="mt-0.5 w-4 h-4 text-[#5C2434] border-brand-border rounded focus:ring-[#5C2434]"
                />
                <div className="flex flex-col">
                  <span className="block text-sm font-semibold text-brand-text leading-tight">Дозволити клієнту надсилати список на ретуш</span>
                  <span className="block text-xs text-brand-muted mt-0.5">Якщо вимкнено, обране зберігається лише локально</span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(gallery.allowDownload)}
                  onChange={async (e) => {
                    const val = e.target.checked;
                    setGallery((prev: any) => prev ? { ...prev, allowDownload: val } : prev);
                    try {
                      const res = await fetch(`/api/admin/galleries/${gallery.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ allowDownload: val }),
                      });
                      if (!res.ok) throw new Error();
                      showToast("Налаштування завантаження оновлено");
                    } catch {
                      setGallery((prev: any) => prev ? { ...prev, allowDownload: !val } : prev);
                      alert("Помилка збереження налаштувань");
                    }
                  }}
                  className="mt-0.5 w-4 h-4 text-[#5C2434] rounded border-brand-border focus:ring-[#5C2434]"
                />
                <div className="flex flex-col">
                  <span className="block text-sm font-semibold text-brand-text leading-tight">Дозволити клієнту завантажувати фото</span>
                  <span className="block text-xs text-brand-muted mt-0.5">Якщо увімкнено, у галереї з'являється кнопка завантаження архіву (.ZIP)</span>
                </div>
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleCopyLink} className="bg-white border border-brand-border hover:bg-brand-bg px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 text-brand-text shadow-sm">
              <LinkIcon size={16} /> Ссылка
            </button>
            <a href={`/g/${gallery.accessToken}`} target="_blank" rel="noreferrer" className="bg-white border border-brand-border hover:bg-brand-bg px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 text-brand-text shadow-sm">
              <Eye size={16} /> Просмотр
            </a>
            <button onClick={handleDeleteGallery} className="bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
              <Trash2 size={16} /> Удалить
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
            {/* Stats & Selection Plaque */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-brand-border p-5 rounded-2xl shadow-sm">
                <p className="text-brand-muted text-sm mb-1">Всего фото</p>
                <p className="text-3xl font-bold">{gallery.photos.length}</p>
              </div>
              <div className="bg-white border border-brand-border p-5 rounded-2xl shadow-sm">
                <p className="text-brand-muted text-sm mb-1">Просмотров (уник.)</p>
                <p className="text-3xl font-bold">{gallery._count?.activities || 0}</p>
              </div>
              <div className={`p-5 rounded-2xl border shadow-sm ${hasSelection ? "bg-green-50 border-green-200" : "bg-white border-brand-border"}`}>
                <p className={`${hasSelection ? "text-green-700" : "text-brand-muted"} text-sm mb-1`}>Отбор клиентом</p>
                {hasSelection ? (
                  <div>
                    <p className="text-xl font-bold text-green-400 mb-1">{latestSelection.photoIds.length} кадров</p>
                    <p className="text-xs text-green-400/70 mb-3 truncate">от {latestSelection.clientName}</p>
                    <Link href={`/admin/galleries/${gallery.id}/selections`} className="bg-green-500 hover:bg-green-400 text-black text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors">
                      <Download size={14} /> Экспорт
                    </Link>
                  </div>
                ) : (
                  <p className="text-lg font-medium text-white/40 mt-2">Ожидает отбора</p>
                )}
              </div>
            </div>

            {/* Photo Grid */}
            <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col mb-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-brand-text">Фотографии</h2>
                  <input
                    ref={uploadInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => uploadInputRef.current?.click()}
                    className="bg-[#5C2434] hover:bg-[#451A26] text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition disabled:opacity-50"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin"/>
                        <span>Завантаження... {uploadProgress}%</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4"/>
                        <span>Довантажити фото</span>
                      </>
                    )}
                  </button>
                </div>

                {isUploading && uploadStats.total > 0 && (
                  <div className="mt-4 p-4 rounded-xl border border-brand-primary/20 bg-brand-primary/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-brand-text">
                        Загальний прогрес: {uploadProgress}% ({uploadStats.uploaded} / {uploadStats.total} фото)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-brand-border rounded-full overflow-hidden mb-2">
                      <div 
                        className="h-full bg-brand-primary transition-all duration-300" 
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-brand-muted font-medium">
                      ⚠️ Будь ласка, не закривайте вкладку до завершення завантаження.
                    </p>
                  </div>
                )}
              </div>
              
              {/* Sections Tabs */}
              <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
                <button
                  onClick={() => setActiveSection("all")}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    activeSection === "all" ? "bg-brand-primary text-white" : "bg-white border border-brand-border text-brand-text hover:bg-brand-bg"
                  }`}
                >
                  Всі фото
                </button>
                {gallery.sections?.map((s: any) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                      activeSection === s.id ? "bg-brand-primary text-white" : "bg-white border border-brand-border text-brand-text hover:bg-brand-bg"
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
                      onChange={e => setNewSectionTitle(e.target.value)}
                      placeholder="Назва..."
                      className="px-3 py-2 rounded-xl text-sm border border-brand-border focus:outline-none focus:border-brand-primary"
                      autoFocus
                      onKeyDown={e => e.key === "Enter" && handleCreateSection()}
                    />
                    <button onClick={handleCreateSection} className="text-brand-primary font-medium text-sm">Зберегти</button>
                    <button onClick={() => setIsAddingSection(false)} className="text-brand-muted"><X size={16}/></button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingSection(true)}
                    className="px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap bg-white border border-dashed border-brand-border text-brand-muted hover:text-brand-text transition-colors flex items-center gap-1"
                  >
                    <Plus size={16} /> Додати категорію
                  </button>
                )}
              </div>

              {(() => {
                const filteredPhotos = activeSection === "all" 
                  ? gallery.photos 
                  : gallery.photos.filter((p: any) => p.sectionId === activeSection);

                return filteredPhotos.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center border border-dashed border-brand-border rounded-xl bg-brand-bg">
                    <ImageIcon size={32} className="text-brand-muted mb-4" />
                    <p className="text-brand-muted mb-2">Здесь пока нет фотографий</p>
                    <p className="text-sm text-brand-muted/60">Нажмите «Догрузить фото» для добавления</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {filteredPhotos.map((photo: any) => (
                      <div key={photo.id} className="group relative aspect-square bg-brand-bg rounded-xl overflow-hidden border border-brand-border">
                        <img src={photo.thumbUrl || photo.previewUrl} alt={photo.originalName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button onClick={() => handleDeletePhoto(photo.id)} className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-xl shadow-lg transition-colors" title="Удалить">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        
                        {/* Name pill */}
                        <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur text-[10px] text-white/90 px-2 py-1 rounded truncate text-center">
                          {photo.originalName}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>

          <div className="space-y-6">
            {/* Settings Sidebar */}
            <div className="bg-white border border-brand-border rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-brand-text">
                <Settings size={20} className="text-brand-muted" />
                Настройки доступа
              </h2>

              <form onSubmit={handleSaveSettings} className="space-y-6">

                <div>
                  <label className="block text-sm font-medium text-brand-muted mb-2 flex items-center gap-2">
                    <Clock size={16} /> Срок доступа (дней от сегодня)
                  </label>
                  <input
                    type="number"
                    value={expiresDays}
                    onChange={(e) => setExpiresDays(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                    placeholder="Например: 30"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-brand-muted mb-2 flex items-center gap-2">
                    <ImageIcon size={16} /> Лимит на выборку фото (шт.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maxSelectionCount}
                    onChange={(e) => setMaxSelectionCount(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                    placeholder="Например, 30. Оставьте пустым, если без лимита"
                  />
                </div>

<div className="border-t border-brand-border pt-6 relative">
                  <div className="flex items-center justify-between mb-4">
                    <label className={`flex items-center gap-3 cursor-pointer ${gallery.user?.subscriptionTier === "FREE" ? "opacity-50" : ""}`}>
                      <input
                        type="checkbox"
                        checked={watermarkEnabled}
                        disabled={gallery.user?.subscriptionTier === "FREE"}
                        onChange={(e) => setWatermarkEnabled(e.target.checked)}
                        className="w-5 h-5 rounded border-brand-border text-brand-primary focus:ring-brand-primary"
                      />
                      <span className="font-medium flex items-center gap-2 text-brand-text">
                        <Droplets size={18} className="text-brand-sage" />
                        Водяной знак
                      </span>
                    </label>
                    {gallery.user?.subscriptionTier === "FREE" && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
                        <Lock size={10} /> Доступно у тарифі Pro
                      </span>
                    )}
                  </div>
                  
                  {watermarkEnabled && (
                    <div className={`space-y-4 pl-8 border-l-2 border-brand-border ml-2 ${gallery.user?.subscriptionTier === "FREE" ? "opacity-50 pointer-events-none" : ""}`}>
                      <div>
                        <label className="block text-xs text-brand-muted mb-1">Текст водяного знака</label>
                        <input
                          type="text"
                          value={watermarkText}
                          onChange={(e) => setWatermarkText(e.target.value)}
                          className="w-full bg-brand-bg border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-text focus:outline-none focus:border-brand-primary transition-all"
                          placeholder="Имя по умолчанию"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-brand-muted mb-1">Прозрачность ({watermarkOpacity}%)</label>
                          <input
                            type="range"
                            min="5" max="90"
                            value={watermarkOpacity}
                            onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                            className="w-full accent-brand-primary"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-brand-muted mb-1">Позиция</label>
                          <select 
                            value={watermarkPosition}
                            onChange={(e) => setWatermarkPosition(e.target.value)}
                            className="w-full bg-brand-bg border border-brand-border rounded-lg px-2 py-1.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary"
                          >
                            <option value="CENTER">По центру</option>
                            <option value="BOTTOM_RIGHT">В углу</option>
                            <option value="REPEAT">Сетка</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full bg-brand-primary hover:bg-brand-primary-hover text-white py-3 rounded-xl font-medium shadow-sm transition-colors disabled:opacity-50"
                >
                  {savingSettings ? "Сохранение..." : "Сохранить настройки"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      <div className={`fixed bottom-6 right-6 bg-brand-text text-white px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 transform ${toast.show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 pointer-events-none"}`}>
        {toast.message}
      </div>
    </div>
  );
}
