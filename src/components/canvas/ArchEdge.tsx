"use client";

import React, { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from "@xyflow/react";
import type { ArchEdgeData } from "@/types/architecture";

function ArchEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
  selected,
}: EdgeProps) {
  const edgeData = (data ?? { flowType: "sync" }) as ArchEdgeData;
  const isAsync = edgeData.flowType === "async";
  const strokeColor = selected
    ? "#FF9900"
    : edgeData.color ?? (isAsync ? "#E7157B" : "#475569");

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: strokeColor,
          strokeWidth: selected ? 2.5 : 1.75,
          strokeDasharray: isAsync ? "6 4" : undefined,
        }}
      />
      {edgeData.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: "all",
            }}
            className={`nodrag nopan rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-tight shadow-2xs transition-colors ${
              selected
                ? "border-[#FF9900] bg-amber-50 text-amber-900"
                : isAsync
                  ? "border-pink-200 bg-pink-50/95 text-pink-700"
                  : "border-slate-200/90 bg-white/95 text-slate-600"
            }`}
          >
            {edgeData.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const ArchEdge = memo(ArchEdgeComponent);
