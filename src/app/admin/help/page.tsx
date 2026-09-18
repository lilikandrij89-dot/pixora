"use client";

import React from "react";
import { MessageCircle, BookOpen, HelpCircle } from "lucide-react";

export default function HelpPage() {
  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-serif font-bold text-brand-text mb-4">Як ми можемо допомогти?</h1>
        <p className="text-brand-muted text-base max-w-xl mx-auto">
          Знайдіть відповіді на свої запитання або зв'яжіться з нашою командою підтримки.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm flex flex-col items-center text-center hover:border-brand-primary transition-colors cursor-pointer group">
          <div className="w-16 h-16 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-primary mb-6 group-hover:scale-110 transition-transform">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-brand-text mb-2">База знань</h3>
          <p className="text-brand-muted text-sm">Інструкції, гайди та поради по використанню платформи</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-brand-border shadow-sm flex flex-col items-center text-center hover:border-brand-primary transition-colors cursor-pointer group">
          <div className="w-16 h-16 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-primary mb-6 group-hover:scale-110 transition-transform">
            <MessageCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-brand-text mb-2">Написати в підтримку</h3>
          <p className="text-brand-muted text-sm">Ми відповідаємо протягом 2-4 годин у робочі дні</p>
        </div>
      </div>

      <h2 className="text-2xl font-serif font-bold text-brand-text mb-6">Часті запитання</h2>
      <div className="space-y-4">
        {[
          { q: "Як змінити логотип студії?", a: "Перейдіть у розділ 'Налаштування' в бічному меню. У правій колонці знайдіть блок 'Логотип' і натисніть на нього, щоб завантажити новий." },
          { q: "Скільки зберігаються фотографії?", a: "Для Free підписки фотографії зберігаються 14 днів. Для Pro підписки термін зберігання можна встановити від 1 місяця до року." },
          { q: "Як клієнт може оплатити галерею?", a: "Якщо у вас підключений Stripe у розділі 'Оплати', клієнти побачать кнопку 'Оплатити' у правій бічній панелі своєї галереї." }
        ].map((faq, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-brand-border shadow-sm">
            <div className="flex items-start gap-4">
              <HelpCircle className="w-6 h-6 text-brand-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-brand-text mb-2 text-lg">{faq.q}</h4>
                <p className="text-brand-muted text-sm leading-relaxed">{faq.a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
