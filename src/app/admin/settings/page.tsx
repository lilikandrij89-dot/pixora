"use client";

import React, { useEffect, useState, useRef } from "react";
import { Camera, Image as ImageIcon, Save, CheckCircle2, User, Globe, Phone, AtSign, Send, Link, Star, Crown, Zap, ExternalLink } from "lucide-react";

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

  const handleCheckout = async (plan: string) => {
    setProcessingBilling(plan);
    try {
      const res = await fetch("/api/admin/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const json = await res.json();
      if (json.url) {
        window.location.href = json.url;
      } else {
        alert(json.error || "Помилка при створенні сесії оплати");
        setProcessingBilling(null);
      }
    } catch (err) {
      alert("Сталася помилка");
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
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-brand-text">Налаштування бренду</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white px-6 py-2.5 rounded-full font-semibold transition shadow-sm disabled:opacity-50"
        >
          {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Збереження..." : "Зберегти зміни"}
        </button>
      </div>
      
      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-500" /> Налаштування успішно збережено.
        </div>
      )}

      {/* 1. Брендинг і логотип */}
      <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-brand-border">
        <h2 className="text-xl font-bold text-brand-text mb-6">Брендинг і логотип</h2>
        
        <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
          <div className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-brand-border rounded-2xl bg-brand-bg relative">
            <h3 className="text-sm font-semibold text-brand-muted mb-4">Аватар фотографа</h3>
            <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              {data.avatarUrl ? (
                <img src={data.avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-md" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#5C2434] text-white flex items-center justify-center text-3xl font-bold ring-4 ring-white shadow-md">
                  {(data.studioName || data.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
              {uploadingAvatar && <div className="absolute inset-0 rounded-full bg-white/80 flex items-center justify-center"><div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>}
            </div>
            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "avatar")} />
            <p className="text-xs text-brand-muted mt-3 text-center">Буде відображатися у клієнтських галереях</p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-dashed border-brand-border rounded-2xl bg-brand-bg relative">
            <h3 className="text-sm font-semibold text-brand-muted mb-4">Логотип студії</h3>
            <div className="relative group cursor-pointer w-full flex justify-center" onClick={() => logoInputRef.current?.click()}>
              {data.logoUrl ? (
                <img src={data.logoUrl} alt="Logo" className="max-h-24 object-contain" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-white border border-brand-border flex items-center justify-center text-brand-muted shadow-sm">
                  <ImageIcon className="w-8 h-8 opacity-50" />
                </div>
              )}
              <div className="absolute inset-0 rounded-2xl bg-black/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="bg-white/90 backdrop-blur text-brand-text text-xs px-3 py-1.5 rounded-full font-medium shadow-sm">Замінити</span>
              </div>
              {uploadingLogo && <div className="absolute inset-0 rounded-2xl bg-white/80 flex items-center justify-center"><div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" /></div>}
            </div>
            <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "logo")} />
            <p className="text-xs text-brand-muted mt-3 text-center">PNG з прозорим фоном</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-brand-muted mb-1.5">Назва студії / бренду</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"><User className="w-5 h-5 text-brand-muted/60" /></div>
              <input type="text" value={data.studioName || ""} onChange={(e) => handleChange("studioName", e.target.value)} placeholder="Наприклад, Alex Roshka Photography" className="w-full bg-brand-bg border border-brand-border rounded-xl pl-11 pr-4 py-3 text-brand-text focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
            </div>
          </div>
        </div>
      </section>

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
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {/* FREE */}
            <div className={`p-6 rounded-2xl border-2 transition-all ${data.subscriptionTier === "FREE" ? "border-brand-primary bg-brand-primary/5" : "border-brand-border bg-white"}`}>
              <h3 className="font-bold text-lg mb-1 flex items-center gap-2"><Star className="w-5 h-5" /> Базовий (FREE)</h3>
              <p className="text-brand-muted text-sm mb-4">До 5 GB сховища, базові функції, до 3 галерей.</p>
              <p className="text-2xl font-bold mb-6">0 ₴<span className="text-sm font-normal text-brand-muted">/міс</span></p>
              <button 
                disabled={data.subscriptionTier === "FREE"}
                onClick={data.stripeCustomerId ? handleCustomerPortal : undefined}
                className={`w-full py-2.5 rounded-xl font-semibold transition-all ${data.subscriptionTier === "FREE" ? "bg-stone-100 text-stone-400 cursor-default" : "bg-brand-bg text-brand-text hover:bg-brand-border"}`}
              >
                {data.subscriptionTier === "FREE" ? "Поточний план" : data.stripeCustomerId ? "Керувати в Stripe Portal" : "Вибрати"}
              </button>
            </div>
  
            {/* PRO */}
            <div className={`p-6 rounded-2xl border-2 transition-all ${data.subscriptionTier === "PRO" ? "border-brand-primary bg-brand-primary/5 shadow-md scale-[1.02]" : "border-brand-border bg-white"}`}>
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-lg flex items-center gap-2"><Zap className="w-5 h-5 text-brand-primary" /> Стандарт</h3>
              </div>
              <p className="text-brand-muted text-sm mb-4">100 GB сховища, безлімітні галереї, відбір фото.</p>
              <p className="text-2xl font-bold mb-6">390 ₴<span className="text-sm font-normal text-brand-muted">/міс</span></p>
              <button 
                disabled={data.subscriptionTier === "PRO"}
                onClick={() => data.subscriptionTier !== "PRO" && (data.stripeCustomerId ? handleCustomerPortal() : handleCheckout("price_pro_xxx"))}
                className={`w-full py-2.5 rounded-xl font-semibold transition-all ${data.subscriptionTier === "PRO" ? "bg-stone-100 text-stone-400 cursor-default" : "bg-brand-primary text-white hover:bg-brand-primary-hover"}`}
              >
                {data.subscriptionTier === "PRO" ? "Поточний план" : data.stripeCustomerId ? "Керувати в Stripe Portal" : "Оформити"}
              </button>
            </div>

            {/* STUDIO */}
            <div className={`p-6 rounded-2xl border-2 transition-all ${data.subscriptionTier === "STUDIO" ? "border-brand-primary bg-brand-primary/5 shadow-md scale-[1.02]" : "border-brand-border bg-white"}`}>
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-lg flex items-center gap-2"><Crown className="w-5 h-5 text-[#5C2434]" /> Студія</h3>
              </div>
              <p className="text-brand-muted text-sm mb-4">1 TB сховища (1024 GB), преміум підтримка, кастомний домен.</p>
              <p className="text-2xl font-bold mb-6">790 ₴<span className="text-sm font-normal text-brand-muted">/міс</span></p>
              <button 
                disabled={data.subscriptionTier === "STUDIO"}
                onClick={() => data.subscriptionTier !== "STUDIO" && (data.stripeCustomerId ? handleCustomerPortal() : handleCheckout("price_studio_xxx"))}
                className={`w-full py-2.5 rounded-xl font-semibold transition-all ${data.subscriptionTier === "STUDIO" ? "bg-stone-100 text-stone-400 cursor-default" : "bg-[#5C2434] text-white hover:bg-[#5C2434]/90"}`}
              >
                {data.subscriptionTier === "STUDIO" ? "Поточний план" : data.stripeCustomerId ? "Керувати в Stripe Portal" : "Оформити"}
              </button>
            </div>
          </div>
        </section>
    </div>
  );
}