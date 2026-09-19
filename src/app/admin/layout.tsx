import React from "react";
import Link from "next/link";
import { getServerUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-brand-bg flex font-sans">
      {/* Ліва панель (Sidebar) */}
      <Sidebar />

      {/* Основна колонка */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Верхня панель (Header) */}
        <header className="sticky top-0 z-40 bg-brand-bg/95 backdrop-blur-md border-b border-brand-border h-[88px] px-8 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            {/* Тут можна додати breadcrumbs або заголовок сторінки */}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end mr-2">
              <span className="text-sm font-bold text-brand-text leading-tight">{user.name || "Фотограф"}</span>
              <span className="text-xs font-medium text-brand-muted leading-tight">{user.subscriptionTier === "PRO" ? "PRO" : "Безкоштовний"}</span>
            </div>
            
            <div className="w-10 h-10 rounded-full border-2 border-brand-primary overflow-hidden shadow-sm">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} className="w-full h-full object-cover" alt="Avatar" />
              ) : (
                <div className="w-full h-full bg-brand-primary flex items-center justify-center text-white font-bold text-sm">
                  {(user.studioName || user.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <form action="/api/auth/logout" method="POST" className="hidden">
              <button type="submit" id="logout-btn" />
            </form>
          </div>
        </header>

        {/* Контент сторінки */}
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
