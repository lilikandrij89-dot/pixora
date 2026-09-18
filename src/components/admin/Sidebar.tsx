"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  UploadCloud, 
  Users, 
  CreditCard, 
  Star, 
  BarChart3, 
  Settings, 
  HelpCircle 
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/galleries", icon: ImageIcon, label: "Галереї" },
  { href: "/admin/uploads", icon: UploadCloud, label: "Завантаження" },
  { href: "/admin/clients", icon: Users, label: "Клієнти" },
  { href: "/admin/payments", icon: CreditCard, label: "Оплати" },
  { href: "/admin/subscriptions", icon: Star, label: "Підписки" },
  { href: "/admin/analytics", icon: BarChart3, label: "Аналітика" },
  { href: "/admin/settings", icon: Settings, label: "Налаштування" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[280px] bg-brand-bg border-r border-brand-border h-screen sticky top-0 flex flex-col pt-8 pb-6 hidden md:flex">
      {/* Логотип */}
      <Link href="/admin" className="flex items-center gap-3 px-8 mb-10">
        <img src="/logo.png" width={32} height={32} alt="Pixora" className="rounded-full shadow-sm" />
        <span className="font-serif font-bold text-xl text-brand-text tracking-widest">PIXORA</span>
      </Link>

      {/* Навігація */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          // Активний стан: якщо точний збіг або якщо це підсторінка
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname?.startsWith(item.href));
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                isActive 
                  ? "bg-brand-primary text-white shadow-md scale-[0.98]" 
                  : "text-brand-muted hover:text-brand-text hover:bg-brand-border/30"
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-brand-muted"}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Нижня частина */}
      <div className="px-4 mt-auto">
        <Link 
          href="/admin/help"
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
            pathname === "/admin/help" 
              ? "bg-brand-primary text-white shadow-md scale-[0.98]" 
              : "text-brand-muted hover:text-brand-text hover:bg-brand-border/30"
          }`}
        >
          <HelpCircle className={`w-5 h-5 ${pathname === "/admin/help" ? "text-white" : "text-brand-muted"}`} />
          Підтримка
        </Link>
      </div>
    </aside>
  );
}
