import Link from "next/link";
import Image from "next/image";
import { getServerUser } from "@/lib/auth";
import {
  Check,
  Star,
  Heart,
  Download,
  ShieldCheck,
  Lock,
  Palette,
  ArrowRight,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import GalleryShowcase from "@/components/landing/GalleryShowcase";
import LandingHeader from "@/components/landing/LandingHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export default async function LandingPage() {
  const user = await getServerUser();

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/20 selection:text-primary overflow-x-hidden text-foreground">
      {/* Sticky Glassmorphic Header */}
      <LandingHeader user={user} />

      {/* ─────────────────────────────────────────────────────────────
          HERO SECTION
      ───────────────────────────────────────────────────────────── */}
      <section id="hero" className="relative pt-32 sm:pt-40 pb-20 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Soft Ambient Light Glows in Warm Wine Tones */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-primary/10 via-amber-200/20 to-rose-300/15 blur-[130px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center">
          {/* Top Pill / Badge */}
          <div className="inline-flex items-center gap-2 bg-white/90 border border-border shadow-xs px-3.5 py-1.5 rounded-full text-xs font-semibold text-foreground/80 mb-8 backdrop-blur-md transition-transform hover:scale-[1.02]">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Преміальна SaaS-платформа для комерційних фотографів</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground leading-[1.12] mb-6 max-w-4xl">
            Краще, ніж просто фотографії.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-[#741E37] to-[#A02C4E]">
              Преміальний сервіс
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl leading-relaxed font-normal">
            Перетворіть кожну зйомку на стильну клієнтську веб-галерею. Захист водяними знаками, відбір у 1 клік зі смартфона та миттєвий експорт назв у Lightroom.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto mb-16">
            <Link href={user ? "/admin/galleries" : "/register"} className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="shadow-lg shadow-primary/25 text-base"
              >
                {user ? "Перейти в кабінет" : "Створити першу галерею"}
              </Button>
            </Link>

            <Link href="#demo" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                className="text-base border-border bg-white"
              >
                Переглянути демо
              </Button>
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-6 border-t border-border max-w-3xl w-full text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">0 с</div>
              <div className="text-xs sm:text-sm text-muted-foreground font-medium">Хаосу в месенджерах</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">1 клік</div>
              <div className="text-xs sm:text-sm text-muted-foreground font-medium">Відбір знімків клієнтом</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">100%</div>
              <div className="text-xs sm:text-sm text-muted-foreground font-medium">Захист водяним знаком</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-foreground">Lightroom</div>
              <div className="text-xs sm:text-sm text-muted-foreground font-medium">Готовий експорт вибірки</div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE DEMO SHOWCASE */}
        <div id="demo" className="relative z-10 pt-16">
          <GalleryShowcase />
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          BEFORE / AFTER COMPARISON
      ───────────────────────────────────────────────────────────── */}
      <section className="py-24 bg-muted/40 border-y border-border px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" size="md" className="mb-3">Порівняння</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
              Від технічного хаосу — до естетики та захоплення
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Покажіть своїм замовникам рівень студійного сервісу з першої секунди відкриття посилання.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 max-w-5xl mx-auto">
            {/* BEFORE */}
            <div className="bg-white rounded-3xl p-8 border border-rose-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <Badge variant="destructive" size="md">Як було раніше</Badge>
                  <span className="text-xs text-muted-foreground font-mono">Google Drive / Viber</span>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 mb-6 flex flex-col gap-2.5 font-mono text-xs text-slate-600 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">📄</span> _DSC0142.JPG (24 MB)
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">📄</span> _DSC0143.JPG (28 MB)
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">📄</span> _DSC0144.JPG (26 MB)
                  </div>
                </div>

                <div className="bg-rose-50/80 text-rose-950 p-4 rounded-2xl text-xs sm:text-sm border border-rose-100 mb-4 leading-relaxed">
                  💬 <em>«Привіт! Відретушуй 14-ту фотку, де я в білому, і ще _DSC0143, тільки прибери синяву під очима і людей на фоні...»</em>
                </div>
              </div>

              <div className="text-xs sm:text-sm text-muted-foreground font-medium pt-4 border-t border-border">
                ⚠️ Переплутані номери файлів, зависання смартфона клієнта, нескінченні уточнення в месенджерах.
              </div>
            </div>

            {/* AFTER */}
            <div className="bg-white rounded-3xl p-8 border border-primary/40 shadow-xl shadow-primary/5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

              <div>
                <div className="flex items-center justify-between mb-6">
                  <Badge variant="success" size="md" dot>З Pixora</Badge>
                  <span className="text-xs text-primary font-semibold">Преміальний стандарт</span>
                </div>

                <div className="bg-muted/50 rounded-2xl p-3.5 mb-6 border border-border flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-200 overflow-hidden relative">
                      <Image
                        src="https://images.unsplash.com/photo-1519741497674-611481863552?w=120&q=80"
                        alt="Thumbnail"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-foreground">Весілля — Анна & Максим</div>
                      <div className="text-xs text-muted-foreground font-medium">18 з 20 фото відібрано</div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-rose-50 text-rose-600 rounded-full">
                    <Heart className="w-4 h-4 fill-rose-600" />
                  </div>
                </div>

                <div className="space-y-2.5 text-xs sm:text-sm text-foreground/90 font-medium mb-4">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Клієнт переглядає галерею з телефону та тапає серця</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Коментарі прив'язані до конкретного кадру</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Фотограф копіює список файлів прямо в Lightroom</span>
                  </div>
                </div>
              </div>

              <div className="text-xs sm:text-sm text-primary font-semibold pt-4 border-t border-border flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Збережений час фотографа та задоволений клієнт, який рекомендує друзям.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          FEATURES SECTION
      ───────────────────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24">
        <div className="text-center mb-16">
          <Badge variant="outline" size="md" className="mb-3">Можливості</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            Все необхідне для вашої роботи
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Інструменти, створені з урахуванням реальних потреб комерційних та весільних авторів.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          <Card hoverable className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <Palette className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Персональний брендинг</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Ваш логотип, назва студії, контакти та колірні акценти без сторонньої реклами на сторінках ваших клієнтів.
              </p>
            </div>
          </Card>

          <Card hoverable className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center mb-6">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Зручний відбір (Proofing)</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Клієнти ставлять лайки улюбленим кадрам та залишають конкретні коментарі прямо з мобільного екрана.
              </p>
            </div>
          </Card>

          <Card hoverable className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mb-6">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Експорт для Lightroom</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Один клік — і список назв обраних фотографій готовий для вставки у фільтр Adobe Lightroom або Capture One.
              </p>
            </div>
          </Card>

          <Card hoverable className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Захист авторським знаком</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Автоматичне накладання авторського водяного знака на прев'ю захищає від публікації сирого матеріалу до оплати.
              </p>
            </div>
          </Card>

          <Card hoverable className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-stone-100 text-foreground flex items-center justify-center mb-6">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Генерація ZIP без затримок</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Клієнт може завантажити всю зйомку або тільки відібрані кадри в один клік у високій вихідній якості.
              </p>
            </div>
          </Card>

          <Card hoverable className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Приватність та PIN-код</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Доступ за унікальним захищеним посиланням або додатковим PIN-кодом для конфіденційних зйомок.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          HOW IT WORKS SECTION
      ───────────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-[#1E0B12] text-white px-4 sm:px-6 lg:px-8 relative overflow-hidden scroll-mt-24">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <Badge variant="outline" size="md" className="border-white/20 text-white/80 mb-3">Простий процес</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Як це працює</h2>
            <p className="text-base sm:text-lg text-white/70 max-w-2xl mx-auto">
              3 швидкі кроки від завершення зйомки до задоволеного клієнта.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <div className="w-12 h-12 rounded-2xl bg-primary text-white font-extrabold flex items-center justify-center mb-6 shadow-md shadow-primary/20 border border-white/20">
                1
              </div>
              <h3 className="text-xl font-bold mb-3">Завантажте фотографії</h3>
              <p className="text-white/70 text-sm leading-relaxed">
                Перетягніть кадри в кабінет Pixora. Платформа оптимізує WebP-версії для швидкого показу та безпечно збереже оригінали у хмарі S3.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <div className="w-12 h-12 rounded-2xl bg-[#7A846A] text-white font-extrabold flex items-center justify-center mb-6 shadow-md shadow-[#7A846A]/20 border border-white/20">
                2
              </div>
              <h3 className="text-xl font-bold mb-3">Надішліть посилання</h3>
              <p className="text-white/70 text-sm leading-relaxed">
                Гарне брендоване посилання надсилається клієнту в Telegram, Instagram чи будь-який інший месенджер в 1 клік.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-extrabold flex items-center justify-center mb-6 shadow-md shadow-emerald-600/20 border border-white/20">
                3
              </div>
              <h3 className="text-xl font-bold mb-3">Отримайте вибірку</h3>
              <p className="text-white/70 text-sm leading-relaxed">
                Клієнт ставить лайки та фіксує вибір. Ви миттєво отримуєте список файлів для Lightroom без довгих листувань.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          PRICING SECTION
      ───────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24">
        <div className="text-center mb-16">
          <Badge variant="outline" size="md" className="mb-3">Прозорі тарифи</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight mb-4">
            Тарифи без прихованих платежів
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Почніть безкоштовно та підключайте більше пам'яті, коли зростає потік клієнтів.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
          {/* FREE PLAN */}
          <Card className="p-8 flex flex-col justify-between bg-white border-border">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-1">Старт / Free</h3>
              <p className="text-xs text-muted-foreground mb-6">Для знайомства з платформою</p>

              <div className="mb-6">
                <span className="text-4xl font-black text-foreground">$0</span>
                <span className="text-xs text-muted-foreground font-medium"> / назавжди</span>
              </div>

              <ul className="space-y-3.5 mb-8 text-sm text-foreground/80">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>5 GB швидкого сховища S3</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>До 3 активних галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Базовий відбір клієнтом</span>
                </li>
              </ul>
            </div>

            <Link href={user ? "/admin/galleries" : "/register"} className="w-full">
              <Button variant="secondary" fullWidth size="md">
                Почати безкоштовно
              </Button>
            </Link>
          </Card>

          {/* PRO PLAN */}
          <Card className="p-8 flex flex-col justify-between border-2 border-primary relative shadow-xl shadow-primary/10 bg-white">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <Badge variant="default" size="md" className="bg-primary text-white border-primary shadow-xs">
                <Star className="w-3 h-3 fill-amber-300 text-amber-300 mr-1" /> Найпопулярніший
              </Badge>
            </div>

            <div>
              <h3 className="text-lg font-bold text-foreground mb-1">Pro Фотограф</h3>
              <p className="text-xs text-muted-foreground mb-6">Для регулярних комерційних зйомок</p>

              <div className="mb-6">
                <span className="text-4xl font-black text-foreground">$15</span>
                <span className="text-xs text-muted-foreground font-medium"> / місяць</span>
              </div>

              <ul className="space-y-3.5 mb-8 text-sm text-foreground/80">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>100 GB</strong> хмарного сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Необмежена кількість галерей</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Власний водяний знак та лого</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Експорт списку у Lightroom</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Завантаження оригіналів у ZIP</span>
                </li>
              </ul>
            </div>

            <Link href={user ? "/admin/billing" : "/register?plan=pro"} className="w-full">
              <Button variant="primary" fullWidth size="md" className="shadow-lg shadow-primary/25">
                Обрати тариф Pro
              </Button>
            </Link>
          </Card>

          {/* STUDIO PLAN */}
          <Card className="p-8 flex flex-col justify-between bg-white border-border">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-1">Студія / Команда</h3>
              <p className="text-xs text-muted-foreground mb-6">Для великих студій та продакшнів</p>

              <div className="mb-6">
                <span className="text-4xl font-black text-foreground">$45</span>
                <span className="text-xs text-muted-foreground font-medium"> / місяць</span>
              </div>

              <ul className="space-y-3.5 mb-8 text-sm text-foreground/80">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>1 TB (1000 GB)</strong> сховища</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Всі функції плану Pro</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Пріоритетна швидкість архівування</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Пріоритетна підтримка 24/7</span>
                </li>
              </ul>
            </div>

            <Link href={user ? "/admin/billing" : "/register?plan=studio"} className="w-full">
              <Button variant="secondary" fullWidth size="md">
                Обрати Студію
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          FINAL CTA BANNER
      ───────────────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-[#2B0C15] via-primary to-[#2B0C15] text-white p-10 sm:p-16 text-center relative overflow-hidden shadow-2xl border border-white/10">
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 leading-tight">
              Готові покращити сервіс для своїх клієнтів вже сьогодні?
            </h2>
            <p className="text-sm sm:text-base text-white/80 mb-8 max-w-lg">
              Почніть з безкоштовного тарифу. Жодних банківських карток для реєстрації.
            </p>
            <Link href={user ? "/admin/galleries" : "/register"}>
              <Button
                variant="secondary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="text-base font-bold shadow-xl bg-white text-primary hover:bg-white/90 border-transparent"
              >
                Спробувати Pixora безкоштовно
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          FOOTER
      ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-white py-12 px-4 sm:px-6 lg:px-8 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center border border-border">
              <Image src="/logo.png" alt="Pixora" width={28} height={28} className="object-contain" />
            </div>
            <span className="font-bold text-sm text-foreground">Pixora</span>
            <span>— хмарні галереї для фотографів</span>
          </div>

          <div className="flex items-center gap-6 text-foreground/80 font-medium">
            <Link href="/docs" className="hover:text-primary transition-colors">API & Документація</Link>
            <Link href="/login" className="hover:text-primary transition-colors">Увійти</Link>
            <Link href="/register" className="hover:text-primary transition-colors">Реєстрація</Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-6 pt-6 border-t border-slate-100 text-center text-slate-400">
          &copy; {new Date().getFullYear()} Pixora. Всі права захищено. Створено з турботою про фотографів.
        </div>
      </footer>
    </div>
  );
}
