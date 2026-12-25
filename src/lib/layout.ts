import ELK, { type ElkExtendedEdge, type ElkNode } from "elkjs/lib/elk.bundled.js";
import type { ArchEdge, ArchNode } from "@/types/architecture";

const elk = new ELK();

const DEFAULT_SERVICE_WIDTH = 180;
const DEFAULT_SERVICE_HEIGHT = 76;

export function sortNodesParentFirst(nodes: ArchNode[]): ArchNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const depthCache = new Map<string, number>();

  const getDepth = (id: string, visited = new Set<string>()): number => {
    if (depthCache.has(id)) return depthCache.get(id)!;
    if (visited.has(id)) return 0;
    visited.add(id);
    const node = byId.get(id);
    if (!node || !node.parentId || !byId.has(node.parentId)) {
      depthCache.set(id, 0);
      return 0;
    }
    const d = 1 + getDepth(node.parentId, visited);
    depthCache.set(id, d);
    return d;
  };

  return [...nodes].sort((a, b) => {
    const da = getDepth(a.id);
    const db = getDepth(b.id);
    if (da !== db) return da - db;
    const ga = a.type === "awsGroup" ? 0 : 1;
    const gb = b.type === "awsGroup" ? 0 : 1;
    return ga - gb;
  });
}

function getAbsoluteCenter(
  node: ArchNode,
  nodeMap: Map<string, ArchNode>
): { cx: number; cy: number } {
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

  const w =
    node.type === "awsGroup"
      ? Number(node.style?.width ?? node.width ?? 280)
      : Number(node.measured?.width ?? DEFAULT_SERVICE_WIDTH);
  const h =
    node.type === "awsGroup"
      ? Number(node.style?.height ?? node.height ?? 180)
      : Number(node.measured?.height ?? DEFAULT_SERVICE_HEIGHT);

  return { cx: x + w / 2, cy: y + h / 2 };
}

export function optimizeEdgeHandles(
  nodes: ArchNode[],
  edges: ArchEdge[]
): ArchEdge[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  return edges.map((edge) => {
    const src = nodeMap.get(edge.source);
    const tgt = nodeMap.get(edge.target);
    if (!src || !tgt) return edge;

    const sc = getAbsoluteCenter(src, nodeMap);
    const tc = getAbsoluteCenter(tgt, nodeMap);
    const dx = tc.cx - sc.cx;
    const dy = tc.cy - sc.cy;

    if (Math.abs(dx) >= Math.abs(dy)) {
      return {
        ...edge,
        sourceHandle: dx >= 0 ? "right" : "left",
        targetHandle: dx >= 0 ? "left" : "right",
      };
    }

    return {
      ...edge,
      sourceHandle: dy >= 0 ? "bottom" : "top",
      targetHandle: dy >= 0 ? "top" : "bottom",
    };
  });
}

function buildRootGraph(
  nodes: ArchNode[],
  edges: ArchEdge[],
  hierarchyHandling: "INCLUDE_CHILDREN" | "SEPARATE_CHILDREN"
): ElkNode {
  const nodeMap = new Map<string, ArchNode>(nodes.map((n) => [n.id, n]));
  const childrenByParent = new Map<string | null, ArchNode[]>();

  for (const node of nodes) {
    const parentKey =
      node.parentId && nodeMap.has(node.parentId) ? node.parentId : null;
    const arr = childrenByParent.get(parentKey) ?? [];
    arr.push(node);
    childrenByParent.set(parentKey, arr);
  }

  const buildElkNode = (node: ArchNode): ElkNode => {
    const kids = childrenByParent.get(node.id) ?? [];
    if (node.type === "awsGroup") {
      const emptySize =
        kids.length === 0
          ? {
              width: Number(node.style?.width ?? node.width ?? 280),
              height: Number(node.style?.height ?? node.height ?? 200),
            }
          : {};
      return {
        id: node.id,
        ...emptySize,
        layoutOptions: {
          "elk.algorithm": "layered",
          "elk.direction": "RIGHT",
          "elk.padding": "[top=56,left=28,bottom=28,right=28]",
          "elk.spacing.nodeNode": "34",
          "elk.layered.spacing.nodeNodeBetweenLayers": "60",
        },
        children: kids.map(buildElkNode),
      };
    }

    return {
      id: node.id,
      width: node.measured?.width ?? DEFAULT_SERVICE_WIDTH,
      height: node.measured?.height ?? DEFAULT_SERVICE_HEIGHT,
    };
  };

  const rootKids = childrenByParent.get(null) ?? [];
  const elkEdges: ElkExtendedEdge[] = edges
    .filter((e) => nodeMap.has(e.source) && nodeMap.has(e.target))
    .map((e) => ({
      id: e.id,
      sources: [e.source],
      targets: [e.target],
    }));

  return {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.hierarchyHandling": hierarchyHandling,
      "elk.spacing.nodeNode": "42",
      "elk.layered.spacing.nodeNodeBetweenLayers": "72",
      "elk.edgeRouting": "ORTHOGONAL",
    },
    children: rootKids.map(buildElkNode),
    edges: elkEdges,
  };
}

export async function runAutoLayout(
  nodes: ArchNode[],
  edges: ArchEdge[]
): Promise<{ nodes: ArchNode[]; edges: ArchEdge[] }> {
  if (nodes.length === 0) return { nodes, edges };

  let laidOut: ElkNode;
  try {
    laidOut = await elk.layout(
      buildRootGraph(nodes, edges, "INCLUDE_CHILDREN")
    );
  } catch (primaryErr) {
    console.warn(
      "ELK INCLUDE_CHILDREN failed, falling back to SEPARATE_CHILDREN:",
      primaryErr
    );
    laidOut = await elk.layout(
      buildRootGraph(nodes, edges, "SEPARATE_CHILDREN")
    );
  }

  const positionMap = new Map<
    string,
    { x: number; y: number; width?: number; height?: number }
  >();

  const extractPositions = (elkNode: ElkNode) => {
    if (elkNode.id !== "root") {
      positionMap.set(elkNode.id, {
        x: Math.round(elkNode.x ?? 0),
        y: Math.round(elkNode.y ?? 0),
        width: elkNode.width ? Math.round(elkNode.width) : undefined,
        height: elkNode.height ? Math.round(elkNode.height) : undefined,
      });
    }
    if (elkNode.children) {
      for (const child of elkNode.children) {
        extractPositions(child);
      }
    }
  };

  extractPositions(laidOut);

  const updatedNodes = sortNodesParentFirst(
    nodes.map((node) => {
      const pos = positionMap.get(node.id);
      if (!pos) return node;

      if (node.type === "awsGroup") {
        const nextW = Math.max(pos.width ?? 260, 220);
        const nextH = Math.max(pos.height ?? 180, 150);
        return {
          ...node,
          position: { x: pos.x, y: pos.y },
          width: nextW,
          height: nextH,
          style: {
            ...node.style,
            width: nextW,
            height: nextH,
          },
        };
      }

      return {
        ...node,
        position: { x: pos.x, y: pos.y },
      };
    })
  );

  const updatedEdges = optimizeEdgeHandles(updatedNodes, edges);

  return { nodes: updatedNodes, edges: updatedEdges };
}
