"use client";

import React from "react";
import { UploadCloud, File, AlertCircle } from "lucide-react";

export default function UploadsPage() {
  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-brand-text mb-2">Завантаження</h1>
        <p className="text-brand-muted text-sm max-w-xl">
          Керуйте активними та минулими завантаженнями фотографій.
        </p>
      </div>

      <div className="bg-brand-bg border-2 border-dashed border-brand-border rounded-3xl p-12 flex flex-col items-center justify-center text-center mb-8 hover:bg-brand-border/20 transition-colors cursor-pointer">
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-brand-primary shadow-sm mb-6">
          <UploadCloud className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-brand-text mb-2">Перетягніть файли або папки сюди</h2>
        <p className="text-brand-muted text-sm mb-6 max-w-md">
          Підтримуються формати JPG, PNG, WEBP. Розмір одного файлу до 50MB.
        </p>
        <button className="bg-brand-primary hover:bg-brand-primary-hover text-white px-8 py-3 rounded-xl font-bold shadow-sm transition">
          Вибрати файли
        </button>
      </div>

      <h3 className="text-xl font-serif font-bold text-brand-text mb-6">Нещодавні завантаження</h3>
      <div className="space-y-4">
        {[
          { name: "Love Story - Даша і Максим", files: 124, size: "4.2 GB", status: "Успішно", time: "Сьогодні, 14:30" },
          { name: "Весілля Анни", files: 450, size: "12.8 GB", status: "Успішно", time: "Вчора, 09:15" },
          { name: "Студійна зйомка", files: 32, size: "800 MB", status: "Помилка", time: "12 Жовтня" }
        ].map((upload, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-brand-border shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${upload.status === 'Помилка' ? 'bg-red-50 text-red-500' : 'bg-brand-bg text-brand-primary'}`}>
                {upload.status === 'Помилка' ? <AlertCircle className="w-6 h-6" /> : <File className="w-6 h-6" />}
              </div>
              <div>
                <h4 className="font-bold text-brand-text mb-1">{upload.name}</h4>
                <p className="text-xs text-brand-muted">{upload.files} файлів • {upload.size} • {upload.time}</p>
              </div>
            </div>
            <div>
              <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${upload.status === 'Успішно' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {upload.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
