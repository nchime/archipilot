"use client";

import React, { useCallback, useRef, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import {
  ArrowLeft,
  Check,
  Download,
  FolderUp,
  LayoutGrid,
  Loader2,
  Redo2,
  RotateCcw,
  Save,
  Undo2,
} from "lucide-react";
import { useArchStore } from "@/store/useArchStore";
import { AwsPaletteSidebar } from "@/components/editor/AwsPaletteSidebar";
import { ArchitectureCanvas } from "@/components/canvas/ArchitectureCanvas";
import { InspectorPanel } from "@/components/editor/InspectorPanel";
import { ExportModal } from "@/components/editor/ExportModal";
import type { SavedProject } from "@/types/architecture";

export function StudioEditor() {
  const {
    projectName,
    presetId,
    past,
    future,
    isLayouting,
    setView,
    setProjectMeta,
    undo,
    redo,
    applyAutoLayout,
    resetToPreset,
    saveCurrentProject,
    importProjectJson,
  } = useArchStore();

  const [exportOpen, setExportOpen] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const quickAddRef = useRef<((serviceId: string) => void) | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          alert("올바른 ArchiPilot JSON 프로젝트 파일이 아닙니다.");
        }
      } catch {
        alert("JSON 파일을 읽는 중 오류가 발생했습니다.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-50">
      {/* Top Studio Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-[#232F3E] px-4 text-white shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setView("gallery")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            프리셋 목록
          </button>

          <div className="h-5 w-px bg-white/15" />

          <span className="inline-flex items-center rounded-md bg-[#FF9900]/20 px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#FF9900]">
            AWS
          </span>

          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectMeta({ projectName: e.target.value })}
            aria-label="아키텍처 이름"
            className="w-56 truncate rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-bold text-white transition-colors hover:border-white/20 focus:border-[#FF9900] focus:bg-white/10 focus:outline-none sm:w-72"
          />
        </div>

        {/* Center/Right Toolbar Actions */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={past.length === 0}
              title="실행 취소 (Cmd/Ctrl+Z)"
              className="rounded-md p-1.5 text-slate-200 hover:bg-white/10 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              title="다시 실행 (Cmd/Ctrl+Shift+Z)"
              className="rounded-md p-1.5 text-slate-200 hover:bg-white/10 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={applyAutoLayout}
            disabled={isLayouting}
            title="ELKjs 자동 레이아웃 정렬"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/15 disabled:opacity-50"
          >
            {isLayouting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF9900]" />
            ) : (
              <LayoutGrid className="h-3.5 w-3.5 text-[#FF9900]" />
            )}
            <span className="hidden md:inline">자동 정렬</span>
          </button>

          {presetId && (
            <button
              type="button"
              onClick={resetToPreset}
              title="원본 프리셋으로 되돌리기"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">초기화</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="JSON 프로젝트 불러오기"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15"
          >
            <FolderUp className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">불러오기</span>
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
                저장됨
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                저장
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF9900] px-3.5 py-1.5 text-xs font-bold text-[#232F3E] shadow-xs transition-colors hover:bg-[#ffad33]"
          >
            <Download className="h-3.5 w-3.5" />
            내보내기
          </button>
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

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}
