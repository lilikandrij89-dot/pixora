"use client";

import React, { useEffect, useState } from "react";
import { Check, Star, Zap, Loader2, CheckCircle, AlertTriangle, X, Database, CreditCard, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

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
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCanceled, setShowCanceled] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          setUser(await res.json());
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();

    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      setShowSuccess(true);
      router.refresh();
    }
    if (params.get("canceled") === "true") {
      setShowCanceled(true);
    }
  }, [router]);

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
      
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        showToast(data.error || "Помилка при створенні сесії оплати", "error");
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
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        showToast(data.error || "Не вдалося відкрити портал керування", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Помилка зв'язку зі Stripe", "error");
    } finally {
      setPortalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const currentPlan = user?.subscriptionTier?.toUpperCase() || "FREE";
  const usedBytes = Number(user?.storageUsedBytes || 0);
  const limitBytes = Number(user?.storageLimitBytes || 5368709120);
  const storagePercent = Math.min(100, Math.round((usedBytes / limitBytes) * 100));

  return (
    <div className="w-full flex flex-col gap-10 pb-16">
      {/* Top Banner Notifications */}
      {showSuccess && (
        <div className="p-6 sm:p-8 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 relative flex items-start gap-4">
          <CheckCircle className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white mb-1">Підписку успішно активовано!</h2>
            <p className="text-sm text-emerald-200/90 leading-relaxed">
              Дякуємо! Новий обсяг сховища та преміальні функції активовано для вашого акаунту.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowSuccess(false);
              window.history.replaceState({}, document.title, window.location.pathname);
            }}
            className="text-emerald-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {showCanceled && (
        <div className="p-6 rounded-3xl bg-rose-500/15 border border-rose-500/30 text-rose-300 relative flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-base font-bold text-white mb-0.5">Оплату було скасовано</h2>
            <p className="text-xs text-rose-200/80 leading-relaxed">
              Кошти не списувалися. Ви можете продовжити на безкоштовному тарифі або спробувати знову.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowCanceled(false);
              window.history.replaceState({}, document.title, window.location.pathname);
            }}
            className="text-rose-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Header & Storage Quota Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Тарифи та хмарне сховище
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Керуйте планом підписки, обсягом сховища та платіжними даними Stripe
          </p>
        </div>

        {user?.stripeCustomerId && (
          <Button
            variant="secondary"
            size="md"
            loading={portalLoading}
            leftIcon={<CreditCard className="w-4 h-4" />}
            onClick={handleOpenPortal}
          >
            Керувати підпискою в Stripe
          </Button>
        )}
      </div>

      {/* Storage Progress Plaque */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">Використано сховища:</span>
                <span className="font-mono text-blue-400 font-bold">{formatBytes(usedBytes)}</span>
                <span className="text-slate-400 text-xs">з {formatBytes(limitBytes)}</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Поточний план: <span className="font-bold text-white uppercase">{currentPlan}</span>
              </p>
            </div>
          </div>
          <Badge variant={storagePercent > 85 ? "destructive" : "default"} size="md">
            {storagePercent}% заповнено
          </Badge>
        </div>

        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              storagePercent > 85 ? "bg-rose-500" : "bg-blue-600"
            }`}
            style={{ width: `${storagePercent}%` }}
          />
        </div>
      </div>

      {/* Pricing Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* FREE PLAN */}
        <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-bold text-white">Старт</h3>
              {currentPlan === "FREE" && <Badge variant="default" size="sm">Поточний</Badge>}
            </div>
            <p className="text-xs text-slate-400 mb-6">Для початківців та знайомства</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-mono">$0</span>
              <span className="text-xs text-slate-400"> / назавжди</span>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>5 ГБ надійного сховища</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>До 3 активних галерей</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Відбір фото клієнтом</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Базовий водяний знак</span>
              </li>
            </ul>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-800">
            <Button
              variant="secondary"
              fullWidth
              size="md"
              disabled={currentPlan === "FREE"}
            >
              {currentPlan === "FREE" ? "Ваш поточний план" : "Перейти на Free"}
            </Button>
          </div>
        </div>

        {/* PRO PLAN */}
        <div className="bg-slate-900 rounded-3xl p-8 border-2 border-blue-500 shadow-2xl shadow-blue-600/20 flex flex-col justify-between relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold tracking-wide uppercase">
            Рекомендований
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-bold text-white">Pro</h3>
              {currentPlan === "PRO" && <Badge variant="success" size="sm">Поточний</Badge>}
            </div>
            <p className="text-xs text-slate-400 mb-6">Для регулярних комерційних зйомок</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-mono">$19</span>
              <span className="text-xs text-slate-400"> / місяць</span>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-200">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span className="font-semibold">50 ГБ хмарного сховища</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Необмежено клієнтських галерей</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Експорт списку в Adobe Lightroom</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Персональний логотип і контакти студії</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Аналітика переглядів та завантажень</span>
              </li>
            </ul>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-800">
            <Button
              variant="primary"
              fullWidth
              size="md"
              disabled={currentPlan === "PRO" || processingPlan === "PRO"}
              loading={processingPlan === "PRO"}
              onClick={() => handleCheckout("PRO")}
            >
              {currentPlan === "PRO" ? "Ваш поточний план" : "Перейти на Pro"}
            </Button>
          </div>
        </div>

        {/* STUDIO PLAN */}
        <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-bold text-white">Studio</h3>
              {currentPlan === "STUDIO" && <Badge variant="success" size="sm">Поточний</Badge>}
            </div>
            <p className="text-xs text-slate-400 mb-6">Для фотостудій та команд</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-mono">$39</span>
              <span className="text-xs text-slate-400"> / місяць</span>
            </div>

            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span className="font-semibold">250 ГБ швидкого сховища S3</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Усі переваги тарифу Pro</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Пріоритетна конвертація прев&apos;ю</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400" />
                <span>Пряма підтримка 24/7</span>
              </li>
            </ul>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-800">
            <Button
              variant="secondary"
              fullWidth
              size="md"
              disabled={currentPlan === "STUDIO" || processingPlan === "STUDIO"}
              loading={processingPlan === "STUDIO"}
              onClick={() => handleCheckout("STUDIO")}
            >
              {currentPlan === "STUDIO" ? "Ваш поточний план" : "Перейти на Studio"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
