"use client";

import React, { useEffect, useState, use } from "react";
import { ArrowLeft, Copy, Download, MessageSquare, Image as ImageIcon, Loader2, Eye, Check, Sparkles, X, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";

export default function SelectionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fullscreenPhoto, setFullscreenPhoto] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/admin/galleries/${id}/selections`);
        if (res.ok) {
          setData(await res.json());
        } else {
          router.push(`/admin/galleries/${id}`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, router]);

  const handleDownloadLrsmcol = async (selId: string, clientName: string) => {
    setExportingId(selId);
    try {
      const res = await fetch(`/api/admin/galleries/${id}/selections/${selId}/export?format=lrsmcol`);
      if (res.status === 403) {
        showToast("Експорт для Lightroom доступний на тарифах Профі та Студія", "error");
        router.push("/admin/billing?plan=PRO");
        return;
      }
      if (!res.ok) throw new Error("Помилка експорту");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Pixora_${clientName || "Selection"}.lrsmcol`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Smart Collection для Lightroom (.lrsmcol) завантажено!", "success");
    } catch (e) {
      console.error(e);
      showToast("Не вдалося завантажити файл експорту", "error");
    } finally {
      setExportingId(null);
    }
  };

  const handleCopyFilenames = (photos: any[], selId: string) => {
    if (!data?.canLightroomExport) {
      showToast("Копіювання рядка для Lightroom розблоковано. Для файлу .lrsmcol оновіть тариф до Профі.", "info");
    }
    const filenames = photos.map(p => p.originalName).join(", ");
    navigator.clipboard.writeText(filenames);
    setCopiedId(selId);
    showToast("Імена файлів скопійовано для фільтра Lightroom!", "success");
    setTimeout(() => setCopiedId(null), 3000);
  };

  const handleDownloadTxt = (photos: any[], clientName: string) => {
    const filenames = photos.map(p => p.originalName).join("\n");
    const blob = new Blob([filenames], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `selection_${clientName || "client"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Файл .txt завантажено", "info");
  };

  const handleDownloadCsv = (photos: any[], clientName: string, date: string) => {
    let csv = "Filename,ID,Selection Date\n";
    photos.forEach(p => {
      csv += `${p.originalName},${p.id},${date}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `selection_${clientName || "client"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Файл .csv завантажено", "info");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!data || !data.selections) return null;

  const galleryTitle = data.galleryTitle || "Галерея";
  const selections = data.selections;

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {/* Back button */}
      <div>
        <Link
          href={`/admin/galleries/${id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C4E55] hover:text-[#1C1317] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>До керування галереєю</span>
        </Link>
      </div>

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8DCD5]">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1C1317] tracking-tight">{galleryTitle}</h1>
            <Badge variant="success" size="sm">
              <Sparkles className="w-3 h-3 text-emerald-600" /> Відбір клієнта
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5C4E55]">
            Отримано відборів від клієнтів: {selections.length}
          </p>
        </div>
      </div>

      {/* Lightroom Upsell Banner for Free Tier */}
      {data && !data.canLightroomExport && (
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-amber-50/70 via-white to-rose-50/40 border-2 border-[#5C1D2E]/20 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge variant="wine" size="sm">Хіт тарифів Профі та Студія</Badge>
              <span className="text-[11px] font-bold text-[#5C1D2E] uppercase tracking-wider">Кілер-фіча</span>
            </div>
            <h3 className="text-lg font-serif font-bold text-[#1C1317]">
              ⚡ Експорт відбору для Adobe Lightroom в 1 клік
            </h3>
            <p className="text-xs text-[#5C4E55] leading-relaxed">
              Забудьте про ручний пошук файлів! Тарифи «Профі» та «Студія» дозволяють в 1 клік завантажити Smart Collection (.lrsmcol) або скопіювати рядок бібліотечного фільтра, відкриваючи всі обрані клієнтом кадри в Lightroom за секунду.
            </p>
          </div>
          <Link href="/admin/billing?plan=PRO" className="shrink-0">
            <Button variant="primary" size="md" leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}>
              Оновити до Профі ($19/міс)
            </Button>
          </Link>
        </div>
      )}

      {selections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center border-2 border-dashed border-[#E8DCD5] rounded-3xl bg-white shadow-xs">
          <div className="w-16 h-16 bg-[#F5EFEB] rounded-2xl flex items-center justify-center mb-5 text-[#5C4E55] border border-[#E8DCD5]">
            <MessageSquare size={30} />
          </div>
          <h2 className="text-xl font-serif font-bold text-[#1C1317] mb-2">Відборів поки що немає</h2>
          <p className="text-sm text-[#5C4E55] max-w-sm leading-relaxed">
            Клієнт ще не надіслав фінальний список. Як тільки він натисне «Надіслати фотографу», тут з&apos;являться кадри та інструменти експорту.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {selections.map((selection: any) => {
            const dateStr = new Date(selection.createdAt).toLocaleDateString("uk-UA", {
              day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
            });
            const photos = selection.selectedPhotos || [];
            const isCopied = copiedId === selection.id;
            const isExporting = exportingId === selection.id;

            return (
              <div key={selection.id} className="bg-white border border-[#E8DCD5] rounded-3xl overflow-hidden shadow-sm">
                {/* Selection Header */}
                <div className="p-6 sm:p-8 border-b border-[#E8DCD5]">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] mb-1">
                        {selection.clientName} <span className="text-emerald-700 text-lg">({photos.length} фото)</span>
                      </h2>
                      <p className="text-xs text-[#5C4E55]">
                        {selection.clientEmail ? `${selection.clientEmail} • ` : ""}{dateStr}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {data?.canLightroomExport ? (
                        <Button
                          variant="primary"
                          size="sm"
                          loading={isExporting}
                          leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}
                          onClick={() => handleDownloadLrsmcol(selection.id, selection.clientName)}
                        >
                          Lightroom .lrsmcol (1 клік)
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-[#5C1D2E]/30 text-[#5C1D2E] hover:bg-[#5C1D2E]/5"
                          leftIcon={<Lock className="w-4 h-4 text-[#5C1D2E]" />}
                          onClick={() => {
                            showToast("Експорт Smart Collection (.lrsmcol) доступний у тарифах Профі та Студія", "error");
                            router.push("/admin/billing?plan=PRO");
                          }}
                        >
                          Lightroom .lrsmcol 🔒
                        </Button>
                      )}

                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Download className="w-4 h-4" />}
                        onClick={() => handleDownloadTxt(photos, selection.clientName)}
                      >
                        .txt
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Download className="w-4 h-4" />}
                        onClick={() => handleDownloadCsv(photos, selection.clientName, dateStr)}
                      >
                        .csv
                      </Button>
                    </div>
                  </div>

                  {selection.comment && (
                    <div className="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl">
                      <p className="text-xs font-semibold text-amber-800 mb-1">Коментар клієнта:</p>
                      <p className="text-sm text-[#1C1317] italic leading-relaxed">{selection.comment}</p>
                    </div>
                  )}

                  {/* Lightroom Export Block */}
                  <div className="bg-[#FAF8F5] border border-[#E8DCD5] rounded-2xl p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-[#5C4E55] uppercase tracking-wider">
                        Рядок для Adobe Lightroom (Library Filter)
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyFilenames(photos, selection.id)}
                        className="text-[#5C1D2E] hover:text-[#8C2B45] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        <span>{isCopied ? "Скопійовано!" : "Скопіювати рядок"}</span>
                      </button>
                    </div>
                    <div className="bg-white border border-[#E8DCD5] rounded-xl p-3 overflow-x-auto shadow-inner">
                      <code className="text-xs sm:text-sm text-[#5C1D2E] font-bold font-mono whitespace-nowrap">
                        {photos.map((p: any) => p.originalName).join(", ")}
                      </code>
                    </div>
                  </div>
                </div>

                {/* Photo Grid */}
                <div className="p-6 sm:p-8 bg-[#FCFAF8]">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
                    {photos.map((photo: any) => (
                      <div key={photo.id} className="group relative">
                        <div
                          className="aspect-square bg-[#F5EFEB] rounded-xl overflow-hidden border border-[#E8DCD5] cursor-pointer shadow-xs"
                          onClick={() => setFullscreenPhoto(photo.previewUrl || photo.thumbUrl)}
                        >
                          <img
                            src={photo.thumbUrl || photo.previewUrl}
                            alt={photo.originalName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Eye size={20} className="text-white drop-shadow-md" />
                          </div>
                        </div>
                        <p className="text-[11px] text-center text-[#5C4E55] font-mono mt-1.5 truncate px-1" title={photo.originalName}>
                          {photo.originalName}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Photo Modal */}
      {fullscreenPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setFullscreenPhoto(null)}
        >
          <img src={fullscreenPhoto} alt="Fullscreen preview" className="max-w-full max-h-full object-contain rounded-lg" />
          <button
            type="button"
            className="absolute top-6 right-6 min-h-[44px] min-w-[44px] w-11 h-11 rounded-full bg-slate-900/80 border border-white/20 text-white flex items-center justify-center hover:bg-slate-800 transition-colors"
            onClick={() => setFullscreenPhoto(null)}
          >
            <X size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
