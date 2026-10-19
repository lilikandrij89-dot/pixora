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
          const u = data?.user || (data?.id ? data : null);
          if (u) {
            setUser(u);
          }
        })
        .catch(() => {});
    }
  }, [initialUser]);

  const tier = user?.subscriptionTier?.toUpperCase() || "FREE";

  return (
    <section id="pricing" className="py-24 bg-[#F5EFEB] border-t border-[#E8DCD5] px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="wine" size="md" className="mb-3">
            Прозорі тарифи
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1C1317] tracking-tight mb-4 font-serif">
            Обирайте рівень для вашого темпу роботи
          </h2>
          <p className="text-base sm:text-lg text-[#5C4E55] max-w-2xl mx-auto">
            Почніть безкоштовно та оновлюйтеся, коли зростає кількість клієнтів і обсяг фотографій.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free Tier */}
          <div className="p-8 rounded-3xl bg-white border border-[#E8DCD5] shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#1C1317] mb-2">Старт</h3>
              <p className="text-xs text-[#7A6B72] mb-6">Для початківців та знайомства з сервісом</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-[#1C1317] font-mono">$0</span>
                <span className="text-xs text-[#7A6B72]"> / назавжди</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#2D141C]">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span className="font-semibold text-[#1C1317]">15 ГБ хмарного сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>До 5 активних галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Термін зберігання: 30 днів</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Системний водяний знак Pixora</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Відбір знімків клієнтом</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8DCD5]">
              <Link href={user ? "/admin/galleries" : "/register"}>
                <Button variant="outline" size="md" fullWidth>
                  {user ? "Перейти в кабінет" : "Спробувати безкоштовно"}
                </Button>
              </Link>
            </div>
          </div>

          {/* Pro Tier */}
          <div className="p-8 rounded-3xl bg-white border-2 border-[#5C1D2E] ring-4 ring-[#5C1D2E]/10 flex flex-col justify-between relative shadow-xl shadow-[#5C1D2E]/10">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="bg-[#5C1D2E] text-white text-[10px] uppercase font-bold tracking-widest px-3.5 py-1 rounded-full shadow-md flex items-center gap-1">
                <Star className="w-3 h-3 text-amber-300 fill-amber-300" /> Хіт продажу
              </span>
            </div>

            <div>
              <h3 className="text-xl font-serif font-bold text-[#1C1317] mb-2 flex items-center gap-2">
                <span>Профі</span>
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </h3>
              <p className="text-xs text-[#7A6B72] mb-6">Для професійних та комерційних фотографів</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-[#1C1317] font-mono">$19</span>
                <span className="text-xs text-[#7A6B72]"> / місяць</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#2D141C]">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span className="font-semibold text-[#1C1317]">250 ГБ швидкого хмарного сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span className="font-semibold text-[#1C1317]">Необмежена кількість галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span className="font-semibold text-[#5C1D2E]">Експорт для Lightroom в 1 клік (.lrsmcol)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Безстроковий доступ до галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Захист паролем та PIN-кодом</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Власний логотип та контакти</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8DCD5]">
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
                      Входить у тариф Студія
                    </Button>
                  </Link>
                ) : (
                  <Link href="/admin/billing?plan=PRO">
                    <Button variant="primary" size="md" fullWidth>
                      Оновити до Профі
                    </Button>
                  </Link>
                )
              ) : (
                <Link href="/register?redirect=/admin/billing?plan=PRO">
                  <Button variant="primary" size="md" fullWidth>
                    Підключити Профі
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Studio Tier */}
          <div className="p-8 rounded-3xl bg-white border border-[#E8DCD5] shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-serif font-bold text-[#1C1317] mb-2 flex items-center gap-2">
                <span>Студія</span>
                <Zap className="w-4 h-4 text-[#5C1D2E]" />
              </h3>
              <p className="text-xs text-[#7A6B72] mb-6">Для продакшн-команд та фотостудій</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-[#1C1317] font-mono">$39</span>
                <span className="text-xs text-[#7A6B72]"> / місяць</span>
              </div>

              <ul className="space-y-3.5 text-xs text-[#2D141C]">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span className="font-semibold text-[#1C1317]">1 ТБ (1000 ГБ) ультрашвидкого сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Все, що є в тарифі Профі</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span className="font-semibold text-[#5C1D2E]">100% White-label (без копірайту Pixora)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Підтримка власного домену</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Пріоритетна віддача через CDN</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#5C1D2E]" />
                  <span>Виділена підтримка 24/7</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E8DCD5]">
              {user ? (
                tier === "STUDIO" ? (
                  <Link href="/admin/billing">
                    <Button variant="outline" size="md" fullWidth>
                      Ваш план (Студія Активна)
                    </Button>
                  </Link>
                ) : (
                  <Link href="/admin/billing?plan=STUDIO">
                    <Button variant="primary" size="md" fullWidth>
                      Оновити до Студії
                    </Button>
                  </Link>
                )
              ) : (
                <Link href="/register?redirect=/admin/billing?plan=STUDIO">
                  <Button variant="secondary" size="md" fullWidth>
                    Підключити Студію
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Legal & Guarantee Note */}
        <div className="mt-12 text-center text-xs text-[#7A6B72] max-w-xl mx-auto space-y-2">
          <p>
            Усі платні тарифи мають <strong className="text-[#1C1317]">14-денну гарантію повернення коштів</strong> та обробляються через міжнародний безпечний платіжний шлюз Stripe.
          </p>
          <div className="flex items-center justify-center gap-4 text-[11px] text-[#7A6B72]">
            <Link href="/terms" className="hover:text-[#5C1D2E] underline transition">Умови використання</Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-[#5C1D2E] underline transition">Конфіденційність</Link>
            <span>•</span>
            <Link href="/refund" className="hover:text-[#5C1D2E] underline transition">Політика повернення</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
