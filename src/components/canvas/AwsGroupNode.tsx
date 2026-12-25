"use client";

import React, { memo } from "react";
import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import type { AwsGroupData, AwsGroupKind } from "@/types/architecture";
import { AwsServiceIcon } from "@/components/icons/AwsServiceIcon";
import { useTheme } from "@/components/theme/ThemeProvider";

const GROUP_STYLES: Record<
  AwsGroupKind,
  {
    borderColor: string;
    darkBorderColor: string;
    bgColor: string;
    darkBgColor: string;
    headerBg: string;
    darkHeaderColor: string;
    dashed: boolean;
  }
> = {
  aws_cloud: {
    borderColor: "#232F3E",
    darkBorderColor: "#64748B",
    bgColor: "rgba(248, 250, 252, 0.72)",
    darkBgColor: "rgba(15, 23, 42, 0.65)",
    headerBg: "#232F3E",
    darkHeaderColor: "#E2E8F0",
    dashed: false,
  },
  region: {
    borderColor: "#00A4A6",
    darkBorderColor: "#2DD4BF",
    bgColor: "rgba(240, 253, 250, 0.45)",
    darkBgColor: "rgba(19, 78, 74, 0.22)",
    headerBg: "#00A4A6",
    darkHeaderColor: "#5EEAD4",
    dashed: true,
  },
  vpc: {
    borderColor: "#8C4FFF",
    darkBorderColor: "#A78BFA",
    bgColor: "rgba(245, 240, 255, 0.42)",
    darkBgColor: "rgba(76, 29, 149, 0.2)",
    headerBg: "#8C4FFF",
    darkHeaderColor: "#C4B5FD",
    dashed: false,
  },
  az: {
    borderColor: "#007DBC",
    darkBorderColor: "#38BDF8",
    bgColor: "rgba(240, 249, 255, 0.45)",
    darkBgColor: "rgba(12, 74, 110, 0.24)",
    headerBg: "#007DBC",
    darkHeaderColor: "#7DD3FC",
    dashed: true,
  },
  public_subnet: {
    borderColor: "#7AA116",
    darkBorderColor: "#A3E635",
    bgColor: "rgba(247, 254, 231, 0.58)",
    darkBgColor: "rgba(54, 83, 20, 0.24)",
    headerBg: "#7AA116",
    darkHeaderColor: "#BEF264",
    dashed: false,
  },
  private_subnet: {
    borderColor: "#00A4A6",
    darkBorderColor: "#2DD4BF",
    bgColor: "rgba(236, 254, 255, 0.58)",
    darkBgColor: "rgba(17, 94, 89, 0.26)",
    headerBg: "#00A4A6",
    darkHeaderColor: "#5EEAD4",
    dashed: false,
  },
  asg: {
    borderColor: "#ED7100",
    darkBorderColor: "#FB923C",
    bgColor: "rgba(255, 247, 237, 0.52)",
    darkBgColor: "rgba(124, 45, 18, 0.22)",
    headerBg: "#ED7100",
    darkHeaderColor: "#FDBA74",
    dashed: true,
  },
};

function AwsGroupNodeComponent({ data, selected }: NodeProps) {
  const groupData = data as AwsGroupData;
  const style = GROUP_STYLES[groupData.groupKind] ?? GROUP_STYLES.vpc;
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      style={{
        borderColor: selected
          ? "#FF9900"
          : isDark
            ? style.darkBorderColor
            : style.borderColor,
        backgroundColor: isDark ? style.darkBgColor : style.bgColor,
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
              style={{
                color: isDark ? style.darkHeaderColor : style.headerBg,
              }}
            >
              {groupData.label}
            </span>
            {groupData.subtitle && (
              <span className="truncate rounded border border-slate-200/70 bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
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
