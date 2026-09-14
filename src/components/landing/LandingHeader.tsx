"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { User } from "lucide-react";

import { Caveat } from "next/font/google";

const caveat = Caveat({ subsets: ["cyrillic", "latin"], weight: ["700"] });

interface LandingHeaderProps {
  user: {
    name: string | null;
    avatarUrl: string | null;
  } | null;
}

const navItems = [
  { label: "Галерея", href: "#demo", id: "demo" },
  { label: "Можливості", href: "#features", id: "features" },
  { label: "Як це працює", href: "#how-it-works", id: "how-it-works" },
  { label: "Тарифи", href: "#pricing", id: "pricing" },
];

export default function LandingHeader({ user }: LandingHeaderProps) {
  const [activeSection, setActiveSection] = useState<string>("hero");

  useEffect(() => {
    const sections = document.querySelectorAll("section[id], div[id=\"demo\"]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="#hero" className="flex items-center gap-2.5 group">
          <Image 
            src="/logo.png" 
            alt="Pixora Logo" 
            width={36} 
            height={36} 
            className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
            priority
          />
          <span className={`text-4xl ${caveat.className} font-normal tracking-tight text-stone-900 group-hover:text-[#4A1525] transition-colors mt-1`}>Pixora</span>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/80 p-1.5 shadow-sm border border-stone-200/50">
          {navItems.map((item) => {
            const isActive = activeSection === item.id || (item.id === "demo" && activeSection === "hero");
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative px-4 py-1.5 text-sm font-medium transition-colors duration-250 rounded-full z-10 ${
                  isActive ? "text-stone-900 font-semibold" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {isActive && (
                  <span className="absolute inset-0 bg-stone-100 rounded-full shadow-sm -z-10 transition-all duration-300 border border-stone-200" />
                )}
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* AUTH BUTTONS */}
        <div className="flex items-center gap-4">
          {user ? (
            <Link href="/admin/galleries" className="flex items-center gap-3 group">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-stone-900 group-hover:text-[#4A1525] transition-colors">{user.name || "Фотограф"}</p>
                <p className="text-xs text-stone-500">Увійти в кабінет</p>
              </div>
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" className="w-10 h-10 rounded-full object-cover border-2 border-stone-200 group-hover:border-[#4A1525] transition-colors" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center text-stone-500 border-2 border-transparent group-hover:border-[#4A1525] transition-colors">
                  <User className="w-5 h-5" />
                </div>
              )}
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-block text-stone-700 hover:text-[#4A1525] font-bold transition-colors">
                Увійти
              </Link>
              <Link href="/register" className="bg-[#4A1525] hover:bg-[#380F1B] text-white px-5 py-2.5 rounded-full font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                Спробувати безкоштовно
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}
