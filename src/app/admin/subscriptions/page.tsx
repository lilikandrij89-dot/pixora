"use client";

import React from "react";
import { CheckCircle2, Star, Zap } from "lucide-react";

export default function SubscriptionsPage() {
  return (
    <div className="max-w-5xl mx-auto w-full">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-serif font-bold text-brand-text mb-4">Тарифи та підписки</h1>
        <p className="text-brand-muted text-base max-w-xl mx-auto">
          Оберіть найкращий план для розвитку вашого фотобізнесу
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Free Plan */}
        <div className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm flex flex-col">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-brand-text mb-2">Free</h3>
            <p className="text-brand-muted text-sm">Базовий тариф для старту</p>
          </div>
          <div className="text-4xl font-bold text-brand-text mb-8">$0 <span className="text-base text-brand-muted font-normal">/ назавжди</span></div>
          
          <ul className="space-y-4 mb-8 flex-1">
            {[
              "До 3 активних галерей",
              "Термін зберігання: 14 днів",
              "Ліміт завантаження: 1 ГБ",
              "Базовий брендинг"
            ].map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm font-medium text-brand-text">
                <CheckCircle2 className="w-5 h-5 text-brand-muted shrink-0" /> {f}
              </li>
            ))}
          </ul>
          
          <button className="w-full bg-brand-bg text-brand-text py-3 rounded-xl font-bold transition hover:bg-brand-border">
            Поточний тариф
          </button>
        </div>

        {/* Pro Plan */}
        <div className="bg-brand-primary p-8 rounded-3xl border border-brand-primary shadow-xl flex flex-col relative overflow-hidden transform md:-translate-y-4">
          <div className="absolute top-0 right-0 bg-white text-brand-primary font-bold text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl">
            Популярний
          </div>
          <div className="mb-6 relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-6 h-6 text-white fill-current" />
              <h3 className="text-2xl font-bold text-white">Pro</h3>
            </div>
            <p className="text-white/80 text-sm">Для професійних фотографів</p>
          </div>
          <div className="text-4xl font-bold text-white mb-8 relative z-10">$12 <span className="text-base text-white/70 font-normal">/ місяць</span></div>
          
          <ul className="space-y-4 mb-8 flex-1 relative z-10">
            {[
              "Необмежена кількість галерей",
              "Термін зберігання: до 1 року",
              "Безлімітне завантаження",
              "Преміум брендинг (лого, кольори)",
              "Продаж фотографій (0% комісії)",
              "Пріоритетна швидкість завантаження ZIP"
            ].map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-sm font-medium text-white">
                <CheckCircle2 className="w-5 h-5 text-white shrink-0" /> {f}
              </li>
            ))}
          </ul>
          
          <button className="w-full bg-white text-brand-primary py-3 rounded-xl font-bold shadow-md hover:bg-neutral-50 transition relative z-10 flex justify-center items-center gap-2">
            <Zap className="w-4 h-4 fill-current" /> Оновити до Pro
          </button>
          
          {/* Background decoration */}
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
}
