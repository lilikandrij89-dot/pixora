"use client";

import React, { useEffect, useState, useRef } from "react";
import { Camera, Image as ImageIcon, Save, CheckCircle2, User, Globe, Phone, AtSign, Send, Link, Star, Crown, Zap, ExternalLink, Check, Loader2, Plus } from "lucide-react";

interface ProfileData {
  name: string | null;
  studioName: string | null;
  avatarUrl: string | null;
  logoUrl: string | null;
  phone: string | null;
  instagram: string | null;
  telegram: string | null;
  website: string | null;
  customFooter: string | null;
  subscriptionTier: string;
  subscriptionStatus: string;
  stripeCustomerId: string | null;
  subscriptionPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    storageLimitBytes: string;
  storageUsedBytes: string;
}

export default function SettingsPage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [processingBilling, setProcessingBilling] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((res) => res.json())
      .then((json) => { setData(json); setLoading(false); })
      .catch((err) => { console.error(err); setLoading(false); });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (params.get("success") === "true" && sessionId) {
      // Sync subscription via API
      fetch("/api/admin/billing/sync-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId })
      }).then(() => {
        // Remove params from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        // Refresh profile data
        fetch("/api/admin/profile")
          .then((res) => res.json())
          .then((json) => setData(json));
      }).catch(err => console.error("Sync error:", err));
    }
  }, []);

  const handleChange = (field: keyof ProfileData, value: string) => {
    if (data) setData({ ...data, [field]: value });
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          studioName: data.studioName,
          phone: data.phone,
          instagram: data.instagram,
          telegram: data.telegram,
          website: data.website,
          customFooter: data.customFooter,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      alert("Помилка збереження");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "avatar" | "logo") => {
    const file = e.target.files?.[0];
    if (!file || !data) return;
    
    if (type === "avatar") setUploadingAvatar(true);
    else setUploadingLogo(true);

    try {
      const res = await fetch("/api/admin/upload-brand-asset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          fileName: file.name,
          contentType: file.type,
        }),
      });
      
      const { uploadUrl, publicUrl } = await res.json();
      
      await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      
      setData({ ...data, [type === "avatar" ? "avatarUrl" : "logoUrl"]: publicUrl });
    } catch (error) {
      alert("Помилка завантаження");
    } finally {
      if (type === "avatar") setUploadingAvatar(false);
      else setUploadingLogo(false);
      if (e.target) e.target.value = "";
    }
  };

  const handleCheckout = async (tier: "PRO" | "STUDIO") => {
    setProcessingBilling(tier);
    try {
      const res = await fetch("/api/admin/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, plan: tier }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        alert(data.error);
        setProcessingBilling(null);
      }
    } catch (e) {
      console.error("Checkout error:", e);
      setProcessingBilling(null);
    }
  };

  const handleCustomerPortal = async () => {
    setProcessingBilling("portal");
    try {
      const res = await fetch("/api/admin/billing/portal", {
        method: "POST",
      });
      const json = await res.json();
      if (json.url) {
        window.location.href = json.url;
      } else {
        alert(json.error || "Помилка доступу до порталу");
        setProcessingBilling(null);
      }
    } catch (err) {
      alert("Сталася помилка");
      setProcessingBilling(null);
    }
  };

  if (loading || !data) {
    return <div className="p-8 text-brand-muted">Завантаження...</div>;
  }

  const limitBytes = BigInt(data.storageLimitBytes || "0");
  const usedBytes = BigInt(data.storageUsedBytes || "0");
  const limitNum = Number(limitBytes);
  const percent = limitNum > 0 ? Number((usedBytes * BigInt(100)) / limitBytes) : 0;
  const usedNum = Number(usedBytes);
  const isMb = usedNum < 1024 * 1024 * 1024;
  const usedText = isMb 
    ? `${(usedNum / 1024 / 1024).toFixed(0)} MB` 
    : `${(usedNum / 1024 / 1024 / 1024).toFixed(2)} GB`;
  const limitGB = (limitNum / 1024 / 1024 / 1024).toFixed(0);

  return (
    <div className="max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-text mb-2">Налаштування</h1>
          <p className="text-brand-muted text-sm max-w-xl">
            Керуйте профілем та налаштуваннями платформи
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white px-6 py-2.5 rounded-xl font-semibold transition shadow-sm disabled:opacity-50"
          >
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Збереження..." : "Зберегти зміни"}
          </button>
        </div>
      </div>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl flex items-center gap-3 mb-8">
          <CheckCircle2 className="w-5 h-5 text-green-500" /> Налаштування успішно збережено.
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-6 mb-8 border-b border-brand-border pb-px overflow-x-auto">
        {["Профіль", "Сповіщення", "Портал", "Безпека"].map((tab) => (
          <button key={tab} className={`pb-3 text-sm font-semibold transition-colors whitespace-nowrap relative ${tab === "Профіль" ? "text-brand-primary" : "text-brand-muted hover:text-brand-text"}`}>
            {tab}
            {tab === "Профіль" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-primary rounded-t-full"></span>}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Ліва колонка: Профіль компанії */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-brand-border h-fit">
          <h2 className="text-xl font-serif font-bold text-brand-text mb-8">Профіль компанії / фотографа</h2>
          
          <div className="flex items-center gap-6 mb-8">
            <div className="relative group cursor-pointer shrink-0" onClick={() => avatarInputRef.current?.click()}>
              {data.avatarUrl ? (
                <img src={data.avatarUrl} alt="Avatar" className="w-20 h-20 rounded-full object-cover ring-1 ring-brand-border shadow-sm" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-brand-bg text-brand-text flex items-center justify-center text-2xl font-bold ring-1 ring-brand-border shadow-sm">
                  {(data.studioName || data.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-5 h-5 text-white" />
              </div>
              {uploadingAvatar && <div className="absolute inset-0 rounded-full bg-white/80 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>}
            </div>
            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "avatar")} />
            
            <div className="flex-1">
              <h3 className="text-sm font-bold text-brand-text mb-1">{data.name || "Фотограф"}</h3>
              <p className="text-xs text-brand-muted mb-3">Адміністратор</p>
              <button onClick={() => avatarInputRef.current?.click()} className="text-xs font-semibold text-brand-primary bg-brand-primary/10 hover:bg-brand-primary/20 px-4 py-2 rounded-lg transition-colors">
                Змінити фото
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted mb-2">Назва компанії</label>
              <input type="text" value={data.studioName || ""} onChange={(e) => handleChange("studioName", e.target.value)} className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-text focus:outline-none focus:border-brand-primary transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted mb-2">Email</label>
              <input type="email" value={data.name || ""} disabled className="w-full bg-brand-bg/50 border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-muted cursor-not-allowed opacity-70" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted mb-2">Телефон</label>
              <input type="tel" value={data.phone || ""} onChange={(e) => handleChange("phone", e.target.value)} placeholder="+380" className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-text focus:outline-none focus:border-brand-primary transition-all" />
            </div>
          </div>
        </div>

        {/* Права колонка: Брендинг */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-brand-border h-fit">
          <h2 className="text-xl font-serif font-bold text-brand-text mb-8">Брендинг і зовнішній вигляд</h2>
          
          <div className="mb-8">
            <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted mb-4">Логотип</label>
            <div className="flex items-center gap-6">
              <div className="w-32 h-16 rounded-xl border border-brand-border flex items-center justify-center bg-brand-bg relative overflow-hidden group cursor-pointer" onClick={() => logoInputRef.current?.click()}>
                {data.logoUrl ? (
                  <img src={data.logoUrl} alt="Logo" className="max-h-full max-w-full object-contain p-2" />
                ) : (
                  <span className="font-serif font-bold text-brand-text tracking-widest text-sm">PIXORA</span>
                )}
                <div className="absolute inset-0 bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"></div>
                {uploadingLogo && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><div className="w-5 h-5 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>}
              </div>
              <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "logo")} />
              <button onClick={() => logoInputRef.current?.click()} className="text-xs font-semibold text-brand-text border border-brand-border hover:border-brand-primary px-4 py-2 rounded-lg transition-colors">
                Завантажити логотип
              </button>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted mb-4">Кольори</label>
            <div className="flex gap-3">
              {['#4A1525', '#FAF7F2', '#2D2D2D', '#D9D9D9'].map((color, i) => (
                <div key={color} className={`w-10 h-10 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${i === 0 ? "border-brand-text" : "border-transparent"}`} style={{ backgroundColor: color }}></div>
              ))}
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-brand-border flex items-center justify-center text-brand-muted cursor-pointer hover:border-brand-primary hover:text-brand-primary transition-colors">
                <Plus size={16} />
              </div>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted mb-4">Водяний знак</label>
            <input type="text" placeholder="Текст водяного знака..." className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-sm text-brand-text focus:outline-none focus:border-brand-primary transition-all mb-4" />
          </div>

          <button onClick={handleSave} disabled={saving} className="w-full bg-brand-primary hover:bg-brand-primary-hover text-white py-3.5 rounded-xl font-semibold shadow-sm transition-colors flex justify-center items-center gap-2">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Зберегти зміни
          </button>
        </div>
      </div>
      

      {/* 2. Контакти (Футер) */}
      <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-border">
        <h2 className="text-xl font-bold text-brand-text mb-6">Контакти для клієнтів (Футер галереї)</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-brand-muted mb-1.5">Instagram</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><AtSign className="w-5 h-5 text-brand-muted/60" /></div>
              <input type="text" value={data.instagram || ""} onChange={(e) => handleChange("instagram", e.target.value)} placeholder="@username" className="w-full bg-brand-bg border border-brand-border rounded-xl pl-11 pr-4 py-3 text-brand-text focus:outline-none focus:border-brand-primary transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-brand-muted mb-1.5">Telegram</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Send className="w-5 h-5 text-brand-muted/60" /></div>
              <input type="text" value={data.telegram || ""} onChange={(e) => handleChange("telegram", e.target.value)} placeholder="@username" className="w-full bg-brand-bg border border-brand-border rounded-xl pl-11 pr-4 py-3 text-brand-text focus:outline-none focus:border-brand-primary transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-brand-muted mb-1.5">Номер телефону</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Phone className="w-5 h-5 text-brand-muted/60" /></div>
              <input type="text" value={data.phone || ""} onChange={(e) => handleChange("phone", e.target.value)} placeholder="+380 99 000 00 00" className="w-full bg-brand-bg border border-brand-border rounded-xl pl-11 pr-4 py-3 text-brand-text focus:outline-none focus:border-brand-primary transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-brand-muted mb-1.5">Посилання на сайт</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><Globe className="w-5 h-5 text-brand-muted/60" /></div>
              <input type="text" value={data.website || ""} onChange={(e) => handleChange("website", e.target.value)} placeholder="https://website.com" className="w-full bg-brand-bg border border-brand-border rounded-xl pl-11 pr-4 py-3 text-brand-text focus:outline-none focus:border-brand-primary transition-all" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-brand-muted mb-1.5">Текст підпису у футері</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 pt-3 pointer-events-none"><Link className="w-5 h-5 text-brand-muted/60" /></div>
            <textarea value={data.customFooter || ""} onChange={(e) => handleChange("customFooter", e.target.value)} placeholder={`© ${new Date().getFullYear()} ${data.studioName || data.name || "Всі права захищено"}.`} rows={2} className="w-full bg-brand-bg border border-brand-border rounded-xl pl-11 pr-4 py-3 text-brand-text focus:outline-none focus:border-brand-primary transition-all resize-none" />
          </div>
        </div>
      </section>

      {/* 3. Тарифи */}
        <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 border-b border-brand-border pb-6">
            <div>
              <h2 className="text-xl font-bold text-brand-text mb-3">Тарифний план та сховище</h2>
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-[#5C2434]/10 border border-[#5C2434]/30 text-[#5C2434] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {data.subscriptionTier}
                </span>
                
                <span className="text-sm font-medium text-brand-muted flex items-center gap-2">
                  {data.subscriptionTier === "FREE" ? (
                    "Безстроковий базовий план"
                  ) : data.subscriptionPeriodEnd ? (
                    data.cancelAtPeriodEnd ? (
                      <>🟡 Скасована · Доступ активний до: {new Date(data.subscriptionPeriodEnd).toLocaleDateString("uk-UA", { day: 'numeric', month: 'long', year: 'numeric' })}</>
                    ) : (
                      <>🟢 Активна · Наступне списання: {new Date(data.subscriptionPeriodEnd).toLocaleDateString("uk-UA", { day: 'numeric', month: 'long', year: 'numeric' })}</>
                    )
                  ) : (
                    "Активна"
                  )}
                </span>
              </div>
            </div>
            {data.stripeCustomerId && (
              <button 
                onClick={handleCustomerPortal}
                disabled={processingBilling !== null}
                className="flex items-center justify-center gap-2 text-sm font-medium text-brand-muted hover:text-brand-text transition-colors bg-brand-bg px-5 py-2.5 rounded-xl border border-brand-border hover:border-brand-primary/30"
              >
                <ExternalLink className="w-4 h-4" /> 
                {processingBilling === "portal" ? "Відкриття..." : "Керувати в Stripe Portal"}
              </button>
            )}
          </div>
          
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-semibold text-brand-text">Використано {usedText}</span>
            <span className="text-brand-muted">з {limitNum >= 1099511627776 ? "1 TB" : `${limitGB} GB`} ({percent}%)</span>
          </div>
          <div className="bg-stone-200/80 h-3 w-full rounded-full overflow-hidden p-0.5 mb-8">
            <div className="bg-gradient-to-r from-[#5C2434] to-[#7A846A] h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {/* FREE PLAN */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-brand-border flex flex-col relative">
              <h3 className="text-xl font-bold text-brand-text mb-2">Free / Старт</h3>
              <p className="text-brand-muted text-sm mb-6">Для тих, хто тільки починає</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-brand-text">$0</span>
                <span className="text-brand-muted">/міс</span>
                <p className="text-xs text-brand-muted mt-1 opacity-70">Оплата у валюті вашої картки за курсом банку</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-brand-text">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>5 GB сховища</span>
                </li>
                <li className="flex items-start gap-3 text-brand-text">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Максимум 3 галереї</span>
                </li>
                <li className="flex items-start gap-3 text-brand-text">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Стандартний брендинг</span>
                </li>
                <li className="flex items-start gap-3 text-brand-text">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Швидка генерація ZIP</span>
                </li>
              </ul>

              <button
                disabled={data.subscriptionTier === "FREE"}
                className={`w-full py-3 rounded-xl font-bold transition-all ${
                  data.subscriptionTier === "FREE"
                    ? "bg-brand-bg text-brand-muted cursor-not-allowed"
                    : "bg-brand-primary text-white hover:bg-brand-primary-hover"
                }`}
              >
                {data.subscriptionTier === "FREE" ? "Поточний план" : "Перейти"}
              </button>
            </div>

            {/* PRO PLAN */}
            <div className="bg-[#4A1525] rounded-3xl p-8 shadow-xl border border-[#3A101C] flex flex-col relative transform md:-translate-y-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1 shadow-sm">
                <Star className="w-3 h-3 fill-current" /> РЕКОМЕНДОВАНИЙ
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">Pro</h3>
              <p className="text-white/70 text-sm mb-6">Для активних фотографів</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white">$15</span>
                <span className="text-white/70">/міс</span>
                <p className="text-xs text-white/50 mt-1">Оплата у валюті вашої картки за курсом банку</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>100 GB сховища</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Необмежена кількість галерей</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Власний водяний знак</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Завантаження оригіналів без обмежень</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Швидка генерація ZIP</span>
                </li>
              </ul>

              <button
                onClick={() => data.subscriptionTier !== "PRO" && handleCheckout("PRO")}
                disabled={data.subscriptionTier === "PRO" || processingBilling === "PRO"}
                className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  data.subscriptionTier === "PRO"
                    ? "bg-white/10 text-white/50 cursor-not-allowed"
                    : "bg-white text-[#4A1525] hover:bg-gray-100 shadow-lg"
                }`}
              >
                {processingBilling === "PRO" ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : data.subscriptionTier === "PRO" ? (
                  "Поточний план"
                ) : (
                  "Перейти на Pro"
                )}
              </button>
            </div>

            {/* STUDIO PLAN */}
            <div className="bg-neutral-900 rounded-3xl p-8 shadow-sm border border-neutral-800 flex flex-col relative">
              <h3 className="text-xl font-bold text-white mb-2">Studio</h3>
              <p className="text-neutral-400 text-sm mb-6">Для великих студій та команд</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold text-white">$45</span>
                <span className="text-neutral-400">/міс</span>
                <p className="text-xs text-neutral-500 mt-1">Оплата у валюті вашої картки за курсом банку</p>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>1 TB (1000 GB) сховища</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Всі переваги Pro</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Пріоритетна швидкість ZIP-генерації</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Кастомний домен (незабаром)</span>
                </li>
              </ul>

              <button
                onClick={() => data.subscriptionTier !== "STUDIO" && handleCheckout("STUDIO")}
                disabled={data.subscriptionTier === "STUDIO" || processingBilling === "STUDIO"}
                className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  data.subscriptionTier === "STUDIO"
                    ? "bg-neutral-800 text-neutral-500 cursor-not-allowed"
                    : "bg-white text-neutral-900 hover:bg-neutral-200"
                }`}
              >
                {processingBilling === "STUDIO" ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : data.subscriptionTier === "STUDIO" ? (
                  "Поточний план"
                ) : (
                  <>
                    <Zap className="w-4 h-4" /> Перейти на Studio
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
    </div>
  );
}