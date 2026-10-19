"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthForm, { type AuthMode, type AuthFormData } from "@/components/auth/AuthForm";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/admin/galleries";

  const handleAuth = async (mode: AuthMode, data: Partial<AuthFormData>) => {
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.message || "Помилка при авторизації");
    }

    router.push(redirectTo);
    router.refresh();
  };

  return (
    <AuthForm
      defaultMode="login"
      onSubmit={handleAuth}
      forgotPasswordHref="#"
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5]" />}>
      <LoginContent />
    </Suspense>
  );
}
