"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Download,
  GitFork,
  HelpCircle,
  Keyboard,
  LayoutGrid,
  Layers,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import { useArchStore } from "@/store/useArchStore";

type HelpTab = "quickstart" | "tips" | "shortcuts";

export function HelpButton({ className = "" }: { className?: string }) {
  const openHelpModal = useArchStore((s) => s.openHelpModal);

  return (
    <button
      type="button"
      onClick={openHelpModal}
      title="사용법 도움말"
      aria-label="사용법 도움말 열기"
      className={`inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-white/20 ${className}`}
    >
      <HelpCircle className="h-3.5 w-3.5 text-sky-300" />
      <span className="hidden sm:inline">도움말</span>
    </button>
  );
}

export function HelpModal() {
  const open = useArchStore((s) => s.helpModalOpen);
  const closeHelpModal = useArchStore((s) => s.closeHelpModal);
  const [tab, setTab] = useState<HelpTab>("quickstart");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeHelpModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeHelpModal]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onClick={closeHelpModal}
    >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] dark:bg-amber-950/70 dark:text-[#FF9900]">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                    ArchiPilot 사용 가이드
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    AWS 아키텍처 초안 선택부터 편집·내보내기까지 빠르게 익혀보세요
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeHelpModal}
                aria-label="도움말 닫기"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-slate-200 bg-slate-50/70 px-6 py-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              {[
                {
                  id: "quickstart" as const,
                  label: "기본 사용법",
                  icon: <Sparkles className="h-3.5 w-3.5" />,
                },
                {
                  id: "tips" as const,
                  label: "편집 · 복제 팁",
                  icon: <GitFork className="h-3.5 w-3.5" />,
                },
                {
                  id: "shortcuts" as const,
                  label: "단축키 & 내보내기",
                  icon: <Keyboard className="h-3.5 w-3.5" />,
                },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    tab === t.id
                      ? "bg-[#232F3E] text-white shadow-2xs dark:bg-[#FF9900] dark:text-[#232F3E]"
                      : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 text-xs">
              {tab === "quickstart" && (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF9900] text-[11px] font-extrabold text-[#232F3E]">
                          1
                        </span>
                        AWS 프리셋 선택 (또는 빈 캔버스)
                      </div>
                      <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                        입문용 <strong>EC2 + RDS</strong>부터 3-Tier 웹, 서버리스,
                        MSA, 생성형 AI/RAG까지 9종의 검증된 프리셋 중 원하는
                        카드를 클릭해 바로 시작하세요.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF9900] text-[11px] font-extrabold text-[#232F3E]">
                          2
                        </span>
                        빠른 추가 (자동 배치 & 연결)
                      </div>
                      <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                        좌측 <strong>빠른 추가</strong> 탭에서 Redis, RDS, S3,
                        WAF, SQS 등을 클릭하면 알맞은 서브넷/영역에 자동 배치되고
                        기존 서버와 연결선까지 한 번에 이어집니다.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF9900] text-[11px] font-extrabold text-[#232F3E]">
                          3
                        </span>
                        자유 편집 & 속성 수정
                      </div>
                      <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                        <strong>전체 팔레트</strong>에서 45종 AWS 서비스·그룹을
                        드래그해 배치하고, 노드 테두리 점을 드래그해 선을
                        연결하세요. 노드나 선을 클릭하면 우측 인스펙터에서 이름·스펙·메모를
                        수정할 수 있습니다.
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF9900] text-[11px] font-extrabold text-[#232F3E]">
                          4
                        </span>
                        자동 정렬 · 저장 · 내보내기
                      </div>
                      <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                        구성이 복잡해지면 상단 <strong>자동 정렬</strong>로
                        정돈하고, <strong>내보내기</strong>에서 PNG·SVG·PDF
                        리포트·draw.io·Mermaid 파일로 즉시 다운로드하세요.
                      </p>
                    </div>
                  </div>

                  {/* Toolbar Icon Quick Guide */}
                  <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
                    <div className="mb-2.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      상단 툴바 주요 버튼 안내
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div className="flex items-start gap-2">
                        <LayoutGrid className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF9900]" />
                        <span className="text-slate-600 dark:text-slate-300">
                          <strong>자동 정렬</strong>: ELKjs 엔진으로 연결 흐름
                          기준 좌→우 계층 자동 배치
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
                        <span className="text-slate-600 dark:text-slate-300">
                          <strong>초기화</strong>: 처음 열었던 초기 상태로 복원
                          (실행 취소로 되돌리기 가능)
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Save className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span className="text-slate-600 dark:text-slate-300">
                          <strong>저장</strong>: 현재 브라우저 로컬 저장소에
                          보관 (닫았다 열어도 유지)
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Download className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span className="text-slate-600 dark:text-slate-300">
                          <strong>내보내기</strong>: PNG, SVG, PDF(2P 명세서),
                          draw.io, Mermaid, JSON
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === "tips" && (
                <div className="space-y-3.5">
                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-500/35 dark:bg-amber-950/30">
                    <div className="flex items-center gap-2 font-bold text-amber-950 dark:text-amber-200">
                      <GitFork className="h-4 w-4 text-[#FF9900]" />
                      서버 증설(Scale-out) 시 연결선까지 한 번에 복제하기
                    </div>
                    <ul className="mt-2 space-y-1.5 leading-relaxed text-amber-900/90 dark:text-amber-100/90">
                      <li>
                        • <strong>노드만 붙여넣기</strong>: 리소스 선택 후{" "}
                        <kbd className="rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-amber-700 dark:bg-slate-900">
                          Cmd/Ctrl + C
                        </kbd>{" "}
                        →{" "}
                        <kbd className="rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-amber-700 dark:bg-slate-900">
                          Cmd/Ctrl + V
                        </kbd>{" "}
                        (붙여넣기 직후 상단 토스트의{" "}
                        <strong>연결선 복제</strong> 버튼으로도 선 추가 가능)
                      </li>
                      <li>
                        • <strong>입·출력 흐름선 포함 붙여넣기</strong>:{" "}
                        <kbd className="rounded border border-amber-300 bg-white px-1.5 py-0.5 font-mono text-[10px] dark:border-amber-700 dark:bg-slate-900">
                          Cmd/Ctrl + Shift + V
                        </kbd>{" "}
                        또는 우측 인스펙터의 <strong>연결 포함 복제</strong>{" "}
                        아이콘 클릭
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                      <Layers className="h-4 w-4 text-[#8C4FFF]" />
                      네트워크 그룹(VPC / Subnet) 활용 팁
                    </div>
                    <ul className="mt-2 space-y-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                      <li>
                        • 팔레트에서 서비스를 VPC나 Subnet 박스 위로 드래그해
                        놓으면 해당 그룹 소속으로 자동 편입됩니다.
                      </li>
                      <li>
                        • 그룹을 클릭한 뒤 모서리 핸들을 드래그해 크기를 자유롭게
                        조절할 수 있습니다.
                      </li>
                      <li>
                        • 그룹을 복사·복제하면 내부 자식 노드와 내부 연결선까지
                        통째로 복제되며, 그룹을 삭제해도 내부 서비스 노드는
                        지워지지 않고 캔버스로 안전하게 분리됩니다.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      빠른 추가 하이브리드 사용법 & 프로젝트 백업
                    </div>
                    <ul className="mt-2 space-y-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                      <li>
                        • 좌측 <strong>빠른 추가</strong>에서 이미 포함된
                        리소스는 클릭 시 제거(토글), 우측 <strong>+1</strong>{" "}
                        버튼으로 복수 인스턴스(예: 2번째 S3 버킷)를 추가할 수
                        있습니다.
                      </li>
                      <li>
                        • 다른 PC나 팀원과 작업물을 공유하려면{" "}
                        <strong>내보내기 → ArchiPilot 프로젝트(.json)</strong>로
                        저장한 뒤 <strong>JSON 불러오기</strong>로 열어 이어서
                        편집하세요.
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {tab === "shortcuts" && (
                <div className="space-y-4">
                  <div>
                    <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      키보드 단축키
                    </h3>
                    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {[
                            ["리소스·그룹 복사", "Cmd / Ctrl + C"],
                            ["붙여넣기 (노드만)", "Cmd / Ctrl + V"],
                            [
                              "원본 입·출력 연결선 포함 붙여넣기",
                              "Cmd / Ctrl + Shift + V",
                            ],
                            ["선택 리소스 즉시 복제", "Cmd / Ctrl + D"],
                            [
                              "연결선 포함 즉시 복제",
                              "Cmd / Ctrl + Shift + D",
                            ],
                            ["실행 취소 (Undo)", "Cmd / Ctrl + Z"],
                            ["다시 실행 (Redo)", "Cmd / Ctrl + Shift + Z"],
                            ["선택한 노드·연결선 삭제", "Delete / Backspace"],
                          ].map(([action, keys]) => (
                            <tr
                              key={action}
                              className="bg-white dark:bg-slate-900"
                            >
                              <td className="px-3.5 py-2 font-medium text-slate-700 dark:text-slate-200">
                                {action}
                              </td>
                              <td className="px-3.5 py-2 text-right">
                                <kbd className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                  {keys}
                                </kbd>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      지원하는 내보내기 포맷 (6종)
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[
                        [
                          "PNG (.png)",
                          "2x/3x 고해상도, 흰색·다크·투명 배경 선택",
                        ],
                        [
                          "SVG (.svg)",
                          "Figma·Keynote 등에서 깨지지 않는 벡터 그래픽",
                        ],
                        [
                          "PDF (.pdf)",
                          "1P 구성도 단독 또는 2P 아키텍처 개요+명세표",
                        ],
                        [
                          "draw.io (.drawio)",
                          "diagrams.net에서 AWS4 공식 아이콘 그대로 편집",
                        ],
                        [
                          "Mermaid (.mmd)",
                          "GitHub·Notion·Markdown 문서용 코드 복사/저장",
                        ],
                        [
                          "JSON (.json)",
                          "ArchiPilot 프로젝트 원본 백업 및 다시 불러오기",
                        ],
                      ].map(([fmt, desc]) => (
                        <div
                          key={fmt}
                          className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/50"
                        >
                          <div className="font-bold text-slate-800 dark:text-slate-100">
                            {fmt}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {desc}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-6 py-3 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                ESC 키를 누르면 도움말이 닫힙니다
              </span>
              <button
                type="button"
                onClick={closeHelpModal}
                className="rounded-xl bg-[#232F3E] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1a2430] dark:bg-[#FF9900] dark:text-[#232F3E] dark:hover:bg-[#ffad33]"
              >
                확인
              </button>
            </div>
          </div>
        </div>
  );
}
