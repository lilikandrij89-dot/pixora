"use client";

import React, { useEffect, useState, useRef } from "react";
import { Camera, Image as ImageIcon, Save, CheckCircle2, User, Globe, Phone, AtSign, Send, Link, Star, Crown, Zap, ExternalLink, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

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
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const { showToast } = useToast();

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
        showToast("Налаштування бренду успішно збережено!", "success");
      } else {
        showToast("Помилка збереження налаштувань", "error");
      }
    } catch (err) {
      showToast("Помилка з'єднання із сервером", "error");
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
      showToast(type === "avatar" ? "Аватар оновлено" : "Логотип оновлено", "success");
    } catch (error) {
      showToast("Помилка завантаження файлу", "error");
    } finally {
      if (type === "avatar") setUploadingAvatar(false);
      else setUploadingLogo(false);
      if (e.target) e.target.value = "";
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8 pb-20">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8DCD5]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1317] tracking-tight">
            Брендинг та профіль студії
          </h1>
          <p className="text-xs sm:text-sm text-[#5C4E55] mt-1">
            Налаштуйте відображення вашого імені, контактів та логотипу в клієнтських веб-галереях
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          loading={saving}
          leftIcon={<Save className="w-4 h-4" />}
          onClick={handleSave}
        >
          Зберегти зміни
        </Button>
      </div>

      {/* 1. Брендинг і логотип */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DCD5] shadow-sm">
        <h2 className="text-lg font-serif font-bold text-[#1C1317] mb-6">Аватар та логотип студії</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E8DCD5] rounded-2xl bg-[#FCFAF8]">
            <h3 className="text-xs font-semibold text-[#5C4E55] mb-4 uppercase tracking-wider">Аватар фотографа</h3>
            <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
              {data.avatarUrl ? (
                <img src={data.avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-white shadow-md" />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#5C1D2E] text-white flex items-center justify-center text-3xl font-serif font-bold border-2 border-white shadow-md">
                  {(data.studioName || data.name || "?").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white" />
              </div>
              {uploadingAvatar && (
                <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                </div>
              )}
            </div>
            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "avatar")} />
            <p className="text-[11px] text-[#7A6B72] mt-3 text-center">Буде відображатися в шапці галерей</p>
          </div>

          {/* Logo Upload */}
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E8DCD5] rounded-2xl bg-[#FCFAF8]">
            <h3 className="text-xs font-semibold text-[#5C4E55] mb-4 uppercase tracking-wider">Логотип студії</h3>
            <div className="relative group cursor-pointer w-full flex justify-center" onClick={() => logoInputRef.current?.click()}>
              {data.logoUrl ? (
                <img src={data.logoUrl} alt="Logo" className="max-h-24 object-contain" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-white border border-[#E8DCD5] flex items-center justify-center text-[#9E8E95] shadow-sm">
                  <ImageIcon className="w-8 h-8 opacity-50" />
                </div>
              )}
              <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="bg-white text-[#1C1317] text-xs px-3 py-1.5 rounded-full font-semibold shadow-md">Замінити</span>
              </div>
              {uploadingLogo && (
                <div className="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                </div>
              )}
            </div>
            <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, "logo")} />
            <p className="text-[11px] text-[#7A6B72] mt-3 text-center">PNG з прозорим фоном або SVG</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">Назва студії або ім&apos;я фотографа</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7A6B72]">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.studioName || ""}
                onChange={(e) => handleChange("studioName", e.target.value)}
                placeholder="Наприклад: Alex Roshka Photography"
                className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Контакти (Футер) */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DCD5] shadow-sm">
        <h2 className="text-lg font-serif font-bold text-[#1C1317] mb-6">Контакти для зв&apos;язку у клієнтській галереї</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">Instagram</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7A6B72]">
                <AtSign className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.instagram || ""}
                onChange={(e) => handleChange("instagram", e.target.value)}
                placeholder="@username"
                className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">Telegram</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7A6B72]">
                <Send className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.telegram || ""}
                onChange={(e) => handleChange("telegram", e.target.value)}
                placeholder="@username"
                className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">Телефон</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7A6B72]">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+380 99 000 00 00"
                className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">Сайт або портфоліо</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7A6B72]">
                <Globe className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={data.website || ""}
                onChange={(e) => handleChange("website", e.target.value)}
                placeholder="https://mywebsite.com"
                className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">Текст копірайту у футері</label>
          <textarea
            value={data.customFooter || ""}
            onChange={(e) => handleChange("customFooter", e.target.value)}
            placeholder={`© ${new Date().getFullYear()} ${data.studioName || data.name || "Всі права захищено"}.`}
            rows={2}
            className="w-full bg-[#FCFAF8] border border-[#E8DCD5] rounded-xl px-4 py-2.5 text-sm text-[#1C1317] placeholder:text-[#9E8E95] focus:outline-none focus:border-[#5C1D2E] focus:ring-2 focus:ring-[#5C1D2E]/20 resize-none"
          />
        </div>
      </section>
    </div>
  );
}