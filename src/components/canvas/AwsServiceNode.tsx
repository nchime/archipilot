"use client";

import React, { memo, useEffect } from "react";
import {
  Handle,
  Position,
  useUpdateNodeInternals,
  type NodeProps,
} from "@xyflow/react";
import type { AwsNodeData } from "@/types/architecture";
import { getAwsService } from "@/data/awsCatalog";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";
import { useArchStore } from "@/store/useArchStore";

function AwsServiceNodeComponent({ id, data, selected }: NodeProps) {
  const nodeData = data as AwsNodeData;
  const service = getAwsService(nodeData.serviceId);
  const nodeViewStyle = useArchStore((s) => s.nodeViewStyle);
  const updateNodeInternals = useUpdateNodeInternals();

  useEffect(() => {
    updateNodeInternals(id);
  }, [id, nodeViewStyle, updateNodeInternals]);

  if (nodeViewStyle === "icon") {
    return (
      <div className="group relative flex w-[180px] flex-col items-center px-2 py-1">
        {/* Centered AWS icon tile (draw.io style) */}
        <div className="relative">
          {nodeData.badge && (
            <span
              className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[9.5px] font-semibold tracking-tight text-white shadow-xs"
              style={{ backgroundColor: service.color }}
            >
              {nodeData.badge}
            </span>
          )}
          <div
            className={`rounded-xl p-1 transition-all ${
              selected
                ? "ring-2 ring-[#FF9900] ring-offset-2 ring-offset-white shadow-md dark:ring-offset-slate-950"
                : "group-hover:scale-[1.03]"
            }`}
          >
            <AwsServiceIcon serviceId={nodeData.serviceId} size={52} />
          </div>
        </div>

        {/* Centered label & subtitle underneath icon */}
        <div className="mt-1.5 w-full text-center">
          <div className="mx-auto inline-block max-w-full truncate rounded-md bg-white/85 px-1.5 py-0.5 text-[11.5px] font-bold leading-tight text-slate-800 backdrop-blur-[1px] dark:bg-slate-950/80 dark:text-slate-100">
            {nodeData.label}
          </div>
          {nodeData.subtitle && (
            <div className="mx-auto mt-0.5 max-w-full truncate text-[10px] leading-tight text-slate-500 dark:text-slate-400">
              {nodeData.subtitle}
            </div>
          )}
        </div>

        {/* Handles docked cleanly to the icon edges */}
        <Handle
          id="top"
          type="source"
          position={Position.Top}
          style={{ top: 4 }}
          className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
          data-selected={selected}
        />
        <Handle
          id="right"
          type="source"
          position={Position.Right}
          style={{ right: 56, top: 34 }}
          className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
          data-selected={selected}
        />
        <Handle
          id="bottom"
          type="source"
          position={Position.Bottom}
          style={{ bottom: 0 }}
          className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
          data-selected={selected}
        />
        <Handle
          id="left"
          type="source"
          position={Position.Left}
          style={{ left: 56, top: 34 }}
          className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
          data-selected={selected}
        />
      </div>
    );
  }

  return (
    <div
      className={`group relative w-[180px] rounded-xl border bg-white px-3 py-2.5 shadow-sm transition-all dark:bg-slate-900 ${
        selected
          ? "border-[#FF9900] ring-2 ring-[#FF9900]/30 shadow-md"
          : "border-slate-200/90 hover:border-slate-300 hover:shadow-md dark:border-slate-700/90 dark:hover:border-slate-600"
      }`}
    >
      {/* Top category accent bar */}
      <div
        className="absolute inset-x-3 top-0 h-[3px] rounded-b-full opacity-85"
        style={{ backgroundColor: service.color }}
      />

      {/* Badge if present */}
      {nodeData.badge && (
        <span
          className="absolute -top-2.5 right-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-tight text-white shadow-xs"
          style={{ backgroundColor: service.color }}
        >
          {nodeData.badge}
        </span>
      )}

      <div className="flex items-center gap-2.5 pt-0.5">
        <AwsServiceIcon serviceId={nodeData.serviceId} size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12.5px] font-semibold leading-tight text-slate-800 dark:text-slate-100">
            {nodeData.label}
          </div>
          {nodeData.subtitle && (
            <div className="mt-0.5 truncate text-[10.5px] leading-tight text-slate-500 dark:text-slate-400">
              {nodeData.subtitle}
            </div>
          )}
        </div>
      </div>

      {/* Loose-mode handles on all 4 sides */}
      <Handle
        id="top"
        type="source"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
        data-selected={selected}
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
        data-selected={selected}
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
        data-selected={selected}
      />
      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400 opacity-0 transition-opacity group-hover:opacity-100 data-[selected=true]:opacity-100 hover:!bg-[#FF9900]"
        data-selected={selected}
      />
    </div>
  );
}

export const AwsServiceNode = memo(AwsServiceNodeComponent);
