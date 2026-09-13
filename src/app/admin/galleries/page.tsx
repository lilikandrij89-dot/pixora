"use client";

import React, { useEffect, useState } from "react";
import { Plus, Image as ImageIcon, Lock, Droplets, Clock, Link as LinkIcon, Eye, Download, Settings, Loader2 } from "lucide-react";
import Link from "next/link";

interface GallerySummary {
  id: string;
  title: string;
  clientName: string | null;
  shootDate: string | null;
  accessToken: string;
  mode: string;
  status: string;
  pinHash: string | null;
  expiresAt: string | null;
  watermarkEnabled: boolean;
  maxSelectionCount: number | null;
  isSelectionLocked: boolean;
  allowDownload: boolean;
  createdAt: string;
  updatedAt: string;
  _count: {
    photos: number;
    selections: number;
    activities: number;
  };
  selections: Array<{ clientName: string; photoIds: string[] }>;
  coverUrl: string | null;
}

export default function GalleriesDashboard() {
  const [galleries, setGalleries] = useState<GallerySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });

  // Modal State
  const [title, setTitle] = useState("");
  const [pin, setPin] = useState("");
  const [expiresDays, setExpiresDays] = useState("30");
  const [maxSelectionCount, setMaxSelectionCount] = useState("");
  const [watermark, setWatermark] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [user, setUser] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [galleriesRes, userRes] = await Promise.all([
        fetch("/api/admin/galleries"),
        fetch("/api/auth/me")
      ]);
      
      if (galleriesRes.ok) {
        setGalleries(await galleriesRes.json());
      }
      if (userRes.ok) {
        setUser(await userRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: "" }), 3000);
  };

  const handleCopyLink = (accessToken: string) => {
    const url = `${window.location.origin}/g/${accessToken}`;
    navigator.clipboard.writeText(url);
    showToast("Ссылка скопирована");
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const expiresAt = expiresDays ? new Date(Date.now() + parseInt(expiresDays) * 24 * 60 * 60 * 1000).toISOString() : null;
    let selectionLimit: number | null = null;
    if (maxSelectionCount && !isNaN(parseInt(maxSelectionCount))) {
      selectionLimit = parseInt(maxSelectionCount);
    }

    try {
      const res = await fetch("/api/admin/galleries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          pin: pin || null,
          maxSelectionCount: selectionLimit,
          expiresAt,
          watermarkEnabled: watermark,
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setTitle("");
        setPin("");
        setExpiresDays("30");
        setMaxSelectionCount("");
        fetchData();
        showToast("Галерея успешно создана");
      } else {
        alert("Ошибка создания галереи");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
          <div className="flex items-center gap-4">
            <img src="/logo.png" width={44} height={44} className="rounded-full shadow-sm" alt="Pixora" />
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-0">Pixora</h1>
              <p className="text-brand-muted text-xs uppercase tracking-widest font-semibold mt-0.5">Studio & Galleries</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center gap-3 mr-4 border-r border-brand-border pr-4">
                <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center font-bold text-sm text-white shadow-sm">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium leading-none mb-1 text-brand-text">{user.studioName || user.name}</p>
                  <button onClick={handleLogout} className="text-xs text-brand-muted hover:text-brand-primary transition-colors">
                    Выйти
                  </button>
                </div>
              </div>
            )}
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition flex items-center gap-2"
            >
              <Plus size={18} />
              Новая галерея
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-brand-muted">
            <Loader2 className="animate-spin mr-3" size={24} />
            Загрузка...
          </div>
        ) : galleries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border border-brand-border rounded-2xl bg-white shadow-sm">
            <div className="w-16 h-16 bg-brand-bg rounded-full flex items-center justify-center mb-6 text-brand-sage">
              <ImageIcon size={32} />
            </div>
            <h2 className="text-xl font-semibold mb-2">У вас пока нет галерей</h2>
            <p className="text-brand-muted mb-8 max-w-sm">
              Создайте свою первую галерею, загрузите фотографии и отправьте ссылку клиенту.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-bg hover:bg-brand-border text-brand-text px-6 py-3 rounded-xl font-medium transition-colors"
            >
              Создать галерею
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {galleries.map((g) => {
              const isExpired = g.expiresAt ? new Date(g.expiresAt) < new Date() : false;
              const hasSelection = g.selections.length > 0;
              const shootDate = g.shootDate ? new Date(g.shootDate).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }) : null;

              return (
                <div key={g.id} className="group bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                  {/* Cover */}
                  <div className="relative aspect-[3/2] bg-neutral-900 overflow-hidden">
                    {g.coverUrl ? (
                      <img src={g.coverUrl} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="text-white/20" size={32} />
                      </div>
                    )}
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
                      {g.pinHash && (
                        <div className="bg-black/70 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1.5 text-[11px] font-medium text-white/90">
                          <Lock size={12} /> PIN
                        </div>
                      )}
                      {g.watermarkEnabled && (
                        <div className="bg-black/70 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1.5 text-[11px] font-medium text-white/90">
                          <Droplets size={12} /> Ватермарк
                        </div>
                      )}
                    </div>
                    {g.expiresAt && (
                      <div className={`absolute bottom-3 right-3 px-2 py-1 rounded-md flex items-center gap-1.5 text-[11px] font-medium backdrop-blur-md ${isExpired ? "bg-red-500/80 text-white" : "bg-black/70 text-white/90"}`}>
                        <Clock size={12} />
                        {isExpired ? "Истёк доступ" : `До ${new Date(g.expiresAt).toLocaleDateString("ru-RU", { day: "numeric", month: "2-digit" })}`}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-5 flex-1 flex flex-col bg-white">
                    <h3 className="text-lg font-semibold truncate mb-1 text-brand-text" title={g.title}>{g.title}</h3>
                    <p className="text-sm text-brand-muted mb-4">
                      {shootDate ? `${shootDate} • ` : ""}{g._count.photos} фото
                    </p>

                    {/* Selection Status */}
                    <div className="mb-6">
                      {hasSelection ? (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                          <span className="truncate">Отобрано: {g.selections[0].photoIds.length} кадров ({g.selections[0].clientName})</span>
                        </div>
                      ) : (
                        <div className="bg-brand-bg border border-brand-border text-brand-muted px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-brand-border" />
                          Ожидает отбора клиентом
                        </div>
                      )}
                    </div>

                    <div className="mt-auto grid grid-cols-4 gap-2 pt-4 border-t border-brand-border">
                      <button onClick={() => handleCopyLink(g.accessToken)} className="flex items-center justify-center p-2 rounded-lg hover:bg-brand-bg text-brand-muted hover:text-brand-primary transition-colors" title="Скопировать ссылку">
                        <LinkIcon size={18} />
                      </button>
                      <a href={`/g/${g.accessToken}`} target="_blank" rel="noreferrer" className="flex items-center justify-center p-2 rounded-lg hover:bg-brand-bg text-brand-muted hover:text-brand-primary transition-colors" title="Открыть как клиент">
                        <Eye size={18} />
                      </a>
                      <Link href={`/admin/galleries/${g.id}/selections`} className={`flex items-center justify-center p-2 rounded-lg transition-colors ${hasSelection ? "bg-brand-bg text-brand-primary hover:bg-brand-primary/10" : "hover:bg-brand-bg text-brand-muted hover:text-brand-primary"}`} title="Выборка">
                        <Download size={18} />
                      </Link>
                      <Link href={`/admin/galleries/${g.id}`} className="flex items-center justify-center p-2 rounded-lg hover:bg-brand-bg text-brand-muted hover:text-brand-primary transition-colors" title="Настройки">
                        <Settings size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Toast */}
      <div className={`fixed bottom-6 right-6 bg-neutral-800 text-white px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 transform ${toast.show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 pointer-events-none"}`}>
        {toast.message}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-brand-border rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-semibold mb-6 text-brand-text">Создать новую галерею</h2>
            <form onSubmit={handleCreateGallery} className="space-y-4">
              <div>
                <label className="block text-sm text-brand-muted mb-1.5 font-medium">Название съёмки *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                  placeholder="Например, Свадьба Анны и Марка"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-brand-muted mb-1.5 font-medium">PIN-код (опционально)</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                    placeholder="1234"
                  />
                </div>
                <div>
                  <label className="block text-sm text-brand-muted mb-1.5 font-medium">Срок (дней)</label>
                  <input
                    type="number"
                    value={expiresDays}
                    onChange={(e) => setExpiresDays(e.target.value)}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                    placeholder="30"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-brand-muted mb-1.5 font-medium">Лимит на выборку (шт.)</label>
                <input
                  type="number"
                  min="1"
                  value={maxSelectionCount}
                  onChange={(e) => setMaxSelectionCount(e.target.value)}
                  className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                  placeholder="Оставьте пустым, если без лимита"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={watermark}
                    onChange={(e) => setWatermark(e.target.checked)}
                    className="w-5 h-5 rounded border-brand-border text-brand-primary focus:ring-brand-primary"
                  />
                  <span className="text-sm text-brand-text font-medium">Включить защиту водяным знаком</span>
                </label>
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-brand-border text-brand-muted hover:bg-brand-bg transition-colors font-medium"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-brand-primary text-white font-medium hover:bg-brand-primary-hover shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? "Создание..." : "Создать"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
