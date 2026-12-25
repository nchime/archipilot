"use client";

import React, { useMemo } from "react";
import {
  ArrowLeftRight,
  Copy,
  Info,
  Layers,
  Link2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useArchStore } from "@/store/useArchStore";
import { AWS_SERVICES, getAwsService } from "@/data/awsCatalog";
import { ARCHITECTURE_PRESETS } from "@/data/presets";
import type {
  AwsGroupData,
  AwsGroupKind,
  AwsNodeData,
} from "@/types/architecture";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";

const EDGE_LABEL_SUGGESTIONS = [
  "HTTPS",
  "REST API",
  "SQL",
  "Cache",
  "Async Event",
  "Trigger",
  "Upload",
  "Logs",
];

const EDGE_COLOR_SWATCHES = [
  { label: "기본 슬레이트", value: "#475569" },
  { label: "비동기 핑크", value: "#E7157B" },
  { label: "네트워크 퍼플", value: "#8C4FFF" },
  { label: "보안 레드", value: "#DD344C" },
  { label: "AI 틸", value: "#01A88D" },
  { label: "AWS 오렌지", value: "#ED7100" },
];

const GROUP_KIND_OPTIONS: { kind: AwsGroupKind; label: string }[] = [
  { kind: "aws_cloud", label: "AWS Cloud" },
  { kind: "vpc", label: "VPC" },
  { kind: "public_subnet", label: "Public Subnet" },
  { kind: "private_subnet", label: "Private Subnet" },
  { kind: "az", label: "Availability Zone" },
  { kind: "asg", label: "Auto Scaling Group" },
];

export function InspectorPanel() {
  const {
    projectName,
    projectDescription,
    estimatedCost,
    presetId,
    nodes,
    edges,
    selectedNodeId,
    selectedEdgeId,
    setProjectMeta,
    updateNodeData,
    reparentNode,
    duplicateNode,
    deleteNode,
    updateEdgeData,
    reverseEdge,
    deleteEdge,
  } = useArchStore();

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const selectedEdge = useMemo(
    () => edges.find((e) => e.id === selectedEdgeId) ?? null,
    [edges, selectedEdgeId]
  );

  const groupNodes = useMemo(
    () => nodes.filter((n) => n.type === "awsGroup"),
    [nodes]
  );

  const preset = useMemo(
    () => ARCHITECTURE_PRESETS.find((p) => p.id === presetId),
    [presetId]
  );

  const inventory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of nodes) {
      if (node.type === "awsService") {
        const sid = (node.data as AwsNodeData).serviceId;
        counts.set(sid, (counts.get(sid) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([serviceId, count]) => ({
        service: getAwsService(serviceId),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [nodes]);

  // 1. Service Node Inspector
  if (selectedNode && selectedNode.type === "awsService") {
    const data = selectedNode.data as AwsNodeData;
    const svc = getAwsService(data.serviceId);
    const serviceOptions = AWS_SERVICES.filter((s) => !s.isGroup);

    return (
      <aside className="flex h-full w-[304px] shrink-0 flex-col border-l border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <AwsServiceIcon serviceId={data.serviceId} size={28} />
            <div>
              <h3 className="text-xs font-bold text-slate-800">노드 속성</h3>
              <p className="text-[11px] text-slate-500">{svc.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => duplicateNode(selectedNode.id)}
              title="복제"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => deleteNode(selectedNode.id)}
              title="삭제"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              표시 이름
            </label>
            <input
              type="text"
              value={data.label ?? ""}
              onChange={(e) =>
                updateNodeData(selectedNode.id, { label: e.target.value })
              }
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              스펙 / 보조 설명
            </label>
            <input
              type="text"
              value={data.subtitle ?? ""}
              onChange={(e) =>
                updateNodeData(selectedNode.id, { subtitle: e.target.value })
              }
              placeholder="예: Multi-AZ, t3.medium, Auto Scaling"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              강조 배지 (선택)
            </label>
            <input
              type="text"
              value={data.badge ?? ""}
              onChange={(e) =>
                updateNodeData(selectedNode.id, {
                  badge: e.target.value || undefined,
                })
              }
              placeholder="예: Primary, Core API, Serverless"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              AWS 서비스 교체
            </label>
            <select
              value={data.serviceId}
              onChange={(e) => {
                const next = getAwsService(e.target.value);
                updateNodeData(selectedNode.id, {
                  serviceId: next.id,
                  label: next.shortName,
                  subtitle: data.subtitle || next.defaultSpec,
                });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none"
            >
              {serviceOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              소속 네트워크 / 그룹
            </label>
            <select
              value={selectedNode.parentId ?? ""}
              onChange={(e) =>
                reparentNode(selectedNode.id, e.target.value || null)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none"
            >
              <option value="">그룹 없음 (최상위 캔버스)</option>
              {groupNodes.map((g) => (
                <option key={g.id} value={g.id}>
                  {(g.data as AwsGroupData).label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              역할 및 설계 메모
            </label>
            <textarea
              rows={4}
              value={data.description ?? ""}
              onChange={(e) =>
                updateNodeData(selectedNode.id, { description: e.target.value })
              }
              placeholder="이 컴포넌트의 역할, 선택 이유, 주의사항을 기록하세요"
              className="w-full resize-none rounded-lg border border-slate-200 px-2.5 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600 border border-slate-200/70">
            <div className="font-semibold text-slate-700">{svc.name}</div>
            <p className="mt-1 leading-relaxed">{svc.description}</p>
          </div>
        </div>
      </aside>
    );
  }

  // 2. Group Node Inspector
  if (selectedNode && selectedNode.type === "awsGroup") {
    const data = selectedNode.data as AwsGroupData;
    const otherGroups = groupNodes.filter((g) => g.id !== selectedNode.id);

    return (
      <aside className="flex h-full w-[304px] shrink-0 flex-col border-l border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#8C4FFF]" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">그룹 컨테이너</h3>
              <p className="text-[11px] text-slate-500">
                모서리를 드래그해 크기를 조절하세요
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => deleteNode(selectedNode.id)}
            title="그룹 삭제 (내부 노드는 유지됨)"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              그룹 이름
            </label>
            <input
              type="text"
              value={data.label ?? ""}
              onChange={(e) =>
                updateNodeData(selectedNode.id, { label: e.target.value })
              }
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              CIDR / 리전 메모
            </label>
            <input
              type="text"
              value={data.subtitle ?? ""}
              onChange={(e) =>
                updateNodeData(selectedNode.id, { subtitle: e.target.value })
              }
              placeholder="예: 10.0.0.0/16 · ap-northeast-2"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              경계 유형
            </label>
            <select
              value={data.groupKind}
              onChange={(e) => {
                const kind = e.target.value as AwsGroupKind;
                updateNodeData(selectedNode.id, {
                  groupKind: kind,
                  serviceId: `group.${kind}`,
                });
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none"
            >
              {GROUP_KIND_OPTIONS.map((opt) => (
                <option key={opt.kind} value={opt.kind}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              상위 그룹
            </label>
            <select
              value={selectedNode.parentId ?? ""}
              onChange={(e) =>
                reparentNode(selectedNode.id, e.target.value || null)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none"
            >
              <option value="">없음 (최상위)</option>
              {otherGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {(g.data as AwsGroupData).label}
                </option>
              ))}
            </select>
          </div>

          <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-500">
            그룹을 삭제해도 내부에 배치된 AWS 서비스 노드는 삭제되지 않고 캔버스로
            안전하게 분리됩니다.
          </p>
        </div>
      </aside>
    );
  }

  // 3. Edge Inspector
  if (selectedEdge) {
    const flowType = selectedEdge.data?.flowType ?? "sync";
    const currentColor =
      selectedEdge.data?.color ??
      (flowType === "async" ? "#E7157B" : "#475569");

    return (
      <aside className="flex h-full w-[304px] shrink-0 flex-col border-l border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[#FF9900]" />
            <div>
              <h3 className="text-xs font-bold text-slate-800">연결선 속성</h3>
              <p className="text-[11px] text-slate-500">트래픽 및 데이터 흐름</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => reverseEdge(selectedEdge.id)}
              title="방향 반전"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => deleteEdge(selectedEdge.id)}
              title="연결선 삭제"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              연결 라벨 / 프로토콜
            </label>
            <input
              type="text"
              value={selectedEdge.data?.label ?? ""}
              onChange={(e) =>
                updateEdgeData(selectedEdge.id, { label: e.target.value })
              }
              placeholder="예: HTTPS, SQL/5432, Async Event"
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
            />
            <div className="mt-2 flex flex-wrap gap-1">
              {EDGE_LABEL_SUGGESTIONS.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() =>
                    updateEdgeData(selectedEdge.id, { label: lbl })
                  }
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 hover:border-[#FF9900] hover:bg-amber-50 hover:text-amber-800"
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
              통신 방식
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  updateEdgeData(selectedEdge.id, {
                    flowType: "sync",
                    color: "#475569",
                  })
                }
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  flowType === "sync"
                    ? "border-[#FF9900] bg-amber-50 text-amber-900"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                실선 (동기)
              </button>
              <button
                type="button"
                onClick={() =>
                  updateEdgeData(selectedEdge.id, {
                    flowType: "async",
                    color: "#E7157B",
                  })
                }
                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  flowType === "async"
                    ? "border-pink-400 bg-pink-50 text-pink-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                점선 (비동기)
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
              선 색상
            </label>
            <div className="flex items-center gap-2">
              {EDGE_COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.value}
                  type="button"
                  title={sw.label}
                  onClick={() =>
                    updateEdgeData(selectedEdge.id, { color: sw.value })
                  }
                  style={{ backgroundColor: sw.value }}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    currentColor === sw.value
                      ? "scale-110 border-slate-900"
                      : "border-white shadow-xs"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </aside>
    );
  }

  // 4. Default Overview Inspector (when nothing selected)
  return (
    <aside className="flex h-full w-[304px] shrink-0 flex-col border-l border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
        <Info className="h-4 w-4 text-[#FF9900]" />
        <div>
          <h3 className="text-xs font-bold text-slate-800">아키텍처 개요</h3>
          <p className="text-[11px] text-slate-500">
            노드나 연결선을 클릭해 속성을 편집하세요
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            구성도 제목
          </label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectMeta({ projectName: e.target.value })}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            아키텍처 설명 (PDF 리포트에 포함)
          </label>
          <textarea
            rows={3}
            value={projectDescription}
            onChange={(e) =>
              setProjectMeta({ projectDescription: e.target.value })
            }
            placeholder="서비스 목적과 인프라 설계 의도를 입력하세요"
            className="w-full resize-none rounded-lg border border-slate-200 px-2.5 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5">
            <div className="text-[10px] font-medium text-slate-500">
              구성 리소스
            </div>
            <div className="mt-0.5 text-sm font-bold text-slate-800">
              {nodes.filter((n) => n.type === "awsService").length}개 서비스
            </div>
            <div className="text-[10px] text-slate-400">
              그룹 {groupNodes.length} · 연결 {edges.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5">
            <div className="text-[10px] font-medium text-slate-500">
              개략 월 비용
            </div>
            <input
              type="text"
              value={estimatedCost}
              onChange={(e) => setProjectMeta({ estimatedCost: e.target.value })}
              className="mt-0.5 w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none"
            />
            <div className="text-[10px] text-slate-400">서울 리전 기준</div>
          </div>
        </div>

        {preset && (
          <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                주요 장점
              </div>
              <ul className="mt-1 space-y-1 text-[11px] leading-snug text-slate-600">
                {preset.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>
            <div className="border-t border-slate-200/80 pt-2">
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                고려사항
              </div>
              <ul className="mt-1 space-y-1 text-[11px] leading-snug text-slate-600">
                {preset.tradeoffs.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">
              사용 중인 AWS 컴포넌트
            </span>
            <span className="text-[10px] text-slate-400">실시간 반영</span>
          </div>
          {inventory.length === 0 ? (
            <p className="text-xs text-slate-400">
              좌측 팔레트에서 서비스를 추가해 보세요.
            </p>
          ) : (
            <div className="space-y-1.5">
              {inventory.map(({ service, count }) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-1.5"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <AwsServiceIcon serviceId={service.id} size={22} />
                    <span className="truncate text-xs font-medium text-slate-700">
                      {service.shortName}
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200">
                    ×{count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
