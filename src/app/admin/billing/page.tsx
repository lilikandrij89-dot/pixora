"use client";

import React, { useEffect, useState, useCallback } from "react";
import { 
  Check, 
  Star, 
  Zap, 
  Loader2, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  Database, 
  CreditCard, 
  Sparkles,
  RefreshCw,
  Clock,
  ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

interface BillingStatus {
  tier: string;
  status: string;
  storage: {
    usedBytes: number;
    limitBytes: number;
    percentage: number;
  };
  subscription: {
    hasCustomer: boolean;
    hasActiveSubscription: boolean;
    currentPeriodEnd: number | null;
    cancelAtPeriodEnd: boolean;
  };
}

function formatBytes(bytes: number | string | bigint, decimals = 1): string {
  const b = Number(bytes);
  if (!b || b === 0) return "0 Б";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Б", "КБ", "МБ", "ГБ", "ТБ"];
  const i = Math.floor(Math.log(b) / Math.log(k));
  return parseFloat((b / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export default function BillingPage() {
  const [data, setData] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCanceled, setShowCanceled] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/billing/status");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to fetch billing status:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleInitialLoad = async () => {
      const params = new URLSearchParams(window.location.search);
      const sessionId = params.get("session_id");
      const success = params.get("success");
      const canceled = params.get("canceled");

      if (sessionId) {
        setIsSyncing(true);
        try {
          const syncRes = await fetch("/api/admin/billing/sync-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId }),
          });
          const syncJson = await syncRes.json();
          if (syncRes.ok) {
            setShowSuccess(true);
            showToast("Підписку успішно синхронізовано та активовано!", "success");
          } else {
            console.warn("Sync session error:", syncJson.error);
          }
        } catch (e) {
          console.error("Sync session failed:", e);
        } finally {
          setIsSyncing(false);
        }
      } else if (success === "true") {
        setShowSuccess(true);
      }

      if (canceled === "true") {
        setShowCanceled(true);
      }

      // Очищаємо параметри з URL для чистоти
      if (sessionId || success || canceled) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      await fetchStatus();
    };

    handleInitialLoad();
  }, [fetchStatus, showToast]);

  const handleSyncStorage = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/admin/billing/sync-storage", {
        method: "POST",
      });
      if (res.ok) {
        showToast("Квоту сховища перераховано за всіма файлами", "success");
        await fetchStatus();
      } else {
        showToast("Помилка синхронізації квоти", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Помилка зв'язку із сервером", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCheckout = async (planName: string) => {
    setProcessingPlan(planName);
    try {
      const res = await fetch("/api/admin/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          tier: planName, 
          plan: planName 
        }),
      });
      
      const resData = await res.json();
      if (res.ok && resData.url) {
        window.location.href = resData.url;
      } else {
        showToast(resData.error || "Помилка при створенні сесії оплати", "error");
        setProcessingPlan(null);
      }
    } catch (err) {
      console.error(err);
      showToast("Не вдалося підключитися до сервера оплати", "error");
      setProcessingPlan(null);
    }
  };

  const handleOpenPortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/admin/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const resData = await res.json();
      if (res.ok && resData.url) {
        window.location.href = resData.url;
      } else {
        showToast(resData.error || "Не вдалося відкрити платіжний портал", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Помилка зв'язку зі Stripe", "error");
    } finally {
      setPortalLoading(false);
    }
  };

  if (loading || isSyncing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] gap-4">
        <Loader2 className="w-9 h-9 animate-spin text-rose-500" />
        <p className="text-sm text-slate-400 font-medium">
          {isSyncing ? "Синхронізація підписки зі Stripe..." : "Завантаження інформації про білінг..."}
        </p>
      </div>
    );
  }

  const currentPlan = data?.tier?.toUpperCase() || "FREE";
  const usedBytes = data?.storage?.usedBytes || 0;
  const limitBytes = data?.storage?.limitBytes || 5368709120; // 5 GB default
  
  // Точний відсоток з округленням до десятих
  const rawPercent = limitBytes > 0 ? (usedBytes / limitBytes) * 100 : 0;
  const displayPercent = rawPercent > 0 && rawPercent < 1 
    ? "< 1%" 
    : `${Math.round(rawPercent)}%`;
  
  const barWidth = usedBytes > 0 ? Math.max(1, Math.min(100, rawPercent)) : 0;

  return (
    <div className="w-full flex flex-col gap-10 pb-16">
      {/* Top Banner Notifications */}
      {showSuccess && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 relative flex items-start gap-4 animate-in fade-in duration-300">
          <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white mb-1">Підписку успішно активовано!</h2>
            <p className="text-sm text-emerald-200/90 leading-relaxed">
              Дякуємо! Ваш новий план <strong className="text-white uppercase">{currentPlan}</strong> та розширене сховище активовані.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSuccess(false)}
            className="text-emerald-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {showCanceled && (
        <div className="p-6 rounded-3xl bg-rose-500/15 border border-rose-500/30 text-rose-300 relative flex items-start gap-4 animate-in fade-in duration-300">
          <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-base font-bold text-white mb-0.5">Оплату було скасовано</h2>
            <p className="text-xs text-rose-200/80 leading-relaxed">
              Кошти не списувалися. Ви можете продовжити на поточному тарифі або повторити спробу в будь-який час.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCanceled(false)}
            className="text-rose-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Header & Storage Quota Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-serif">
            Тарифи та хмарне сховище
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Керуйте планом підписки, обсягом сховища та платіжними даними Stripe
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            loading={isSyncing}
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={handleSyncStorage}
          >
            Оновити квоту
          </Button>

          {data?.subscription?.hasCustomer && (
            <Button
              variant="secondary"
              size="md"
              loading={portalLoading}
              leftIcon={<CreditCard className="w-4 h-4" />}
              onClick={handleOpenPortal}
            >
              Керувати в Stripe
            </Button>
          )}
        </div>
      </div>

      {/* Storage Progress Plaque */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F1117] border border-white/10 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white text-base">Використано сховища:</span>
                <span className="font-mono text-rose-400 font-bold text-base">{formatBytes(usedBytes)}</span>
                <span className="text-slate-400 text-xs">з {formatBytes(limitBytes)}</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Поточний план: <span className="font-bold text-white uppercase">{currentPlan}</span>
                {data?.subscription?.currentPeriodEnd && (
                  <span className="ml-2 text-slate-500">
                    • діє до {new Date(data.subscription.currentPeriodEnd * 1000).toLocaleDateString("uk-UA")}
                  </span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Badge variant={rawPercent > 85 ? "destructive" : "wine"} size="md">
              {displayPercent} заповнено
            </Badge>
          </div>
        </div>

        {/* Progress Track */}
        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-white/10 p-0.5">
          <div
            className={`h-full transition-all duration-700 rounded-full ${
              rawPercent > 85 
                ? "bg-gradient-to-r from-amber-500 to-rose-600 shadow-md shadow-rose-900/50" 
                : "bg-gradient-to-r from-rose-700 via-rose-500 to-indigo-500 shadow-md shadow-rose-950/40"
            }`}
            style={{ width: `${barWidth}%` }}
          />
        </div>
      </div>

      {/* Pricing Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* FREE PLAN */}
        <div className={`rounded-3xl p-8 border flex flex-col justify-between shadow-xl transition-all ${
          currentPlan === "FREE" 
            ? "bg-[#0F1117] border-rose-500/50 ring-1 ring-rose-500/30" 
            : "bg-[#0F1117] border-white/10"
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-serif font-bold text-white">Старт</h3>
              {currentPlan === "FREE" && <Badge variant="wine" size="sm">Поточний план</Badge>}
            </div>
            <p className="text-xs text-slate-400 mb-6">Для початківців та ознайомлення</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-mono">$0</span>
              <span className="text-xs text-slate-400"> / назавжди</span>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>5 ГБ надійного сховища</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>До 3 активних галерей</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>Відбір фото клієнтом</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>Пряме завантаження ZIP</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              disabled={currentPlan === "FREE"}
            >
              {currentPlan === "FREE" ? "Ваш поточний план" : "Базовий тариф"}
            </Button>
          </div>
        </div>

        {/* PRO PLAN */}
        <div className={`rounded-3xl p-8 border flex flex-col justify-between shadow-xl relative transition-all ${
          currentPlan === "PRO" 
            ? "bg-[#0F1117] border-rose-500 ring-2 ring-rose-500/40 shadow-rose-950/30" 
            : "bg-[#0F1117] border-white/10 hover:border-white/20"
        }`}>
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
            <span className="bg-gradient-to-r from-rose-600 to-indigo-600 text-white text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full shadow-lg">
              Найпопулярніший
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <span>Профі</span>
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </h3>
              {currentPlan === "PRO" && <Badge variant="wine" size="sm">Поточний план</Badge>}
            </div>
            <p className="text-xs text-slate-400 mb-6">Для комерційних фотографів</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-mono">$19</span>
              <span className="text-xs text-slate-400"> / місяць</span>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span className="font-semibold text-white">100 ГБ швидкого хмарного сховища</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>Необмежена кількість галерей</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>Експорт відбору для Lightroom в 1 клік</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>Захист водяними знаками та паролями</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-rose-400" />
                <span>Власний логотип та контактні дані</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <Button
              variant={currentPlan === "PRO" ? "secondary" : "wine"}
              size="lg"
              className="w-full"
              loading={processingPlan === "PRO"}
              disabled={currentPlan === "PRO"}
              onClick={() => handleCheckout("PRO")}
            >
              {currentPlan === "PRO" ? "Активний план" : "Перейти на PRO"}
            </Button>
            {currentPlan !== "PRO" && (
              <p className="text-[11px] text-neutral-400 text-center mt-2.5 leading-normal">
                Оформлюючи підписку, ви погоджуєтеся з{" "}
                <Link href="/terms" target="_blank" className="text-[#D48B80] underline hover:text-white">
                  Умовами сервісу
                </Link>{" "}
                та{" "}
                <Link href="/refund" target="_blank" className="text-[#D48B80] underline hover:text-white">
                  Політикою повернення
                </Link>.
              </p>
            )}
          </div>
        </div>

        {/* STUDIO PLAN */}
        <div className={`rounded-3xl p-8 border flex flex-col justify-between shadow-xl transition-all ${
          currentPlan === "STUDIO" 
            ? "bg-[#0F1117] border-indigo-500 ring-2 ring-indigo-500/40 shadow-indigo-950/30" 
            : "bg-[#0F1117] border-white/10 hover:border-white/20"
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <span>Студія</span>
                <Zap className="w-4 h-4 text-indigo-400" />
              </h3>
              {currentPlan === "STUDIO" && <Badge variant="wine" size="sm">Поточний план</Badge>}
            </div>
            <p className="text-xs text-slate-400 mb-6">Для продакшн-команд та студій</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-mono">$39</span>
              <span className="text-xs text-slate-400"> / місяць</span>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-white">1 ТБ ультрашвидкого сховища</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-indigo-400" />
                <span>Все, що є в тарифі PRO</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-indigo-400" />
                <span>Повне видалення копірайту Pixora</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-indigo-400" />
                <span>Пріоритетне завантаження через CDN</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-indigo-400" />
                <span>Виділена підтримка 24/7</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <Button
              variant={currentPlan === "STUDIO" ? "secondary" : "primary"}
              size="lg"
              className="w-full"
              loading={processingPlan === "STUDIO"}
              disabled={currentPlan === "STUDIO"}
              onClick={() => handleCheckout("STUDIO")}
            >
              {currentPlan === "STUDIO" ? "Активний план" : "Перейти на Студію"}
            </Button>
            {currentPlan !== "STUDIO" && (
              <p className="text-[11px] text-neutral-400 text-center mt-2.5 leading-normal">
                Оформлюючи підписку, ви погоджуєтеся з{" "}
                <Link href="/terms" target="_blank" className="text-[#D48B80] underline hover:text-white">
                  Умовами сервісу
                </Link>{" "}
                та{" "}
                <Link href="/refund" target="_blank" className="text-[#D48B80] underline hover:text-white">
                  Політикою повернення
                </Link>.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Trust & Legal Guarantee Bar */}
      <div className="mt-12 p-6 rounded-2xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#D48B80] shrink-0" />
          <span>Платежі захищено стандартом PCI-DSS. 14-денна гарантія повернення коштів. Скасування в 1 клік.</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] shrink-0">
          <Link href="/terms" target="_blank" className="hover:text-[#D48B80] transition">Умови сервісу</Link>
          <span>•</span>
          <Link href="/privacy" target="_blank" className="hover:text-[#D48B80] transition">Конфіденційність</Link>
          <span>•</span>
          <Link href="/refund" target="_blank" className="hover:text-[#D48B80] transition">Повернення коштів</Link>
        </div>
      </div>
    </div>
  );
}
