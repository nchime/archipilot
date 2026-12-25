"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Download,
  FileCode2,
  FileImage,
  FileJson,
  FileText,
  Loader2,
  Shapes,
  X,
} from "lucide-react";
import { useArchStore } from "@/store/useArchStore";
import {
  exportToDrawio,
  exportToJson,
  exportToMermaid,
  exportToPdf,
  exportToPng,
  exportToSvg,
  generateMermaidCode,
} from "@/lib/exporters";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

type ExportFormat = "png" | "svg" | "pdf" | "drawio" | "mermaid" | "json";

export function ExportModal({ open, onClose }: ExportModalProps) {
  const {
    projectId,
    projectName,
    projectDescription,
    presetId,
    estimatedCost,
    nodes,
    edges,
  } = useArchStore();

  const [format, setFormat] = useState<ExportFormat>("png");
  const [pngScale, setPngScale] = useState<2 | 3>(2);
  const [transparentBg, setTransparentBg] = useState(false);
  const [includeReportPage, setIncludeReportPage] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const mermaidCode = useMemo(
    () => (open ? generateMermaidCode(nodes, edges) : ""),
    [open, nodes, edges]
  );

  if (!open) return null;

  const formats: {
    id: ExportFormat;
    title: string;
    ext: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "png",
      title: "PNG 이미지",
      ext: ".png",
      desc: "고해상도 발표·문서용 래스터 이미지",
      icon: <FileImage className="h-4 w-4 text-sky-600" />,
    },
    {
      id: "svg",
      title: "SVG 벡터",
      ext: ".svg",
      desc: "확대해도 깨지지 않는 벡터 그래픽",
      icon: <Shapes className="h-4 w-4 text-violet-600" />,
    },
    {
      id: "pdf",
      title: "PDF 문서",
      ext: ".pdf",
      desc: "구성도 + 컴포넌트 명세표 리포트",
      icon: <FileText className="h-4 w-4 text-rose-600" />,
    },
    {
      id: "drawio",
      title: "draw.io 편집파일",
      ext: ".drawio",
      desc: "diagrams.net에서 AWS 아이콘 편집",
      icon: <FileCode2 className="h-4 w-4 text-amber-600" />,
    },
    {
      id: "mermaid",
      title: "Mermaid 코드",
      ext: ".mmd",
      desc: "GitHub·Notion 마크다운 문서 삽입",
      icon: <Code2 className="h-4 w-4 text-emerald-600" />,
    },
    {
      id: "json",
      title: "ArchiPilot 프로젝트",
      ext: ".json",
      desc: "팀원 공유 및 추후 다시 불러오기",
      icon: <FileJson className="h-4 w-4 text-slate-600" />,
    },
  ];

  const handleDownload = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsExporting(true);

    try {
      switch (format) {
        case "png":
          await exportToPng(nodes, projectName, {
            pixelRatio: pngScale,
            transparent: transparentBg,
          });
          setSuccessMsg("PNG 이미지가 다운로드되었습니다.");
          break;
        case "svg":
          await exportToSvg(nodes, projectName, {
            transparent: transparentBg,
          });
          setSuccessMsg("SVG 벡터 파일이 다운로드되었습니다.");
          break;
        case "pdf":
          await exportToPdf(nodes, edges, {
            projectName,
            projectDescription,
            estimatedCost,
            includeReportPage,
          });
          setSuccessMsg("PDF 아키텍처 문서가 다운로드되었습니다.");
          break;
        case "drawio":
          exportToDrawio(nodes, edges, projectName);
          setSuccessMsg(
            "draw.io XML 파일이 다운로드되었습니다. app.diagrams.net에서 바로 열 수 있습니다."
          );
          break;
        case "mermaid":
          exportToMermaid(nodes, edges, projectName);
          setSuccessMsg("Mermaid (.mmd) 파일이 다운로드되었습니다.");
          break;
        case "json":
          exportToJson({
            id: projectId,
            name: projectName,
            description: projectDescription,
            presetId,
            estimatedCost,
            updatedAt: new Date().toISOString(),
            nodes,
            edges,
          });
          setSuccessMsg("프로젝트 JSON 파일이 다운로드되었습니다.");
          break;
      }
    } catch (err) {
      console.error("Export error:", err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "내보내기 중 오류가 발생했습니다. 다시 시도해 주세요."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyMermaid = async () => {
    try {
      await navigator.clipboard.writeText(mermaidCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg("클립보드 복사에 실패했습니다.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              아키텍처 구성도 내보내기
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {projectName} · 서비스{" "}
              {nodes.filter((n) => n.type === "awsService").length}개 · 연결{" "}
              {edges.length}개
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid gap-5 p-6 md:grid-cols-12">
          {/* Format Selector */}
          <div className="space-y-2 md:col-span-5">
            {formats.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setFormat(f.id);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                  format === f.id
                    ? "border-[#FF9900] bg-amber-50/70 ring-1 ring-[#FF9900]/40 dark:bg-amber-950/40"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
                }`}
              >
                <div className="mt-0.5 rounded-lg border border-slate-100 bg-white p-1.5 shadow-2xs dark:border-slate-700 dark:bg-slate-800">
                  {f.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {f.title}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {f.ext}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {f.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Format Options */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:col-span-7 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="space-y-4">
              {format === "png" && (
                <>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      PNG 이미지 옵션
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      현재 확대/이동 상태와 무관하게 전체 아키텍처 구성도를
                      깔끔하게 프레임하여 저장합니다.
                    </p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      해상도 배율
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {([2, 3] as const).map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          onClick={() => setPngScale(ratio)}
                          className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                            pngScale === ratio
                              ? "border-[#FF9900] bg-white text-amber-900 shadow-2xs dark:bg-slate-900 dark:text-amber-300"
                              : "border-slate-200 text-slate-600 hover:bg-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          }`}
                        >
                          {ratio}x {ratio === 2 ? "(표준 고화질)" : "(인쇄/발표용)"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={transparentBg}
                      onChange={(e) => setTransparentBg(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#FF9900]"
                    />
                    투명 배경으로 내보내기 (PPT 슬라이드 배경 위 삽입용)
                  </label>
                </>
              )}

              {format === "svg" && (
                <>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      SVG 벡터 옵션
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      Figma, Illustrator, Keynote, 웹 문서 등에서 확대해도
                      해상도 저하가 없는 벡터 그래픽 포맷으로 내보냅니다.
                    </p>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={transparentBg}
                      onChange={(e) => setTransparentBg(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#FF9900]"
                    />
                    투명 배경 사용
                  </label>
                </>
              )}

              {format === "pdf" && (
                <>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      PDF 아키텍처 문서 옵션
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      가로형 A4 레이아웃에 제목 헤더와 아키텍처 구성도를
                      고해상도로 배치합니다.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setIncludeReportPage(true)}
                      className={`w-full rounded-xl border p-3 text-left ${
                        includeReportPage
                          ? "border-[#FF9900] bg-white shadow-2xs dark:bg-slate-900"
                          : "border-slate-200 hover:bg-white dark:border-slate-700 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        설계 리포트 포함 (2 Pages · 추천)
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        1P: 전체 AWS 구성도 · 2P: 아키텍처 개요 및 컴포넌트 명세표
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeReportPage(false)}
                      className={`w-full rounded-xl border p-3 text-left ${
                        !includeReportPage
                          ? "border-[#FF9900] bg-white shadow-2xs dark:bg-slate-900"
                          : "border-slate-200 hover:bg-white dark:border-slate-700 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        구성도 단독 (1 Page)
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        헤더와 전체 아키텍처 다이어그램만 깔끔하게 1페이지로 저장
                      </p>
                    </button>
                  </div>
                </>
              )}

              {format === "drawio" && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    draw.io (diagrams.net) 네이티브 포맷
                  </h3>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    AWS4 공식 아이콘(`mxgraph.aws4`)과 VPC/Subnet 중첩 컨테이너,
                    연결선 스타일을 그대로 매핑한 `.drawio` XML 파일을 생성합니다.
                  </p>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200">
                    다운로드 후{" "}
                    <span className="font-semibold">app.diagrams.net</span> 또는
                    VS Code draw.io 확장에서 열면 모든 AWS 아이콘과 선을
                    자유롭게 추가 편집할 수 있습니다.
                  </div>
                </div>
              )}

              {format === "mermaid" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Mermaid 코드 미리보기
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyMermaid}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          복사됨
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          코드 복사
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="max-h-52 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-slate-700 dark:bg-slate-950">
                    {mermaidCode}
                  </pre>
                </div>
              )}

              {format === "json" && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    ArchiPilot 프로젝트 파일 (.json)
                  </h3>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    현재 캔버스의 모든 노드 위치, 그룹, 연결선, 메모를 원본
                    그대로 JSON 파일로 저장합니다. 상단 툴바의 &ldquo;불러오기&rdquo;로
                    언제든 복원할 수 있습니다.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2">
              {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  {successMsg}
                </div>
              )}
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#232F3E] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#1a2430] disabled:opacity-60 dark:bg-[#FF9900] dark:text-[#232F3E] dark:hover:bg-[#ffad33]"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    생성 중...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 text-[#FF9900] dark:text-[#232F3E]" />
                    {formats.find((f) => f.id === format)?.title} 다운로드
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
