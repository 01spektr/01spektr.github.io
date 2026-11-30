import { useEffect, useState } from "react";
import { Check, Copy, Download, ExternalLink, ImageDown, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { ensureFullFontLoaded } from "../loader";
import {
  PREVIEW_THEMES,
  formatPreviewText,
  resolveFontWeight,
  type FontCaseMode,
  type FontWeightChoice,
  type GoogleFontItem,
  type PreviewTheme,
} from "../model";
import {
  buildCssFontFamilyRule,
  buildHtmlEmbedSnippet,
  downloadFontPackageZip,
  downloadWordPreviewPng,
  getGoogleFontsSpecimenUrl,
} from "../export";
import type { FontPreviewerCopy } from "../i18n";

interface FontInspectorModalProps {
  font: GoogleFontItem | null;
  onClose: () => void;
  previewText: string;
  textCase: FontCaseMode;
  tracking: number;
  weightChoice: FontWeightChoice;
  previewTheme: PreviewTheme;
  copy: FontPreviewerCopy;
}

export function FontInspectorModal({
  font,
  onClose,
  previewText,
  textCase,
  tracking,
  weightChoice,
  previewTheme,
  copy,
}: FontInspectorModalProps) {
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [copiedId, setCopiedId] = useState<"css" | "html" | null>(null);

  useEffect(() => {
    if (!font) return;
    ensureFullFontLoaded(font);
  }, [font]);

  useEffect(() => {
    if (!font) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [font, onClose]);

  if (!font) return null;

  const displayText = formatPreviewText(previewText, textCase);
  const resolved = resolveFontWeight(font, weightChoice);
  const theme = PREVIEW_THEMES[previewTheme];
  const isCustomTheme = previewTheme !== "auto";

  const copySnippet = async (kind: "css" | "html") => {
    const val = kind === "css" ? buildCssFontFamilyRule(font) : buildHtmlEmbedSnippet(font);
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(kind);
      setTimeout(() => setCopiedId(null), 1800);
      toast.success(copy.copiedText);
    } catch {
      toast.error("Copy failed");
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadFontPackageZip(font);
      toast.success(copy.downloadReady);
    } catch {
      window.open(getGoogleFontsSpecimenUrl(font), "_blank", "noopener,noreferrer");
      toast.info(copy.downloadFallback);
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    try {
      await downloadWordPreviewPng({
        font,
        text: displayText,
        weight: resolved.weight,
        italic: resolved.italic,
        trackingPx: tracking,
        bgColor: isCustomTheme ? theme.bg : undefined,
        textColor: isCustomTheme ? theme.fg : "#0f172a",
      });
      toast.success(copy.modalPngReady);
    } catch {
      toast.error("PNG export failed");
    } finally {
      setDownloadingPng(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={font.f}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 truncate">
                {font.f}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60">
                {copy.categories[font.c]}
              </span>
              {font.v && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
                  <Sparkles className="w-3 h-3" />
                  Variable
                </span>
              )}
              {font.cyr && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Cyrillic
                </span>
              )}
              {font.lx && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Oʻ / Gʻ
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {font.d ? `${copy.modalDesigners}: ${font.d} · ` : ""}
              {copy.modalLicense}: {copy.modalLicenseValue}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Packaging / Brand Mockup */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {copy.modalLabelMockupTitle}
          </div>
          <div
            className="rounded-2xl border p-5 sm:p-7 text-center transition-colors bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
            style={
              isCustomTheme
                ? { backgroundColor: theme.bg, color: theme.fg, borderColor: theme.border }
                : undefined
            }
          >
            <div
              className="text-xs uppercase tracking-[0.22em] opacity-75 mb-2"
              style={{ fontFamily: `'${font.f}', sans-serif` }}
            >
              {copy.modalLabelSub}
            </div>
            <div
              className="break-words leading-tight py-2"
              style={{
                fontFamily: `'${font.f}', sans-serif`,
                fontWeight: resolved.weight,
                fontStyle: resolved.italic ? "italic" : "normal",
                letterSpacing: `${tracking}px`,
                fontSize: "clamp(36px, 6vw, 68px)",
              }}
            >
              {displayText}
            </div>
            <p
              className="text-xs leading-relaxed max-w-md mx-auto mt-3 opacity-80"
              style={{ fontFamily: `'${font.f}', sans-serif`, fontWeight: font.w.includes(400) ? 400 : font.w[0] }}
            >
              {copy.modalLabelBody}
            </p>
          </div>
        </div>

        {/* All weights preview */}
        <div className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {copy.modalAllWeights} ({font.w.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {font.w.map((w) => (
              <div
                key={w}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5"
              >
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                  {w}
                </span>
                <span
                  className="text-xl text-slate-900 dark:text-slate-100 truncate"
                  style={{
                    fontFamily: `'${font.f}', sans-serif`,
                    fontWeight: w,
                    letterSpacing: `${tracking * 0.5}px`,
                  }}
                >
                  {displayText}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Full Character Set Specimen */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-3.5 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {copy.modalSpecimenTitle}
          </div>
          <div
            className="text-base sm:text-lg text-slate-800 dark:text-slate-200 leading-relaxed break-all"
            style={{ fontFamily: `'${font.f}', sans-serif`, fontWeight: resolved.weight }}
          >
            {font.cyr && "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ абвгдежзийклмнопрстуфхцчшщъыьэюя · "}
            ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz Oʻ Gʻ · 0123456789
          </div>
        </div>

        {/* Export & Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={downloadingZip}
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {downloadingZip ? copy.downloadingZip : copy.modalDownloadZip}
          </button>

          <button
            type="button"
            disabled={downloadingPng}
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition cursor-pointer"
          >
            <ImageDown className="w-4 h-4" />
            {copy.modalDownloadPng}
          </button>

          <button
            type="button"
            onClick={() => copySnippet("html")}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            {copiedId === "html" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copy.modalCopyHtml}
          </button>

          <button
            type="button"
            onClick={() => copySnippet("css")}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
          >
            {copiedId === "css" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copy.modalCopyCss}
          </button>

          <a
            href={getGoogleFontsSpecimenUrl(font)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition ml-auto"
          >
            <span>{copy.modalOpenGoogleFonts}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
