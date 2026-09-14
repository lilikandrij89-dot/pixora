"use client";

import React, { useEffect, useState } from "react";
import { Check, Star, Zap, Loader2 } from "lucide-react";

export default function BillingPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);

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
  }, []);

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
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold text-brand-text mb-4">Тарифи та підписки</h1>
          <p className="text-xl text-brand-muted max-w-2xl mx-auto">
            Оберіть план, який ідеально підходить для розвитку вашого фотобізнесу.
          </p>
        </div>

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
      </div>
    </div>
  );
}
