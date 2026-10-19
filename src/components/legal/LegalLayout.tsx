"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowLeft, ShieldCheck, FileText, Cookie, RefreshCw, Mail } from "lucide-react";

interface LegalLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  children: React.ReactNode;
}

const LEGAL_TABS = [
  { href: "/terms", label: "Умови використання", icon: FileText },
  { href: "/privacy", label: "Політика конфіденційності", icon: ShieldCheck },
  { href: "/cookies", label: "Файли Cookie", icon: Cookie },
  { href: "/refund", label: "Політика повернення", icon: RefreshCw },
];

export default function LegalLayout({
  title,
  subtitle,
  lastUpdated,
  children,
}: LegalLayoutProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0A090C] text-[#FAF7F2] font-sans selection:bg-[#5C1D2E]/50 selection:text-[#E8A598]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#0A090C]/85 backdrop-blur-2xl border-b border-white/10 shadow-xl shadow-black/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white transition-colors bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 rounded-full border border-white/10"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>На головну</span>
            </Link>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/15 flex items-center justify-center p-1 transition-transform group-hover:scale-105">
                <Image src="/logo.png" width={24} height={24} alt="Pixora" className="object-contain" priority />
              </div>
              <span className="font-serif font-bold text-lg text-white tracking-wider group-hover:text-[#D48B80] transition-colors">
                PIXORA
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="mailto:support@pixora.app"
              className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-[#D48B80] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Юридичний відділ:</span> support@pixora.app
            </a>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <div className="relative border-b border-white/10 bg-gradient-to-b from-[#141014] to-[#0A090C] pt-12 pb-8 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#5C1D2E]/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto relative z-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5C1D2E]/30 text-[#D48B80] border border-[#5C1D2E]/50 text-xs font-semibold mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Юридична документація Pixora</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight mb-3">
            {title}
          </h1>
          <p className="text-base text-neutral-400 max-w-2xl leading-relaxed mb-4">
            {subtitle}
          </p>
          <div className="text-xs text-neutral-500 font-mono">
            Останнє оновлення: <span className="text-neutral-300 font-semibold">{lastUpdated}</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-4xl mx-auto mt-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-white/5">
            {LEGAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-[#5C1D2E] text-white shadow-lg shadow-[#5C1D2E]/30 border border-[#D48B80]/40 font-semibold"
                      : "text-neutral-400 hover:text-white hover:bg-white/[0.05] border border-transparent"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#E8A598]" : "text-neutral-500"}`} />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Document Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <article className="prose prose-invert max-w-none space-y-10 text-neutral-300 leading-relaxed text-sm sm:text-base">
          {children}
        </article>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#080709] py-10 px-4 sm:px-6 lg:px-8 text-center text-xs text-neutral-500">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Image src="/logo.png" width={20} height={20} alt="Pixora" className="rounded-full" />
            <span className="font-serif font-bold text-white tracking-widest text-xs">PIXORA</span>
            <span className="text-neutral-600">|</span>
            <span>Юридичні стандарти платформи</span>
          </div>
          <p>© {new Date().getFullYear()} Pixora SaaS. Всі права захищено.</p>
        </div>
      </footer>
    </div>
  );
}
