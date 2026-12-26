"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Cloud,
  Download,
  Layers,
  Sparkles,
  X,
} from "lucide-react";
import { useArchStore } from "@/store/useArchStore";

const HIDE_WELCOME_KEY = "archipilot_hide_welcome_v1";

export function WelcomeModal() {
  const openHelpModal = useArchStore((s) => s.openHelpModal);
  const [open, setOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    try {
      const hidden = localStorage.getItem(HIDE_WELCOME_KEY);
      if (hidden !== "true") {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const persistPreference = (checked: boolean) => {
    try {
      if (checked) {
        localStorage.setItem(HIDE_WELCOME_KEY, "true");
      } else {
        localStorage.removeItem(HIDE_WELCOME_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  };

  const handleClose = () => {
    if (dontShowAgain) {
      persistPreference(true);
    }
    setOpen(false);
  };

  const handleOpenHelp = () => {
    if (dontShowAgain) {
      persistPreference(true);
    }
    setOpen(false);
    openHelpModal();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dontShowAgain) {
          persistPreference(true);
        }
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, dontShowAgain]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Symbolic Visual Hero */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#232F3E] via-[#1B2635] to-[#0F172A] px-6 pt-6 pb-5 text-white">
          <button
            type="button"
            onClick={handleClose}
            aria-label="닫기"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Brand Emblem + Project Title */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF9900] text-[#232F3E] shadow-md">
              <Cloud className="h-6 w-6 stroke-[2.3]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold tracking-tight text-white">
                  ArchiPilot
                </h2>
                <span className="rounded-full bg-[#FF9900]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#FF9900]">
                  AWS Studio
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                AWS 아키텍처 구성도 초안 설계 & 편집 스튜디오
              </p>
            </div>
          </div>

          {/* Symbolic Preview Image */}
          <div className="mt-4 overflow-hidden rounded-xl border border-white/15 bg-[#F8FAFC] p-2 shadow-lg">
            <img
              src="/welcome-hero.png"
              alt="ArchiPilot AWS 아키텍처 스튜디오 상징 이미지"
              className="h-44 w-full object-contain"
            />
          </div>
        </div>

        {/* Intro & Feature Highlights */}
        <div className="space-y-4 px-6 py-5">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100">
              ArchiPilot
            </strong>
            은 백지 상태에서 AWS 구성도를 그리는 부담을 줄여주는 웹
            스튜디오입니다. 실무에서 자주 쓰는 AWS 아키텍처 프리셋을 선택해
            리소스를 자유롭게 추가·편집하고, 다양한 실무 포맷으로 즉시
            내보낼 수 있습니다.
          </p>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60">
              <Layers className="mx-auto h-4 w-4 text-[#8C4FFF]" />
              <div className="mt-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100">
                AWS 프리셋 9종
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                입문 EC2~AI/RAG
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60">
              <Sparkles className="mx-auto h-4 w-4 text-[#FF9900]" />
              <div className="mt-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100">
                스마트 자동 연결
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                클릭 한 번으로 배치
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60">
              <Download className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <div className="mt-1.5 text-[11px] font-bold text-slate-800 dark:text-slate-100">
                6종 포맷 내보내기
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                PNG·PDF·draw.io
              </div>
            </div>
          </div>

          {/* Detailed Help Link */}
          <button
            type="button"
            onClick={handleOpenHelp}
            className="flex w-full items-center justify-between rounded-xl border border-amber-200/90 bg-amber-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-[#FF9900] hover:bg-amber-50 dark:border-amber-500/35 dark:bg-amber-950/35 dark:hover:bg-amber-950/55"
          >
            <span className="flex items-center gap-2 text-xs font-bold text-amber-950 dark:text-amber-200">
              <BookOpen className="h-4 w-4 text-[#FF9900]" />
              상세 사용법 및 단축키 도움말 보기
            </span>
            <ArrowRight className="h-4 w-4 text-[#D97706] dark:text-[#FF9900]" />
          </button>
        </div>

        {/* Footer with "Don't show again" checkbox */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/80 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-800/50">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none dark:text-slate-300">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => {
                const checked = e.target.checked;
                setDontShowAgain(checked);
                persistPreference(checked);
              }}
              className="h-4 w-4 rounded border-slate-300 accent-[#FF9900]"
            />
            다시 보지 않기
          </label>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF9900] px-4 py-2 text-xs font-bold text-[#232F3E] shadow-xs transition-colors hover:bg-[#ffad33]"
          >
            시작하기
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
