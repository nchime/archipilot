"use client";

import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  MarkerType,
  type Connection,
  type EdgeChange,
  type NodeChange,
} from "@xyflow/react";
import type {
  ArchEdge,
  ArchEdgeData,
  ArchNode,
  ArchitecturePreset,
  AwsGroupData,
  AwsNodeData,
  SavedProject,
} from "@/types/architecture";
import { getAwsService } from "@/data/awsCatalog";
import { ARCHITECTURE_PRESETS } from "@/data/presets";
import { runAutoLayout, sortNodesParentFirst } from "@/lib/layout";

const STORAGE_KEY = "archipilot_saved_projects_v1";

interface Snapshot {
  nodes: ArchNode[];
  edges: ArchEdge[];
}

interface ArchState {
  // Navigation view
  view: "gallery" | "editor";

  // Active project metadata
  projectId: string;
  projectName: string;
  projectDescription: string;
  presetId?: string;
  estimatedCost: string;
  lastSavedAt?: string;

  // Graph state
  nodes: ArchNode[];
  edges: ArchEdge[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;

  // History
  past: Snapshot[];
  future: Snapshot[];

  // Saved library
  savedProjects: SavedProject[];
  isLayouting: boolean;

  // Actions
  setView: (view: "gallery" | "editor") => void;
  setProjectMeta: (patch: {
    projectName?: string;
    projectDescription?: string;
    estimatedCost?: string;
  }) => void;

  loadPreset: (preset: ArchitecturePreset) => void;
  loadBlankCanvas: () => void;
  loadSavedProject: (project: SavedProject) => void;
  importProjectJson: (project: SavedProject) => void;
  resetToPreset: () => void;

  onNodesChange: (changes: NodeChange<ArchNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<ArchEdge>[]) => void;
  onConnect: (connection: Connection) => void;

  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;

  addNodeFromCatalog: (
    serviceId: string,
    position: { x: number; y: number },
    parentId?: string
  ) => void;
  updateNodeData: (
    nodeId: string,
    patch: Partial<AwsNodeData & AwsGroupData>
  ) => void;
  reparentNode: (nodeId: string, newParentId: string | null) => void;
  duplicateNode: (nodeId: string) => void;
  deleteNode: (nodeId: string) => void;

  updateEdgeData: (edgeId: string, patch: Partial<ArchEdgeData>) => void;
  reverseEdge: (edgeId: string) => void;
  deleteEdge: (edgeId: string) => void;

  applyAutoLayout: () => Promise<void>;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  hydrateSavedProjects: () => void;
  saveCurrentProject: () => SavedProject;
  deleteSavedProject: (id: string) => void;
}

function cloneGraph(nodes: ArchNode[], edges: ArchEdge[]): Snapshot {
  return {
    nodes: JSON.parse(JSON.stringify(nodes)),
    edges: JSON.parse(JSON.stringify(edges)),
  };
}

function getAbsolutePosition(
  node: ArchNode,
  nodeMap: Map<string, ArchNode>
): { x: number; y: number } {
  let x = node.position.x;
  let y = node.position.y;
  let currParentId = node.parentId;
  const visited = new Set<string>([node.id]);

  while (currParentId && nodeMap.has(currParentId) && !visited.has(currParentId)) {
    visited.add(currParentId);
    const parent = nodeMap.get(currParentId)!;
    x += parent.position.x;
    y += parent.position.y;
    currParentId = parent.parentId;
  }

  return { x, y };
}

function createId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useArchStore = create<ArchState>((set, get) => ({
  view: "gallery",
  projectId: createId("proj"),
  projectName: "새 AWS 아키텍처",
  projectDescription: "",
  presetId: undefined,
  estimatedCost: "$100 ~ $300 / 월",
  lastSavedAt: undefined,

  nodes: [],
  edges: [],
  selectedNodeId: null,
  selectedEdgeId: null,

  past: [],
  future: [],

  savedProjects: [],
  isLayouting: false,

  setView: (view) => set({ view }),

  setProjectMeta: (patch) =>
    set((state) => ({
      projectName: patch.projectName ?? state.projectName,
      projectDescription: patch.projectDescription ?? state.projectDescription,
      estimatedCost: patch.estimatedCost ?? state.estimatedCost,
    })),

  loadPreset: (preset) => {
    const cloned = cloneGraph(preset.nodes, preset.edges);
    set({
      view: "editor",
      projectId: createId("proj"),
      projectName: preset.name,
      projectDescription: preset.description,
      presetId: preset.id,
      estimatedCost: preset.estimatedCost,
      lastSavedAt: undefined,
      nodes: sortNodesParentFirst(cloned.nodes),
      edges: cloned.edges,
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
    });
  },

  loadBlankCanvas: () => {
    set({
      view: "editor",
      projectId: createId("proj"),
      projectName: "커스텀 AWS 아키텍처",
      projectDescription: "빈 캔버스에서 직접 구성하는 AWS 아키텍처",
      presetId: undefined,
      estimatedCost: "직접 산정",
      lastSavedAt: undefined,
      nodes: [
        {
          id: "vpc-init",
          type: "awsGroup",
          position: { x: 260, y: 80 },
          style: { width: 580, height: 360 },
          data: {
            serviceId: "group.vpc",
            groupKind: "vpc",
            label: "Main VPC",
            subtitle: "10.0.0.0/16 · ap-northeast-2",
          },
        },
        {
          id: "users-init",
          type: "awsService",
          position: { x: 30, y: 210 },
          data: {
            serviceId: "ext.users",
            label: "Users / Client",
            subtitle: "Web / Mobile",
          },
        },
      ],
      edges: [],
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
    });
  },

  loadSavedProject: (project) => {
    const cloned = cloneGraph(project.nodes, project.edges);
    set({
      view: "editor",
      projectId: project.id,
      projectName: project.name,
      projectDescription: project.description,
      presetId: project.presetId,
      estimatedCost: project.estimatedCost ?? "직접 산정",
      lastSavedAt: project.updatedAt,
      nodes: sortNodesParentFirst(cloned.nodes),
      edges: cloned.edges,
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
    });
  },

  importProjectJson: (project) => {
    const cloned = cloneGraph(project.nodes ?? [], project.edges ?? []);
    set({
      view: "editor",
      projectId: project.id || createId("proj"),
      projectName: project.name || "가져온 AWS 아키텍처",
      projectDescription: project.description || "",
      presetId: project.presetId,
      estimatedCost: project.estimatedCost ?? "직접 산정",
      nodes: sortNodesParentFirst(cloned.nodes),
      edges: cloned.edges,
      selectedNodeId: null,
      selectedEdgeId: null,
      past: [],
      future: [],
    });
  },

  resetToPreset: () => {
    const { presetId, nodes, edges, past } = get();
    if (!presetId) return;
    const preset = ARCHITECTURE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const cloned = cloneGraph(preset.nodes, preset.edges);
    set({
      past: [...past.slice(-24), cloneGraph(nodes, edges)],
      future: [],
      nodes: sortNodesParentFirst(cloned.nodes),
      edges: cloned.edges,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
  },

  pushHistory: () => {
    const { nodes, edges, past } = get();
    set({
      past: [...past.slice(-29), cloneGraph(nodes, edges)],
      future: [],
    });
  },

  onNodesChange: (changes) => {
    const hasRemove = changes.some((c) => c.type === "remove");
    if (hasRemove) {
      get().pushHistory();
    }
    set((state) => {
      const nextNodes = applyNodeChanges(changes, state.nodes);
      const selected = nextNodes.find((n) => n.selected);
      return {
        nodes: sortNodesParentFirst(nextNodes),
        selectedNodeId: selected
          ? selected.id
          : state.selectedNodeId &&
              nextNodes.some((n) => n.id === state.selectedNodeId)
            ? state.selectedNodeId
            : null,
      };
    });
  },

  onEdgesChange: (changes) => {
    const hasRemove = changes.some((c) => c.type === "remove");
    if (hasRemove) {
      get().pushHistory();
    }
    set((state) => {
      const nextEdges = applyEdgeChanges(changes, state.edges);
      return {
        edges: nextEdges,
        selectedEdgeId:
          state.selectedEdgeId &&
          nextEdges.some((e) => e.id === state.selectedEdgeId)
            ? state.selectedEdgeId
            : null,
      };
    });
  },

  onConnect: (connection) => {
    get().pushHistory();
    const color = "#475569";
    const newEdge: ArchEdge = {
      id: createId("e"),
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? "right",
      targetHandle: connection.targetHandle ?? "left",
      type: "archEdge",
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color,
        width: 16,
        height: 16,
      },
      data: {
        label: "HTTPS",
        flowType: "sync",
        color,
      },
    };
    set((state) => ({
      edges: addEdge(newEdge, state.edges),
      selectedEdgeId: newEdge.id,
      selectedNodeId: null,
    }));
  },

  selectNode: (id) =>
    set({
      selectedNodeId: id,
      selectedEdgeId: id ? null : get().selectedEdgeId,
    }),

  selectEdge: (id) =>
    set({
      selectedEdgeId: id,
      selectedNodeId: id ? null : get().selectedNodeId,
    }),

  addNodeFromCatalog: (serviceId, position, parentId) => {
    get().pushHistory();
    const svc = getAwsService(serviceId);
    const id = createId(svc.isGroup ? "grp" : "svc");

    const newNode: ArchNode = svc.isGroup
      ? {
          id,
          type: "awsGroup",
          position,
          style: { width: 320, height: 220 },
          ...(parentId ? { parentId } : {}),
          data: {
            serviceId: svc.id,
            groupKind: svc.groupKind ?? "vpc",
            label: svc.name,
            subtitle: svc.defaultSpec,
            description: svc.description,
          },
        }
      : {
          id,
          type: "awsService",
          position,
          ...(parentId ? { parentId } : {}),
          data: {
            serviceId: svc.id,
            label: svc.shortName,
            subtitle: svc.defaultSpec,
            description: svc.description,
          },
        };

    set((state) => ({
      nodes: sortNodesParentFirst([
        ...state.nodes.map((n) => ({ ...n, selected: false })),
        { ...newNode, selected: true },
      ]),
      selectedNodeId: id,
      selectedEdgeId: null,
    }));
  },

  updateNodeData: (nodeId, patch) => {
    get().pushHistory();
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              data: {
                ...n.data,
                ...patch,
              },
            }
          : n
      ),
    }));
  },

  reparentNode: (nodeId, newParentId) => {
    const { nodes } = get();
    if (nodeId === newParentId) return;
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const targetNode = nodeMap.get(nodeId);
    if (!targetNode) return;

    // Prevent circular parenting
    let checkId = newParentId;
    while (checkId) {
      if (checkId === nodeId) return;
      checkId = nodeMap.get(checkId)?.parentId ?? null;
    }

    get().pushHistory();
    const absPos = getAbsolutePosition(targetNode, nodeMap);
    let nextPos = absPos;

    if (newParentId && nodeMap.has(newParentId)) {
      const newParentAbs = getAbsolutePosition(
        nodeMap.get(newParentId)!,
        nodeMap
      );
      nextPos = {
        x: Math.max(20, Math.round(absPos.x - newParentAbs.x)),
        y: Math.max(52, Math.round(absPos.y - newParentAbs.y)),
      };
    }

    const updated = nodes.map((n) => {
      if (n.id !== nodeId) return n;
      const copy = { ...n, position: nextPos };
      if (newParentId) {
        copy.parentId = newParentId;
      } else {
        delete copy.parentId;
      }
      return copy;
    });

    set({ nodes: sortNodesParentFirst(updated) });
  },

  duplicateNode: (nodeId) => {
    const { nodes } = get();
    const orig = nodes.find((n) => n.id === nodeId);
    if (!orig) return;
    get().pushHistory();
    const newId = createId(orig.type === "awsGroup" ? "grp" : "svc");
    const copy: ArchNode = {
      ...JSON.parse(JSON.stringify(orig)),
      id: newId,
      position: {
        x: orig.position.x + 36,
        y: orig.position.y + 36,
      },
      selected: true,
    };
    set((state) => ({
      nodes: sortNodesParentFirst([
        ...state.nodes.map((n) => ({ ...n, selected: false })),
        copy,
      ]),
      selectedNodeId: newId,
      selectedEdgeId: null,
    }));
  },

  deleteNode: (nodeId) => {
    const { nodes, edges } = get();
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const target = nodeMap.get(nodeId);
    if (!target) return;

    get().pushHistory();
    const parentAbs = getAbsolutePosition(target, nodeMap);

    // Safely detach children of a deleted group instead of dropping them
    const nextNodes = nodes
      .filter((n) => n.id !== nodeId)
      .map((n) => {
        if (n.parentId === nodeId) {
          const detached: ArchNode = {
            ...n,
            position: {
              x: n.position.x + parentAbs.x,
              y: n.position.y + parentAbs.y,
            },
          };
          delete detached.parentId;
          return detached;
        }
        return n;
      });

    const nextEdges = edges.filter(
      (e) => e.source !== nodeId && e.target !== nodeId
    );

    set({
      nodes: sortNodesParentFirst(nextNodes),
      edges: nextEdges,
      selectedNodeId: null,
    });
  },

  updateEdgeData: (edgeId, patch) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.map((e) => {
        if (e.id !== edgeId) return e;
        const nextFlowType = patch.flowType ?? e.data?.flowType ?? "sync";
        const nextColor =
          patch.color ??
          e.data?.color ??
          (nextFlowType === "async" ? "#E7157B" : "#475569");
        return {
          ...e,
          animated: nextFlowType === "async",
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: nextColor,
            width: 16,
            height: 16,
          },
          data: {
            ...e.data,
            ...patch,
            flowType: nextFlowType,
            color: nextColor,
          },
        };
      }),
    }));
  },

  reverseEdge: (edgeId) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.map((e) => {
        if (e.id !== edgeId) return e;
        return {
          ...e,
          source: e.target,
          target: e.source,
          sourceHandle: e.targetHandle ?? "right",
          targetHandle: e.sourceHandle ?? "left",
        };
      }),
    }));
  },

  deleteEdge: (edgeId) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== edgeId),
      selectedEdgeId: null,
    }));
  },

  applyAutoLayout: async () => {
    const { nodes, edges } = get();
    if (nodes.length === 0) return;
    get().pushHistory();
    set({ isLayouting: true });
    try {
      const laidOut = await runAutoLayout(nodes, edges);
      set({ nodes: laidOut, isLayouting: false });
    } catch (err) {
      console.error("Auto layout failed:", err);
      set({ isLayouting: false });
    }
  },

  undo: () => {
    const { past, future, nodes, edges } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [cloneGraph(nodes, edges), ...future.slice(0, 29)],
      nodes: sortNodesParentFirst(prev.nodes),
      edges: prev.edges,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
  },

  redo: () => {
    const { past, future, nodes, edges } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      past: [...past.slice(-29), cloneGraph(nodes, edges)],
      future: future.slice(1),
      nodes: sortNodesParentFirst(next.nodes),
      edges: next.edges,
      selectedNodeId: null,
      selectedEdgeId: null,
    });
  },

  hydrateSavedProjects: () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedProject[];
      if (Array.isArray(parsed)) {
        set({ savedProjects: parsed });
      }
    } catch {
      // ignore corrupted local storage
    }
  },

  saveCurrentProject: () => {
    const state = get();
    const now = new Date().toISOString();
    const project: SavedProject = {
      id: state.projectId,
      name: state.projectName.trim() || "제목 없는 AWS 아키텍처",
      description: state.projectDescription,
      presetId: state.presetId,
      estimatedCost: state.estimatedCost,
      updatedAt: now,
      nodes: JSON.parse(JSON.stringify(state.nodes)),
      edges: JSON.parse(JSON.stringify(state.edges)),
    };

    const existing = state.savedProjects.filter((p) => p.id !== project.id);
    const updatedList = [project, ...existing].slice(0, 20);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      } catch {
        // ignore quota error
      }
    }

    set({
      savedProjects: updatedList,
      lastSavedAt: now,
    });
    return project;
  },

  deleteSavedProject: (id) => {
    const updated = get().savedProjects.filter((p) => p.id !== id);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
    set({ savedProjects: updated });
  },
}));
