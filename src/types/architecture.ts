import type { Edge, Node } from "@xyflow/react";

export type AwsCategory =
  | "group"
  | "networking"
  | "compute"
  | "database"
  | "storage"
  | "integration"
  | "security"
  | "ai_analytics"
  | "management"
  | "external";

export type AwsGroupKind =
  | "aws_cloud"
  | "region"
  | "vpc"
  | "az"
  | "public_subnet"
  | "private_subnet"
  | "asg";

export interface AwsServiceDef {
  id: string;
  name: string;
  shortName: string;
  category: AwsCategory;
  color: string;
  description: string;
  defaultSpec: string;
  drawioResIcon: string;
  isGroup?: boolean;
  groupKind?: AwsGroupKind;
}

export interface AwsNodeData extends Record<string, unknown> {
  serviceId: string;
  label: string;
  subtitle?: string;
  description?: string;
  badge?: string;
}

export interface AwsGroupData extends Record<string, unknown> {
  serviceId: string;
  groupKind: AwsGroupKind;
  label: string;
  subtitle?: string;
  description?: string;
}

export interface ArchEdgeData extends Record<string, unknown> {
  label?: string;
  protocol?: string;
  flowType: "sync" | "async";
  color?: string;
}

export type ArchNode = Node<AwsNodeData | AwsGroupData>;
export type ArchEdge = Edge<ArchEdgeData>;

export type PresetCategory =
  | "all"
  | "web"
  | "serverless"
  | "microservices"
  | "ai_data"
  | "mvp";

export interface ArchitecturePreset {
  id: string;
  name: string;
  englishName: string;
  category: Exclude<PresetCategory, "all">;
  tagline: string;
  description: string;
  difficulty: "초급" | "중급" | "고급";
  estimatedCost: string;
  scaleLabel: string;
  highlights: string[];
  tradeoffs: string[];
  recommendedFor: string[];
  keyServices: string[];
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export interface SavedProject {
  id: string;
  name: string;
  description: string;
  presetId?: string;
  estimatedCost?: string;
  updatedAt: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
}
