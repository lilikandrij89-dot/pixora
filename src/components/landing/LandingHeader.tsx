"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { User, ArrowRight, Menu, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/Button";

interface LandingHeaderProps {
  user: {
    name: string | null;
    avatarUrl: string | null;
  } | null;
}

const navItems = [
  { label: "Демо-галерея", href: "#demo", id: "demo" },
  { label: "Можливості", href: "#features", id: "features" },
  { label: "Порівняння", href: "#comparison", id: "comparison" },
  { label: "Тарифи", href: "#pricing", id: "pricing" },
];

export default function LandingHeader({ user }: LandingHeaderProps) {
  const [currentUser, setCurrentUser] = useState(user);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  // Client-side fallback check to ensure logged-in user is recognized immediately
  useEffect(() => {
    if (!user) {
      fetch("/api/auth/me")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) setCurrentUser(data.user);
        })
        .catch(() => {});
    }
  }, [user]);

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
          ? "bg-[#0D0B0E]/90 backdrop-blur-2xl border-b border-white/10 shadow-2xl shadow-black/50 py-3.5"
          : "bg-transparent py-5 sm:py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* LOGO */}
        <Link href="#hero" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-xl bg-white/[0.04] border border-white/15 shadow-lg flex items-center justify-center overflow-hidden p-1.5 transition-transform duration-300 group-hover:scale-105 group-hover:border-[#D48B80]/50">
            <Image
              src="/logo.png"
              alt="Pixora Logo"
              width={34}
              height={34}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-sans font-extrabold text-2xl tracking-tight text-white group-hover:text-[#D48B80] transition-colors">
              Pixora
            </span>
          </div>
        </Link>

        {/* DESKTOP NAV WITH ACTIVE PILL */}
        <nav className="hidden md:flex items-center gap-1 rounded-full bg-black/40 backdrop-blur-xl px-2.5 py-1.5 border border-white/10 shadow-xl shadow-black/40">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors duration-200 ${
                  isActive ? "text-white" : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-active-pill"
                    className="absolute inset-0 rounded-full bg-white/10 border border-white/15"
                    transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* ACTIONS & USER PROFILE */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <Link href="/admin/galleries">
              <Button
                variant="primary"
                size="md"
                leftIcon={<User className="w-4 h-4" />}
                className="text-xs sm:text-sm font-semibold shadow-lg shadow-[#5C1D2E]/30"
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
                  className="shadow-lg shadow-[#5C1D2E]/30"
                >
                  Почати безкоштовно
                </Button>
              </Link>
            </>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Закрити меню" : "Відкрити меню"}
            className="md:hidden min-h-[44px] min-w-[44px] w-11 h-11 rounded-xl bg-white/[0.04] border border-white/15 flex items-center justify-center text-neutral-200 hover:text-white transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden px-4 pt-3 pb-6 border-t border-white/10 bg-[#0D0B0E]/95 backdrop-blur-2xl flex flex-col gap-2"
          >
            <nav className="flex flex-col gap-1 py-2">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-semibold text-neutral-300 hover:text-white hover:bg-white/[0.05] transition-colors flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <span className="text-[#D48B80]">→</span>
                </a>
              ))}
            </nav>

            {!currentUser ? (
              <div className="flex flex-col gap-2.5 pt-3 border-t border-white/10">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="secondary" fullWidth size="md">
                    Увійти
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" fullWidth size="md">
                    Почати безкоштовно
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="pt-3 border-t border-white/10">
                <Link href="/admin/galleries" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" fullWidth size="md">
                    Кабінет фотографа
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
