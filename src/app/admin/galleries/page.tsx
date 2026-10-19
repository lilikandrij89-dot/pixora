"use client";

import React, { useEffect, useState } from "react";
import { Plus, Image as ImageIcon, Droplets, Clock, Link as LinkIcon, Eye, Download, Settings, Loader2, Sparkles, CheckCircle2, Copy, Database, AlertCircle, Lock, Globe } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { UpgradeModal } from "@/components/admin/UpgradeModal";
import { slugify } from "@/lib/slugs";

interface GallerySummary {
  id: string;
  title: string;
  slug?: string | null;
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
  isExpired?: boolean;
  requiresUpgrade?: boolean;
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
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const { showToast } = useToast();

  // Modal State
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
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

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const handleCopyLink = (g: GallerySummary) => {
    const url = (g.slug && user?.handle)
      ? `${window.location.origin}/${user.handle}/${g.slug}`
      : `${window.location.origin}/g/${g.accessToken}`;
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
          slug: slug.trim() ? slug.trim() : undefined,
          maxSelectionCount: selectionLimit,
          expiresAt,
          watermarkEnabled: watermark,
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setTitle("");
        setSlug("");
        setSlugEdited(false);
        setExpiresDays("30");
        setMaxSelectionCount("");
        fetchData();
        showToast("Галерею успішно створено!", "success");
      } else {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 403 && errData.code === "LIMIT_REACHED") {
          setIsModalOpen(false);
          setIsUpgradeModalOpen(true);
          showToast(errData.error || "Досягнуто ліміту 5 галерей для тарифу «Старт». Оновіть тариф до Профі.", "error");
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

  const usedGb = user?.storageUsedBytes ? (user.storageUsedBytes / (1024 * 1024 * 1024)).toFixed(1) : "0.0";
  const limitGb = user?.tierFeatures?.storageLimitGb || (user?.subscriptionTier === "PRO" ? 250 : user?.subscriptionTier === "STUDIO" ? 1000 : 15);
  const usedPercent = user?.storageLimitBytes ? Math.min(100, Math.round((user.storageUsedBytes / user.storageLimitBytes) * 100)) : 0;
  const isFreeTier = user?.subscriptionTier === "FREE" || !user?.subscriptionTier;

  return (
    <div className="w-full flex flex-col gap-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8DCD5]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1317] tracking-tight">
            Мої галереї
          </h1>
          <p className="text-sm text-[#5C4E55] mt-1">
            Керуйте фотозйомками, відборами клієнтів та експортом у Lightroom
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isFreeTier && (
            <Badge variant={galleries.length >= 5 ? "destructive" : "warning"} size="md" dot>
              {galleries.length} з 5 галерей (Старт)
            </Badge>
          )}

          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (isFreeTier && galleries.length >= 5) {
                setIsUpgradeModalOpen(true);
                showToast("Досягнуто ліміту тарифу «Старт» (максимум 5 активних галерей). Оновіть тариф до Профі.", "error");
              } else {
                setIsModalOpen(true);
              }
            }}
          >
            Нова галерея
          </Button>
        </div>
      </div>

      {/* Dynamic Storage & Cloud Overview Plaque */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCD5] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex-1 w-full">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 flex items-center justify-center text-[#5C1D2E]">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#5C4E55] uppercase tracking-wider">Сховище Pixora Cloud</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8DCD5] text-[#5C1D2E] uppercase">
                    Тариф {user?.subscriptionTier === "PRO" ? "Профі (250 ГБ)" : user?.subscriptionTier === "STUDIO" ? "Студія (1 ТБ)" : "Старт (15 ГБ)"}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#1C1317] mt-0.5 font-mono">
                  {usedGb} ГБ використано з {limitGb} ГБ ({usedPercent}%)
                </div>
              </div>
            </div>
            <Badge variant={usedPercent > 85 ? "destructive" : "wine"} size="sm">
              {usedPercent}% заповнено
            </Badge>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 bg-[#F5EFEB] rounded-full overflow-hidden border border-[#E8DCD5]">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                usedPercent > 85 ? "bg-rose-600" : "bg-[#5C1D2E]"
              }`}
              style={{ width: `${Math.max(1, usedPercent)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
          {isFreeTier && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsUpgradeModalOpen(true)}
              leftIcon={<Sparkles className="w-3.5 h-3.5 text-[#5C1D2E]" />}
              className="border-[#5C1D2E]/30 text-[#5C1D2E] hover:bg-[#5C1D2E]/5"
            >
              Збільшити до 250 ГБ
            </Button>
          )}
          <Link href="/admin/billing">
            <Button variant="secondary" size="sm">
              Керування тарифом
            </Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col gap-3 p-4 bg-white rounded-2xl border border-[#E8DCD5] shadow-sm">
              <Skeleton aspectRatio="3/2" className="w-full bg-[#F5EFEB]" />
              <Skeleton className="h-5 w-3/4 bg-[#F5EFEB]" />
              <Skeleton className="h-4 w-1/2 bg-[#F5EFEB]" />
            </div>
          ))}
        </div>
      ) : galleries.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 px-6 text-center border-dashed border-2 border-[#E8DCD5] bg-white">
          <div className="w-16 h-16 bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 rounded-2xl flex items-center justify-center mb-5 text-[#5C1D2E]">
            <ImageIcon size={32} />
          </div>
          <h2 className="text-xl font-serif font-bold text-[#1C1317] mb-2">У вас ще немає створених галерей</h2>
          <p className="text-sm text-[#5C4E55] mb-8 max-w-sm leading-relaxed">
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
            const isExpired = g.isExpired || (g.expiresAt ? new Date(g.expiresAt) < new Date() : false);
            const isArchived = g.status === "ARCHIVED";
            const hasSelection = g.selections.length > 0;
            const shootDate = g.shootDate
              ? new Date(g.shootDate).toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" })
              : null;

            return (
              <Card
                key={g.id}
                hoverable
                className="overflow-hidden flex flex-col justify-between group bg-white border-[#E8DCD5] shadow-sm hover:shadow-md transition-shadow"
              >
                <div>
                  {/* Cover */}
                  <div className="relative aspect-[3/2] bg-[#F5EFEB] overflow-hidden">
                    {g.coverUrl ? (
                      <img
                        src={g.coverUrl}
                        alt={g.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#9E8E95] gap-2">
                        <ImageIcon size={32} className="opacity-40" />
                        <span className="text-xs font-medium">Без обкладинки</span>
                      </div>
                    )}

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-start">
                      {g.watermarkEnabled && (
                        <div className="bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[11px] font-semibold text-[#1C1317] border border-[#E8DCD5] shadow-xs">
                          <Droplets size={12} className="text-[#5C1D2E]" /> Водяний знак
                        </div>
                      )}
                    </div>

                    {isArchived || isExpired ? (
                      <div
                        className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[11px] font-semibold backdrop-blur-md border bg-rose-600 text-white border-rose-700 shadow-sm"
                      >
                        <Clock size={12} />
                        {isArchived ? "Архів (30 днів)" : "Доступ закрито"}
                      </div>
                    ) : g.expiresAt ? (
                      <div
                        className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full flex items-center gap-1.5 text-[11px] font-semibold backdrop-blur-md border bg-white/90 text-[#1C1317] border-[#E8DCD5] shadow-xs"
                      >
                        <Clock size={12} />
                        До {new Date(g.expiresAt).toLocaleDateString("uk-UA", { day: "numeric", month: "2-digit" })}
                      </div>
                    ) : null}
                  </div>

                  {/* Info */}
                  <div className="p-5 pb-3">
                    <h3 className="text-base font-bold text-[#1C1317] truncate mb-1" title={g.title}>
                      {g.title}
                    </h3>
                    <p className="text-xs text-[#5C4E55] mb-3">
                      {shootDate ? `${shootDate} • ` : ""}{g._count.photos} фото
                    </p>

                    {/* Archived Alert if expired on Free */}
                    {isArchived && (
                      <div className="mb-3 p-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-center justify-between">
                        <span className="font-medium">30 днів вийшли (Архів)</span>
                        <button
                          type="button"
                          onClick={() => setIsUpgradeModalOpen(true)}
                          className="font-bold underline text-rose-900 hover:text-rose-950 cursor-pointer"
                        >
                          Оновити
                        </button>
                      </div>
                    )}

                    {/* Personalized slug pill if available */}
                    {g.slug && user?.handle && (
                      <div className="mb-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#5C1D2E]/5 border border-[#5C1D2E]/20 text-[11px] font-mono text-[#5C1D2E] truncate max-w-full">
                          <Globe className="w-3 h-3 shrink-0" />
                          /{user.handle}/{g.slug}
                        </span>
                      </div>
                    )}

                    {/* Selection status */}
                    <div className="mb-2">
                      {hasSelection ? (
                        <Badge variant="success" size="md" dot className="w-full justify-start truncate">
                          Відібрано: {g.selections[0].photoIds.length} фото ({g.selections[0].clientName})
                        </Badge>
                      ) : (
                        <Badge variant="default" size="md" className="w-full justify-start text-[#7A6B72]">
                          Очікує відбору клієнтом
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Actions Bar */}
                <div className="p-3 pt-2 bg-[#FAF8F5] border-t border-[#E8DCD5] grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(g)}
                    className="min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-white text-[#5C4E55] hover:text-[#1C1317] hover:border hover:border-[#E8DCD5] transition-all cursor-pointer"
                    title={g.slug && user?.handle ? "Скопіювати персональне посилання" : "Скопіювати посилання"}
                  >
                    <LinkIcon size={17} />
                  </button>

                  <a
                    href={g.slug && user?.handle ? `/${user.handle}/${g.slug}` : `/g/${g.accessToken}`}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-white text-[#5C4E55] hover:text-[#5C1D2E] hover:border hover:border-[#E8DCD5] transition-all cursor-pointer"
                    title="Відкрити як клієнт"
                  >
                    <Eye size={17} />
                  </a>

                  <Link
                    href={`/admin/galleries/${g.id}/selections`}
                    className={`min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-white hover:border hover:border-[#E8DCD5] transition-all cursor-pointer ${
                      hasSelection ? "text-emerald-700 font-bold" : "text-[#5C4E55] hover:text-[#1C1317]"
                    }`}
                    title="Вибірка для Lightroom"
                  >
                    <Download size={17} />
                  </Link>

                  <Link
                    href={`/admin/galleries/${g.id}`}
                    className="min-h-[40px] flex items-center justify-center p-2 rounded-xl hover:bg-white text-[#5C4E55] hover:text-[#1C1317] hover:border hover:border-[#E8DCD5] transition-all cursor-pointer"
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
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Весілля Анна & Богдан"
          />

          {user?.subscriptionTier !== "FREE" ? (
            <div>
              <label className="block text-xs font-semibold text-[#1C1317] mb-1.5 flex items-center justify-between">
                <span>Персональна адреса зйомки (URL slug)</span>
                <span className="text-[11px] text-[#7A6B72] font-normal">Генерується автоматично</span>
              </label>
              <div className="flex items-center rounded-xl bg-[#FCFAF8] border border-[#E8DCD5] focus-within:border-[#5C1D2E] focus-within:ring-1 focus-within:ring-[#5C1D2E] overflow-hidden text-sm">
                <span className="pl-3.5 pr-1 text-[#7A6B72] font-mono text-xs select-none">
                  {user?.handle ? `pixora.com/${user.handle}/` : "pixora.com/[нікнейм]/"}
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="vesillya-anna-bogdan"
                  className="flex-1 bg-transparent py-2.5 pr-3 text-sm text-[#1C1317] font-mono placeholder:text-[#9E8E95] focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-[#5C4E55] mt-1">
                Адреса для клієнтів: <strong className="text-[#5C1D2E] font-mono">pixora.com/{user?.handle || "ваш-нікнейм"}/{slug || "..."}</strong>
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1C1317] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#5C1D2E]" />
                  Посилання на галерею
                </span>
                <span className="text-[10px] bg-[#EAE2DC] text-[#5C4E55] px-2 py-0.5 rounded-full font-semibold">
                  Тариф Старт
                </span>
              </div>
              <p className="text-xs text-[#5C4E55]">
                Галерея отримає технічне посилання <code className="bg-white px-1 py-0.5 rounded border border-[#E8DCD5] text-[11px]">/g/[token]</code>. Персональні адреси доступні на тарифах Профі та Студія.
              </p>
            </div>
          )}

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
              className="w-4 h-4 text-[#5C1D2E] rounded border-[#E8DCD5] bg-white focus:ring-[#5C1D2E] cursor-pointer"
            />
            <label htmlFor="watermark-toggle" className="text-xs font-semibold text-[#1C1317] cursor-pointer">
              Накладати водяний знак на прев&apos;ю
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8DCD5]">
            <Button
              type="button"
              variant="outline"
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

      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title={galleries.length >= 5 ? "Ліміт 5 галерей вичерпано" : "Ліміт пам'яті вичерпано"}
        description={galleries.length >= 5 
          ? "На безкоштовному тарифі «Старт» доступно створення до 5 активних галерей. Для необмеженої кількості оновіть тариф до «Профі»."
          : "Ви досягли максимального обсягу пам'яті для безкоштовного тарифу «Старт» (15 ГБ)."
        }
      />
    </div>
  );
}
