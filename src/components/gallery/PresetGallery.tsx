"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Clock,
  Cloud,
  FolderOpen,
  FolderUp,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  ARCHITECTURE_PRESETS,
  PRESET_CATEGORIES,
} from "@/data/presets";
import { getAwsService } from "@/data/awsCatalog";
import { useArchStore } from "@/store/useArchStore";
import type {
  ArchNode,
  ArchitecturePreset,
  AwsGroupData,
  AwsNodeData,
  SavedProject,
} from "@/types/architecture";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";
import { ThemeToggleButton, useTheme } from "@/components/theme/ThemeProvider";
import { AppFooter } from "@/components/common/AppFooter";
import { HelpButton } from "@/components/common/HelpButton";
import {
  LocaleToggleButton,
  useLocale,
} from "@/components/i18n/LocaleProvider";
import {
  getDifficultyLabel,
  getPresetText,
  PRESET_CATEGORY_LABELS,
} from "@/lib/i18n";

function PresetMiniDiagram({ preset }: { preset: ArchitecturePreset }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const { viewBox, rects, lines } = useMemo(() => {
    const nodeMap = new Map<string, ArchNode>(
      preset.nodes.map((n) => [n.id, n])
    );

    const getAbs = (n: ArchNode) => {
      let x = n.position.x;
      let y = n.position.y;
      let p = n.parentId;
      const seen = new Set([n.id]);
      while (p && nodeMap.has(p) && !seen.has(p)) {
        seen.add(p);
        const pn = nodeMap.get(p)!;
        x += pn.position.x;
        y += pn.position.y;
        p = pn.parentId;
      }
      const w =
        n.type === "awsGroup"
          ? Number(n.style?.width ?? 300)
          : 176;
      const h =
        n.type === "awsGroup"
          ? Number(n.style?.height ?? 200)
          : 74;
      return { x, y, w, h };
    };

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    const computed = preset.nodes.map((n) => {
      const box = getAbs(n);
      minX = Math.min(minX, box.x);
      minY = Math.min(minY, box.y);
      maxX = Math.max(maxX, box.x + box.w);
      maxY = Math.max(maxY, box.y + box.h);
      return { node: n, ...box };
    });

    const boxById = new Map(computed.map((c) => [c.node.id, c]));

    const computedLines = preset.edges
      .map((e) => {
        const s = boxById.get(e.source);
        const t = boxById.get(e.target);
        if (!s || !t) return null;
        return {
          id: e.id,
          x1: s.x + s.w / 2,
          y1: s.y + s.h / 2,
          x2: t.x + t.w / 2,
          y2: t.y + t.h / 2,
          isAsync: e.data?.flowType === "async",
        };
      })
      .filter(Boolean) as {
      id: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      isAsync: boolean;
    }[];

    const pad = 44;
    return {
      viewBox: `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`,
      rects: computed,
      lines: computedLines,
    };
  }, [preset]);

  return (
    <div className="relative h-44 w-full overflow-hidden rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2 dark:border-slate-800 dark:bg-slate-950/90">
      <svg
        viewBox={viewBox}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Group containers first */}
        {rects
          .filter((r) => r.node.type === "awsGroup")
          .map((r) => {
            const d = r.node.data as AwsGroupData;
            const svc = getAwsService(d.serviceId);
            return (
              <rect
                key={r.node.id}
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                rx={20}
                fill={isDark ? "#0F172A" : "#ffffff"}
                fillOpacity={isDark ? 0.78 : 0.75}
                stroke={svc.color}
                strokeWidth={8}
                strokeOpacity={isDark ? 0.72 : 0.55}
                strokeDasharray={
                  d.groupKind === "az" || d.groupKind === "asg"
                    ? "18 12"
                    : undefined
                }
              />
            );
          })}

        {/* Edges */}
        {lines.map((l) => (
          <line
            key={l.id}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke={l.isAsync ? "#E7157B" : isDark ? "#94A3B8" : "#64748B"}
            strokeWidth={6}
            strokeDasharray={l.isAsync ? "14 10" : undefined}
            strokeOpacity={0.75}
          />
        ))}

        {/* Service Nodes */}
        {rects
          .filter((r) => r.node.type === "awsService")
          .map((r) => {
            const d = r.node.data as AwsNodeData;
            const svc = getAwsService(d.serviceId);
            return (
              <g key={r.node.id}>
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  rx={16}
                  fill={isDark ? "#1E293B" : "#ffffff"}
                  stroke={isDark ? "#334155" : "#CBD5E1"}
                  strokeWidth={6}
                />
                <rect
                  x={r.x + 14}
                  y={r.y + 15}
                  width={44}
                  height={44}
                  rx={10}
                  fill={svc.color}
                />
                <rect
                  x={r.x + 70}
                  y={r.y + 22}
                  width={84}
                  height={11}
                  rx={5}
                  fill={isDark ? "#E2E8F0" : "#334155"}
                  fillOpacity={0.85}
                />
                <rect
                  x={r.x + 70}
                  y={r.y + 42}
                  width={56}
                  height={9}
                  rx={4}
                  fill={isDark ? "#94A3B8" : "#94A3B8"}
                  fillOpacity={0.75}
                />
              </g>
            );
          })}
      </svg>
    </div>
  );
}

export function PresetGallery() {
  const {
    savedProjects,
    hydrateSavedProjects,
    loadPreset,
    loadBlankCanvas,
    loadSavedProject,
    importProjectJson,
    deleteSavedProject,
  } = useArchStore();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { locale, t } = useLocale();

  useEffect(() => {
    hydrateSavedProjects();
  }, [hydrateSavedProjects]);

  const filteredPresets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ARCHITECTURE_PRESETS.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const serviceNames = p.keyServices
        .map((id) => getAwsService(id).name.toLowerCase())
        .join(" ");
      const enText = getPresetText(p, "en");
      return (
        p.name.toLowerCase().includes(q) ||
        p.englishName.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        enText.name.toLowerCase().includes(q) ||
        enText.tagline.toLowerCase().includes(q) ||
        enText.description.toLowerCase().includes(q) ||
        serviceNames.includes(q)
      );
    });
  }, [selectedCategory, search]);

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#232F3E] text-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF9900] text-[#232F3E] shadow-xs">
              <Cloud className="h-5 w-5 stroke-[2.3]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight">
                  ArchiPilot
                </span>
                <span className="rounded-full bg-[#FF9900]/20 px-2 py-0.5 text-[10px] font-bold text-[#FF9900]">
                  AWS Studio MVP
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                {t.brandSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100 transition-colors hover:bg-white/15"
            >
              <FolderUp className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.importJson}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={loadBlankCanvas}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF9900] px-3.5 py-2 text-xs font-bold text-[#232F3E] shadow-xs transition-colors hover:bg-[#ffad33]"
            >
              <Plus className="h-4 w-4" />
              {t.blankCanvas}
            </button>
            <div className="mx-0.5 h-5 w-px bg-white/15" />
            <LocaleToggleButton className="rounded-xl py-2" />
            <HelpButton className="rounded-xl py-2" />
            <ThemeToggleButton className="rounded-xl py-2" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {/* Compact Hero & Filter Bar */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-[#FF9900]" />
                {locale === "en"
                  ? `${ARCHITECTURE_PRESETS.length} ${t.galleryBadgePrefix}`
                  : `${t.galleryBadgePrefix} ${ARCHITECTURE_PRESETS.length}${t.countSuffix}`}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                {t.galleryHeroTitle}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {t.galleryHeroDesc1}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {t.galleryHeroFormats}
                </span>
                {t.galleryHeroDesc2}
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.gallerySearchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#FF9900] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            {PRESET_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? "bg-[#232F3E] text-white shadow-xs dark:bg-[#FF9900] dark:text-[#232F3E]"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                }`}
              >
                {PRESET_CATEGORY_LABELS[locale][cat.id] ?? cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Saved Projects Shelf (if any) */}
        {savedProjects.length > 0 && (
          <section className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderOpen className="h-4 w-4 text-[#FF9900]" />
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {t.savedProjectsTitle} ({savedProjects.length})
                </h2>
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {t.savedLocalNote}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {savedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-[#FF9900] hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                        {proj.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => deleteSavedProject(proj.id)}
                        title={t.delete}
                        className="rounded-md p-1 text-slate-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {proj.description || t.savedDefaultDesc}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {new Date(proj.updatedAt).toLocaleDateString(
                        locale === "en" ? "en-US" : "ko-KR"
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => loadSavedProject(proj)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#232F3E] hover:text-[#FF9900] dark:text-slate-200 dark:hover:text-[#FF9900]"
                    >
                      {t.open}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Preset Cards Grid */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#232F3E] dark:text-[#FF9900]" />
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {t.templatesTitle} ({filteredPresets.length})
              </h2>
            </div>
          </div>

          {filteredPresets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {t.noPresetsFound}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-[#FF9900] dark:text-[#232F3E]"
              >
                {t.showAllPresets}
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredPresets.map((preset) => {
                const pt = getPresetText(preset, locale);
                return (
                  <article
                    key={preset.id}
                    onClick={() => loadPreset(preset)}
                    className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#FF9900] hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-[#FF9900]"
                  >
                    <div>
                      {/* Visual Mini Schematic */}
                      <PresetMiniDiagram preset={preset} />

                      {/* Meta Row */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            preset.difficulty === "초급"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : preset.difficulty === "중급"
                                ? "bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                                : "bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300"
                          }`}
                        >
                          {t.difficultyPrefix}{" "}
                          {getDifficultyLabel(preset.difficulty, locale)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {pt.estimatedCost}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          {pt.scaleLabel}
                        </span>
                      </div>

                      {/* Title & Tagline */}
                      <h3 className="mt-2.5 text-base font-extrabold tracking-tight text-slate-900 group-hover:text-[#D97706] dark:text-slate-50 dark:group-hover:text-[#FF9900]">
                        {pt.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {pt.tagline}
                      </p>
                      <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {pt.description}
                      </p>

                      {/* Key AWS Services Chips */}
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {preset.keyServices.slice(0, 6).map((sid) => {
                          const svc = getAwsService(sid);
                          return (
                            <span
                              key={sid}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <AwsServiceIcon serviceId={sid} size={14} bare />
                              {svc.shortName}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Footer CTA */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {t.servicesLabel}{" "}
                        {
                          preset.nodes.filter((n) => n.type === "awsService")
                            .length
                        }
                        {t.itemsUnit} · {t.connectionsLabel}{" "}
                        {preset.edges.length}
                        {t.itemsUnit}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#232F3E] px-3 py-1.5 text-xs font-bold text-white transition-colors group-hover:bg-[#FF9900] group-hover:text-[#232F3E] dark:bg-slate-800 dark:text-slate-100">
                        {t.editThisPreset}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <AppFooter />
    </div>
  );
}
