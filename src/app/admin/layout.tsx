import React from "react";
import Link from "next/link";
import { LogOut, Image as ImageIcon, Settings, HardDrive, Menu } from "lucide-react";
import { getServerUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Защита админки: если нет пользователя - редирект на /login
  // (обычно это делает middleware, но здесь дублируем для надежности UI)
  const user = await getServerUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      {/* Навигационная панель */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-brand-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Логотип */}
            <Link href="/admin/galleries" className="flex items-center gap-3">
              <img src="/logo.png" width={40} height={40} alt="Pixora" className="rounded-full shadow-sm" />
              <span className="font-serif font-bold text-2xl text-brand-text tracking-widest hidden sm:block">PIXORA</span>
            </Link>

            {/* Десктопное меню */}
            <nav className="hidden md:flex items-center gap-6 ml-4">
              <Link href="/admin/galleries" className="relative text-sm font-semibold text-brand-text py-2">
                Мої галереї
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-primary rounded-t-full"></span>
              </Link>
              <Link href="#" className="text-sm font-medium text-brand-muted hover:text-brand-text transition-colors py-2">
                Клієнти
              </Link>
              <Link href="/admin/settings" className="text-sm font-medium text-brand-muted hover:text-brand-text transition-colors py-2">
                Налаштування
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {/* User Profile Pill */}
            <div className="flex items-center gap-3 bg-brand-primary text-white pl-1.5 pr-4 py-1.5 rounded-full shadow-sm cursor-pointer hover:bg-brand-primary-hover transition-colors">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} className="w-8 h-8 rounded-full object-cover" alt="Avatar" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-sm">
                  {(user.studioName || user.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-sm font-medium">{user.name?.split(' ')[0] || "Профіль"}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70"><path d="m6 9 6 6 6-6"/></svg>
            </div>
            
            <form action="/api/auth/logout" method="POST" className="hidden">
              <button type="submit" id="logout-btn" />
            </form>
          </div>
        </div>

        {/* Мобильное меню (опционально, можно расширить) */}
        <div className="md:hidden border-t border-brand-border bg-white py-2 px-4 flex justify-around">
           <Link href="/admin/galleries" className="flex flex-col items-center gap-1 text-brand-muted hover:text-brand-text">
             <ImageIcon className="w-5 h-5" />
             <span className="text-[10px] font-semibold">Галереї</span>
           </Link>
           <Link href="/admin/settings" className="flex flex-col items-center gap-1 text-brand-muted hover:text-brand-text">
             <Settings className="w-5 h-5" />
             <span className="text-[10px] font-semibold">Налаштування</span>
           </Link>
        </div>
      </header>

      {/* Основной контент */}
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
