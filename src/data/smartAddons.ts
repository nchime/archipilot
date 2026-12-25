export type SmartAddonCategory = "data" | "security" | "async" | "ai_ops";

export type PlacementZone =
  | "private_data"
  | "private_app"
  | "public_subnet"
  | "edge_left"
  | "managed_left"
  | "managed_right"
  | "managed_bottom";

export type WiringStrategy =
  | "compute_to_self"
  | "compute_to_self_async"
  | "s3_hybrid"
  | "waf_to_edge"
  | "cognito_auth"
  | "nat_outbound";

export interface SmartAddonDef {
  id: string;
  serviceId: string;
  label: string;
  defaultSubtitle: string;
  defaultDescription: string;
  category: SmartAddonCategory;
  costHint: string;
  placement: PlacementZone;
  wiring: WiringStrategy;
  edgeLabel: string;
  edgeColor?: string;
}

export const SMART_ADDON_CATEGORIES: {
  id: SmartAddonCategory;
  label: string;
}[] = [
  { id: "data", label: "데이터 & 캐시 / 스토리지" },
  { id: "security", label: "보안 & 인증" },
  { id: "async", label: "비동기 메시징 & 알림" },
  { id: "ai_ops", label: "AI & 모니터링 / 네트워크" },
];

export const SMART_ADDONS: SmartAddonDef[] = [
  // Data & Storage
  {
    id: "addon-redis",
    serviceId: "aws.elasticache",
    label: "ElastiCache (Redis)",
    defaultSubtitle: "In-Memory Cache",
    defaultDescription:
      "API 응답 속도 개선, DB 부하 분산 및 세션 저장을 위한 인메모리 캐시",
    category: "data",
    costHint: "+$25~90/월",
    placement: "private_data",
    wiring: "compute_to_self",
    edgeLabel: "Cache",
  },
  {
    id: "addon-rds",
    serviceId: "aws.rds",
    label: "RDS (RDB)",
    defaultSubtitle: "PostgreSQL / MySQL",
    defaultDescription: "트랜잭션 및 정형 데이터 저장용 관리형 관계형 데이터베이스",
    category: "data",
    costHint: "+$30~150/월",
    placement: "private_data",
    wiring: "compute_to_self",
    edgeLabel: "SQL",
  },
  {
    id: "addon-aurora",
    serviceId: "aws.aurora",
    label: "Aurora (고가용성 RDB)",
    defaultSubtitle: "PostgreSQL Multi-AZ",
    defaultDescription:
      "고가용성·자동 장애조치 및 읽기 복제본 확장을 지원하는 클라우드 네이티브 RDB",
    category: "data",
    costHint: "+$80~280/월",
    placement: "private_data",
    wiring: "compute_to_self",
    edgeLabel: "SQL/5432",
  },
  {
    id: "addon-dynamodb",
    serviceId: "aws.dynamodb",
    label: "DynamoDB (NoSQL)",
    defaultSubtitle: "On-Demand NoSQL",
    defaultDescription:
      "초저지연 키-값/문서 데이터 및 대규모 트래픽 처리용 서버리스 NoSQL",
    category: "data",
    costHint: "+$5~40/월",
    placement: "managed_right",
    wiring: "compute_to_self",
    edgeLabel: "NoSQL",
  },
  {
    id: "addon-s3",
    serviceId: "aws.s3",
    label: "Amazon S3",
    defaultSubtitle: "Object Storage",
    defaultDescription:
      "이미지·동영상 업로드, 정적 웹 자산 및 백업 파일 저장용 객체 스토리지",
    category: "data",
    costHint: "+$5~30/월",
    placement: "managed_bottom",
    wiring: "s3_hybrid",
    edgeLabel: "Upload",
  },
  {
    id: "addon-opensearch",
    serviceId: "aws.opensearch",
    label: "OpenSearch",
    defaultSubtitle: "Full-Text / Vector",
    defaultDescription: "전문 검색, 로그 분석 및 AI 벡터 유사도 검색 엔진",
    category: "data",
    costHint: "+$60~240/월",
    placement: "private_data",
    wiring: "compute_to_self",
    edgeLabel: "Search",
  },

  // Security & Auth
  {
    id: "addon-waf",
    serviceId: "aws.waf",
    label: "AWS WAF",
    defaultSubtitle: "Web Firewall",
    defaultDescription: "SQL Injection, XSS, 봇 및 DDoS 공격을 앞단에서 차단",
    category: "security",
    costHint: "+$15~50/월",
    placement: "edge_left",
    wiring: "waf_to_edge",
    edgeLabel: "Inspect",
    edgeColor: "#DD344C",
  },
  {
    id: "addon-cognito",
    serviceId: "aws.cognito",
    label: "Amazon Cognito",
    defaultSubtitle: "User Pools / JWT",
    defaultDescription: "회원가입, 소셜 로그인(OAuth) 및 JWT 토큰 인증 관리",
    category: "security",
    costHint: "무료~$30/월",
    placement: "managed_left",
    wiring: "cognito_auth",
    edgeLabel: "Verify JWT",
    edgeColor: "#DD344C",
  },
  {
    id: "addon-secrets",
    serviceId: "aws.secretsmanager",
    label: "Secrets Manager",
    defaultSubtitle: "Credentials / Keys",
    defaultDescription: "DB 비밀번호 및 외부 API 키를 암호화해 안전하게 보관·교체",
    category: "security",
    costHint: "+$5~15/월",
    placement: "private_app",
    wiring: "compute_to_self",
    edgeLabel: "Secrets",
    edgeColor: "#DD344C",
  },

  // Async & Notifications
  {
    id: "addon-sqs",
    serviceId: "aws.sqs",
    label: "Amazon SQS",
    defaultSubtitle: "Async Queue + DLQ",
    defaultDescription: "비동기 백그라운드 작업 버퍼링 및 서비스 간 결합도 완화",
    category: "async",
    costHint: "+$1~15/월",
    placement: "managed_right",
    wiring: "compute_to_self_async",
    edgeLabel: "Enqueue",
    edgeColor: "#E7157B",
  },
  {
    id: "addon-sns",
    serviceId: "aws.sns",
    label: "Amazon SNS",
    defaultSubtitle: "Pub/Sub & Push",
    defaultDescription: "모바일 푸시, SMS, 다중 구독자 팬아웃 알림 발송",
    category: "async",
    costHint: "+$1~15/월",
    placement: "managed_right",
    wiring: "compute_to_self_async",
    edgeLabel: "Publish",
    edgeColor: "#E7157B",
  },
  {
    id: "addon-ses",
    serviceId: "aws.ses",
    label: "Amazon SES",
    defaultSubtitle: "Email Delivery",
    defaultDescription: "인증 메일, 주문 확인, 알림 등 대량 트랜잭션 이메일 발송",
    category: "async",
    costHint: "+$1~10/월",
    placement: "managed_bottom",
    wiring: "compute_to_self_async",
    edgeLabel: "Email",
    edgeColor: "#E7157B",
  },

  // AI & Ops / Networking
  {
    id: "addon-bedrock",
    serviceId: "aws.bedrock",
    label: "Amazon Bedrock",
    defaultSubtitle: "GenAI / LLM API",
    defaultDescription:
      "GPU 인프라 없이 Claude 등 파운데이션 모델 및 임베딩을 호출하는 AI 서비스",
    category: "ai_ops",
    costHint: "토큰 종량제",
    placement: "managed_right",
    wiring: "compute_to_self",
    edgeLabel: "LLM API",
    edgeColor: "#01A88D",
  },
  {
    id: "addon-cloudwatch",
    serviceId: "aws.cloudwatch",
    label: "CloudWatch",
    defaultSubtitle: "Logs & Alarms",
    defaultDescription: "애플리케이션 중앙 로그 수집, 리소스 메트릭 및 장애 경보",
    category: "ai_ops",
    costHint: "+$10~40/월",
    placement: "managed_bottom",
    wiring: "compute_to_self_async",
    edgeLabel: "Logs",
    edgeColor: "#E7157B",
  },
  {
    id: "addon-nat",
    serviceId: "aws.nat",
    label: "NAT Gateway",
    defaultSubtitle: "Outbound Internet",
    defaultDescription:
      "Private Subnet 내 서버가 외부 API나 패키지에 안전하게 아웃바운드 통신",
    category: "ai_ops",
    costHint: "+$35~70/월",
    placement: "public_subnet",
    wiring: "nat_outbound",
    edgeLabel: "Outbound",
    edgeColor: "#8C4FFF",
  },
];

export const SMART_ADDON_MAP: Record<string, SmartAddonDef> = Object.fromEntries(
  SMART_ADDONS.map((a) => [a.id, a])
);
