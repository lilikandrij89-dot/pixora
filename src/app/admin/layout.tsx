import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Image as ImageIcon, Settings, CreditCard, LogOut, ChevronDown } from "lucide-react";
import { getServerUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/admin/galleries" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center p-1 transition-transform group-hover:scale-105">
                <Image src="/logo.png" width={32} height={32} alt="Pixora" className="object-contain" priority />
              </div>
              <span className="font-sans font-bold text-xl tracking-tight text-slate-900 group-hover:text-primary transition-colors hidden sm:block">
                Pixora
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/admin/galleries"
                className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-slate-900 bg-slate-100/80 transition-colors"
              >
                Мої галереї
              </Link>
              <Link
                href="/admin/billing"
                className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
              >
                Тарифи та сховище
              </Link>
              <Link
                href="/admin/settings"
                className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 transition-colors"
              >
                Налаштування
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* User Profile Pill */}
            <Link
              href="/admin/settings"
              className="flex items-center gap-2.5 bg-slate-100/80 hover:bg-slate-200/80 border border-slate-200/60 pl-1.5 pr-3 py-1 rounded-full text-slate-800 transition-colors shadow-xs"
            >
              {user.avatarUrl ? (
                <img src={user.avatarUrl} className="w-7 h-7 rounded-full object-cover" alt="Avatar" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                  {(user.studioName || user.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-semibold max-w-[120px] truncate">{user.name?.split(" ")[0] || "Профіль"}</span>
            </Link>

            {/* Logout button */}
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                aria-label="Вийти з акаунту"
                title="Вийти з акаунту"
                className="min-h-[44px] min-w-[44px] w-11 h-11 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-md py-1.5 px-4 flex justify-around">
          <Link
            href="/admin/galleries"
            className="flex flex-col items-center gap-1 text-slate-900 py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <ImageIcon className="w-5 h-5 text-primary" />
            <span className="text-[11px] font-semibold">Галереї</span>
          </Link>
          <Link
            href="/admin/billing"
            className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <CreditCard className="w-5 h-5" />
            <span className="text-[11px] font-medium">Білінг</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex flex-col items-center gap-1 text-slate-600 hover:text-slate-900 py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <Settings className="w-5 h-5" />
            <span className="text-[11px] font-medium">Налаштування</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
