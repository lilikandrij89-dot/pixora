"use client";

import React, { useEffect, useState, use } from "react";
import { ArrowLeft, Copy, Download, MessageSquare, Image as ImageIcon, Loader2, Eye, Check, Sparkles, X } from "lucide-react";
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

  const handleCopyFilenames = (photos: any[], selId: string) => {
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
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>До керування галереєю</span>
        </Link>
      </div>

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{galleryTitle}</h1>
            <Badge variant="success" size="sm">
              <Sparkles className="w-3 h-3 text-emerald-400" /> Відбір клієнта
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Отримано відборів від клієнтів: {selections.length}
          </p>
        </div>
      </div>

      {selections.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/40">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-5 text-slate-500 border border-slate-800">
            <MessageSquare size={30} />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Відборів поки що немає</h2>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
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

            return (
              <div key={selection.id} className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                {/* Selection Header */}
                <div className="p-6 sm:p-8 border-b border-slate-800">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white mb-1">
                        {selection.clientName} <span className="text-emerald-400 text-lg">({photos.length} фото)</span>
                      </h2>
                      <p className="text-xs text-slate-400">
                        {selection.clientEmail ? `${selection.clientEmail} • ` : ""}{dateStr}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Download className="w-4 h-4" />}
                        onClick={() => handleDownloadTxt(photos, selection.clientName)}
                      >
                        Завантажити .txt
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Download className="w-4 h-4" />}
                        onClick={() => handleDownloadCsv(photos, selection.clientName, dateStr)}
                      >
                        Завантажити .csv
                      </Button>
                    </div>
                  </div>

                  {selection.comment && (
                    <div className="mb-6 bg-blue-500/10 border-l-4 border-blue-500 p-4 rounded-r-xl">
                      <p className="text-xs font-semibold text-blue-400 mb-1">Коментар клієнта:</p>
                      <p className="text-sm text-slate-200 italic leading-relaxed">{selection.comment}</p>
                    </div>
                  )}

                  {/* Lightroom Export Block */}
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Рядок для Adobe Lightroom (Library Filter)
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyFilenames(photos, selection.id)}
                        className="text-blue-400 hover:text-blue-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        <span>{isCopied ? "Скопійовано!" : "Скопіювати рядок"}</span>
                      </button>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 overflow-x-auto">
                      <code className="text-xs sm:text-sm text-emerald-400 font-mono whitespace-nowrap">
                        {photos.map((p: any) => p.originalName).join(", ")}
                      </code>
                    </div>
                  </div>
                </div>

                {/* Photo Grid */}
                <div className="p-6 sm:p-8 bg-slate-950/60">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
                    {photos.map((photo: any) => (
                      <div key={photo.id} className="group relative">
                        <div
                          className="aspect-square bg-slate-900 rounded-xl overflow-hidden border border-slate-800 cursor-pointer shadow-md"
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
                        <p className="text-[11px] text-center text-slate-400 font-mono mt-1.5 truncate px-1" title={photo.originalName}>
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
