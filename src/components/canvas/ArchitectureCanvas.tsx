"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  useReactFlow,
  type NodeTypes,
  type EdgeTypes,
} from "@xyflow/react";
import { RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import { useArchStore } from "@/store/useArchStore";
import { AwsServiceNode } from "@/components/canvas/AwsServiceNode";
import { AwsGroupNode } from "@/components/canvas/AwsGroupNode";
import { ArchEdge } from "@/components/canvas/ArchEdge";
import { getAwsService } from "@/data/awsCatalog";
import type { ArchNode, AwsNodeData } from "@/types/architecture";

interface ArchitectureCanvasProps {
  onRegisterQuickAdd?: (fn: (serviceId: string) => void) => void;
}

export function ArchitectureCanvas({
  onRegisterQuickAdd,
}: ArchitectureCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const {
    projectId,
    nodes,
    edges,
    isLayouting,
    fitViewNonce,
    smartFeedback,
    onNodesChange,
    onEdgesChange,
    onConnect,
    selectNode,
    selectEdge,
    addNodeFromCatalog,
    pushHistory,
    undo,
    redo,
    clearSmartFeedback,
  } = useArchStore();

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      awsService: AwsServiceNode,
      awsGroup: AwsGroupNode,
    }),
    []
  );

  const edgeTypes: EdgeTypes = useMemo(
    () => ({
      archEdge: ArchEdge,
    }),
    []
  );

  // Fit view when switching project, resetting to initial, smart adding, or after auto-layout
  useEffect(() => {
    const timer = setTimeout(() => {
      fitView({ padding: 0.14, duration: 280 });
    }, 60);
    return () => clearTimeout(timer);
  }, [projectId, isLayouting, fitViewNonce, fitView]);

  // Auto-dismiss smart feedback toast after 4.5s
  useEffect(() => {
    if (!smartFeedback) return;
    const timer = setTimeout(() => {
      clearSmartFeedback();
    }, 4500);
    return () => clearTimeout(timer);
  }, [smartFeedback, clearSmartFeedback]);

  // Register quick-add handler so left palette "+" places node near viewport center
  const handleQuickAdd = useCallback(
    (serviceId: string) => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      const centerX = rect ? rect.left + rect.width * 0.5 : 420;
      const centerY = rect ? rect.top + rect.height * 0.48 : 300;
      const jitterX = Math.round((Math.random() - 0.5) * 80);
      const jitterY = Math.round((Math.random() - 0.5) * 60);
      const flowPos = screenToFlowPosition({
        x: centerX + jitterX,
        y: centerY + jitterY,
      });
      addNodeFromCatalog(serviceId, {
        x: Math.round(flowPos.x),
        y: Math.round(flowPos.y),
      });
    },
    [screenToFlowPosition, addNodeFromCatalog]
  );

  useEffect(() => {
    onRegisterQuickAdd?.(handleQuickAdd);
  }, [onRegisterQuickAdd, handleQuickAdd]);

  // Keyboard shortcuts for Undo/Redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  // Find innermost group containing an absolute flow coordinate
  const findContainingGroup = useCallback(
    (flowPos: { x: number; y: number }): { id: string; relPos: { x: number; y: number } } | null => {
      const nodeMap = new Map<string, ArchNode>(nodes.map((n) => [n.id, n]));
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
        return { x, y };
      };

      const matchingGroups = nodes
        .filter((n) => n.type === "awsGroup")
        .map((g) => {
          const abs = getAbs(g);
          const w = Number(g.measured?.width ?? g.style?.width ?? 320);
          const h = Number(g.measured?.height ?? g.style?.height ?? 220);
          return { g, abs, w, h, area: w * h };
        })
        .filter(
          ({ abs, w, h }) =>
            flowPos.x >= abs.x &&
            flowPos.x <= abs.x + w &&
            flowPos.y >= abs.y &&
            flowPos.y <= abs.y + h
        )
        .sort((a, b) => a.area - b.area); // Pick smallest (innermost) group

      if (matchingGroups.length === 0) return null;
      const best = matchingGroups[0];
      return {
        id: best.g.id,
        relPos: {
          x: Math.max(16, Math.round(flowPos.x - best.abs.x - 70)),
          y: Math.max(48, Math.round(flowPos.y - best.abs.y - 32)),
        },
      };
    },
    [nodes]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const serviceId = event.dataTransfer.getData(
        "application/archipilot-service"
      );
      if (!serviceId) return;

      const flowPos = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const svc = getAwsService(serviceId);
      const container = findContainingGroup(flowPos);

      if (container && !svc.isGroup) {
        addNodeFromCatalog(serviceId, container.relPos, container.id);
      } else {
        addNodeFromCatalog(serviceId, {
          x: Math.round(flowPos.x - (svc.isGroup ? 160 : 90)),
          y: Math.round(flowPos.y - (svc.isGroup ? 110 : 38)),
        });
      }
    },
    [screenToFlowPosition, findContainingGroup, addNodeFromCatalog]
  );

  return (
    <div ref={wrapperRef} className="relative h-full flex-1 bg-[#F8FAFC]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStart={() => pushHistory()}
        onNodeClick={(_, node) => selectNode(node.id)}
        onEdgeClick={(_, edge) => selectEdge(edge.id)}
        onPaneClick={() => {
          selectNode(null);
          selectEdge(null);
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        connectionMode={ConnectionMode.Loose}
        snapToGrid
        snapGrid={[10, 10]}
        fitView
        fitViewOptions={{ padding: 0.14 }}
        deleteKeyCode={["Backspace", "Delete"]}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color="#CBD5E1"
        />
        <Controls
          position="bottom-left"
          className="!rounded-xl !border !border-slate-200 !bg-white !shadow-sm"
        />
        <MiniMap
          position="bottom-right"
          pannable
          zoomable
          nodeColor={(node) => {
            if (node.type === "awsGroup") return "#E2E8F0";
            const sid = (node.data as AwsNodeData)?.serviceId;
            return sid ? getAwsService(sid).color : "#94A3B8";
          }}
          className="!rounded-xl !border !border-slate-200 !bg-white/95 !shadow-sm"
        />

        {/* Smart Add / Remove / Reset Toast Feedback */}
        {smartFeedback && (
          <Panel position="top-center" className="!mt-3">
            <div
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-md backdrop-blur-xs ${
                smartFeedback.tone === "added"
                  ? "border-amber-300 bg-amber-50/95 text-amber-950"
                  : smartFeedback.tone === "removed"
                    ? "border-slate-300 bg-white/95 text-slate-700"
                    : "border-sky-300 bg-sky-50/95 text-sky-950"
              }`}
            >
              {smartFeedback.tone === "added" && (
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FF9900]" />
              )}
              {smartFeedback.tone === "removed" && (
                <Trash2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              )}
              {smartFeedback.tone === "reset" && (
                <RotateCcw className="h-3.5 w-3.5 shrink-0 text-sky-600" />
              )}
              <span>{smartFeedback.message}</span>
              <button
                type="button"
                onClick={clearSmartFeedback}
                className="ml-1 rounded-full p-0.5 text-slate-400 hover:bg-black/5 hover:text-slate-700"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </Panel>
        )}

        {/* Subtle bottom-center legend & tip */}
        <Panel position="bottom-center" className="!mb-3">
          <div className="flex items-center gap-4 rounded-full border border-slate-200/90 bg-white/95 px-4 py-1.5 text-[11px] text-slate-600 shadow-xs backdrop-blur-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-[2px] w-4 bg-slate-600" />
              동기 호출
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-[2px] w-4 border-t-2 border-dashed border-[#E7157B]" />
              비동기 이벤트
            </span>
            <span className="hidden text-slate-400 sm:inline">
              • 노드 점 드래그로 연결 • Delete 삭제 • Cmd/Ctrl+Z 실행취소
            </span>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}
