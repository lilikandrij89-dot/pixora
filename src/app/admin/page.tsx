"use client";

import React from "react";
import { Users, Image as ImageIcon, Download, Star } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto w-full">
      <h1 className="text-3xl font-serif font-bold text-brand-text mb-2">Dashboard</h1>
      <p className="text-brand-muted text-sm mb-8">Огляд вашого акаунту та останні дії</p>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Всього галерей", value: "24", icon: ImageIcon },
          { label: "Клієнтів", value: "148", icon: Users },
          { label: "Завантажень", value: "3,254", icon: Download },
          { label: "Підписка", value: "Pro", icon: Star },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-brand-border shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-primary shrink-0">
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-brand-muted">{stat.label}</p>
              <p className="text-2xl font-bold text-brand-text">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-brand-border shadow-sm">
           <h2 className="text-xl font-bold font-serif mb-6">Динаміка активності</h2>
           <div className="h-64 flex items-end justify-between gap-2 border-b border-brand-border pb-4">
             {/* Mock chart */}
             {Array.from({length: 12}).map((_, i) => (
               <div key={i} className="w-full bg-brand-primary/20 rounded-t-md hover:bg-brand-primary transition-colors relative group" style={{ height: `${Math.random() * 80 + 20}%` }}>
               </div>
             ))}
           </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm">
           <h2 className="text-xl font-bold font-serif mb-6">Останні дії</h2>
           <div className="space-y-6">
             {[1,2,3,4].map(i => (
               <div key={i} className="flex gap-4">
                 <div className="w-2 h-2 rounded-full bg-brand-primary mt-2 shrink-0"></div>
                 <div>
                   <p className="text-sm font-semibold text-brand-text">Клієнт переглянув галерею</p>
                   <p className="text-xs text-brand-muted">Весілля Анни та Максима • 2 хв тому</p>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
