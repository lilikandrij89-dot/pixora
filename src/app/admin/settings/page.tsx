"use client";

import React, { useEffect, useState, useRef } from "react";
import NextLink from "next/link";
import { Camera, Image as ImageIcon, Save, CheckCircle2, User, Globe, Phone, AtSign, Send, Link, Star, Crown, Zap, ExternalLink, Check, Loader2, XCircle, Lock, Crop, Sliders } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { ImageCropperModal } from "@/components/ui/ImageCropperModal";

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
  handle: string | null;
  storageLimitBytes: string;
  storageUsedBytes: string;
}

export default function SettingsPage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [handle, setHandle] = useState("");
  const [handleStatus, setHandleStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid" | "current">("idle");
  const [handleMessage, setHandleMessage] = useState("");
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [cropType, setCropType] = useState<"avatar" | "logo">("avatar");
  const { showToast } = useToast();

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setHandle(json.handle || "");
        if (json.handle) {
          setHandleStatus("current");
          setHandleMessage("Ваша поточна персональна адреса");
        }
        setLoading(false);
      })
      .catch((err) => { console.error(err); setLoading(false); });
  }, []);

  // Debounced check for handle availability
  useEffect(() => {
    if (!data) return;
    const trimmed = handle.trim().toLowerCase();

    if (!trimmed) {
      setHandleStatus("idle");
      setHandleMessage("");
      return;
    }

    if (trimmed === (data.handle || "").toLowerCase()) {
      setHandleStatus("current");
      setHandleMessage("Ваша поточна персональна адреса");
      return;
    }

    setHandleStatus("checking");
    setHandleMessage("Перевірка доступності...");

    const timeout = setTimeout(() => {
      fetch(`/api/admin/profile/check-handle?handle=${encodeURIComponent(trimmed)}`)
        .then((res) => res.json())
        .then((result) => {
          if (result.available) {
            setHandleStatus("available");
            setHandleMessage("Адреса вільна та доступна!");
          } else if (result.current) {
            setHandleStatus("current");
            setHandleMessage("Ваша поточна адреса");
          } else {
            setHandleStatus(result.reason === "FORMAT_INVALID" || result.reason === "RESERVED" ? "invalid" : "taken");
            setHandleMessage(result.message || "Цей нікнейм уже зайнятий");
          }
        })
        .catch(() => {
          setHandleStatus("invalid");
          setHandleMessage("Помилка перевірки нікнейму");
        });
    }, 400);

    return () => clearTimeout(timeout);
  }, [handle, data]);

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
          handle: handle.trim() ? handle.trim().toLowerCase() : null,
          phone: data.phone,
          instagram: data.instagram,
          telegram: data.telegram,
          website: data.website,
          customFooter: data.customFooter,
        }),
      });
      const resData = await res.json().catch(() => ({}));
      if (res.ok) {
        setData((prev) => prev ? { ...prev, handle: resData.handle ?? handle.trim().toLowerCase() } : null);
        if (handle.trim()) {
          setHandleStatus("current");
          setHandleMessage("Ваша поточна персональна адреса");
        }
        showToast("Налаштування бренду успішно збережено!", "success");
      } else {
        showToast(resData.error || "Помилка збереження налаштувань", "error");
      }
    } catch (err) {
      showToast("Помилка з'єднання із сервером", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: "avatar" | "logo") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast("Розмір файлу не повинен перевищувати 10 МБ", "error");
      if (e.target) e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result as string);
      setCropType(type);
      setIsCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = "";
  };

  const handleOpenExistingCrop = (type: "avatar" | "logo") => {
    const src = type === "avatar" ? data?.avatarUrl : data?.logoUrl;
    if (!src) return;
    setCropImageSrc(src);
    setCropType(type);
    setIsCropModalOpen(true);
  };

  const handleCropSave = async (croppedDataUrl: string, croppedBlob: Blob) => {
    if (!data) return;
    if (cropType === "avatar") setUploadingAvatar(true);
    else setUploadingLogo(true);

    try {
      const formData = new FormData();
      formData.append("type", cropType);
      formData.append("file", croppedBlob, `${cropType}-${Date.now()}.${cropType === "avatar" ? "webp" : "png"}`);

      const res = await fetch("/api/admin/upload-brand-asset", {
        method: "POST",
        body: formData,
      });

      const resData = await res.json();
      if (res.ok) {
        if (resData.publicUrl) {
          setData((prev) => (prev ? { ...prev, [cropType === "avatar" ? "avatarUrl" : "logoUrl"]: resData.publicUrl } : null));
        }
        showToast(cropType === "avatar" ? "Аватар успішно кадрировано та оптимізовано!" : "Логотип збережено!", "success");
      } else {
        showToast(resData.error || "Помилка завантаження файлу", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Помилка завантаження файлу", "error");
    } finally {
      if (cropType === "avatar") setUploadingAvatar(false);
      else setUploadingLogo(false);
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
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E8DCD5] rounded-2xl bg-[#FCFAF8] relative">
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
            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileSelect(e, "avatar")} />
            
            <div className="flex items-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-semibold text-[#1C1317] transition-colors cursor-pointer shadow-2xs"
              >
                {data.avatarUrl ? "Замінити фото" : "Завантажити"}
              </button>
              {data.avatarUrl && (
                <button
                  type="button"
                  onClick={() => handleOpenExistingCrop("avatar")}
                  className="px-3 py-1.5 rounded-xl bg-[#5C1D2E]/10 hover:bg-[#5C1D2E]/20 text-xs font-semibold text-[#5C1D2E] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Crop className="w-3.5 h-3.5" />
                  Кадрувати
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#7A6B72] mt-2 text-center">Кругле кадрування 512×512 WebP</p>
          </div>

          {/* Logo Upload */}
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E8DCD5] rounded-2xl bg-[#FCFAF8] relative">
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
            <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileSelect(e, "logo")} />

            <div className="flex items-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F5EFEB] border border-[#E8DCD5] text-xs font-semibold text-[#1C1317] transition-colors cursor-pointer shadow-2xs"
              >
                {data.logoUrl ? "Замінити лого" : "Завантажити"}
              </button>
              {data.logoUrl && (
                <button
                  type="button"
                  onClick={() => handleOpenExistingCrop("logo")}
                  className="px-3 py-1.5 rounded-xl bg-[#5C1D2E]/10 hover:bg-[#5C1D2E]/20 text-xs font-semibold text-[#5C1D2E] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Crop className="w-3.5 h-3.5" />
                  Кадрувати
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#7A6B72] mt-2 text-center">PNG/WebP з прозорістю для водяних знаків</p>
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

      {/* 2. Персональна адреса та Multi-tenancy */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DCD5] shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-serif font-bold text-[#1C1317]">Персональна адреса фотографа</h2>
              <Badge variant={data.subscriptionTier === "FREE" ? "outline" : "warning"} size="sm">
                {data.subscriptionTier === "FREE" ? "Тарифи Профі та Студія" : "Multi-tenancy"}
              </Badge>
            </div>
            <p className="text-xs text-[#5C4E55] mt-1">
              Унікальне ім&apos;я для вашого портфоліо та красивих персональних посилань на зйомки
            </p>
          </div>

          {data.handle && (
            <a
              href={`/${data.handle}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8DCD5] text-xs font-semibold text-[#5C1D2E] hover:bg-[#F5EFEB] transition-colors"
            >
              <span>Відкрити портфоліо</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {data.subscriptionTier === "FREE" ? (
          <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#1C1317] font-semibold text-sm">
                <Lock className="w-4 h-4 text-[#5C1D2E]" />
                Персональні адреси доступні на тарифах «Профі» та «Студія»
              </div>
              <p className="text-xs text-[#5C4E55] max-w-lg leading-relaxed">
                На тарифі «Старт» ваші галереї мають технічні посилання (<code className="bg-[#EAE2DC] px-1.5 py-0.5 rounded text-[11px]">/g/token</code>). Оновіть тариф, щоб отримати власну сторінку-портфоліо (<code className="bg-[#EAE2DC] px-1.5 py-0.5 rounded text-[11px]">pixora.com/ivanov</code>) та красиві адреси зйомок (<code className="bg-[#EAE2DC] px-1.5 py-0.5 rounded text-[11px]">pixora.com/ivanov/wedding</code>).
              </p>
            </div>
            <NextLink
              href="/admin/subscription"
              className="whitespace-nowrap px-4 py-2.5 rounded-xl bg-[#5C1D2E] hover:bg-[#8C2B45] text-white text-xs font-semibold transition-all shadow-sm"
            >
              Оновити до Профі
            </NextLink>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1C1317] mb-1.5">
                Ваш нікнейм (Slug)
              </label>
              <div className="flex items-center rounded-xl bg-[#FCFAF8] border border-[#E8DCD5] focus-within:border-[#5C1D2E] focus-within:ring-2 focus-within:ring-[#5C1D2E]/20 transition-all overflow-hidden">
                <span className="pl-4 pr-1 text-sm font-semibold text-[#7A6B72] select-none">
                  pixora.com/
                </span>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="ivanov"
                  className="flex-1 bg-transparent py-2.5 pr-3 text-sm text-[#1C1317] font-medium placeholder:text-[#9E8E95] focus:outline-none"
                />
                <div className="pr-3 flex items-center">
                  {handleStatus === "checking" && (
                    <Loader2 className="w-4 h-4 text-[#7A6B72] animate-spin" />
                  )}
                  {handleStatus === "available" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                  {handleStatus === "current" && (
                    <Check className="w-4 h-4 text-[#5C1D2E]" />
                  )}
                  {(handleStatus === "taken" || handleStatus === "invalid") && (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                </div>
              </div>

              {handleMessage && (
                <p className={`text-xs mt-1.5 font-medium flex items-center gap-1.5 ${
                  handleStatus === "available" || handleStatus === "current"
                    ? "text-emerald-700"
                    : handleStatus === "checking"
                    ? "text-[#7A6B72]"
                    : "text-red-600"
                }`}>
                  {handleMessage}
                </p>
              )}
            </div>

            {/* Live Link Previews */}
            {handle.trim() && (
              <div className="p-4 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-2 text-xs">
                <div className="font-semibold text-[#1C1317]">Ваші персональні адреси:</div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-[#5C4E55]">
                  <span className="font-mono text-[11px] text-[#5C1D2E] bg-white px-2 py-1 rounded-lg border border-[#E8DCD5]">
                    pixora.com/{handle.trim()}
                  </span>
                  <span>— сторінка-портфоліо студії</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-[#5C4E55]">
                  <span className="font-mono text-[11px] text-[#5C1D2E] bg-white px-2 py-1 rounded-lg border border-[#E8DCD5]">
                    pixora.com/{handle.trim()}/nazva-zjomky
                  </span>
                  <span>— посилання на клієнтську галерею</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-[#5C4E55]">
                  <span className="font-mono text-[11px] text-[#5C1D2E] bg-white px-2 py-1 rounded-lg border border-[#E8DCD5]">
                    {handle.trim()}.pixora.com
                  </span>
                  <span>— персональний піддомен</span>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Контакти (Футер) */}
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

      {/* Image Cropper Modal */}
      <ImageCropperModal
        isOpen={isCropModalOpen}
        onClose={() => setIsCropModalOpen(false)}
        imageSrc={cropImageSrc}
        type={cropType}
        onCropSave={handleCropSave}
      />
    </div>
  );
}