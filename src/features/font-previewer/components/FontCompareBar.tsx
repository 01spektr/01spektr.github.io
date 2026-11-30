import { Columns2, Download, X } from "lucide-react";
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
import type { FontPreviewerCopy } from "../i18n";
import { useEffect } from "react";

interface FontCompareBarProps {
  fonts: GoogleFontItem[];
  onRemove: (family: string) => void;
  onClear: () => void;
  onOpenCompareModal: () => void;
  copy: FontPreviewerCopy;
}

export function FontCompareBar({
  fonts,
  onRemove,
  onClear,
  onOpenCompareModal,
  copy,
}: FontCompareBarProps) {
  if (!fonts.length) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
          <Columns2 className="w-4 h-4 text-blue-600" />
          {copy.compareBarTitle} ({fonts.length}/4):
        </span>
        {fonts.map((f) => (
          <span
            key={f.f}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <span>{f.f}</span>
            <button
              type="button"
              onClick={() => onRemove(f.f)}
              aria-label={`Remove ${f.f}`}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          onClick={onClear}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 transition cursor-pointer"
        >
          {copy.compareClear}
        </button>
        <button
          type="button"
          onClick={onOpenCompareModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
        >
          <Columns2 className="w-3.5 h-3.5" />
          {copy.compareOpenModal}
        </button>
      </div>
    </div>
  );
}

interface FontCompareModalProps {
  open: boolean;
  fonts: GoogleFontItem[];
  onClose: () => void;
  onInspect: (font: GoogleFontItem) => void;
  previewText: string;
  textCase: FontCaseMode;
  size: number;
  tracking: number;
  weightChoice: FontWeightChoice;
  previewTheme: PreviewTheme;
  copy: FontPreviewerCopy;
}

export function FontCompareModal({
  open,
  fonts,
  onClose,
  onInspect,
  previewText,
  textCase,
  size,
  tracking,
  weightChoice,
  previewTheme,
  copy,
}: FontCompareModalProps) {
  useEffect(() => {
    if (!open) return;
    fonts.forEach((f) => ensureFullFontLoaded(f));
  }, [open, fonts]);

  if (!open || !fonts.length) return null;

  const displayText = formatPreviewText(previewText, textCase);
  const theme = PREVIEW_THEMES[previewTheme];
  const isCustomTheme = previewTheme !== "auto";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={copy.compareModalTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-4 sm:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            {copy.compareModalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fonts.map((font) => {
            const resolved = resolveFontWeight(font, weightChoice);
            return (
              <div
                key={font.f}
                className="rounded-2xl border p-5 flex flex-col justify-between gap-4 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                style={
                  isCustomTheme
                    ? { backgroundColor: theme.bg, color: theme.fg, borderColor: theme.border }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold">{font.f}</span>
                  <span className="opacity-70">
                    {copy.categories[font.c]} · {resolved.weight}
                  </span>
                </div>
                <div
                  className="py-4 text-center break-words leading-tight"
                  style={{
                    fontFamily: `'${font.f}', sans-serif`,
                    fontWeight: resolved.weight,
                    fontStyle: resolved.italic ? "italic" : "normal",
                    fontSize: `${Math.min(72, Math.max(28, size))}px`,
                    letterSpacing: `${tracking}px`,
                  }}
                >
                  {displayText}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onInspect(font);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {copy.downloadTooltip}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
