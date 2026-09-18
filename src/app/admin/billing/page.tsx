"use client";

import React, { useEffect, useState } from "react";
import { Check, Star, Zap, Loader2, CheckCircle, AlertTriangle, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BillingPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCanceled, setShowCanceled] = useState(false);
  const router = useRouter();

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

    // Check URL params
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      setShowSuccess(true);
      router.refresh();
    }
    if (params.get("canceled") === "true") {
      setShowCanceled(true);
    }
  }, [router]);

  const handleCheckout = async (priceId: string, planName: string) => {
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
        alert(data.error || "Помилка при створенні сесії оплати");
        setProcessingPlan(null);
      }
    } catch (err) {
      console.error(err);
      alert("Не вдалося підключитися до сервера оплати");
      setProcessingPlan(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
      </div>
    );
  }

  const currentPlan = user?.subscriptionTier?.toUpperCase() || "FREE";

  return (
    <div className="min-h-screen bg-brand-bg py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {showSuccess && (
          <div className="max-w-3xl mx-auto bg-green-50 rounded-3xl p-8 md:p-12 shadow-sm border border-green-200 mb-12 text-center relative transition-all">
            <button onClick={() => { setShowSuccess(false); window.history.replaceState({}, document.title, window.location.pathname); }} className="absolute top-4 right-4 text-green-600 hover:text-green-800">
              <X className="w-6 h-6" />
            </button>
            <div className="flex justify-center mb-6">
              <CheckCircle className="w-20 h-20 text-green-500 animate-bounce" />
            </div>
            <h2 className="text-3xl font-extrabold text-green-900 mb-4">Вітаємо! Ваш тариф успішно активовано!</h2>
            <p className="text-lg text-green-800 mb-8">Дякуємо за підписку. Тепер вам доступні всі можливості розширеного тарифу:</p>
            
            <ul className="text-left max-w-md mx-auto space-y-4 mb-10 text-green-900 font-medium">
              <li className="flex items-center gap-3"><Check className="text-green-600" /> 100 GB (або 1 TB) швидкого хмарного сховища</li>
              <li className="flex items-center gap-3"><Check className="text-green-600" /> Необмежена кількість фотогалерей</li>
              <li className="flex items-center gap-3"><Check className="text-green-600" /> Завантаження повнорозмірних оригіналів клієнтами</li>
              <li className="flex items-center gap-3"><Check className="text-green-600" /> Власний водяний знак та персональний брендинг</li>
            </ul>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/admin/galleries" className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold transition-colors w-full sm:w-auto text-center shadow-sm">
                Перейти до моїх галерей
              </Link>
              <Link href="/admin/settings" className="bg-green-100 hover:bg-green-200 text-green-800 px-8 py-3 rounded-xl font-bold transition-colors w-full sm:w-auto text-center border border-green-200">
                Налаштування бренду
              </Link>
            </div>
          </div>
        )}

        {showCanceled && (
          <div className="max-w-3xl mx-auto bg-red-50 rounded-3xl p-6 md:p-8 shadow-sm border border-red-200 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-6 relative transition-all">
            <button onClick={() => { setShowCanceled(false); window.history.replaceState({}, document.title, window.location.pathname); }} className="absolute top-4 right-4 text-red-600 hover:text-red-800">
              <X className="w-5 h-5" />
            </button>
            <div className="bg-red-100 p-4 rounded-full shrink-0">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-red-900 mb-2">Оплату не було завершено</h2>
              <p className="text-red-800 mb-4 text-sm md:text-base">Процес оформлення підписки було перервано або скасовано. Кошти з вашої картки не списувалися. Ви можете спробувати ще раз або повернутися до роботи на безкоштовному тарифі.</p>
              <div className="flex items-center gap-3">
                <button onClick={() => { setShowCanceled(false); window.history.replaceState({}, document.title, window.location.pathname); }} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-medium text-sm transition-colors shadow-sm">
                  Спробувати знову
                </button>
                <Link href="/admin/galleries" className="text-red-700 hover:text-red-900 font-medium text-sm transition-colors">
                  Повернутися до галерей
                </Link>
              </div>
            </div>
          </div>
        )}

        {!showSuccess && (
          <div className="text-center mb-16">
            <h1 className="text-4xl font-extrabold text-brand-text mb-4">Тарифи та підписки</h1>
            <p className="text-xl text-brand-muted max-w-2xl mx-auto">
              Оберіть план, який ідеально підходить для розвитку вашого фотобізнесу.
            </p>
          </div>
        )}

        {!showSuccess && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* FREE PLAN */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-brand-border flex flex-col relative">
            <h3 className="text-xl font-bold text-brand-text mb-2">Free / Старт</h3>
            <p className="text-brand-muted text-sm mb-6">Для тих, хто тільки починає</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-brand-text">$0</span>
              <span className="text-brand-muted">/міс</span>
              <p className="text-xs text-brand-muted mt-1 opacity-70">Оплата у валюті вашої картки за курсом банку</p>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3 text-brand-text">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>5 GB сховища</span>
              </li>
              <li className="flex items-start gap-3 text-brand-text">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Максимум 3 галереї</span>
              </li>
              <li className="flex items-start gap-3 text-brand-text">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Стандартний брендинг</span>
              </li>
              <li className="flex items-start gap-3 text-brand-text">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Швидка генерація ZIP</span>
              </li>
            </ul>

            <button
              disabled={currentPlan === "FREE"}
              className={`w-full py-3 rounded-xl font-bold transition-all ${
                currentPlan === "FREE"
                  ? "bg-brand-bg text-brand-muted cursor-not-allowed"
                  : "bg-brand-primary text-white hover:bg-brand-primary-hover"
              }`}
            >
              {currentPlan === "FREE" ? "Поточний план" : "Перейти"}
            </button>
          </div>

          {/* PRO PLAN */}
          <div className="bg-[#5C2434] rounded-3xl p-8 shadow-xl border border-[#451A26] flex flex-col relative transform md:-translate-y-4">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1">
              <Star className="w-3 h-3" /> Рекомендований
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">Pro</h3>
            <p className="text-white/70 text-sm mb-6">Для активних фотографів</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white">$15</span>
              <span className="text-white/70">/міс</span>
              <p className="text-xs text-white/50 mt-1">Оплата у валюті вашої картки за курсом банку</p>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>100 GB сховища</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Необмежена кількість галерей</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Власний водяний знак</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Завантаження оригіналів без обмежень</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Швидка генерація ZIP</span>
              </li>
            </ul>

            <button
              onClick={() => handleCheckout("price_pro_example", "PRO")}
              disabled={currentPlan === "PRO" || processingPlan === "PRO"}
              className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                currentPlan === "PRO"
                  ? "bg-white/10 text-white/50 cursor-not-allowed"
                  : "bg-white text-[#5C2434] hover:bg-gray-100 shadow-lg"
              }`}
            >
              {processingPlan === "PRO" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : currentPlan === "PRO" ? (
                "Поточний план"
              ) : (
                "Перейти на Pro"
              )}
            </button>
          </div>

          {/* STUDIO PLAN */}
          <div className="bg-stone-900 rounded-3xl p-8 shadow-sm border border-stone-800 flex flex-col relative">
            <h3 className="text-xl font-bold text-white mb-2">Studio</h3>
            <p className="text-stone-400 text-sm mb-6">Для великих студій та команд</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white">$45</span>
              <span className="text-stone-400">/міс</span>
              <p className="text-xs text-neutral-500 mt-1">Оплата у валюті вашої картки за курсом банку</p>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>1 TB (1000 GB) сховища</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Всі переваги Pro</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Пріоритетна швидкість ZIP-генерації</span>
              </li>
              <li className="flex items-start gap-3 text-white">
                <Check className="w-5 h-5 text-green-500 shrink-0" />
                <span>Кастомний домен (незабаром)</span>
              </li>
            </ul>

            <button
              onClick={() => handleCheckout("price_studio_example", "STUDIO")}
              disabled={currentPlan === "STUDIO" || processingPlan === "STUDIO"}
              className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                currentPlan === "STUDIO"
                  ? "bg-stone-800 text-stone-500 cursor-not-allowed"
                  : "bg-white text-stone-900 hover:bg-stone-200"
              }`}
            >
              {processingPlan === "STUDIO" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : currentPlan === "STUDIO" ? (
                "Поточний план"
              ) : (
                <>
                  <Zap className="w-4 h-4" /> Перейти на Studio
                </>
              )}
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
