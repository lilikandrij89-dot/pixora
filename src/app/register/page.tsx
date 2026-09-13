"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [studioName, setStudioName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, studioName, email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ошибка при регистрации");
      }

      router.push("/admin/galleries");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg text-brand-text p-4">
      <div className="w-full max-w-md bg-white border border-brand-border rounded-2xl p-8 shadow-xl relative mt-10">
        
        <div className="absolute -top-10 left-1/2 -translate-x-1/2">
          <img src="/logo.png" width={80} height={80} className="rounded-full shadow-md border-4 border-white" alt="Pixora" />
        </div>

        <div className="text-center mt-10 mb-8">
          <h1 className="text-3xl font-bold mb-2 text-brand-text">Регистрация</h1>
          <p className="text-brand-muted">Создайте аккаунт фотографа Pixora</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-brand-text mb-1.5">Ваше имя *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
              placeholder="Алексей"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-text mb-1.5">Название студии / Бренд</label>
            <input
              type="text"
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
              placeholder="Alexey Photo Studio"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-text mb-1.5">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-text mb-1.5">Пароль *</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-2.5 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"
              placeholder="••••••••"
            />
            <p className="text-xs text-brand-muted mt-1.5">Минимум 6 символов</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary text-white font-semibold rounded-xl px-4 py-3 hover:bg-brand-primary-hover shadow-sm transition-colors disabled:opacity-50 mt-4"
          >
            {loading ? "Создание..." : "Создать аккаунт фотографа"}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-brand-muted">
          Уже есть аккаунт?{" "}
          <Link href="/login" className="text-brand-primary hover:underline font-medium">
            Войти
          </Link>
        </div>
      </div>
    </div>
  );
}
