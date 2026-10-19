"use client";

import React, { useEffect, useState } from "react";
import { Plus, Image as ImageIcon, Droplets, Clock, Link as LinkIcon, Eye, Download, Settings, Loader2, Sparkles, CheckCircle2, Copy } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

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
  const { showToast } = useToast();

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

  const handleCopyLink = (accessToken: string) => {
    const url = `${window.location.origin}/g/${accessToken}`;
    navigator.clipboard.writeText(url);
    showToast("Посилання на галерею скопійовано!", "success");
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
        showToast("Галерею успішно створено!", "success");
      } else {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 403 && errData.code === "LIMIT_REACHED") {
          setIsModalOpen(false);
          showToast(errData.error || "Досягнуто ліміту галерей вашого тарифу", "error");
        } else {
          showToast("Помилка створення: " + (errData.error || ""), "error");
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Не вдалося створити галерею", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Мої галереї
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Керуйте фотозйомками, відборами клієнтів та експортом у Lightroom
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user?.subscriptionTier === "FREE" && (
            <Badge variant="warning" size="md" dot>
              {galleries.length} з 3 галерей (Free)
            </Badge>
          )}

          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (user?.subscriptionTier === "FREE" && galleries.length >= 3) {
                showToast("Досягнуто ліміту тарифу Free (максимум 3 галереї). Оновіть тариф до Pro.", "error");
              } else {
                setIsModalOpen(true);
              }
            }}
          >
            Нова галерея
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col gap-3 p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <Skeleton aspectRatio="3/2" className="w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : galleries.length === 0 ? (
        <Card glass className="flex flex-col items-center justify-center py-20 px-6 text-center border-dashed border-2 border-slate-800">
          <div className="w-16 h-16 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mb-5 text-blue-400">
            <ImageIcon size={32} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">У вас ще немає створених галерей</h2>
          <p className="text-sm text-slate-400 mb-8 max-w-sm leading-relaxed">
            Створіть свою першу фотогалерею, завантажте знімки та надішліть посилання замовнику.
          </p>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsModalOpen(true)}
          >
            Створити першу галерею
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {galleries.map((g) => {
            const isExpired = g.expiresAt ? new Date(g.expiresAt) < new Date() : false;
            const hasSelection = g.selections.length > 0;
            const shootDate = g.shootDate
              ? new Date(g.shootDate).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
              : null;

            return (
              <Card
                key={g.id}
                hoverable
                className="overflow-hidden flex flex-col justify-between group bg-slate-900 border-slate-800"
              >
                <div>
                  {/* Cover */}
                  <div className="relative aspect-[3/2] bg-slate-950 overflow-hidden">
                    {g.coverUrl ? (
                      <img
                        src={g.coverUrl}
                        alt={g.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                        <ImageIcon size={32} className="opacity-40" />
                        <span className="text-xs font-medium">Без обкладинки</span>
                      </div>
                    )}

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-start">
                      {g.watermarkEnabled && (
                        <div className="bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[11px] font-semibold text-white/95 border border-white/10">
                          <Droplets size={12} className="text-blue-400" /> Водяний знак
                        </div>
                      )}
                    </div>

                    {g.expiresAt && (
                      <div
                        className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[11px] font-semibold backdrop-blur-md border border-white/10 ${
                          isExpired ? "bg-rose-500/90 text-white" : "bg-slate-950/80 text-white/90"
                        }`}
                      >
                        <Clock size={12} />
                        {isExpired ? "Доступ закрито" : `До ${new Date(g.expiresAt).toLocaleDateString("uk-UA", { day: "numeric", month: "2-digit" })}`}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-5 pb-3">
                    <h3 className="text-base font-bold text-white truncate mb-1" title={g.title}>
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-400 mb-4">
                      {shootDate ? `${shootDate} • ` : ""}{g._count.photos} фото
                    </p>

                    {/* Selection status */}
                    <div className="mb-2">
                      {hasSelection ? (
                        <Badge variant="success" size="md" dot className="w-full justify-start truncate">
                          Відібрано: {g.selections[0].photoIds.length} фото ({g.selections[0].clientName})
                        </Badge>
                      ) : (
                        <Badge variant="default" size="md" className="w-full justify-start text-slate-400">
                          Очікує відбору клієнтом
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Actions Bar */}
                <div className="p-3 pt-2 bg-slate-950/70 border-t border-slate-800/80 grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(g.accessToken)}
                    className="min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Скопіювати посилання"
                  >
                    <LinkIcon size={17} />
                  </button>

                  <a
                    href={`/g/${g.accessToken}`}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-blue-400 transition-all cursor-pointer"
                    title="Відкрити як клієнт"
                  >
                    <Eye size={17} />
                  </a>

                  <Link
                    href={`/admin/galleries/${g.id}/selections`}
                    className={`min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-slate-800 transition-all cursor-pointer ${
                      hasSelection ? "text-emerald-400 font-bold" : "text-slate-400 hover:text-white"
                    }`}
                    title="Вибірка для Lightroom"
                  >
                    <Download size={17} />
                  </Link>

                  <Link
                    href={`/admin/galleries/${g.id}`}
                    className="min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Керування фотографіями"
                  >
                    <Settings size={17} />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Accessible Create Gallery Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Створити нову галерею"
        description="Задайте параметри зйомки та налаштування доступу для клієнта"
      >
        <form onSubmit={handleCreateGallery} className="space-y-4">
          <Input
            type="text"
            label="Назва зйомки *"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Весілля Анна & Богдан"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="number"
              label="Термін доступу (днів)"
              value={expiresDays}
              onChange={(e) => setExpiresDays(e.target.value)}
              placeholder="30"
              helperText="Залиште порожнім для безстрокового"
            />

            <Input
              type="number"
              label="Ліміт вибірки (фото)"
              value={maxSelectionCount}
              onChange={(e) => setMaxSelectionCount(e.target.value)}
              placeholder="20"
              helperText="Максимум фото для ретуші"
            />
          </div>

          <div className="flex items-center gap-3 pt-2 pb-2">
            <input
              type="checkbox"
              id="watermark-toggle"
              checked={watermark}
              onChange={(e) => setWatermark(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-slate-700 bg-slate-950 focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="watermark-toggle" className="text-sm font-medium text-slate-300 cursor-pointer">
              Накладати водяний знак на прев&apos;ю
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => setIsModalOpen(false)}
            >
              Скасувати
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={submitting}
            >
              Створити галерею
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
