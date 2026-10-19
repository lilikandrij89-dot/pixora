"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Check, Star, Database, Sparkles, Zap, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  currentUsageGb?: number;
  limitGb?: number;
}

export function UpgradeModal({
  isOpen,
  onClose,
  title = "Ліміт сховища вичерпано",
  description = "Ви досягли максимального обсягу пам'яті для безкоштовного тарифу «Старт» (15 ГБ).",
  currentUsageGb = 15,
  limitGb = 15,
}: UpgradeModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: "PRO", plan: "PRO" }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        router.push("/admin/billing?plan=PRO");
      }
    } catch {
      router.push("/admin/billing?plan=PRO");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      maxWidth="lg"
    >
      <div className="space-y-6 pt-2">
        {/* Storage Bar Indicator */}
        <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DCD5]">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-[#1C1317] flex items-center gap-1.5">
              <Database className="w-4 h-4 text-[#5C1D2E]" />
              Заповненість пам&apos;яті:
            </span>
            <span className="text-rose-600 font-bold">100% (15 ГБ з 15 ГБ)</span>
          </div>
          <div className="w-full h-2.5 bg-[#E8DCD5] rounded-full overflow-hidden">
            <div className="h-full bg-rose-600 rounded-full w-full" />
          </div>
        </div>

        {/* Pro Plan Feature Card */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-[#5C1D2E] ring-4 ring-[#5C1D2E]/10 relative shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-serif font-bold text-[#1C1317]">Тариф «Профі»</h3>
              <Badge variant="wine" size="sm">
                <Star className="w-3 h-3 text-amber-300 fill-amber-300 mr-1" />
                Хіт продажу
              </Badge>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold font-mono text-[#1C1317]">$19</span>
              <span className="text-xs text-[#5C4E55]"> / міс</span>
            </div>
          </div>

          <p className="text-xs text-[#5C4E55] mb-5">
            Ідеальне рішення для комерційних фотографів: у 16 разів більше пам&apos;яті та автоматизація відбору.
          </p>

          <ul className="space-y-3 text-xs text-[#1C1317]">
            <li className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span className="font-bold text-[#5C1D2E]">250 ГБ надшвидкого SSD-сховища</span>
            </li>
            <li className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span>Необмежена кількість активних галерей</span>
            </li>
            <li className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span className="font-bold text-[#1C1317]">⚡ Експорт відбору для Lightroom в 1 клік (.lrsmcol)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span>Безстрокове зберігання (без автоархівації через 30 днів)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span>Власний логотип та відключення системного водяного знака</span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-[#E8DCD5]">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Пізніше
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            loading={loading}
            onClick={handleUpgrade}
            leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}
            className="w-full sm:w-auto"
          >
            Перейти на Профі ($19/міс)
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2 text-[11px] text-[#7A6B72]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#5C1D2E]" />
          <span>Безпечна оплата через Stripe • 14-денна гарантія повернення</span>
        </div>
      </div>
    </Modal>
  );
}
