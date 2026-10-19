"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Check, Star, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface LandingPricingProps {
  initialUser: {
    id: string;
    email: string;
    subscriptionTier?: string | null;
  } | null;
}

export default function LandingPricing({ initialUser }: LandingPricingProps) {
  const [user, setUser] = useState(initialUser);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // Client-side fallback check to detect active session in browser
  useEffect(() => {
    if (!initialUser) {
      fetch("/api/auth/me")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            setUser(data.user);
          }
        })
        .catch(() => {});
    }
  }, [initialUser]);

  const tier = user?.subscriptionTier?.toUpperCase() || "FREE";

  return (
    <section id="pricing" className="py-24 bg-[#120F12] border-t border-white/10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="wine" size="md" className="mb-3">
            Прозорі тарифи
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4 font-serif">
            Обирайте рівень для вашого темпу роботи
          </h2>
          <p className="text-base sm:text-lg text-[#B8A8AF] max-w-2xl mx-auto">
            Почніть безкоштовно та оновлюйтеся, коли зростає кількість клієнтів і обсяг фотографій.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free Tier */}
          <div className="p-8 rounded-3xl bg-[#161216] border border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-serif font-bold text-white mb-2">Старт</h3>
              <p className="text-xs text-[#B8A8AF] mb-6">Для початківців та знайомства</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white font-mono">$0</span>
                <span className="text-xs text-[#B8A8AF]"> / назавжди</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#FAF7F2]/90">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>5 ГБ надійного сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>До 3 активних галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Відбір фото клієнтом</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Пряме завантаження ZIP</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <Link href={user ? "/admin/galleries" : "/register"}>
                <Button variant="outline" size="md" fullWidth>
                  {user ? "Перейти в кабінет" : "Спробувати безкоштовно"}
                </Button>
              </Link>
            </div>
          </div>

          {/* Pro Tier */}
          <div className="p-8 rounded-3xl bg-[#181318] border border-[#5C1D2E] ring-2 ring-[#5C1D2E]/40 flex flex-col justify-between relative shadow-2xl shadow-[#5C1D2E]/20">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="bg-gradient-to-r from-[#5C1D2E] to-[#8B2644] text-[#FAF7F2] text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full shadow-lg border border-[#EEDCD5]/20">
                Найпопулярніший
              </span>
            </div>

            <div>
              <h3 className="text-xl font-serif font-bold text-white mb-2 flex items-center gap-2">
                <span>Профі</span>
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </h3>
              <p className="text-xs text-[#B8A8AF] mb-6">Для комерційних фотографів</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white font-mono">$19</span>
                <span className="text-xs text-[#B8A8AF]"> / місяць</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#FAF7F2]/90">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span className="font-semibold text-white">100 ГБ швидкого хмарного сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Необмежена кількість галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Експорт відбору для Lightroom в 1 клік</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Захист водяними знаками та паролями</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Власний логотип та контакти</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              {user ? (
                tier === "PRO" ? (
                  <Link href="/admin/billing">
                    <Button variant="outline" size="md" fullWidth>
                      Ваш поточний план
                    </Button>
                  </Link>
                ) : tier === "STUDIO" ? (
                  <Link href="/admin/billing">
                    <Button variant="outline" size="md" fullWidth>
                      Входить у тариф Studio
                    </Button>
                  </Link>
                ) : (
                  <Link href="/admin/billing?plan=PRO">
                    <Button variant="primary" size="md" fullWidth>
                      Оновити до Pro
                    </Button>
                  </Link>
                )
              ) : (
                <Link href="/register?redirect=/admin/billing?plan=PRO">
                  <Button variant="primary" size="md" fullWidth>
                    Підключити Pro
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Studio Tier */}
          <div className="p-8 rounded-3xl bg-[#161216] border border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-serif font-bold text-white mb-2 flex items-center gap-2">
                <span>Студія</span>
                <Zap className="w-4 h-4 text-[#D48B80]" />
              </h3>
              <p className="text-xs text-[#B8A8AF] mb-6">Для продакшн-команд та студій</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white font-mono">$39</span>
                <span className="text-xs text-[#B8A8AF]"> / місяць</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#FAF7F2]/90">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span className="font-semibold text-white">1 ТБ ультрашвидкого сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Все, що є в тарифі Pro</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Повне видалення копірайту Pixora</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Пріоритетне завантаження через CDN</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#D48B80]" />
                  <span>Виділена підтримка 24/7</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              {user ? (
                tier === "STUDIO" ? (
                  <Link href="/admin/billing">
                    <Button variant="outline" size="md" fullWidth>
                      Ваш план (Studio Активний)
                    </Button>
                  </Link>
                ) : (
                  <Link href="/admin/billing?plan=STUDIO">
                    <Button variant="primary" size="md" fullWidth>
                      Оновити до Studio
                    </Button>
                  </Link>
                )
              ) : (
                <Link href="/register?redirect=/admin/billing?plan=STUDIO">
                  <Button variant="secondary" size="md" fullWidth>
                    Підключити Studio
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Legal & Guarantee Note */}
        <div className="mt-12 text-center text-xs text-[#B8A8AF] max-w-xl mx-auto space-y-2">
          <p>
            Усі платні тарифи мають <strong className="text-white">14-денну гарантію повернення коштів</strong> та обробляються через міжнародний безпечний платіжний шлюз Stripe.
          </p>
          <div className="flex items-center justify-center gap-4 text-[11px] text-neutral-500">
            <Link href="/terms" className="hover:text-[#D48B80] underline transition">Умови використання</Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-[#D48B80] underline transition">Конфіденційність</Link>
            <span>•</span>
            <Link href="/refund" className="hover:text-[#D48B80] underline transition">Політика повернення</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
