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
          maxSelectionCount: selectionLimit,
          expiresAt,
          watermarkEnabled: watermark,
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setTitle("");
        setExpiresDays("30");
        setMaxSelectionCount("");
        fetchData();
        showToast("Галерея успешно создана");
      } else {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 403 && errData.code === "LIMIT_REACHED") {
          setIsModalOpen(false);
          showToast(errData.error || "Досягнуто ліміту галерей");
        } else {
          alert("Ошибка создания галереи: " + (errData.error || ""));
        }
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
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-brand-text mb-1">Галереї</h1>
            <p className="text-brand-muted text-sm font-medium">Керуйте своїми галереями та діліться ними з клієнтами</p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              <input type="text" placeholder="Пошук галереї..." className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-brand-border bg-white text-sm focus:outline-none focus:border-brand-primary transition-colors" />
            </div>
            <button
              onClick={() => {
                if (user?.subscriptionTier === "FREE" && galleries.length >= 3) {
                  showToast("Досягнуто ліміту безкоштовного тарифу (максимум 3 галереї). Оновіть тариф до Pro.");
                } else {
                  setIsModalOpen(true);
                }
              }}
              className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition flex items-center gap-2 whitespace-nowrap"
            >
              <Plus size={18} />
              Створити галерею
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 mb-8 border-b border-brand-border pb-px overflow-x-auto">
          {["Усі", "Активні", "Чернетки", "Архівні"].map((tab) => (
            <button key={tab} className={`pb-3 text-sm font-semibold transition-colors whitespace-nowrap relative ${tab === "Усі" ? "text-brand-primary" : "text-brand-muted hover:text-brand-text"}`}>
              {tab}
              {tab === "Усі" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-primary rounded-t-full"></span>}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-brand-muted">
            <Loader2 className="animate-spin mr-3" size={24} />
            Завантаження...
          </div>
        ) : galleries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border border-brand-border rounded-2xl bg-white shadow-sm">
            <div className="w-16 h-16 bg-brand-bg rounded-full flex items-center justify-center mb-6 text-brand-sage">
              <ImageIcon size={32} />
            </div>
            <h2 className="text-xl font-semibold mb-2">У вас поки немає галерей</h2>
            <p className="text-brand-muted mb-8 max-w-sm">
              Створіть свою першу галерею, завантажте фотографії та відправте посилання клієнту.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-brand-bg hover:bg-brand-border text-brand-text px-6 py-3 rounded-xl font-medium transition-colors"
            >
              Створити галерею
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {galleries.map((g) => {
              const isExpired = g.expiresAt ? new Date(g.expiresAt) < new Date() : false;
              const hasSelection = g.selections.length > 0;
              const shootDate = g.shootDate ? new Date(g.shootDate).toLocaleDateString("uk-UA", { day: "numeric", month: "2-digit", year: "numeric" }) : null;

              return (
                <div key={g.id} className="group bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                  {/* Cover */}
                  <div className="relative aspect-[3/2] bg-neutral-100 overflow-hidden">
                    {g.coverUrl ? (
                      <img src={g.coverUrl} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-brand-bg">
                        <ImageIcon className="text-brand-muted/50" size={32} />
                      </div>
                    )}
                    
                    <div className="absolute top-3 left-3 flex flex-col gap-2 items-start">
                      {g.watermarkEnabled && (
                        <div className="bg-white/90 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1.5 text-[10px] font-bold text-brand-text uppercase tracking-wider shadow-sm">
                          <Droplets size={12} /> Ватермарк
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5 flex-1 flex flex-col bg-white">
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <h3 className="text-lg font-semibold truncate text-brand-text font-serif" title={g.title}>{g.title}</h3>
                      <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 mt-1 shrink-0 ${isExpired ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${isExpired ? "bg-red-500" : "bg-green-500"}`}></div>
                        {isExpired ? "Архів" : "Активна"}
                      </div>
                    </div>
                    
                    <p className="text-xs text-brand-muted font-medium mb-4">
                      {g._count.photos} фото • {shootDate || new Date(g.createdAt).toLocaleDateString("uk-UA", { day: "numeric", month: "2-digit", year: "numeric" })}
                    </p>

                    <div className="mt-auto grid grid-cols-4 gap-2 pt-4 border-t border-brand-border/50">
                      <Link href={`/admin/galleries/${g.id}`} className="flex items-center justify-center p-2 rounded-lg hover:bg-brand-bg text-brand-muted hover:text-brand-primary transition-colors" title="Налаштування/Редагувати">
                        <Settings size={18} />
                      </Link>
                      <button onClick={() => handleCopyLink(g.accessToken)} className="flex items-center justify-center p-2 rounded-lg hover:bg-brand-bg text-brand-muted hover:text-brand-primary transition-colors" title="Скопіювати посилання">
                        <LinkIcon size={18} />
                      </button>
                      <a href={`/g/${g.accessToken}`} target="_blank" rel="noreferrer" className="flex items-center justify-center p-2 rounded-lg hover:bg-brand-bg text-brand-muted hover:text-brand-primary transition-colors" title="Перегляд">
                        <Eye size={18} />
                      </a>
                      <Link href={`/admin/galleries/${g.id}/selections`} className={`flex items-center justify-center p-2 rounded-lg transition-colors ${hasSelection ? "bg-brand-primary/10 text-brand-primary" : "hover:bg-brand-bg text-brand-muted hover:text-brand-primary"}`} title="Відбір">
                        <Download size={18} />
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
                  <label className="block text-sm text-brand-muted mb-1.5 font-medium">Срок (дней)</label>
                  <input
                    type="number"
                    value={expiresDays}
                    onChange={(e) => setExpiresDays(e.target.value)}
                    className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
                    placeholder="30"
                  />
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
