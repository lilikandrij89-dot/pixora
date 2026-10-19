import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Image as ImageIcon, Settings, CreditCard, LogOut } from "lucide-react";
import { getServerUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-[#0A090C] flex flex-col font-sans text-neutral-100 selection:bg-[#5C1D2E]/40 selection:text-[#E8A598]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#0A090C]/80 backdrop-blur-2xl border-b border-white/10 shadow-2xl shadow-black/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/admin/galleries" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/15 flex items-center justify-center p-1.5 transition-transform group-hover:scale-105 group-hover:border-[#D48B80]/50 shadow-md">
                <Image src="/logo.png" width={28} height={28} alt="Pixora" className="object-contain" priority />
              </div>
              <span className="font-sans font-bold text-xl tracking-tight text-white group-hover:text-[#D48B80] transition-colors hidden sm:block">
                Pixora
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1.5">
              <Link
                href="/admin/galleries"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-white/10 border border-white/10 shadow-xs transition-colors"
              >
                Мої галереї
              </Link>
              <Link
                href="/admin/billing"
                className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                Тарифи та сховище
              </Link>
              <Link
                href="/admin/settings"
                className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors"
              >
                Налаштування
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* User Profile Pill */}
            <Link
              href="/admin/settings"
              className="flex items-center gap-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 pl-1.5 pr-3.5 py-1 rounded-full text-neutral-200 transition-colors shadow-sm"
            >
              {user.avatarUrl ? (
                <img src={user.avatarUrl} className="w-7 h-7 rounded-full object-cover border border-white/20" alt="Avatar" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#5C1D2E] to-[#8C2B45] text-white flex items-center justify-center font-bold text-xs border border-[#D48B80]/30 shadow-inner">
                  {(user.studioName || user.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-semibold max-w-[130px] truncate">{user.name?.split(" ")[0] || "Профіль"}</span>
            </Link>

            {/* Logout button */}
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                aria-label="Вийти з акаунту"
                title="Вийти з акаунту"
                className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-full flex items-center justify-center text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer border border-transparent hover:border-rose-500/20"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden border-t border-white/10 bg-[#0A090C]/95 backdrop-blur-xl py-1.5 px-4 flex justify-around">
          <Link
            href="/admin/galleries"
            className="flex flex-col items-center gap-1 text-white py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <ImageIcon className="w-4 h-4 text-[#D48B80]" />
            <span className="text-[11px] font-semibold">Галереї</span>
          </Link>
          <Link
            href="/admin/billing"
            className="flex flex-col items-center gap-1 text-slate-400 hover:text-white py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <CreditCard className="w-4 h-4" />
            <span className="text-[11px] font-medium">Білінг</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex flex-col items-center gap-1 text-slate-400 hover:text-white py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <Settings className="w-4 h-4" />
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
