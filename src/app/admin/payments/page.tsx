"use client";

import React from "react";
import { CreditCard, ArrowUpRight, ArrowDownRight, Search, FileText } from "lucide-react";

export default function PaymentsPage() {
  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-text mb-2">Оплати</h1>
          <p className="text-brand-muted text-sm max-w-xl">
            Історія транзакцій та керування підключеними платіжними системами
          </p>
        </div>
        <div className="flex items-center gap-3">
           <button className="bg-brand-bg border border-brand-border hover:border-brand-primary text-brand-text px-5 py-2.5 rounded-xl font-medium transition flex items-center gap-2">
             <CreditCard size={18} />
             Підключити Stripe
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-brand-border shadow-sm">
          <p className="text-sm font-semibold text-brand-muted mb-2">Баланс доступний</p>
          <p className="text-3xl font-bold text-brand-text mb-4">$340.00</p>
          <button className="w-full bg-brand-primary/10 text-brand-primary font-bold py-2 rounded-lg text-sm hover:bg-brand-primary/20 transition-colors">
            Вивести кошти
          </button>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-brand-border shadow-sm">
          <p className="text-sm font-semibold text-brand-muted mb-2">В обробці</p>
          <p className="text-3xl font-bold text-brand-text mb-4">$110.00</p>
          <p className="text-xs text-brand-muted">Очікується зарахування</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-brand-border shadow-sm">
          <p className="text-sm font-semibold text-brand-muted mb-2">Загальний дохід</p>
          <p className="text-3xl font-bold text-brand-text mb-4">$1,240.00</p>
          <p className="text-xs text-brand-muted">За весь час</p>
        </div>
      </div>

      <div className="bg-white border border-brand-border rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-brand-border flex items-center justify-between">
          <h3 className="text-xl font-serif font-bold text-brand-text">Історія транзакцій</h3>
          <div className="relative w-64 hidden sm:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input type="text" placeholder="Пошук..." className="w-full pl-9 pr-4 py-2 rounded-xl border border-brand-border bg-brand-bg text-sm focus:outline-none focus:border-brand-primary" />
          </div>
        </div>
        
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-bg/50 text-brand-muted font-semibold uppercase tracking-wider text-xs border-b border-brand-border">
            <tr>
              <th className="px-6 py-4">Транзакція</th>
              <th className="px-6 py-4">Клієнт / Галерея</th>
              <th className="px-6 py-4">Дата</th>
              <th className="px-6 py-4">Статус</th>
              <th className="px-6 py-4 text-right">Сума</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {[
              { id: "TRX-8942", gal: "Весілля Анни", client: "Анна Мельник", date: "Сьогодні, 12:45", status: "Успішно", amount: "+$49.00", type: "in" },
              { id: "TRX-8941", gal: "Виведення коштів", client: "Stripe Payout", date: "Вчора, 18:30", status: "В обробці", amount: "-$250.00", type: "out" },
              { id: "TRX-8940", gal: "Love Story", client: "Олександр", date: "15 Жовтня, 09:15", status: "Успішно", amount: "+$19.00", type: "in" },
              { id: "TRX-8939", gal: "Студійна", client: "Марія", date: "14 Жовтня, 14:20", status: "Відхилено", amount: "+$49.00", type: "error" },
            ].map((t, i) => (
              <tr key={i} className="hover:bg-brand-bg/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${t.type === 'in' ? 'bg-green-100 text-green-600' : t.type === 'out' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600'}`}>
                      {t.type === 'in' ? <ArrowDownRight className="w-4 h-4" /> : t.type === 'out' ? <ArrowUpRight className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                    <span className="font-semibold text-brand-text">{t.id}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-brand-text font-bold">{t.gal}</span>
                    <span className="text-brand-muted text-xs">{t.client}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-brand-muted">{t.date}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${t.status === 'Успішно' ? 'bg-green-100 text-green-700' : t.status === 'В обробці' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {t.status}
                  </span>
                </td>
                <td className={`px-6 py-4 text-right font-bold ${t.type === 'in' && t.status !== 'Відхилено' ? 'text-green-600' : 'text-brand-text'}`}>
                  {t.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
