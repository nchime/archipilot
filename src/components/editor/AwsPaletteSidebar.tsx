"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  GripVertical,
  LayoutGrid,
  Minus,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { AWS_CATEGORY_META, AWS_SERVICES } from "@/data/awsCatalog";
import { SMART_ADDONS, SMART_ADDON_CATEGORIES } from "@/data/smartAddons";
import type { AwsCategory, AwsNodeData } from "@/types/architecture";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";
import { useArchStore } from "@/store/useArchStore";
import { useLocale } from "@/components/i18n/LocaleProvider";
import {
  AWS_CATEGORY_LABELS,
  getAwsServiceDescription,
  getSmartAddonText,
  SMART_ADDON_CATEGORY_LABELS,
} from "@/lib/i18n";

interface AwsPaletteSidebarProps {
  onQuickAdd: (serviceId: string) => void;
}

const CATEGORY_ORDER: AwsCategory[] = [
  "group",
  "networking",
  "compute",
  "database",
  "storage",
  "integration",
  "security",
  "ai_analytics",
  "management",
  "external",
];

export function AwsPaletteSidebar({ onQuickAdd }: AwsPaletteSidebarProps) {
  const { nodes, addSmartAddon, removeSmartAddon, isLayouting } = useArchStore();
  const { locale, t } = useLocale();

  const [activeTab, setActiveTab] = useState<"smart" | "palette">("smart");
  const [query, setQuery] = useState("");
  const [autoLayoutAfterAdd, setAutoLayoutAfterAdd] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  // Count currently present AWS service instances on the canvas
  const serviceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of nodes) {
      if (node.type === "awsService") {
        const sid = (node.data as AwsNodeData).serviceId;
        counts.set(sid, (counts.get(sid) ?? 0) + 1);
      }
    }
    return counts;
  }, [nodes]);

  const groupedAddons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? SMART_ADDONS.filter(
          (a) =>
            a.label.toLowerCase().includes(q) ||
            a.defaultSubtitle.toLowerCase().includes(q) ||
            a.defaultDescription.toLowerCase().includes(q) ||
            a.serviceId.toLowerCase().includes(q)
        )
      : SMART_ADDONS;

    return SMART_ADDON_CATEGORIES.map((cat) => ({
      ...cat,
      items: filtered.filter((a) => a.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const groupedPalette = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? AWS_SERVICES.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.shortName.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q)
        )
      : AWS_SERVICES;

    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      meta: AWS_CATEGORY_META[cat],
      items: filtered.filter((s) => s.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const includedAddonCount = useMemo(
    () =>
      SMART_ADDONS.filter((a) => (serviceCounts.get(a.serviceId) ?? 0) > 0)
        .length,
    [serviceCounts]
  );

  const toggleCategory = (cat: string) => {
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    serviceId: string
  ) => {
    event.dataTransfer.setData("application/archipilot-service", serviceId);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      {/* Top Tabs & Search */}
      <div className="border-b border-slate-200 px-3 pt-3 pb-2.5 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("smart")}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11.5px] font-bold transition-all ${
              activeTab === "smart"
                ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                activeTab === "smart" ? "text-[#FF9900]" : "text-slate-400"
              }`}
            />
            {t.quickAddTab}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("palette")}
            className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11.5px] font-bold transition-all ${
              activeTab === "palette"
                ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            {t.allPaletteTab}
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between px-0.5">
          <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            {activeTab === "smart" ? t.quickAddHint : t.allPaletteHint}
          </p>
        </div>

        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              activeTab === "smart" ? t.quickAddSearch : t.paletteSearch
            }
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#FF9900] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
          />
        </div>
      </div>

      {/* Tab 1: Smart Auto-Wire Add-on List (Hybrid Mode) */}
      {activeTab === "smart" ? (
        <>
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3.5 py-1.5 text-[10.5px] dark:border-slate-800 dark:bg-slate-800/50">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {t.recommendedResources} ({SMART_ADDONS.length})
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
              {t.currentlyIncludedPrefix} {includedAddonCount}
              {t.currentlyIncludedSuffix}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-2.5 py-2.5">
            {groupedAddons.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                {t.noSearchResults}
              </div>
            ) : (
              <div className="space-y-3.5">
                {groupedAddons.map((group) => (
                  <div key={group.id}>
                    <div className="mb-1.5 px-1 text-[10.5px] font-bold tracking-wide text-slate-500 dark:text-slate-400">
                      {SMART_ADDON_CATEGORY_LABELS[locale][group.id]}
                    </div>
                    <div className="space-y-1.5">
                      {group.items.map((addon) => {
                        const count = serviceCounts.get(addon.serviceId) ?? 0;
                        const isIncluded = count > 0;
                        const at = getSmartAddonText(addon, locale);

                        return (
                          <div
                            key={addon.id}
                            title={at.description}
                            className={`group rounded-xl border p-2 transition-all ${
                              isIncluded
                                ? "border-amber-300/90 bg-amber-50/45 dark:border-amber-500/45 dark:bg-amber-950/30"
                                : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isLayouting}
                                onClick={() => {
                                  if (isIncluded) {
                                    removeSmartAddon(addon.id);
                                  } else {
                                    void addSmartAddon(
                                      addon.id,
                                      autoLayoutAfterAdd
                                    );
                                  }
                                }}
                                title={
                                  isIncluded
                                    ? `${at.label} (${t.delete})`
                                    : `${at.label} (${t.quickAddTab})`
                                }
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  isIncluded
                                    ? "border-[#FF9900] bg-[#FF9900] text-[#232F3E] hover:border-rose-500 hover:bg-rose-500 hover:text-white"
                                    : "border-slate-300 bg-white text-transparent hover:border-[#FF9900] dark:border-slate-600 dark:bg-slate-900"
                                }`}
                              >
                                {isIncluded ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 stroke-[2.6] group-hover:hidden" />
                                    <Minus className="hidden h-3.5 w-3.5 stroke-[2.6] group-hover:block" />
                                  </>
                                ) : (
                                  <Check className="h-3 w-3" />
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={isLayouting}
                                onClick={() => {
                                  if (isIncluded) {
                                    removeSmartAddon(addon.id);
                                  } else {
                                    void addSmartAddon(
                                      addon.id,
                                      autoLayoutAfterAdd
                                    );
                                  }
                                }}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                              >
                                <AwsServiceIcon
                                  serviceId={addon.serviceId}
                                  size={28}
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                                      {at.label}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                                    <span className="truncate text-slate-500 dark:text-slate-400">
                                      {at.costHint}
                                    </span>
                                    {isIncluded && (
                                      <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.2 font-bold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                                        ×{count}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>

                              {isIncluded ? (
                                <button
                                  type="button"
                                  disabled={isLayouting}
                                  onClick={() =>
                                    void addSmartAddon(
                                      addon.id,
                                      autoLayoutAfterAdd
                                    )
                                  }
                                  title={`${at.label} ${t.addOneMoreSuffix}`}
                                  className="inline-flex h-6 shrink-0 items-center gap-0.5 rounded-md border border-amber-300 bg-white px-1.5 text-[10px] font-bold text-amber-800 transition-colors hover:border-[#FF9900] hover:bg-[#FF9900] hover:text-[#232F3E] dark:border-amber-500/50 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-[#FF9900] dark:hover:text-[#232F3E]"
                                >
                                  <Plus className="h-3 w-3" />1
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isLayouting}
                                  onClick={() =>
                                    void addSmartAddon(
                                      addon.id,
                                      autoLayoutAfterAdd
                                    )
                                  }
                                  title={`${at.label}`}
                                  className="rounded-md p-1 text-slate-400 transition-colors hover:bg-amber-50 hover:text-[#FF9900] dark:hover:bg-amber-950/60"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Footer Option */}
          <div className="border-t border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
            <label className="flex cursor-pointer items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={autoLayoutAfterAdd}
                onChange={(e) => setAutoLayoutAfterAdd(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-[#FF9900]"
              />
              {t.autoLayoutAfterAdd}
            </label>
          </div>
        </>
      ) : (
        /* Tab 2: Full AWS Service Drag-and-Drop Palette */
        <div className="flex-1 overflow-y-auto px-2.5 py-2">
          {groupedPalette.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              {t.noSearchResults}
            </div>
          ) : (
            <div className="space-y-1.5">
              {groupedPalette.map(({ category, meta, items }) => {
                const isCollapsed = !query && Boolean(collapsed[category]);
                return (
                  <div key={category} className="rounded-lg">
                    <button
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        {AWS_CATEGORY_LABELS[locale][category]}
                      </span>
                      <span className="flex items-center gap-1 text-slate-400">
                        <span className="text-[10px] font-normal">
                          {items.length}
                        </span>
                        {isCollapsed ? (
                          <ChevronRight className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="mt-1 space-y-1 pl-0.5">
                        {items.map((svc) => (
                          <div
                            key={svc.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, svc.id)}
                            title={`${svc.name} — ${getAwsServiceDescription(svc, locale)}`}
                            className="group flex cursor-grab items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-slate-200 hover:bg-slate-50 active:cursor-grabbing dark:hover:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <GripVertical className="h-3 w-3 shrink-0 text-slate-300 group-hover:text-slate-400 dark:text-slate-600" />
                            <AwsServiceIcon serviceId={svc.id} size={26} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                                {svc.shortName}
                              </div>
                              <div className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                                {svc.defaultSpec}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onQuickAdd(svc.id)}
                              title={t.addToCanvasTitle}
                              className="rounded-md p-1 text-slate-400 opacity-0 transition-opacity hover:bg-amber-50 hover:text-[#FF9900] group-hover:opacity-100 dark:hover:bg-amber-950/60"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
