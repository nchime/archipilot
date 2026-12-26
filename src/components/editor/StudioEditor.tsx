"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import {
  ArrowLeft,
  Check,
  Download,
  FolderUp,
  LayoutGrid,
  Loader2,
  RectangleHorizontal,
  Redo2,
  RotateCcw,
  Save,
  Shapes,
  Undo2,
} from "lucide-react";
import { useArchStore } from "@/store/useArchStore";
import { AwsPaletteSidebar } from "@/components/editor/AwsPaletteSidebar";
import { ArchitectureCanvas } from "@/components/canvas/ArchitectureCanvas";
import { InspectorPanel } from "@/components/editor/InspectorPanel";
import { ExportModal } from "@/components/editor/ExportModal";
import { ThemeToggleButton } from "@/components/theme/ThemeProvider";
import { AppFooter } from "@/components/common/AppFooter";
import { HelpButton } from "@/components/common/HelpButton";
import {
  LocaleToggleButton,
  useLocale,
} from "@/components/i18n/LocaleProvider";
import type { SavedProject } from "@/types/architecture";

export function StudioEditor() {
  const {
    projectName,
    presetId,
    initialSnapshot,
    past,
    future,
    isLayouting,
    nodeViewStyle,
    setView,
    setProjectMeta,
    setNodeViewStyle,
    hydrateNodeViewStyle,
    undo,
    redo,
    applyAutoLayout,
    resetToInitial,
    saveCurrentProject,
    importProjectJson,
  } = useArchStore();

  const [exportOpen, setExportOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const { t } = useLocale();
  const quickAddRef = useRef<((serviceId: string) => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    hydrateNodeViewStyle();
  }, [hydrateNodeViewStyle]);

  const registerQuickAdd = useCallback((fn: (serviceId: string) => void) => {
    quickAddRef.current = fn;
  }, []);

  const handleQuickAdd = useCallback((serviceId: string) => {
    quickAddRef.current?.(serviceId);
  }, []);

  const handleSave = () => {
    saveCurrentProject();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SavedProject;
        if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
          importProjectJson(parsed);
        } else {
          alert(t.invalidJsonAlert);
        }
      } catch {
        alert(t.jsonReadErrorAlert);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Top Studio Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-[#232F3E] px-4 text-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setView("gallery")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.backToPresets}
          </button>

          <div className="h-5 w-px bg-white/15" />

          <span className="inline-flex items-center rounded-md bg-[#FF9900]/20 px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#FF9900]">
            AWS
          </span>

          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectMeta({ projectName: e.target.value })}
            aria-label={t.archNameAria}
            className="w-56 truncate rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-bold text-white transition-colors hover:border-white/20 focus:border-[#FF9900] focus:bg-white/10 focus:outline-none sm:w-72"
          />
        </div>

        {/* Center/Right Toolbar Actions */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setNodeViewStyle("card")}
              title={t.cardStyleTitle}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                nodeViewStyle === "card"
                  ? "bg-[#FF9900] text-[#232F3E]"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <RectangleHorizontal className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.cardStyle}</span>
            </button>
            <button
              type="button"
              onClick={() => setNodeViewStyle("icon")}
              title={t.iconStyleTitle}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                nodeViewStyle === "icon"
                  ? "bg-[#FF9900] text-[#232F3E]"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Shapes className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.iconStyle}</span>
            </button>
          </div>

          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={past.length === 0}
              title={t.undoTitle}
              className="rounded-md p-1.5 text-slate-200 hover:bg-white/10 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              title={t.redoTitle}
              className="rounded-md p-1.5 text-slate-200 hover:bg-white/10 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={applyAutoLayout}
            disabled={isLayouting}
            title={t.autoLayoutTitle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/15 disabled:opacity-50"
          >
            {isLayouting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF9900]" />
            ) : (
              <LayoutGrid className="h-3.5 w-3.5 text-[#FF9900]" />
            )}
            <span className="hidden md:inline">{t.autoLayout}</span>
          </button>

          {(initialSnapshot || presetId) && (
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              title={presetId ? t.resetPresetTitle : t.resetInitialTitle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">{t.reset}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.importTitle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15"
          >
            <FolderUp className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{t.import}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            {savedToast ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                {t.saved}
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                {t.save}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF9900] px-3.5 py-1.5 text-xs font-bold text-[#232F3E] shadow-xs transition-colors hover:bg-[#ffad33]"
          >
            <Download className="h-3.5 w-3.5" />
            {t.exportBtn}
          </button>

          <div className="mx-0.5 h-5 w-px bg-white/15" />

          <LocaleToggleButton />
          <HelpButton />
          <ThemeToggleButton />
        </div>
      </header>

      {/* Main 3-pane Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <AwsPaletteSidebar onQuickAdd={handleQuickAdd} />
        <ReactFlowProvider>
          <ArchitectureCanvas onRegisterQuickAdd={registerQuickAdd} />
        </ReactFlowProvider>
        <InspectorPanel />
      </div>

      <AppFooter compact />

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />

      {/* Reset Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setResetConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/60 dark:text-[#FF9900]">
                <RotateCcw className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {t.resetModalTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {presetId ? t.resetModalPresetDesc : t.resetModalProjectDesc}
                </p>
                <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {t.resetUndoHint1}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Cmd/Ctrl + Z
                  </span>
                  {t.resetUndoHint2}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetToInitial();
                  setResetConfirmOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#232F3E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1a2430] dark:bg-[#FF9900] dark:text-[#232F3E] dark:hover:bg-[#ffad33]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#FF9900] dark:text-[#232F3E]" />
                {t.resetConfirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
