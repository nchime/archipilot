"use client";

import React, { memo } from "react";
import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import type { AwsGroupData, AwsGroupKind } from "@/types/architecture";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";

const GROUP_STYLES: Record<
  AwsGroupKind,
  {
    borderColor: string;
    bgColor: string;
    headerBg: string;
    dashed: boolean;
  }
> = {
  aws_cloud: {
    borderColor: "#232F3E",
    bgColor: "rgba(248, 250, 252, 0.72)",
    headerBg: "#232F3E",
    dashed: false,
  },
  region: {
    borderColor: "#00A4A6",
    bgColor: "rgba(240, 253, 250, 0.45)",
    headerBg: "#00A4A6",
    dashed: true,
  },
  vpc: {
    borderColor: "#8C4FFF",
    bgColor: "rgba(245, 240, 255, 0.42)",
    headerBg: "#8C4FFF",
    dashed: false,
  },
  az: {
    borderColor: "#007DBC",
    bgColor: "rgba(240, 249, 255, 0.45)",
    headerBg: "#007DBC",
    dashed: true,
  },
  public_subnet: {
    borderColor: "#7AA116",
    bgColor: "rgba(247, 254, 231, 0.58)",
    headerBg: "#7AA116",
    dashed: false,
  },
  private_subnet: {
    borderColor: "#00A4A6",
    bgColor: "rgba(236, 254, 255, 0.58)",
    headerBg: "#00A4A6",
    dashed: false,
  },
  asg: {
    borderColor: "#ED7100",
    bgColor: "rgba(255, 247, 237, 0.52)",
    headerBg: "#ED7100",
    dashed: true,
  },
};

function AwsGroupNodeComponent({ data, selected }: NodeProps) {
  const groupData = data as AwsGroupData;
  const style = GROUP_STYLES[groupData.groupKind] ?? GROUP_STYLES.vpc;

  return (
    <div
      style={{
        borderColor: selected ? "#FF9900" : style.borderColor,
        backgroundColor: style.bgColor,
        borderStyle: style.dashed ? "dashed" : "solid",
      }}
      className={`relative h-full w-full rounded-2xl border-2 transition-shadow ${
        selected ? "ring-2 ring-[#FF9900]/25 shadow-md" : ""
      }`}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={200}
        minHeight={130}
        lineClassName="!border-[#FF9900]"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-2 !border-white !bg-[#FF9900]"
      />

      {/* Top header strip */}
      <div className="flex items-center gap-2 px-3 py-2">
        <AwsServiceIcon serviceId={groupData.serviceId} size={22} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="truncate text-[12px] font-bold tracking-tight"
              style={{ color: style.headerBg }}
            >
              {groupData.label}
            </span>
            {groupData.subtitle && (
              <span className="truncate rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 border border-slate-200/70">
                {groupData.subtitle}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Subtle handles on group borders if user connects directly to a group */}
      <Handle
        id="top"
        type="source"
        position={Position.Top}
        className="!h-2 !w-2 !border !border-white !bg-slate-400 opacity-0 hover:opacity-100"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border !border-white !bg-slate-400 opacity-0 hover:opacity-100"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border !border-white !bg-slate-400 opacity-0 hover:opacity-100"
      />
      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="!h-2 !w-2 !border !border-white !bg-slate-400 opacity-0 hover:opacity-100"
      />
    </div>
  );
}

export const AwsGroupNode = memo(AwsGroupNodeComponent);
