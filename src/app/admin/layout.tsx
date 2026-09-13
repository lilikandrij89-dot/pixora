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
              <img src="/logo.png" width={32} height={32} alt="Pixora" className="rounded-full shadow-sm" />
              <span className="font-bold text-xl text-brand-text tracking-tight hidden sm:block">Pixora</span>
            </Link>

            {/* Десктопное меню */}
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/admin/galleries" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-brand-muted hover:text-brand-text hover:bg-brand-bg transition-colors">
                <ImageIcon className="w-4 h-4" /> Мої галереї
              </Link>
              <Link href="/admin/settings" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-brand-muted hover:text-brand-text hover:bg-brand-bg transition-colors">
                <Settings className="w-4 h-4" /> Налаштування бренду
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {/* Сховище (Индикатор) */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-brand-bg border border-brand-border rounded-full text-xs font-semibold text-brand-text">
              <HardDrive className="w-3.5 h-3.5 text-brand-primary" />
              <span>Диск</span>
            </div>
            
            <div className="flex items-center gap-4 pl-4 border-l border-brand-border">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-border" alt="Avatar" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#5C2434] text-white flex items-center justify-center font-bold text-sm shadow-inner">
                  {(user.studioName || user.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              
              <form action="/api/auth/logout" method="POST">
                <button type="submit" className="p-2 text-brand-muted hover:text-red-500 transition-colors" title="Вийти">
                  <LogOut className="w-5 h-5" />
                </button>
              </form>
            </div>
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
