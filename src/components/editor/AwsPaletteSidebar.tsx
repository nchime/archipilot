"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, GripVertical, Plus, Search } from "lucide-react";
import { AWS_CATEGORY_META, AWS_SERVICES } from "@/data/awsCatalog";
import type { AwsCategory } from "@/types/architecture";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";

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
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const grouped = useMemo(() => {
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
    <aside className="flex h-full w-[264px] shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-3.5 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            AWS 서비스 팔레트
          </h2>
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
            {AWS_SERVICES.length}개
          </span>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          캔버스로 드래그하거나 + 버튼으로 추가하세요
        </p>

        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="EC2, RDS, Lambda, VPC 검색..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#FF9900] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-2">
        {grouped.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            검색 결과가 없습니다.
          </div>
        ) : (
          <div className="space-y-1.5">
            {grouped.map(({ category, meta, items }) => {
              const isCollapsed = !query && Boolean(collapsed[category]);
              return (
                <div key={category} className="rounded-lg">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category)}
                    className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    <span className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      {meta.label}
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
                          title={`${svc.name} — ${svc.description}`}
                          className="group flex cursor-grab items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-colors hover:border-slate-200 hover:bg-slate-50 active:cursor-grabbing"
                        >
                          <GripVertical className="h-3 w-3 shrink-0 text-slate-300 group-hover:text-slate-400" />
                          <AwsServiceIcon serviceId={svc.id} size={26} />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium text-slate-700">
                              {svc.shortName}
                            </div>
                            <div className="truncate text-[10px] text-slate-400">
                              {svc.defaultSpec}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onQuickAdd(svc.id)}
                            title="캔버스에 바로 추가"
                            className="rounded-md p-1 text-slate-400 opacity-0 transition-opacity hover:bg-amber-50 hover:text-[#FF9900] group-hover:opacity-100"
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
    </aside>
  );
}
