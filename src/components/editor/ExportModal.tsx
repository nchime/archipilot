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
import { useLocale } from "@/components/i18n/LocaleProvider";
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
  const { locale, t } = useLocale();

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
      title: t.exportPngTitle,
      ext: ".png",
      desc: t.exportPngDesc,
      icon: <FileImage className="h-4 w-4 text-sky-600" />,
    },
    {
      id: "svg",
      title: t.exportSvgTitle,
      ext: ".svg",
      desc: t.exportSvgDesc,
      icon: <Shapes className="h-4 w-4 text-violet-600" />,
    },
    {
      id: "pdf",
      title: t.exportPdfTitle,
      ext: ".pdf",
      desc: t.exportPdfDesc,
      icon: <FileText className="h-4 w-4 text-rose-600" />,
    },
    {
      id: "drawio",
      title: t.exportDrawioTitle,
      ext: ".drawio",
      desc: t.exportDrawioDesc,
      icon: <FileCode2 className="h-4 w-4 text-amber-600" />,
    },
    {
      id: "mermaid",
      title: t.exportMermaidTitle,
      ext: ".mmd",
      desc: t.exportMermaidDesc,
      icon: <Code2 className="h-4 w-4 text-emerald-600" />,
    },
    {
      id: "json",
      title: t.exportJsonTitle,
      ext: ".json",
      desc: t.exportJsonDesc,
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
          setSuccessMsg(t.exportOkPng);
          break;
        case "svg":
          await exportToSvg(nodes, projectName, {
            transparent: transparentBg,
          });
          setSuccessMsg(t.exportOkSvg);
          break;
        case "pdf":
          await exportToPdf(nodes, edges, {
            projectName,
            projectDescription,
            estimatedCost,
            includeReportPage,
          });
          setSuccessMsg(t.exportOkPdf);
          break;
        case "drawio":
          exportToDrawio(nodes, edges, projectName);
          setSuccessMsg(t.exportOkDrawio);
          break;
        case "mermaid":
          exportToMermaid(nodes, edges, projectName);
          setSuccessMsg(t.exportOkMermaid);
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
          setSuccessMsg(t.exportOkJson);
          break;
      }
    } catch (err) {
      console.error("Export error:", err);
      setErrorMsg(err instanceof Error ? err.message : t.exportErrFallback);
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
      setErrorMsg(t.clipboardCopyErr);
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
              {t.exportModalTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {projectName} · {t.servicesLabel}{" "}
              {nodes.filter((n) => n.type === "awsService").length}
              {t.itemsUnit} · {t.connectionsLabel} {edges.length}
              {t.itemsUnit}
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
                      {t.pngOptionsTitle}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {t.pngOptionsDesc}
                    </p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {t.resolutionScale}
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
                          {ratio}x {ratio === 2 ? t.scale2x : t.scale3x}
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
                    {t.transparentBgPng}
                  </label>
                </>
              )}

              {format === "svg" && (
                <>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {t.svgOptionsTitle}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {t.svgOptionsDesc}
                    </p>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={transparentBg}
                      onChange={(e) => setTransparentBg(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#FF9900]"
                    />
                    {t.transparentBgSvg}
                  </label>
                </>
              )}

              {format === "pdf" && (
                <>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {t.pdfOptionsTitle}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {t.pdfOptionsDesc}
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
                        {t.pdfReportOptionTitle}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {t.pdfReportOptionDesc}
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
                        {t.pdfDiagramOnlyTitle}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {t.pdfDiagramOnlyDesc}
                      </p>
                    </button>
                  </div>
                </>
              )}

              {format === "drawio" && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {t.drawioOptionsTitle}
                  </h3>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.drawioOptionsDesc}
                  </p>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-200">
                    {t.drawioTip1}
                    <span className="font-semibold">app.diagrams.net</span>
                    {t.drawioTip2}
                  </div>
                </div>
              )}

              {format === "mermaid" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {t.mermaidPreviewTitle}
                    </h3>
                    <button
                      type="button"
                      onClick={handleCopyMermaid}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          {t.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {t.copyCode}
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
                    {t.jsonOptionsTitle}
                  </h3>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.jsonOptionsDesc}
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
                    {t.generating}
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 text-[#FF9900] dark:text-[#232F3E]" />
                    {locale === "en"
                      ? `${t.downloadSuffix} ${formats.find((f) => f.id === format)?.title}`
                      : `${formats.find((f) => f.id === format)?.title} ${t.downloadSuffix}`}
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
