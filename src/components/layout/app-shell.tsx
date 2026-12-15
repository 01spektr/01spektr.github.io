import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CommandPalette } from "./command-palette";
import { Header } from "./header";
import { Footer } from "./footer";
import { Sidebar } from "./sidebar";
import { getPreferredLocale, useI18n } from "@/lib/i18n";
import { DEFAULT_LOCALE, localeFromPath, localizedPathForLocale } from "@/lib/i18n/config";
import { getToolBySlug } from "@/lib/tools/catalog";
import { recordHistory } from "@/lib/tools/history";
import { recordToolVisit } from "@/lib/tools/usage";
import { ToolFeedbackPrompt } from "@/features/site-info/site-info";
import { OtherToolsStrip } from "@/components/layout/other-tools-strip";
import { localeFromHomePath } from "@/lib/i18n/config";

export function AppShell({ children }: { children: ReactNode }) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const toolMatch = pathname.match(/^\/(?:(?:ru|uz)\/)?tools\/([^/]+)\/?$/);
  const activeTool = toolMatch ? getToolBySlug(decodeURIComponent(toolMatch[1])) : undefined;

  useEffect(() => {
    const preferred = getPreferredLocale();
    if (preferred === DEFAULT_LOCALE) return;
    const routeLoc = localeFromPath(pathname);
    if (!routeLoc) {
      const destination = localizedPathForLocale(pathname, preferred);
      if (destination && destination !== pathname) {
        void navigate({ to: destination, replace: true });
      }
    }
  }, [navigate, pathname]);

  useEffect(() => {
    setSidebarCompact(localStorage.getItem("toolbox-sidebar") === "compact");
  }, []);

  useEffect(() => {
    localStorage.setItem("toolbox-sidebar", sidebarCompact ? "compact" : "full");
  }, [sidebarCompact]);

  useEffect(() => {
    const match = pathname.match(/^\/(?:(?:ru|uz)\/)?tools\/([^/]+)\/?$/);
    if (!match) return;
    const tool = getToolBySlug(decodeURIComponent(match[1]));
    if (!tool?.available) return;
    recordHistory({ toolId: tool.id, title: tool.name[locale], params: {} });
    recordToolVisit(tool.id);
  }, [locale, pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-svh bg-background">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 lg:block ${sidebarCompact ? "w-[76px]" : "w-[260px]"}`}
      >
        <Sidebar compact={sidebarCompact} onToggle={() => setSidebarCompact((value) => !value)} />
      </aside>
      <Dialog open={menu} onOpenChange={setMenu}>
        <DialogContent className="left-0 top-0 h-svh w-[min(100%,20rem)] max-h-none translate-x-0 translate-y-0 rounded-none p-0 [&>button]:hidden">
          <DialogTitle className="sr-only">{t("common.menu")}</DialogTitle>
          <Sidebar onNavigate={() => setMenu(false)} />
        </DialogContent>
      </Dialog>
      <div
        className={`transition-[padding] duration-200 ${sidebarCompact ? "lg:pl-[76px]" : "lg:pl-[260px]"}`}
      >
        <Header onMenu={() => setMenu(true)} onSearch={() => setSearch(true)} />
        <main className="px-4 py-5 lg:px-8 lg:py-6">{children}</main>
        {activeTool?.available && (
          <div className="px-4 pb-5 lg:px-8 lg:pb-6">
            <ToolFeedbackPrompt slug={activeTool.slug} />
          </div>
        )}
        {localeFromHomePath(pathname) === null && (
          <OtherToolsStrip currentSlug={activeTool?.slug} />
        )}
        <Footer />
      </div>
      <CommandPalette open={search} onOpenChange={setSearch} />
    </div>
  );
}
