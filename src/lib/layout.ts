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
    // Groups before non-groups at the same depth
    const ga = a.type === "awsGroup" ? 0 : 1;
    const gb = b.type === "awsGroup" ? 0 : 1;
    return ga - gb;
  });
}

export async function runAutoLayout(
  nodes: ArchNode[],
  edges: ArchEdge[]
): Promise<ArchNode[]> {
  if (nodes.length === 0) return nodes;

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
      return {
        id: node.id,
        width:
          kids.length === 0
            ? Number(node.style?.width ?? 280)
            : undefined,
        height:
          kids.length === 0
            ? Number(node.style?.height ?? 200)
            : undefined,
        layoutOptions: {
          "elk.padding": "[top=56,left=28,bottom=28,right=28]",
          "elk.spacing.nodeNode": "36",
          "elk.layered.spacing.nodeNodeBetweenLayers": "64",
          "elk.direction": "RIGHT",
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

  const rootGraph: ElkNode = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.spacing.nodeNode": "44",
      "elk.layered.spacing.nodeNodeBetweenLayers": "76",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
    },
    children: rootKids.map(buildElkNode),
    edges: elkEdges,
  };

  const laidOut = await elk.layout(rootGraph);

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

  const updated = nodes.map((node) => {
    const pos = positionMap.get(node.id);
    if (!pos) return node;

    if (node.type === "awsGroup") {
      return {
        ...node,
        position: { x: pos.x, y: pos.y },
        style: {
          ...node.style,
          width: Math.max(pos.width ?? 260, 220),
          height: Math.max(pos.height ?? 180, 150),
        },
      };
    }

    return {
      ...node,
      position: { x: pos.x, y: pos.y },
    };
  });

  return sortNodesParentFirst(updated);
}
