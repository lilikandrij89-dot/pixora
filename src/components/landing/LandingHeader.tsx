"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { User, ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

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
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || mobileMenuOpen
          ? "bg-[#FAF7F2]/95 backdrop-blur-xl border-b border-[#E8DFDA] shadow-xs py-3"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* LOGO */}
        <Link href="#hero" className="flex items-center gap-2.5 sm:gap-3 group">
          <div className="relative w-9 h-9 rounded-xl bg-white shadow-xs border border-[#E8DFDA] flex items-center justify-center overflow-hidden p-1 transition-transform group-hover:scale-105">
            <Image
              src="/logo.png"
              alt="Pixora Logo"
              width={32}
              height={32}
              className="object-contain"
              priority
            />
          </div>
          <span className="font-sans font-bold text-2xl tracking-tight text-[#2B181E] group-hover:text-primary transition-colors">
            Pixora
          </span>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md px-3 py-1.5 shadow-xs border border-[#E8DFDA]">
          {navItems.map((item) => {
            const isActive = activeSection === item.id || (item.id === "demo" && activeSection === "hero");
            return (
              <a
                key={item.id}
                href={item.href}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-white shadow-xs"
                    : "text-[#7E6A71] hover:text-[#2B181E] hover:bg-[#F4EDE8]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* ACTIONS & MOBILE TOGGLE */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <Link href="/admin/galleries">
              <Button
                variant="primary"
                size="md"
                leftIcon={<User className="w-4 h-4" />}
                className="text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">Кабінет фотографа</span>
                <span className="sm:hidden">Кабінет</span>
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-flex">
                <Button variant="ghost" size="md">
                  Увійти
                </Button>
              </Link>
              <Link href="/register" className="hidden sm:inline-flex">
                <Button
                  variant="primary"
                  size="md"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Спробувати безкоштовно
                </Button>
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger (min 44x44px touch target) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Закрити меню" : "Відкрити меню"}
            className="md:hidden min-h-[44px] min-w-[44px] w-11 h-11 rounded-xl bg-white border border-[#E8DFDA] flex items-center justify-center text-[#2B181E] hover:bg-[#F4EDE8] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-3 pb-6 border-t border-[#E8DFDA] bg-[#FAF7F2] flex flex-col gap-2 animate-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col gap-1 py-2">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl text-sm font-semibold text-[#2B181E] hover:bg-white transition-colors flex items-center justify-between"
              >
                <span>{item.label}</span>
                <span className="text-[#7E6A71]">→</span>
              </a>
            ))}
          </nav>

          {!user && (
            <div className="flex flex-col gap-2.5 pt-3 border-t border-[#E8DFDA]">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" fullWidth size="md">
                  Увійти
                </Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" fullWidth size="md">
                  Спробувати безкоштовно
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
