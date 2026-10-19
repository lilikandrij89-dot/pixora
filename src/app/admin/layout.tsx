import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Image as ImageIcon, Settings, CreditCard, LogOut, Database } from "lucide-react";
import { getServerUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTierFeatures } from "@/lib/tier-limits";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect("/login");

  const tierFeatures = getTierFeatures(user.subscriptionTier);
  const usedGb = (Number(user.storageUsedBytes || 0) / (1024 * 1024 * 1024)).toFixed(1);
  const limitGb = tierFeatures.storageLimitGb;
  const isFree = user.subscriptionTier === "FREE";
  const planLabel = isFree ? "Старт" : user.subscriptionTier === "PRO" ? "Профі" : "Студія";

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col font-sans text-[#1C1317] selection:bg-[#5C1D2E]/20 selection:text-[#5C1D2E]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-2xl border-b border-[#E8DCD5] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/admin/galleries" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-white border border-[#E8DCD5] flex items-center justify-center p-1.5 transition-transform group-hover:scale-105 shadow-sm">
                <Image src="/logo.png" width={28} height={28} alt="Pixora" className="object-contain" priority />
              </div>
              <span className="font-serif font-bold text-xl tracking-tight text-[#1C1317] group-hover:text-[#5C1D2E] transition-colors hidden sm:block">
                Pixora
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1.5">
              <Link
                href="/admin/galleries"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#1C1317] bg-[#F5EFEB] hover:bg-[#EFE8E2] border border-[#E8DCD5] transition-colors"
              >
                Мої галереї
              </Link>
              <Link
                href="/admin/billing"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#5C4E55] hover:text-[#1C1317] hover:bg-[#F5EFEB] transition-colors"
              >
                Тарифи та сховище
              </Link>
              <Link
                href="/admin/settings"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#5C4E55] hover:text-[#1C1317] hover:bg-[#F5EFEB] transition-colors"
              >
                Налаштування
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Storage Pill */}
            <Link
              href="/admin/billing"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-semibold text-[#1C1317] transition-all group shadow-2xs"
              title="Керувати тарифом та хмарним сховищем"
            >
              <Database className="w-3.5 h-3.5 text-[#5C1D2E]" />
              <span className="font-mono">{usedGb} / {limitGb} ГБ</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#5C1D2E]/10 text-[#5C1D2E] group-hover:bg-[#5C1D2E] group-hover:text-white transition-colors">
                {planLabel}
              </span>
            </Link>

            {/* User Profile Pill */}
            <Link
              href="/admin/settings"
              className="flex items-center gap-2.5 bg-[#FAF8F5] hover:bg-[#F5EFEB] border border-[#E8DCD5] pl-1.5 pr-3.5 py-1 rounded-full text-[#1C1317] transition-colors shadow-xs"
            >
              {user.avatarUrl ? (
                <img src={user.avatarUrl} className="w-7 h-7 rounded-full object-cover border border-[#E8DCD5]" alt="Avatar" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#5C1D2E] text-white flex items-center justify-center font-bold text-xs shadow-inner">
                  {(user.studioName || user.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-bold max-w-[130px] truncate text-[#1C1317]">{user.name?.split(" ")[0] || "Профіль"}</span>
            </Link>

            {/* Logout button */}
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                aria-label="Вийти з акаунту"
                title="Вийти з акаунту"
                className="min-h-[40px] min-w-[40px] w-10 h-10 rounded-full flex items-center justify-center text-[#7A6B72] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer border border-transparent hover:border-rose-200"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden border-t border-[#E8DCD5] bg-white py-1.5 px-4 flex justify-around">
          <Link
            href="/admin/galleries"
            className="flex flex-col items-center gap-1 text-[#5C1D2E] py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <ImageIcon className="w-4 h-4 text-[#5C1D2E]" />
            <span className="text-[11px] font-bold">Галереї</span>
          </Link>
          <Link
            href="/admin/billing"
            className="flex flex-col items-center gap-1 text-[#5C4E55] hover:text-[#1C1317] py-1 px-3 rounded-lg min-h-[44px] justify-center"
          >
            <CreditCard className="w-4 h-4" />
            <span className="text-[11px] font-medium">Білінг</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex flex-col items-center gap-1 text-[#5C4E55] hover:text-[#1C1317] py-1 px-3 rounded-lg min-h-[44px] justify-center"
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
