import { MarkerType } from "@xyflow/react";
import type {
  ArchEdge,
  ArchNode,
  AwsGroupData,
  AwsNodeData,
} from "@/types/architecture";
import type { PlacementZone, SmartAddonDef } from "@/data/smartAddons";
import { sortNodesParentFirst } from "@/lib/layout";

const NODE_W = 180;
const NODE_H = 76;
const GAP_X = 34;
const GAP_Y = 28;
const GROUP_PAD_TOP = 54;
const GROUP_PAD_SIDE = 24;
const GROUP_PAD_BOTTOM = 24;

const COMPUTE_SERVICES = new Set([
  "aws.ecs_fargate",
  "aws.eks",
  "aws.lambda",
  "aws.apprunner",
  "aws.ec2",
  "aws.batch",
]);

const ENTRY_SERVICES = new Set(["aws.apigateway", "aws.alb", "aws.nlb"]);
const EDGE_SERVICES = new Set(["aws.cloudfront", "aws.route53"]);

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SmartAddResult {
  nodes: ArchNode[];
  edges: ArchEdge[];
  addedNodeId: string;
  placementLabel: string;
  connectedLabels: string[];
}

export interface SmartRemoveResult {
  nodes: ArchNode[];
  edges: ArchEdge[];
  removedNodeLabel: string | null;
}

function getNodeSize(node: ArchNode): { w: number; h: number } {
  if (node.type === "awsGroup") {
    return {
      w: Number(node.measured?.width ?? node.style?.width ?? 320),
      h: Number(node.measured?.height ?? node.style?.height ?? 220),
    };
  }
  return {
    w: Number(node.measured?.width ?? NODE_W),
    h: Number(node.measured?.height ?? NODE_H),
  };
}

function getAbsoluteRect(node: ArchNode, nodeMap: Map<string, ArchNode>): Rect {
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

  const { w, h } = getNodeSize(node);
  return { x, y, w, h };
}

function rectsOverlap(a: Rect, b: Rect, margin = 12): boolean {
  return !(
    a.x + a.w + margin <= b.x ||
    b.x + b.w + margin <= a.x ||
    a.y + a.h + margin <= b.y ||
    b.y + b.h + margin <= a.y
  );
}

function chooseHandles(
  src: Rect,
  tgt: Rect
): {
  sourceHandle: "right" | "left" | "top" | "bottom";
  targetHandle: "left" | "right" | "bottom" | "top";
} {
  const dx = tgt.x + tgt.w / 2 - (src.x + src.w / 2);
  const dy = tgt.y + tgt.h / 2 - (src.y + src.h / 2);

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceHandle: "right", targetHandle: "left" }
      : { sourceHandle: "left", targetHandle: "right" };
  }
  return dy >= 0
    ? { sourceHandle: "bottom", targetHandle: "top" }
    : { sourceHandle: "top", targetHandle: "bottom" };
}

function pickTargetContainer(
  nodes: ArchNode[],
  zone: PlacementZone
): ArchNode | null {
  const groups = nodes.filter((n) => n.type === "awsGroup");
  if (groups.length === 0) return null;

  const byKind = (kind: AwsGroupData["groupKind"]) =>
    groups.filter((g) => (g.data as AwsGroupData).groupKind === kind);

  const privateSubnets = byKind("private_subnet");
  const publicSubnets = byKind("public_subnet");
  const vpcs = byKind("vpc");
  const clouds = byKind("aws_cloud");

  switch (zone) {
    case "private_data": {
      const dataSub = privateSubnets.find((g) =>
        /data|db|cache|storage/i.test((g.data as AwsGroupData).label)
      );
      return (
        dataSub ??
        privateSubnets[privateSubnets.length - 1] ??
        vpcs[0] ??
        clouds[0] ??
        null
      );
    }
    case "private_app": {
      const appSub = privateSubnets.find((g) =>
        /app|compute|eks|api|worker/i.test((g.data as AwsGroupData).label)
      );
      return appSub ?? privateSubnets[0] ?? vpcs[0] ?? clouds[0] ?? null;
    }
    case "public_subnet": {
      return publicSubnets[0] ?? vpcs[0] ?? null;
    }
    case "edge_left": {
      return null;
    }
    case "managed_left":
    case "managed_right":
    case "managed_bottom": {
      // If architecture uses an AWS Cloud wrapper without VPC (e.g. Serverless / MVP), nest neatly inside it
      if (clouds.length > 0 && vpcs.length === 0) {
        return clouds[0];
      }
      return null;
    }
  }
}

export function expandAncestorGroups(
  nodes: ArchNode[],
  childId: string
): ArchNode[] {
  const working = nodes.map((n) => ({
    ...n,
    style: n.style ? { ...n.style } : undefined,
  }));
  const byId = new Map(working.map((n) => [n.id, n]));

  let curr = byId.get(childId);
  const visited = new Set<string>();

  while (curr && curr.parentId && byId.has(curr.parentId) && !visited.has(curr.parentId)) {
    visited.add(curr.parentId);
    const parent = byId.get(curr.parentId)!;
    const childSize = getNodeSize(curr);
    const parentSize = getNodeSize(parent);

    const neededW = Math.round(curr.position.x + childSize.w + GROUP_PAD_SIDE);
    const neededH = Math.round(curr.position.y + childSize.h + GROUP_PAD_BOTTOM);

    if (neededW > parentSize.w || neededH > parentSize.h) {
      parent.style = {
        ...parent.style,
        width: Math.max(parentSize.w, neededW),
        height: Math.max(parentSize.h, neededH),
      };
    }

    curr = parent;
  }

  return working;
}

function computePositionInContainer(
  container: ArchNode,
  nodes: ArchNode[],
  zone: PlacementZone
): { x: number; y: number } {
  const siblings = nodes.filter((n) => n.parentId === container.id);
  const containerSize = getNodeSize(container);

  if (siblings.length === 0) {
    return { x: GROUP_PAD_SIDE, y: GROUP_PAD_TOP };
  }

  const siblingRects: Rect[] = siblings.map((s) => {
    const sz = getNodeSize(s);
    return { x: s.position.x, y: s.position.y, w: sz.w, h: sz.h };
  });

  // For wide AWS Cloud containers, bias horizontally based on zone
  const isWideCloud =
    (container.data as AwsGroupData).groupKind === "aws_cloud" &&
    containerSize.w >= 540;

  let startX = GROUP_PAD_SIDE;
  let startY = GROUP_PAD_TOP;

  if (isWideCloud) {
    if (zone === "managed_right" || zone === "private_data") {
      const maxX = Math.max(...siblingRects.map((r) => r.x));
      startX = Math.max(GROUP_PAD_SIDE, maxX);
      startY = Math.max(...siblingRects.filter((r) => Math.abs(r.x - maxX) < 120).map((r) => r.y + r.h)) + GAP_Y;
    } else if (zone === "managed_left") {
      const minX = Math.min(...siblingRects.map((r) => r.x));
      startX = minX;
      startY = Math.max(...siblingRects.filter((r) => Math.abs(r.x - minX) < 120).map((r) => r.y + r.h)) + GAP_Y;
    } else {
      startX = GROUP_PAD_SIDE + 20;
      startY = Math.max(...siblingRects.map((r) => r.y + r.h)) + GAP_Y;
    }
  } else {
    // Standard Subnet / VPC: stack cleanly below existing siblings in the same column
    const serviceSiblings = siblings.filter((s) => s.type === "awsService");
    if (serviceSiblings.length > 0) {
      const firstX = Math.min(...serviceSiblings.map((s) => s.position.x));
      const maxBottom = Math.max(
        ...serviceSiblings.map((s) => s.position.y + getNodeSize(s).h)
      );
      startX = firstX;
      startY = maxBottom + GAP_Y;
    } else {
      // Container has nested sub-groups only (e.g. VPC with Subnets): place to the right of them
      const maxRight = Math.max(...siblingRects.map((r) => r.x + r.w));
      startX = maxRight + GAP_X;
      startY = GROUP_PAD_TOP + 24;
    }
  }

  let candidate: Rect = {
    x: Math.round(startX),
    y: Math.round(startY),
    w: NODE_W,
    h: NODE_H,
  };

  for (let i = 0; i < 12; i++) {
    if (!siblingRects.some((r) => rectsOverlap(candidate, r, 14))) {
      return { x: candidate.x, y: candidate.y };
    }
    candidate = { ...candidate, y: candidate.y + NODE_H + GAP_Y };
  }

  return { x: candidate.x, y: candidate.y };
}

function computeTopLevelPosition(
  nodes: ArchNode[],
  zone: PlacementZone
): { x: number; y: number } {
  if (nodes.length === 0) {
    return { x: 200, y: 180 };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const allRects = nodes.map((n) => getAbsoluteRect(n, nodeMap));
  const minX = Math.min(...allRects.map((r) => r.x));
  const minY = Math.min(...allRects.map((r) => r.y));
  const maxX = Math.max(...allRects.map((r) => r.x + r.w));
  const maxY = Math.max(...allRects.map((r) => r.y + r.h));

  // Reference anchors
  const edgeAnchor = nodes.find(
    (n) =>
      n.type === "awsService" &&
      EDGE_SERVICES.has((n.data as AwsNodeData).serviceId)
  );
  const userAnchor = nodes.find(
    (n) =>
      n.type === "awsService" && (n.data as AwsNodeData).serviceId === "ext.users"
  );

  let startX = maxX + 54;
  let startY = minY + 40;
  let stepX = 0;
  let stepY = NODE_H + GAP_Y;

  if (zone === "edge_left") {
    if (edgeAnchor) {
      const r = getAbsoluteRect(edgeAnchor, nodeMap);
      startX = r.x;
      startY = r.y + r.h + GAP_Y;
    } else if (userAnchor) {
      const r = getAbsoluteRect(userAnchor, nodeMap);
      startX = r.x + r.w + 48;
      startY = r.y;
    } else {
      startX = Math.max(20, minX - NODE_W - 48);
      startY = minY + 60;
    }
  } else if (zone === "managed_left") {
    if (edgeAnchor) {
      const r = getAbsoluteRect(edgeAnchor, nodeMap);
      startX = r.x;
      startY = r.y + r.h + GAP_Y;
    } else if (userAnchor) {
      const r = getAbsoluteRect(userAnchor, nodeMap);
      startX = r.x;
      startY = r.y + r.h + GAP_Y + 12;
    } else {
      startX = minX;
      startY = maxY + 40;
    }
  } else if (zone === "managed_bottom") {
    const vpcNode = nodes.find(
      (n) => n.type === "awsGroup" && (n.data as AwsGroupData).groupKind === "vpc"
    );
    startX = vpcNode ? getAbsoluteRect(vpcNode, nodeMap).x + 20 : minX + 180;
    startY = maxY + 40;
    stepX = NODE_W + GAP_X;
    stepY = 0;
  } else {
    // managed_right / private_data / private_app fallback
    startX = maxX + 54;
    startY = minY + 60;
  }

  let candidate: Rect = {
    x: Math.round(startX),
    y: Math.round(startY),
    w: NODE_W,
    h: NODE_H,
  };

  for (let i = 0; i < 16; i++) {
    if (!allRects.some((r) => rectsOverlap(candidate, r, 16))) {
      return { x: candidate.x, y: candidate.y };
    }
    candidate = {
      ...candidate,
      x: candidate.x + stepX,
      y: candidate.y + stepY,
    };
  }

  return { x: candidate.x, y: candidate.y };
}

function makeEdge(
  source: ArchNode,
  target: ArchNode,
  nodeMap: Map<string, ArchNode>,
  opts: {
    label: string;
    flowType: "sync" | "async";
    color?: string;
  }
): ArchEdge {
  const srcRect = getAbsoluteRect(source, nodeMap);
  const tgtRect = getAbsoluteRect(target, nodeMap);
  const { sourceHandle, targetHandle } = chooseHandles(srcRect, tgtRect);
  const color = opts.color ?? (opts.flowType === "async" ? "#E7157B" : "#475569");

  return {
    id: `e-smart-${Math.random().toString(36).slice(2, 9)}`,
    source: source.id,
    target: target.id,
    sourceHandle,
    targetHandle,
    type: "archEdge",
    animated: opts.flowType === "async",
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color,
      width: 16,
      height: 16,
    },
    data: {
      label: opts.label,
      flowType: opts.flowType,
      color,
    },
  };
}

function pickPrimaryComputes(nodes: ArchNode[], maxCount = 2): ArchNode[] {
  const computes = nodes.filter(
    (n) =>
      n.type === "awsService" &&
      COMPUTE_SERVICES.has((n.data as AwsNodeData).serviceId)
  );
  if (computes.length <= maxCount) return computes;

  // Prefer nodes marked with a badge or API/Core/App in their label
  const scored = [...computes].sort((a, b) => {
    const da = a.data as AwsNodeData;
    const db = b.data as AwsNodeData;
    const scoreA =
      (da.badge ? 2 : 0) + (/api|core|app|order|web/i.test(da.label) ? 1 : 0);
    const scoreB =
      (db.badge ? 2 : 0) + (/api|core|app|order|web/i.test(db.label) ? 1 : 0);
    return scoreB - scoreA;
  });

  return scored.slice(0, maxCount);
}

export function applySmartAddonToGraph(
  nodes: ArchNode[],
  edges: ArchEdge[],
  addon: SmartAddonDef
): SmartAddResult {
  const existingSameCount = nodes.filter(
    (n) =>
      n.type === "awsService" &&
      (n.data as AwsNodeData).serviceId === addon.serviceId
  ).length;

  const container = pickTargetContainer(nodes, addon.placement);
  const position = container
    ? computePositionInContainer(container, nodes, addon.placement)
    : computeTopLevelPosition(nodes, addon.placement);

  const addedNodeId = `svc-addon-${Math.random().toString(36).slice(2, 8)}`;
  const displayLabel =
    existingSameCount > 0
      ? `${addon.label} #${existingSameCount + 1}`
      : addon.label;

  const newNode: ArchNode = {
    id: addedNodeId,
    type: "awsService",
    position,
    ...(container ? { parentId: container.id } : {}),
    selected: true,
    data: {
      serviceId: addon.serviceId,
      label: displayLabel,
      subtitle: addon.defaultSubtitle,
      description: addon.defaultDescription,
    },
  };

  let nextNodes: ArchNode[] = [
    ...nodes.map((n) => ({ ...n, selected: false })),
    newNode,
  ];

  if (container) {
    nextNodes = expandAncestorGroups(nextNodes, addedNodeId);
  }
  nextNodes = sortNodesParentFirst(nextNodes);

  const nodeMap = new Map(nextNodes.map((n) => [n.id, n]));
  const placedNewNode = nodeMap.get(addedNodeId)!;
  const newEdges: ArchEdge[] = [];
  const connectedLabels: string[] = [];

  const serviceNodes = nodes.filter((n) => n.type === "awsService");
  const primaryComputes = pickPrimaryComputes(nodes, 2);
  const entries = serviceNodes.filter((n) =>
    ENTRY_SERVICES.has((n.data as AwsNodeData).serviceId)
  );
  const cloudFront = serviceNodes.find(
    (n) => (n.data as AwsNodeData).serviceId === "aws.cloudfront"
  );
  const users = serviceNodes.find(
    (n) => (n.data as AwsNodeData).serviceId === "ext.users"
  );

  const addConn = (
    src: ArchNode,
    tgt: ArchNode,
    label: string,
    flowType: "sync" | "async",
    color?: string
  ) => {
    newEdges.push(makeEdge(src, tgt, nodeMap, { label, flowType, color }));
    const other = src.id === addedNodeId ? tgt : src;
    const otherLabel = (other.data as AwsNodeData).label;
    if (!connectedLabels.includes(otherLabel)) {
      connectedLabels.push(otherLabel);
    }
  };

  switch (addon.wiring) {
    case "compute_to_self": {
      const targets =
        primaryComputes.length > 0 ? primaryComputes : entries.slice(0, 1);
      for (const src of targets) {
        addConn(src, placedNewNode, addon.edgeLabel, "sync", addon.edgeColor);
      }
      break;
    }
    case "compute_to_self_async": {
      const targets =
        primaryComputes.length > 0 ? primaryComputes : entries.slice(0, 1);
      for (const src of targets) {
        addConn(src, placedNewNode, addon.edgeLabel, "async", addon.edgeColor);
      }
      break;
    }
    case "s3_hybrid": {
      if (cloudFront) {
        addConn(cloudFront, placedNewNode, "Static", "sync");
      }
      if (primaryComputes.length > 0) {
        addConn(primaryComputes[0], placedNewNode, "Upload", "sync");
      } else if (!cloudFront && entries.length > 0) {
        addConn(entries[0], placedNewNode, "Upload", "sync");
      }
      break;
    }
    case "waf_to_edge": {
      const edgeTarget = cloudFront ?? entries[0] ?? primaryComputes[0];
      if (edgeTarget) {
        addConn(
          placedNewNode,
          edgeTarget,
          addon.edgeLabel,
          "sync",
          addon.edgeColor ?? "#DD344C"
        );
      }
      break;
    }
    case "cognito_auth": {
      if (users) {
        addConn(users, placedNewNode, "Sign In", "sync", "#DD344C");
      }
      const authCaller = entries[0] ?? primaryComputes[0];
      if (authCaller) {
        addConn(authCaller, placedNewNode, "Verify JWT", "sync", "#DD344C");
      }
      break;
    }
    case "nat_outbound": {
      if (primaryComputes.length > 0) {
        addConn(
          primaryComputes[0],
          placedNewNode,
          addon.edgeLabel,
          "sync",
          addon.edgeColor ?? "#8C4FFF"
        );
      }
      break;
    }
  }

  return {
    nodes: nextNodes,
    edges: [...edges, ...newEdges],
    addedNodeId,
    placementLabel: container
      ? (container.data as AwsGroupData).label
      : "캔버스",
    connectedLabels,
  };
}

export function removeLatestServiceFromGraph(
  nodes: ArchNode[],
  edges: ArchEdge[],
  serviceId: string
): SmartRemoveResult {
  // Prefer removing the most recently added node matching this serviceId (addon nodes first, then last occurrence)
  const matches = nodes.filter(
    (n) =>
      n.type === "awsService" && (n.data as AwsNodeData).serviceId === serviceId
  );

  if (matches.length === 0) {
    return { nodes, edges, removedNodeLabel: null };
  }

  const addonMatches = matches.filter((n) => n.id.startsWith("svc-addon-"));
  const target =
    addonMatches.length > 0
      ? addonMatches[addonMatches.length - 1]
      : matches[matches.length - 1];

  const removedNodeLabel = (target.data as AwsNodeData).label;
  const nextNodes = nodes.filter((n) => n.id !== target.id);
  const nextEdges = edges.filter(
    (e) => e.source !== target.id && e.target !== target.id
  );

  return {
    nodes: sortNodesParentFirst(nextNodes),
    edges: nextEdges,
    removedNodeLabel,
  };
}
