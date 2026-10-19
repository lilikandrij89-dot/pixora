"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User, Building, Mail, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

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
        throw new Error(data.error || "Помилка при реєстрації");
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
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4 relative overflow-hidden">
      {/* Background soft ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[380px] bg-primary/10 blur-[110px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10 py-8">
        <div className="text-center mb-8 flex flex-col items-center">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6 group">
            <div className="w-12 h-12 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center p-2 transition-transform group-hover:scale-105">
              <Image src="/logo.png" width={40} height={40} alt="Pixora" className="object-contain" priority />
            </div>
            <span className="font-sans font-bold text-2xl tracking-tight text-slate-900 group-hover:text-primary transition-colors">
              Pixora
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Реєстрація фотографа</h1>
          <p className="text-sm text-muted-foreground mt-1.5">Створіть свій безкоштовний кабінет за 1 хвилину</p>
        </div>

        <Card glass className="p-8 sm:p-9 shadow-xl border-slate-200/80">
          {error && (
            <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-6 text-xs sm:text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              label="Ваше ім'я *"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Олександр Коваль"
              leftIcon={<User className="w-4 h-4" />}
            />

            <Input
              type="text"
              label="Назва студії або бренд"
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              placeholder="Koval Photography"
              leftIcon={<Building className="w-4 h-4" />}
            />

            <Input
              type="email"
              label="Електронна пошта *"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="photo@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              type="password"
              label="Пароль *"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              helperText="Мінімум 6 символів"
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="mt-3 text-sm font-bold shadow-md shadow-primary/20"
            >
              Створити акаунт фотографа
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center text-xs sm:text-sm text-muted-foreground">
            Вже зареєстровані?{" "}
            <Link href="/login" className="text-primary hover:underline font-semibold">
              Увійти в акаунт
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
