"use client";

import React from "react";
import { useRouter } from "next/navigation";
import AuthForm, { type AuthMode, type AuthFormData } from "@/components/auth/AuthForm";

export default function RegisterPage() {
  const router = useRouter();

  const handleAuth = async (mode: AuthMode, data: Partial<AuthFormData>) => {
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.message || "Помилка при реєстрації");
    }

    router.push("/admin/galleries");
    router.refresh();
  };

  return (
    <AuthForm
      defaultMode="register"
      onSubmit={handleAuth}
      forgotPasswordHref="#"
    />
  );
}
