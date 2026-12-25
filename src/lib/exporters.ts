"use client";

import { getViewportForBounds } from "@xyflow/react";
import { toPng, toSvg } from "html-to-image";
import { jsPDF } from "jspdf";
import type {
  ArchEdge,
  ArchNode,
  AwsGroupData,
  AwsGroupKind,
  AwsNodeData,
  SavedProject,
} from "@/types/architecture";
import { getAwsService } from "@/data/awsCatalog";

export function slugifyFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, "-");
  return cleaned || "aws-architecture";
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function triggerTextDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getAbsoluteNodeRect(
  node: ArchNode,
  nodeMap: Map<string, ArchNode>
): { x: number; y: number; width: number; height: number } {
  let x = node.position.x;
  let y = node.position.y;
  let p = node.parentId;
  const visited = new Set<string>([node.id]);

  while (p && nodeMap.has(p) && !visited.has(p)) {
    visited.add(p);
    const parent = nodeMap.get(p)!;
    x += parent.position.x;
    y += parent.position.y;
    p = parent.parentId;
  }

  const width =
    node.measured?.width ??
    (typeof node.style?.width === "number"
      ? node.style.width
      : node.type === "awsGroup"
        ? 320
        : 180);
  const height =
    node.measured?.height ??
    (typeof node.style?.height === "number"
      ? node.style.height
      : node.type === "awsGroup"
        ? 220
        : 76);

  return { x, y, width, height };
}

function computeDiagramBounds(nodes: ArchNode[]) {
  if (nodes.length === 0) {
    return { x: 0, y: 0, width: 800, height: 500 };
  }
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    const r = getAbsoluteNodeRect(node, nodeMap);
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.width);
    maxY = Math.max(maxY, r.y + r.height);
  }

  const pad = 48;
  return {
    x: minX - pad,
    y: minY - pad,
    width: Math.max(400, maxX - minX + pad * 2),
    height: Math.max(300, maxY - minY + pad * 2),
  };
}

export async function captureCanvasImage(
  nodes: ArchNode[],
  options: {
    format: "png" | "svg";
    pixelRatio?: number;
    backgroundColor?: string;
  }
): Promise<{ dataUrl: string; width: number; height: number }> {
  const viewportEl = document.querySelector(
    ".react-flow__viewport"
  ) as HTMLElement | null;

  if (!viewportEl) {
    throw new Error("캔버스 뷰포트를 찾을 수 없습니다.");
  }

  const bounds = computeDiagramBounds(nodes);
  const targetWidth = Math.min(2400, Math.max(1000, Math.round(bounds.width)));
  const targetHeight = Math.round((bounds.height / bounds.width) * targetWidth);

  const viewport = getViewportForBounds(
    bounds,
    targetWidth,
    targetHeight,
    0.2,
    2,
    0.04
  );

  const exportConfig = {
    backgroundColor:
      options.backgroundColor === "transparent"
        ? undefined
        : options.backgroundColor ?? "#ffffff",
    width: targetWidth,
    height: targetHeight,
    pixelRatio: options.pixelRatio ?? 2,
    style: {
      width: `${targetWidth}px`,
      height: `${targetHeight}px`,
      transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
    },
    filter: (el: HTMLElement) => {
      if (!el || !el.classList) return true;
      if (
        el.classList.contains("react-flow__controls") ||
        el.classList.contains("react-flow__minimap") ||
        el.classList.contains("react-flow__panel") ||
        el.classList.contains("react-flow__resize-control")
      ) {
        return false;
      }
      return true;
    },
  };

  // React Flow places arrow <marker> defs in a sibling SVG (.react-flow__marker).
  // Temporarily mirror those defs inside viewportEl so arrow heads appear in PNG/SVG/PDF.
  const markerSvg = document.querySelector(".react-flow__marker");
  let tempMarkerClone: Node | null = null;
  if (markerSvg) {
    tempMarkerClone = markerSvg.cloneNode(true);
    viewportEl.appendChild(tempMarkerClone);
  }

  try {
    const dataUrl =
      options.format === "svg"
        ? await toSvg(viewportEl, exportConfig)
        : await toPng(viewportEl, exportConfig);

    return { dataUrl, width: targetWidth, height: targetHeight };
  } finally {
    if (tempMarkerClone && tempMarkerClone.parentNode === viewportEl) {
      viewportEl.removeChild(tempMarkerClone);
    }
  }
}

export async function exportToPng(
  nodes: ArchNode[],
  projectName: string,
  opts: { pixelRatio?: number; transparent?: boolean } = {}
) {
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const { dataUrl } = await captureCanvasImage(nodes, {
    format: "png",
    pixelRatio: opts.pixelRatio ?? 2,
    backgroundColor: opts.transparent
      ? "transparent"
      : isDark
        ? "#020617"
        : "#ffffff",
  });
  triggerDownload(dataUrl, `${slugifyFilename(projectName)}.png`);
}

export async function exportToSvg(
  nodes: ArchNode[],
  projectName: string,
  opts: { transparent?: boolean } = {}
) {
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const { dataUrl } = await captureCanvasImage(nodes, {
    format: "svg",
    backgroundColor: opts.transparent
      ? "transparent"
      : isDark
        ? "#020617"
        : "#ffffff",
  });
  triggerDownload(dataUrl, `${slugifyFilename(projectName)}.svg`);
}

async function renderOffscreenHtmlToPng(
  htmlContent: string,
  widthPx: number
): Promise<{ dataUrl: string; heightPx: number }> {
  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-10000px";
  host.style.top = "0";
  host.style.width = `${widthPx}px`;
  host.style.background = "#ffffff";
  host.style.fontFamily =
    '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", sans-serif';
  host.innerHTML = htmlContent;
  document.body.appendChild(host);

  try {
    const heightPx = host.scrollHeight;
    const dataUrl = await toPng(host, {
      backgroundColor: "#ffffff",
      width: widthPx,
      height: heightPx,
      pixelRatio: 2,
    });
    return { dataUrl, heightPx };
  } finally {
    document.body.removeChild(host);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function exportToPdf(
  nodes: ArchNode[],
  edges: ArchEdge[],
  meta: {
    projectName: string;
    projectDescription: string;
    estimatedCost: string;
    includeReportPage: boolean;
  }
) {
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");
  const diagram = await captureCanvasImage(nodes, {
    format: "png",
    pixelRatio: 2,
    backgroundColor: isDark ? "#020617" : "#ffffff",
  });

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageW = pdf.internal.pageSize.getWidth(); // 297mm
  const pageH = pdf.internal.pageSize.getHeight(); // 210mm
  const margin = 10;
  const today = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  // Render crisp Korean header banner via offscreen HTML
  const headerHtml = `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:2px solid #FF9900;background:#ffffff;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="display:inline-block;background:#232F3E;color:#FF9900;font-weight:800;font-size:11px;padding:3px 8px;border-radius:6px;letter-spacing:0.4px;">AWS ARCHITECTURE</span>
          <span style="font-size:18px;font-weight:800;color:#0f172a;">${escapeHtml(meta.projectName)}</span>
        </div>
        ${
          meta.projectDescription
            ? `<div style="margin-top:4px;font-size:11px;color:#475569;max-width:780px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(meta.projectDescription)}</div>`
            : ""
        }
      </div>
      <div style="text-align:right;font-size:11px;color:#64748b;">
        <div style="font-weight:700;color:#1e293b;">ArchiPilot Studio</div>
        <div>${today} · 예상 비용: ${escapeHtml(meta.estimatedCost || "-")}</div>
      </div>
    </div>
  `;

  const headerImg = await renderOffscreenHtmlToPng(headerHtml, 1120);
  const headerH = (headerImg.heightPx / 1120) * (pageW - margin * 2);
  pdf.addImage(
    headerImg.dataUrl,
    "PNG",
    margin,
    margin,
    pageW - margin * 2,
    headerH
  );

  // Fit diagram cleanly in remaining area
  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2 - headerH - 6;
  const scale = Math.min(availW / diagram.width, availH / diagram.height);
  const drawW = diagram.width * scale;
  const drawH = diagram.height * scale;
  const drawX = margin + (availW - drawW) / 2;
  const drawY = margin + headerH + 4 + (availH - drawH) / 2;

  pdf.addImage(diagram.dataUrl, "PNG", drawX, drawY, drawW, drawH);

  // Optional Page 2: Architecture Overview & Component Inventory
  if (meta.includeReportPage) {
    pdf.addPage("a4", "landscape");

    const serviceNodes = nodes.filter((n) => n.type === "awsService");
    const groupNodes = nodes.filter((n) => n.type === "awsGroup");

    const rowsHtml = serviceNodes
      .slice(0, 22)
      .map((n, idx) => {
        const d = n.data as AwsNodeData;
        const svc = getAwsService(d.serviceId);
        return `
          <tr style="border-bottom:1px solid #e2e8f0;background:${idx % 2 === 0 ? "#ffffff" : "#f8fafc"};">
            <td style="padding:7px 10px;font-weight:700;color:#0f172a;">
              <span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:${svc.color};margin-right:6px;"></span>
              ${escapeHtml(d.label)}
            </td>
            <td style="padding:7px 10px;color:#334155;">${escapeHtml(svc.name)}</td>
            <td style="padding:7px 10px;color:#475569;">${escapeHtml(d.subtitle || "-")}</td>
            <td style="padding:7px 10px;color:#475569;">${escapeHtml(d.description || svc.description)}</td>
          </tr>
        `;
      })
      .join("");

    const reportHtml = `
      <div style="padding:20px 24px;color:#0f172a;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #232F3E;padding-bottom:10px;margin-bottom:16px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#FF9900;letter-spacing:0.6px;">ARCHITECTURE SPECIFICATION</div>
            <div style="font-size:20px;font-weight:800;margin-top:2px;">${escapeHtml(meta.projectName)} — 컴포넌트 명세서</div>
          </div>
          <div style="font-size:11px;color:#64748b;">
            서비스 ${serviceNodes.length}개 · 네트워크 그룹 ${groupNodes.length}개 · 연결 ${edges.length}개 · 예상 비용 ${escapeHtml(meta.estimatedCost)}
          </div>
        </div>
        ${
          meta.projectDescription
            ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 14px;margin-bottom:16px;font-size:12px;line-height:1.6;color:#334155;">${escapeHtml(meta.projectDescription)}</div>`
            : ""
        }
        <table style="width:100%;border-collapse:collapse;font-size:11px;text-align:left;">
          <thead>
            <tr style="background:#232F3E;color:#ffffff;">
              <th style="padding:8px 10px;width:20%;">표시 이름</th>
              <th style="padding:8px 10px;width:20%;">AWS 서비스</th>
              <th style="padding:8px 10px;width:20%;">스펙 / 설정</th>
              <th style="padding:8px 10px;width:40%;">역할 및 설계 설명</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    `;

    const reportImg = await renderOffscreenHtmlToPng(reportHtml, 1120);
    const maxW = pageW - margin * 2;
    const maxH = pageH - margin * 2;
    const rScale = Math.min(maxW / 1120, maxH / reportImg.heightPx);
    pdf.addImage(
      reportImg.dataUrl,
      "PNG",
      margin,
      margin,
      1120 * rScale,
      reportImg.heightPx * rScale
    );
  }

  pdf.save(`${slugifyFilename(meta.projectName)}.pdf`);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const DRAWIO_GROUP_COLORS: Record<
  AwsGroupKind,
  { stroke: string; fill: string; dashed: number }
> = {
  aws_cloud: { stroke: "#232F3E", fill: "#F8FAFC", dashed: 0 },
  region: { stroke: "#00A4A6", fill: "#F0FDFA", dashed: 1 },
  vpc: { stroke: "#8C4FFF", fill: "#F5F0FF", dashed: 0 },
  az: { stroke: "#007DBC", fill: "#F0F9FF", dashed: 1 },
  public_subnet: { stroke: "#7AA116", fill: "#F7FEE7", dashed: 0 },
  private_subnet: { stroke: "#00A4A6", fill: "#ECFEFF", dashed: 0 },
  asg: { stroke: "#ED7100", fill: "#FFF7ED", dashed: 1 },
};

export function generateDrawioXml(
  nodes: ArchNode[],
  edges: ArchEdge[],
  projectName: string
): string {
  const cellIdMap = new Map<string, string>();
  nodes.forEach((n, idx) => cellIdMap.set(n.id, `n_${idx + 2}`));

  const cells: string[] = [];

  for (const node of nodes) {
    const id = cellIdMap.get(node.id)!;
    const parentCell =
      node.parentId && cellIdMap.has(node.parentId)
        ? cellIdMap.get(node.parentId)!
        : "1";

    if (node.type === "awsGroup") {
      const data = node.data as AwsGroupData;
      const svc = getAwsService(data.serviceId);
      const colors =
        DRAWIO_GROUP_COLORS[data.groupKind] ?? DRAWIO_GROUP_COLORS.vpc;
      const w = Math.round(
        Number(node.measured?.width ?? node.style?.width ?? 320)
      );
      const h = Math.round(
        Number(node.measured?.height ?? node.style?.height ?? 220)
      );
      const title = data.subtitle
        ? `${data.label} (${data.subtitle})`
        : data.label;

      const style = [
        "points=[[0,0],[0.25,0],[0.5,0],[0.75,0],[1,0],[1,0.25],[1,0.5],[1,0.75],[1,1],[0.75,1],[0.5,1],[0.25,1],[0,1],[0,0.75],[0,0.5],[0,0.25]]",
        "outlineConnect=0",
        "gradientColor=none",
        "html=1",
        "whiteSpace=wrap",
        "fontSize=12",
        "fontStyle=1",
        "container=1",
        "pointerEvents=0",
        "collapsible=0",
        "recursiveResize=0",
        "shape=mxgraph.aws4.group",
        `grIcon=${svc.drawioResIcon}`,
        `strokeColor=${colors.stroke}`,
        `fillColor=${colors.fill}`,
        `fontColor=${colors.stroke}`,
        `dashed=${colors.dashed}`,
        "verticalAlign=top",
        "align=left",
        "spacingLeft=30",
      ].join(";");

      cells.push(
        `        <mxCell id="${id}" value="${escapeXml(title)}" style="${style}" vertex="1" parent="${parentCell}">
          <mxGeometry x="${Math.round(node.position.x)}" y="${Math.round(node.position.y)}" width="${w}" height="${h}" as="geometry" />
        </mxCell>`
      );
    } else {
      const data = node.data as AwsNodeData;
      const svc = getAwsService(data.serviceId);
      const labelHtml = data.subtitle
        ? `${escapeXml(data.label)}&lt;br&gt;&lt;font style=&quot;font-size:10px;color:#64748b;&quot;&gt;${escapeXml(data.subtitle)}&lt;/font&gt;`
        : escapeXml(data.label);

      const style = [
        "sketch=0",
        "outlineConnect=0",
        "fontColor=#232F3E",
        "gradientColor=none",
        `fillColor=${svc.color}`,
        "strokeColor=#ffffff",
        "dashed=0",
        "verticalLabelPosition=bottom",
        "verticalAlign=top",
        "align=center",
        "html=1",
        "fontSize=11",
        "fontStyle=1",
        "aspect=fixed",
        "shape=mxgraph.aws4.resourceIcon",
        `resIcon=${svc.drawioResIcon}`,
      ].join(";");

      cells.push(
        `        <mxCell id="${id}" value="${labelHtml}" style="${style}" vertex="1" parent="${parentCell}">
          <mxGeometry x="${Math.round(node.position.x + 56)}" y="${Math.round(node.position.y + 8)}" width="64" height="64" as="geometry" />
        </mxCell>`
      );
    }
  }

  edges.forEach((edge, idx) => {
    const src = cellIdMap.get(edge.source);
    const tgt = cellIdMap.get(edge.target);
    if (!src || !tgt) return;

    const isAsync = edge.data?.flowType === "async";
    const stroke = edge.data?.color ?? (isAsync ? "#E7157B" : "#475569");
    const style = [
      "edgeStyle=orthogonalEdgeStyle",
      "rounded=1",
      "orthogonalLoop=1",
      "jettySize=auto",
      "html=1",
      `strokeColor=${stroke}`,
      "strokeWidth=1.5",
      `dashed=${isAsync ? 1 : 0}`,
      "endArrow=block",
      "endFill=1",
      "fontSize=10",
      "labelBackgroundColor=#ffffff",
    ].join(";");

    cells.push(
      `        <mxCell id="e_${idx + 1}" value="${escapeXml(edge.data?.label ?? "")}" style="${style}" edge="1" parent="1" source="${src}" target="${tgt}">
          <mxGeometry relative="1" as="geometry" />
        </mxCell>`
    );
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="ArchiPilot" modified="${new Date().toISOString()}" agent="ArchiPilot AWS Studio" version="24.0.0">
  <diagram name="${escapeXml(projectName)}" id="archipilot-diagram">
    <mxGraphModel dx="1422" dy="762" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="900" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
${cells.join("\n")}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;
}

export function exportToDrawio(
  nodes: ArchNode[],
  edges: ArchEdge[],
  projectName: string
) {
  const xml = generateDrawioXml(nodes, edges, projectName);
  triggerTextDownload(
    xml,
    `${slugifyFilename(projectName)}.drawio`,
    "application/xml;charset=utf-8"
  );
}

export function generateMermaidCode(
  nodes: ArchNode[],
  edges: ArchEdge[]
): string {
  const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_]/g, "_");
  const safeLabel = (text: string) => text.replace(/"/g, "'");

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const childrenByParent = new Map<string | null, ArchNode[]>();

  for (const node of nodes) {
    const p = node.parentId && nodeMap.has(node.parentId) ? node.parentId : null;
    const arr = childrenByParent.get(p) ?? [];
    arr.push(node);
    childrenByParent.set(p, arr);
  }

  const lines: string[] = ["flowchart LR"];

  const emitNode = (node: ArchNode, indent: string) => {
    if (node.type === "awsGroup") {
      const g = node.data as AwsGroupData;
      const title = g.subtitle ? `${g.label} (${g.subtitle})` : g.label;
      lines.push(`${indent}subgraph ${safeId(node.id)}["${safeLabel(title)}"]`);
      const kids = childrenByParent.get(node.id) ?? [];
      for (const kid of kids) {
        emitNode(kid, `${indent}  `);
      }
      lines.push(`${indent}end`);
    } else {
      const s = node.data as AwsNodeData;
      const label = s.subtitle ? `${s.label} (${s.subtitle})` : s.label;
      lines.push(`${indent}${safeId(node.id)}["${safeLabel(label)}"]`);
    }
  };

  for (const rootNode of childrenByParent.get(null) ?? []) {
    emitNode(rootNode, "  ");
  }

  lines.push("");

  for (const edge of edges) {
    if (!nodeMap.has(edge.source) || !nodeMap.has(edge.target)) continue;
    const isAsync = edge.data?.flowType === "async";
    const arrow = isAsync ? "-.->" : "-->";
    const lbl = edge.data?.label ? `|"${safeLabel(edge.data.label)}"|` : "";
    lines.push(`  ${safeId(edge.source)} ${arrow}${lbl} ${safeId(edge.target)}`);
  }

  return lines.join("\n");
}

export function exportToMermaid(
  nodes: ArchNode[],
  edges: ArchEdge[],
  projectName: string
) {
  const code = generateMermaidCode(nodes, edges);
  triggerTextDownload(
    code,
    `${slugifyFilename(projectName)}.mmd`,
    "text/plain;charset=utf-8"
  );
}

export function exportToJson(project: SavedProject) {
  triggerTextDownload(
    JSON.stringify(project, null, 2),
    `${slugifyFilename(project.name)}.archipilot.json`,
    "application/json;charset=utf-8"
  );
}
