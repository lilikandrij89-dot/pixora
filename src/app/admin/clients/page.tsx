"use client";

import React from "react";
import { Search, UserPlus, MoreHorizontal } from "lucide-react";

export default function ClientsPage() {
  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-text mb-2">Клієнти</h1>
          <p className="text-brand-muted text-sm max-w-xl">
            Керуйте базою клієнтів та їхніми галереями
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
            <input type="text" placeholder="Пошук клієнта..." className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-brand-border bg-white text-sm focus:outline-none focus:border-brand-primary" />
          </div>
          <button className="bg-brand-primary hover:bg-brand-primary-hover text-white px-5 py-2.5 rounded-xl font-medium shadow-sm transition flex items-center gap-2 whitespace-nowrap">
            <UserPlus size={18} />
            Додати клієнта
          </button>
        </div>
      </div>

      <div className="bg-white border border-brand-border rounded-3xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-bg text-brand-muted font-semibold uppercase tracking-wider text-xs border-b border-brand-border">
            <tr>
              <th className="px-6 py-4">Клієнт</th>
              <th className="px-6 py-4">Email / Телефон</th>
              <th className="px-6 py-4">Галереї</th>
              <th className="px-6 py-4">Статус</th>
              <th className="px-6 py-4 text-right">Дії</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {[
              { name: "Анна Мельник", email: "anna@example.com", phone: "+380 50 123 4567", gal: 2, status: "Активний" },
              { name: "Олександр Коваленко", email: "alex@example.com", phone: "+380 67 987 6543", gal: 1, status: "Завершено" },
              { name: "Марія та Андрій", email: "wedding@example.com", phone: "+380 63 456 7890", gal: 3, status: "Активний" }
            ].map((c, i) => (
              <tr key={i} className="hover:bg-brand-bg/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold">
                      {c.name.charAt(0)}
                    </div>
                    <span className="font-bold text-brand-text">{c.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-brand-text font-medium">{c.email}</span>
                    <span className="text-brand-muted text-xs">{c.phone}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-semibold text-brand-text">{c.gal}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${c.status === "Активний" ? "bg-green-100 text-green-700" : "bg-neutral-100 text-neutral-600"}`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-brand-muted hover:text-brand-primary p-2">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
