"use client";

import React from "react";
import { BarChart3, TrendingUp, DollarSign, DownloadCloud } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-text mb-2">Аналітика</h1>
          <p className="text-brand-muted text-sm max-w-xl">
            Детальна статистика ваших галерей та продажів
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select className="bg-white border border-brand-border rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-text focus:outline-none focus:border-brand-primary">
            <option>Останні 30 днів</option>
            <option>Останні 3 місяці</option>
            <option>Цей рік</option>
          </select>
          <button className="bg-brand-bg hover:bg-brand-border text-brand-text px-4 py-2.5 rounded-xl font-medium transition flex items-center gap-2">
            <DownloadCloud size={18} />
            Експорт
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { title: "Загальний дохід", value: "$1,240.00", trend: "+12.5%", icon: DollarSign },
          { title: "Переглядів галерей", value: "8,432", trend: "+5.2%", icon: BarChart3 },
          { title: "Завантажень фото", value: "1,204", trend: "+18.1%", icon: TrendingUp },
        ].map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-brand-border shadow-sm flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-brand-bg rounded-xl flex items-center justify-center text-brand-primary">
                <s.icon className="w-6 h-6" />
              </div>
              <span className="bg-green-50 text-green-700 px-2 py-1 rounded-md text-[10px] font-bold">
                {s.trend}
              </span>
            </div>
            <p className="text-sm font-semibold text-brand-muted mb-1">{s.title}</p>
            <p className="text-3xl font-bold text-brand-text">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm">
          <h2 className="text-xl font-serif font-bold text-brand-text mb-6">Дохід за місяцями</h2>
          <div className="h-64 flex items-end justify-between gap-4 border-b border-brand-border pb-4">
            {['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер'].map((m, i) => (
              <div key={i} className="w-full flex flex-col items-center gap-2">
                <div className="w-full bg-brand-primary rounded-t-lg" style={{ height: `${Math.random() * 80 + 20}%` }}></div>
                <span className="text-xs font-semibold text-brand-muted">{m}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm">
          <h2 className="text-xl font-serif font-bold text-brand-text mb-6">Топ галереї</h2>
          <div className="space-y-4">
            {[
              { name: "Весілля Марії та Андрія", views: 1240, rev: "$450" },
              { name: "Love Story", views: 856, rev: "$120" },
              { name: "Випускний 2024", views: 540, rev: "$90" },
            ].map((g, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-brand-bg transition-colors border border-transparent hover:border-brand-border">
                <div>
                  <h4 className="font-bold text-brand-text mb-1">{g.name}</h4>
                  <p className="text-xs text-brand-muted">{g.views} переглядів</p>
                </div>
                <div className="font-bold text-brand-primary">{g.rev}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
