import type {
  ArchitecturePreset,
  AwsCategory,
  AwsServiceDef,
} from "@/types/architecture";
import type { SmartAddonCategory, SmartAddonDef } from "@/data/smartAddons";

export type Locale = "ko" | "en";

let activeLocale: Locale = "ko";

export function setActiveLocale(locale: Locale) {
  activeLocale = locale;
}

export function getActiveLocale(): Locale {
  return activeLocale;
}

export const PRESET_CATEGORY_LABELS: Record<Locale, Record<string, string>> = {
  ko: {
    all: "전체 아키텍처",
    web: "웹 / 상용 서비스",
    mvp: "스타트업 MVP",
    serverless: "서버리스",
    microservices: "MSA / 배치",
    ai_data: "생성형 AI / 데이터",
  },
  en: {
    all: "All Architectures",
    web: "Web / Production",
    mvp: "Startup MVP",
    serverless: "Serverless",
    microservices: "MSA / Batch",
    ai_data: "GenAI / Data",
  },
};

export const AWS_CATEGORY_LABELS: Record<Locale, Record<AwsCategory, string>> = {
  ko: {
    group: "네트워크 / 그룹",
    external: "사용자 / 외부",
    networking: "네트워킹 & 엣지",
    compute: "컴퓨팅",
    database: "데이터베이스",
    storage: "스토리지",
    integration: "메시징 & 통합",
    security: "보안 & 인증",
    ai_analytics: "AI & 데이터 분석",
    management: "모니터링 & 운영",
  },
  en: {
    group: "Network / Groups",
    external: "Users / External",
    networking: "Networking & Edge",
    compute: "Compute",
    database: "Database",
    storage: "Storage",
    integration: "Messaging & Integration",
    security: "Security & Auth",
    ai_analytics: "AI & Analytics",
    management: "Monitoring & Ops",
  },
};

export const SMART_ADDON_CATEGORY_LABELS: Record<
  Locale,
  Record<SmartAddonCategory, string>
> = {
  ko: {
    data: "데이터 & 캐시 / 스토리지",
    security: "보안 & 인증",
    async: "비동기 메시징 & 알림",
    ai_ops: "AI & 모니터링 / 네트워크",
  },
  en: {
    data: "Data, Cache & Storage",
    security: "Security & Auth",
    async: "Async Messaging & Alerts",
    ai_ops: "AI, Monitoring & Network",
  },
};

const DIFFICULTY_EN: Record<ArchitecturePreset["difficulty"], string> = {
  초급: "Beginner",
  중급: "Intermediate",
  고급: "Advanced",
};

export function getDifficultyLabel(
  difficulty: ArchitecturePreset["difficulty"],
  locale: Locale
): string {
  return locale === "en" ? DIFFICULTY_EN[difficulty] : difficulty;
}

interface PresetTranslation {
  name: string;
  tagline: string;
  description: string;
  estimatedCost: string;
  scaleLabel: string;
  highlights: string[];
  tradeoffs: string[];
}

const PRESET_EN: Record<string, PresetTranslation> = {
  "aws-basic-ec2-rds": {
    name: "AWS Beginner Basic Web (EC2 + RDS)",
    tagline:
      "Best for AWS beginners — classic single server (EC2) + managed DB (RDS) setup",
    description:
      "A beginner-friendly standard VPC template separating EC2 (Public Subnet) and RDS (Private Subnet), paired with S3 for uploads and CloudWatch for monitoring.",
    estimatedCost: "$15 ~ $55 / mo (Free Tier friendly)",
    scaleLabel: "Starter / Small Web App",
    highlights: [
      "Familiar Linux server model that AWS beginners can grasp and deploy fastest",
      "Network isolation separating EC2 (Public) and RDS (Private) for baseline security",
      "Minimal initial cost using Free Tier eligible instances (t3.micro / db.t4g.micro)",
    ],
    tradeoffs: [
      "Single EC2 is a single point of failure — add ALB + Auto Scaling as traffic grows",
      "Requires basic OS patching, Nginx setup, and SSL certificate management",
    ],
  },
  "aws-3tier-web-ecs": {
    name: "Standard 3-Tier Web Application",
    tagline:
      "Production web standard — auto-scaling containers with Multi-AZ database",
    description:
      "Proven production architecture combining CloudFront + WAF at the edge with Public/Private Subnets, ECS Fargate, Aurora PostgreSQL Multi-AZ, and ElastiCache Redis.",
    estimatedCost: "$180 ~ $450 / mo",
    scaleLabel: "10K ~ 200K MAU",
    highlights: [
      "Strong security via Public / Private Subnet network isolation",
      "Serverless container operations & zero-downtime scaling with ECS Fargate",
      "High availability using Aurora Multi-AZ + ElastiCache Redis",
    ],
    tradeoffs: [
      "Baseline fixed cost from NAT Gateway and Multi-AZ components",
      "Requires initial VPC routing and security group setup",
    ],
  },
  "aws-serverless-api": {
    name: "Serverless Web & API Architecture",
    tagline:
      "Pay-per-use pricing — zero server ops with instant traffic spike scaling",
    description:
      "Serves static SPA via S3 + CloudFront and runs a fully serverless backend with Cognito, API Gateway, Lambda, DynamoDB, and SQS workers.",
    estimatedCost: "$15 ~ $90 / mo",
    scaleLabel: "Small to spiky workloads",
    highlights: [
      "Near-zero idle cost with true pay-per-request billing",
      "Eliminates server patching and capacity tuning overhead",
      "Decoupled SQS async workers keep API response times fast",
    ],
    tradeoffs: [
      "Lambda cold starts and 15-minute max execution timeout",
      "Complex relational joins require careful DynamoDB modeling",
    ],
  },
  "aws-microservices-eks": {
    name: "Microservices & Event-Driven (EKS)",
    tagline:
      "Multi-domain scale — Kubernetes (EKS) decoupled by an async event bus",
    description:
      "Enterprise MSA running independently deployable domain services on Amazon EKS, communicating asynchronously via EventBridge and SQS/SNS with polyglot databases.",
    estimatedCost: "$550 ~ $1,400 / mo",
    scaleLabel: "Mid-to-Large Teams / Multi-Domain",
    highlights: [
      "Independent deployments, scaling, and fault isolation per domain",
      "Loose coupling across services via EventBridge + SQS",
      "Polyglot persistence (Aurora for transactions, DynamoDB for high throughput)",
    ],
    tradeoffs: [
      "Higher operational complexity for EKS control plane and distributed tracing",
      "Significant initial overhead for small engineering teams",
    ],
  },
  "aws-genai-rag-bedrock": {
    name: "Generative AI / RAG Application",
    tagline:
      "Enterprise document AI assistant — Amazon Bedrock LLM + vector search pipeline",
    description:
      "Chunks and embeds documents uploaded to S3 via Lambda into OpenSearch Vector DB, while ECS Fargate orchestrates vector retrieval and streaming LLM answers via Amazon Bedrock.",
    estimatedCost: "$250 ~ $700 / mo",
    scaleLabel: "Knowledge Search / AI SaaS",
    highlights: [
      "Invoke foundation models on Amazon Bedrock without managing GPUs",
      "Clean separation between async ingestion pipeline and real-time query path",
      "Enterprise data privacy keeping documents within your AWS Region",
    ],
    tradeoffs: [
      "Monitor OpenSearch Serverless OCU baseline and LLM token usage",
      "Recommend adding chunking & prompt evaluation workflows",
    ],
  },
  "aws-lean-startup-mvp": {
    name: "Lean Startup MVP Web Service",
    tagline:
      "Lowest cost & fastest launch — deploy without complex VPC or Kubernetes",
    description:
      "Ultra-lightweight managed stack using AWS App Runner for auto-build/HTTPS/scaling, paired with Single-AZ RDS, S3, and SES for rapid PMF validation.",
    estimatedCost: "$35 ~ $110 / mo",
    scaleLabel: "Early MVP / <10K MAU",
    highlights: [
      "Deploy in hours with zero VPC/ALB/NAT networking boilerplate",
      "Highly affordable monthly budget for early-stage teams",
      "Smooth upgrade path to ECS Fargate + Aurora as traffic grows",
    ],
    tradeoffs: [
      "Single-AZ RDS incurs downtime during failover — upgrade to Multi-AZ at scale",
      "Limited advanced L7 routing or private VPN controls",
    ],
  },
  "aws-data-lake-analytics": {
    name: "Real-Time Data Lake & Analytics",
    tagline:
      "From clickstream & IoT ingestion to serverless SQL queries and BI dashboards",
    description:
      "Streams real-time events through Kinesis and Firehose into a two-tier S3 Data Lake (Raw/Curated), transforms to Parquet via Glue, and powers analytics with Athena and QuickSight.",
    estimatedCost: "$120 ~ $400 / mo",
    scaleLabel: "Millions to 100M+ daily events",
    highlights: [
      "Pay-per-scan SQL analytics on S3 + Athena without an always-on warehouse",
      "Two-tier Raw/Curated lake simplifies reprocessing and governance",
      "Unified real-time streaming capture with scheduled batch ETL",
    ],
    tradeoffs: [
      "Consider Redshift or ClickHouse for sub-second concurrent OLAP dashboards",
      "Proper Parquet partitioning is essential to control Athena scan costs",
    ],
  },
  "aws-media-streaming": {
    name: "Media Upload & Video Transcoding",
    tagline:
      "Short-form video, VOD & UGC uploads with automated HLS transcoding and CDN",
    description:
      "Clients upload directly to S3 via Presigned URLs, triggering EventBridge → SQS → Lambda → MediaConvert for multi-bitrate HLS transcoding delivered globally via CloudFront.",
    estimatedCost: "$80 ~ $300 / mo",
    scaleLabel: "VOD / Short-form / UGC Media",
    highlights: [
      "Direct Presigned URL uploads eliminate API server bandwidth bottlenecks",
      "Automated multi-resolution HLS transcoding via MediaConvert",
      "Event-driven async pipeline scales effortlessly with concurrent uploads",
    ],
    tradeoffs: [
      "Track per-minute transcoding fees and CloudFront outbound egress costs",
    ],
  },
  "aws-async-batch-worker": {
    name: "Async Batch & Workflow Processing",
    tagline:
      "Reliable orchestration for billing, report generation, and heavy background jobs",
    description:
      "Orchestrates scheduled or on-demand long-running jobs using Step Functions and SQS (with DLQ), executing parallel workers on ECS Fargate Spot and AWS Batch.",
    estimatedCost: "$70 ~ $260 / mo",
    scaleLabel: "Billing / Reports / AI Batch",
    highlights: [
      "Visual workflow retries, branching, and error handling via Step Functions",
      "Zero job loss guaranteed with SQS + Dead Letter Queue (DLQ)",
      "Save up to 70% on batch compute using Fargate Spot and AWS Batch",
    ],
    tradeoffs: [
      "Worker tasks must be designed to be idempotent for safe retries",
    ],
  },
};

export function getPresetText(preset: ArchitecturePreset, locale: Locale) {
  if (locale === "en" && PRESET_EN[preset.id]) {
    return PRESET_EN[preset.id];
  }
  return {
    name: preset.name,
    tagline: preset.tagline,
    description: preset.description,
    estimatedCost: preset.estimatedCost,
    scaleLabel: preset.scaleLabel,
    highlights: preset.highlights,
    tradeoffs: preset.tradeoffs,
  };
}

const SMART_ADDON_EN: Record<
  string,
  { label: string; costHint: string; description: string }
> = {
  "addon-redis": {
    label: "ElastiCache (Redis)",
    costHint: "+$25~90/mo",
    description: "In-memory cache for faster API responses and session storage",
  },
  "addon-rds": {
    label: "RDS (RDB)",
    costHint: "+$30~150/mo",
    description: "Managed relational database (PostgreSQL / MySQL)",
  },
  "addon-aurora": {
    label: "Aurora (HA RDB)",
    costHint: "+$80~280/mo",
    description: "High-availability cloud-native relational DB with failover",
  },
  "addon-dynamodb": {
    label: "DynamoDB (NoSQL)",
    costHint: "+$5~40/mo",
    description: "Serverless single-digit ms NoSQL key-value & document store",
  },
  "addon-s3": {
    label: "Amazon S3",
    costHint: "+$5~30/mo",
    description: "Object storage for user uploads, static assets, and backups",
  },
  "addon-opensearch": {
    label: "OpenSearch",
    costHint: "+$60~240/mo",
    description: "Full-text search, log analytics, and AI vector search engine",
  },
  "addon-waf": {
    label: "AWS WAF",
    costHint: "+$15~50/mo",
    description: "Web application firewall blocking SQLi, XSS, bots, and DDoS",
  },
  "addon-cognito": {
    label: "Amazon Cognito",
    costHint: "Free~$30/mo",
    description: "User sign-up, social OAuth login, and JWT authentication",
  },
  "addon-secrets": {
    label: "Secrets Manager",
    costHint: "+$5~15/mo",
    description: "Encrypted storage and automatic rotation for DB/API secrets",
  },
  "addon-sqs": {
    label: "Amazon SQS",
    costHint: "+$1~15/mo",
    description: "Managed message queue for async jobs and decoupling services",
  },
  "addon-sns": {
    label: "Amazon SNS",
    costHint: "+$1~15/mo",
    description: "Pub/Sub fan-out notifications, mobile push, and SMS alerts",
  },
  "addon-ses": {
    label: "Amazon SES",
    costHint: "+$1~10/mo",
    description: "High-deliverability transactional email service",
  },
  "addon-bedrock": {
    label: "Amazon Bedrock",
    costHint: "Pay-per-token",
    description: "Serverless foundation model API & embeddings without GPUs",
  },
  "addon-cloudwatch": {
    label: "CloudWatch",
    costHint: "+$10~40/mo",
    description: "Centralized logs, resource metrics, and billing/health alarms",
  },
  "addon-nat": {
    label: "NAT Gateway",
    costHint: "+$35~70/mo",
    description: "Secure outbound internet access for Private Subnet workloads",
  },
};

export function getSmartAddonText(addon: SmartAddonDef, locale: Locale) {
  if (locale === "en" && SMART_ADDON_EN[addon.id]) {
    return SMART_ADDON_EN[addon.id];
  }
  return {
    label: addon.label,
    costHint: addon.costHint,
    description: addon.defaultDescription,
  };
}

export function getAwsServiceDescription(
  svc: AwsServiceDef,
  locale: Locale
): string {
  if (locale === "ko") return svc.description;
  return `${svc.name} (${svc.defaultSpec})`;
}

export const UI_TEXT = {
  ko: {
    // Common / Header
    brandSubtitle:
      "검증된 AWS 아키텍처 프리셋 선택 · 커스텀 편집 · 다중 포맷 내보내기",
    importJson: "JSON 불러오기",
    blankCanvas: "빈 캔버스 시작",
    help: "도움말",
    helpTooltip: "사용법 도움말",
    themeLight: "화이트",
    themeDark: "다크",
    switchToLight: "화이트 모드로 전환",
    switchToDark: "다크 모드로 전환",
    close: "닫기",
    confirm: "확인",
    cancel: "취소",

    // Gallery
    galleryBadgePrefix: "실무에서 가장 자주 쓰는 AWS 아키텍처 패턴",
    countSuffix: "종",
    galleryHeroTitle:
      "서비스에 맞는 AWS 구성도 초안을 선택하고 바로 수정하세요",
    galleryHeroDesc1:
      "원하는 아키텍처 프리셋을 클릭하면 편집 캔버스가 열립니다. AWS 서비스를 자유롭게 추가·수정하고 ",
    galleryHeroFormats: "PNG, SVG, PDF 리포트, draw.io, Mermaid",
    galleryHeroDesc2: "로 즉시 다운로드할 수 있습니다.",
    gallerySearchPlaceholder: "ECS, 서버리스, Bedrock, RAG, MVP 검색...",
    savedProjectsTitle: "내 저장된 아키텍처",
    savedLocalNote: "브라우저 로컬 저장소에 보관됩니다",
    savedDefaultDesc: "커스텀 편집된 AWS 아키텍처",
    open: "열기",
    delete: "삭제",
    templatesTitle: "AWS 아키텍처 템플릿",
    noPresetsFound: "검색 조건에 맞는 AWS 아키텍처 프리셋이 없습니다.",
    showAllPresets: "전체 프리셋 보기",
    difficultyPrefix: "난이도",
    servicesLabel: "서비스",
    connectionsLabel: "연결",
    itemsUnit: "개",
    editThisPreset: "이 구성으로 편집",
    invalidJsonAlert: "올바른 ArchiPilot JSON 프로젝트 파일이 아닙니다.",
    jsonReadErrorAlert: "JSON 파일을 읽는 중 오류가 발생했습니다.",

    // Studio Toolbar
    backToPresets: "프리셋 목록",
    archNameAria: "아키텍처 이름",
    cardStyle: "카드형",
    cardStyleTitle: "카드형 노드 스타일 (기본)",
    iconStyle: "아이콘형",
    iconStyleTitle: "아이콘형 노드 스타일 (draw.io 스타일)",
    undoTitle: "실행 취소 (Cmd/Ctrl+Z)",
    redoTitle: "다시 실행 (Cmd/Ctrl+Shift+Z)",
    autoLayout: "자동 정렬",
    autoLayoutTitle: "ELKjs 자동 레이아웃 정렬",
    reset: "초기화",
    resetPresetTitle: "원본 프리셋 초기 상태로 되돌리기",
    resetInitialTitle: "처음 열었던 초기 상태로 되돌리기",
    import: "불러오기",
    importTitle: "JSON 프로젝트 불러오기",
    save: "저장",
    saved: "저장됨",
    exportBtn: "내보내기",

    // Reset Modal
    resetModalTitle: "초기 상태로 되돌릴까요?",
    resetModalPresetDesc:
      "수정하거나 추가한 노드와 연결선을 모두 되돌리고, 선택한 AWS 프리셋의 원본 초기 상태로 복원합니다.",
    resetModalProjectDesc:
      "현재 편집 내용을 모두 되돌리고, 이 프로젝트를 처음 열었던 초기 상태로 복원합니다.",
    resetUndoHint1: "실수로 초기화해도 ",
    resetUndoHint2: "로 초기화 직전 상태로 바로 복구할 수 있습니다.",
    resetConfirmBtn: "초기화 실행",

    // Left Palette Sidebar
    quickAddTab: "빠른 추가",
    allPaletteTab: "전체 팔레트",
    quickAddHint: "선택 시 알맞은 위치에 배치하고 자동 연결합니다",
    allPaletteHint: "캔버스로 드래그하거나 + 버튼으로 직접 배치",
    quickAddSearch: "Redis, RDS, S3, WAF, SQS 검색...",
    paletteSearch: "EC2, RDS, Lambda, VPC 검색...",
    recommendedResources: "추천 리소스",
    currentlyIncludedPrefix: "현재",
    currentlyIncludedSuffix: "종 포함됨",
    noSearchResults: "검색 결과가 없습니다.",
    autoLayoutAfterAdd: "추가 후 전체 자동 정렬 (ELK)",
    addToCanvasTitle: "캔버스에 바로 추가",
    addOneMoreSuffix: "하나 더 추가",

    // Canvas Legend
    syncCall: "동기 호출",
    asyncEvent: "비동기 이벤트",
    canvasShortcutHint:
      "• Cmd/Ctrl+C/V 복사·붙여넣기 • Cmd/Ctrl+D 복제 • Delete 삭제 • Cmd/Ctrl+Z 취소",

    // Right Inspector
    nodePropsTitle: "노드 속성",
    cloneWithConnTitle: "연결 포함 복제 (Cmd/Ctrl+Shift+D)",
    cloneNodeOnlyTitle: "노드만 복제 (Cmd/Ctrl+D)",
    displayName: "표시 이름",
    specSubtitle: "스펙 / 보조 설명",
    specPlaceholder: "예: Multi-AZ, t3.medium, Auto Scaling",
    badgeOptional: "강조 배지 (선택)",
    badgePlaceholder: "예: Primary, Core API, Serverless",
    swapAwsService: "AWS 서비스 교체",
    parentNetworkGroup: "소속 네트워크 / 그룹",
    noGroupRoot: "그룹 없음 (최상위 캔버스)",
    roleAndNotes: "역할 및 설계 메모",
    roleNotesPlaceholder: "이 컴포넌트의 역할, 선택 이유, 주의사항을 기록하세요",

    groupPropsTitle: "그룹 컨테이너",
    groupResizeHint: "모서리를 드래그해 크기를 조절하세요",
    cloneGroupWithExtTitle: "외부 연결 포함 그룹 복제 (Cmd/Ctrl+Shift+D)",
    cloneGroupTitle: "그룹 통째로 복제 (내부 노드 포함)",
    deleteGroupTitle: "그룹 삭제 (내부 노드는 유지됨)",
    groupName: "그룹 이름",
    cidrMemo: "CIDR / 리전 메모",
    cidrPlaceholder: "예: 10.0.0.0/16 · ap-northeast-2",
    boundaryType: "경계 유형",
    parentGroup: "상위 그룹",
    noParentTop: "없음 (최상위)",
    groupDeleteSafeNote:
      "그룹을 삭제해도 내부에 배치된 AWS 서비스 노드는 삭제되지 않고 캔버스로 안전하게 분리됩니다.",

    edgePropsTitle: "연결선 속성",
    edgePropsSub: "트래픽 및 데이터 흐름",
    reverseDirection: "방향 반전",
    deleteEdge: "연결선 삭제",
    edgeLabelProtocol: "연결 라벨 / 프로토콜",
    edgeLabelPlaceholder: "예: HTTPS, SQL/5432, Async Event",
    commStyle: "통신 방식",
    syncSolid: "실선 (동기)",
    asyncDashed: "점선 (비동기)",
    lineColor: "선 색상",

    overviewTitle: "아키텍처 개요",
    overviewSub: "노드나 연결선을 클릭해 속성을 편집하세요",
    diagramTitle: "구성도 제목",
    archDescLabel: "아키텍처 설명 (PDF 리포트에 포함)",
    archDescPlaceholder: "서비스 목적과 인프라 설계 의도를 입력하세요",
    configuredResources: "구성 리소스",
    groupCountPrefix: "그룹",
    estimatedMonthlyCost: "개략 월 비용",
    seoulRegionRef: "서울 리전 기준",
    keyStrengths: "주요 장점",
    considerations: "고려사항",
    activeAwsComponents: "사용 중인 AWS 컴포넌트",
    liveUpdated: "실시간 반영",
    emptyInventoryHint: "좌측 팔레트에서 서비스를 추가해 보세요.",

    // Export Modal
    exportModalTitle: "아키텍처 구성도 내보내기",
    exportPngTitle: "PNG 이미지",
    exportPngDesc: "고해상도 발표·문서용 래스터 이미지",
    exportSvgTitle: "SVG 벡터",
    exportSvgDesc: "확대해도 깨지지 않는 벡터 그래픽",
    exportPdfTitle: "PDF 문서",
    exportPdfDesc: "구성도 + 컴포넌트 명세표 리포트",
    exportDrawioTitle: "draw.io 편집파일",
    exportDrawioDesc: "diagrams.net에서 AWS 아이콘 편집",
    exportMermaidTitle: "Mermaid 코드",
    exportMermaidDesc: "GitHub·Notion 마크다운 문서 삽입",
    exportJsonTitle: "ArchiPilot 프로젝트",
    exportJsonDesc: "팀원 공유 및 추후 다시 불러오기",
    pngOptionsTitle: "PNG 이미지 옵션",
    pngOptionsDesc:
      "현재 확대/이동 상태와 무관하게 전체 아키텍처 구성도를 깔끔하게 프레임하여 저장합니다.",
    resolutionScale: "해상도 배율",
    scale2x: "(표준 고화질)",
    scale3x: "(인쇄/발표용)",
    transparentBgPng: "투명 배경으로 내보내기 (PPT 슬라이드 배경 위 삽입용)",
    svgOptionsTitle: "SVG 벡터 옵션",
    svgOptionsDesc:
      "Figma, Illustrator, Keynote, 웹 문서 등에서 확대해도 해상도 저하가 없는 벡터 그래픽 포맷으로 내보냅니다.",
    transparentBgSvg: "투명 배경 사용",
    pdfOptionsTitle: "PDF 아키텍처 문서 옵션",
    pdfOptionsDesc:
      "가로형 A4 레이아웃에 제목 헤더와 아키텍처 구성도를 고해상도로 배치합니다.",
    pdfReportOptionTitle: "설계 리포트 포함 (2 Pages · 추천)",
    pdfReportOptionDesc:
      "1P: 전체 AWS 구성도 · 2P: 아키텍처 개요 및 컴포넌트 명세표",
    pdfDiagramOnlyTitle: "구성도 단독 (1 Page)",
    pdfDiagramOnlyDesc:
      "헤더와 전체 아키텍처 다이어그램만 깔끔하게 1페이지로 저장",
    drawioOptionsTitle: "draw.io (diagrams.net) 네이티브 포맷",
    drawioOptionsDesc:
      "AWS4 공식 아이콘(`mxgraph.aws4`)과 VPC/Subnet 중첩 컨테이너, 연결선 스타일을 그대로 매핑한 `.drawio` XML 파일을 생성합니다.",
    drawioTip1: "다운로드 후 ",
    drawioTip2:
      " 또는 VS Code draw.io 확장에서 열면 모든 AWS 아이콘과 선을 자유롭게 추가 편집할 수 있습니다.",
    mermaidPreviewTitle: "Mermaid 코드 미리보기",
    copyCode: "코드 복사",
    copied: "복사됨",
    jsonOptionsTitle: "ArchiPilot 프로젝트 파일 (.json)",
    jsonOptionsDesc:
      '현재 캔버스의 모든 노드 위치, 그룹, 연결선, 메모를 원본 그대로 JSON 파일로 저장합니다. 상단 툴바의 "불러오기"로 언제든 복원할 수 있습니다.',
    generating: "생성 중...",
    downloadSuffix: "다운로드",
    exportErrFallback: "내보내기 중 오류가 발생했습니다. 다시 시도해 주세요.",
    clipboardCopyErr: "클립보드 복사에 실패했습니다.",
    exportOkPng: "PNG 이미지가 다운로드되었습니다.",
    exportOkSvg: "SVG 벡터 파일이 다운로드되었습니다.",
    exportOkPdf: "PDF 아키텍처 문서가 다운로드되었습니다.",
    exportOkDrawio:
      "draw.io XML 파일이 다운로드되었습니다. app.diagrams.net에서 바로 열 수 있습니다.",
    exportOkMermaid: "Mermaid (.mmd) 파일이 다운로드되었습니다.",
    exportOkJson: "프로젝트 JSON 파일이 다운로드되었습니다.",

    // Welcome Modal
    welcomeSubtitle: "AWS 아키텍처 구성도 초안 설계 & 편집 스튜디오",
    welcomeIntroBefore: "",
    welcomeIntroAfter:
      "은 백지 상태에서 AWS 구성도를 그리는 부담을 줄여주는 웹 스튜디오입니다. 실무에서 자주 쓰는 AWS 아키텍처 프리셋을 선택해 리소스를 자유롭게 추가·편집하고, 다양한 실무 포맷으로 즉시 내보낼 수 있습니다.",
    welcomeCard1Title: "AWS 프리셋 9종",
    welcomeCard1Sub: "입문 EC2~AI/RAG",
    welcomeCard2Title: "스마트 자동 연결",
    welcomeCard2Sub: "클릭 한 번으로 배치",
    welcomeCard3Title: "6종 포맷 내보내기",
    welcomeCard3Sub: "PNG·PDF·draw.io",
    welcomeHelpLink: "상세 사용법 및 단축키 도움말 보기",
    dontShowAgain: "다시 보지 않기",
    getStarted: "시작하기",

    // Help Modal
    helpModalTitle: "ArchiPilot 사용 가이드",
    helpModalSub:
      "AWS 아키텍처 초안 선택부터 편집·내보내기까지 빠르게 익혀보세요",
    helpTabQuick: "기본 사용법",
    helpTabTips: "편집 · 복제 팁",
    helpTabShortcuts: "단축키 & 내보내기",
    helpEscHint: "ESC 키를 누르면 도움말이 닫힙니다",

    // Footer
    footerCreatedBy: "Created by nchime",
    footerBlogTooltip: "nchime 블로그 열기 (https://nchime.github.io)",
  },

  en: {
    // Common / Header
    brandSubtitle:
      "Curated AWS Presets · Visual Custom Editing · Multi-Format Export",
    importJson: "Import JSON",
    blankCanvas: "Blank Canvas",
    help: "Help",
    helpTooltip: "User Guide & Shortcuts",
    themeLight: "Light",
    themeDark: "Dark",
    switchToLight: "Switch to Light Mode",
    switchToDark: "Switch to Dark Mode",
    close: "Close",
    confirm: "Got it",
    cancel: "Cancel",

    // Gallery
    galleryBadgePrefix: "Battle-Tested AWS Architecture Patterns",
    countSuffix: "",
    galleryHeroTitle:
      "Pick an AWS architecture blueprint and customize it in minutes",
    galleryHeroDesc1:
      "Click any preset to open the interactive canvas. Add or modify AWS components freely and export directly to ",
    galleryHeroFormats: "PNG, SVG, PDF Report, draw.io, Mermaid",
    galleryHeroDesc2: ".",
    gallerySearchPlaceholder: "Search ECS, Serverless, Bedrock, RAG, MVP...",
    savedProjectsTitle: "My Saved Architectures",
    savedLocalNote: "Stored locally in your browser",
    savedDefaultDesc: "Custom edited AWS architecture",
    open: "Open",
    delete: "Delete",
    templatesTitle: "AWS Architecture Templates",
    noPresetsFound: "No AWS architecture presets match your search.",
    showAllPresets: "View All Presets",
    difficultyPrefix: "Level",
    servicesLabel: "Services",
    connectionsLabel: "Edges",
    itemsUnit: "",
    editThisPreset: "Edit Blueprint",
    invalidJsonAlert: "This is not a valid ArchiPilot JSON project file.",
    jsonReadErrorAlert: "Failed to read the JSON file.",

    // Studio Toolbar
    backToPresets: "Presets",
    archNameAria: "Architecture title",
    cardStyle: "Card",
    cardStyleTitle: "Card node style (Default)",
    iconStyle: "Icon",
    iconStyleTitle: "Icon node style (draw.io style)",
    undoTitle: "Undo (Cmd/Ctrl+Z)",
    redoTitle: "Redo (Cmd/Ctrl+Shift+Z)",
    autoLayout: "Auto Layout",
    autoLayoutTitle: "ELKjs automatic hierarchical layout",
    reset: "Reset",
    resetPresetTitle: "Restore original preset state",
    resetInitialTitle: "Restore initial opened state",
    import: "Import",
    importTitle: "Import JSON project",
    save: "Save",
    saved: "Saved",
    exportBtn: "Export",

    // Reset Modal
    resetModalTitle: "Reset to initial state?",
    resetModalPresetDesc:
      "This reverts all moved, added, or modified nodes and edges back to the original AWS preset layout.",
    resetModalProjectDesc:
      "This reverts your current edits back to the state when this project was first opened.",
    resetUndoHint1: "You can always press ",
    resetUndoHint2: " right after resetting to restore your edits.",
    resetConfirmBtn: "Reset Now",

    // Left Palette Sidebar
    quickAddTab: "Quick Add",
    allPaletteTab: "All Services",
    quickAddHint: "Auto-places in the right subnet and wires connections",
    allPaletteHint: "Drag onto canvas or click + to place manually",
    quickAddSearch: "Search Redis, RDS, S3, WAF, SQS...",
    paletteSearch: "Search EC2, RDS, Lambda, VPC...",
    recommendedResources: "Recommended Add-ons",
    currentlyIncludedPrefix: "",
    currentlyIncludedSuffix: " active",
    noSearchResults: "No matching resources found.",
    autoLayoutAfterAdd: "Run Auto Layout (ELK) after adding",
    addToCanvasTitle: "Add to canvas",
    addOneMoreSuffix: "— add one more",

    // Canvas Legend
    syncCall: "Sync Call",
    asyncEvent: "Async Event",
    canvasShortcutHint:
      "• Cmd/Ctrl+C/V Copy·Paste • Cmd/Ctrl+D Duplicate • Delete Remove • Cmd/Ctrl+Z Undo",

    // Right Inspector
    nodePropsTitle: "Node Properties",
    cloneWithConnTitle: "Duplicate with Connections (Cmd/Ctrl+Shift+D)",
    cloneNodeOnlyTitle: "Duplicate Node Only (Cmd/Ctrl+D)",
    displayName: "Display Name",
    specSubtitle: "Spec / Subtitle",
    specPlaceholder: "e.g., Multi-AZ, t3.medium, Auto Scaling",
    badgeOptional: "Highlight Badge (Optional)",
    badgePlaceholder: "e.g., Primary, Core API, Serverless",
    swapAwsService: "Change AWS Service",
    parentNetworkGroup: "Parent Network / Group",
    noGroupRoot: "None (Top-level Canvas)",
    roleAndNotes: "Role & Design Notes",
    roleNotesPlaceholder:
      "Document why this component is used, sizing notes, or caveats",

    groupPropsTitle: "Group Container",
    groupResizeHint: "Drag corners on canvas to resize",
    cloneGroupWithExtTitle:
      "Duplicate Group with External Edges (Cmd/Ctrl+Shift+D)",
    cloneGroupTitle: "Duplicate Group & Children",
    deleteGroupTitle: "Delete Group (keeps inner nodes)",
    groupName: "Group Label",
    cidrMemo: "CIDR / Region Note",
    cidrPlaceholder: "e.g., 10.0.0.0/16 · ap-northeast-2",
    boundaryType: "Boundary Type",
    parentGroup: "Parent Group",
    noParentTop: "None (Top-level)",
    groupDeleteSafeNote:
      "Deleting a group safely detaches inner AWS service nodes onto the canvas without removing them.",

    edgePropsTitle: "Connection Properties",
    edgePropsSub: "Traffic & data flow",
    reverseDirection: "Reverse Direction",
    deleteEdge: "Delete Connection",
    edgeLabelProtocol: "Label / Protocol",
    edgeLabelPlaceholder: "e.g., HTTPS, SQL/5432, Async Event",
    commStyle: "Flow Style",
    syncSolid: "Solid (Sync)",
    asyncDashed: "Dashed (Async)",
    lineColor: "Stroke Color",

    overviewTitle: "Architecture Overview",
    overviewSub: "Click any node or edge to inspect and edit",
    diagramTitle: "Diagram Title",
    archDescLabel: "Description (Included in PDF Report)",
    archDescPlaceholder:
      "Describe the service goal and infrastructure design intent",
    configuredResources: "Resources",
    groupCountPrefix: "Groups",
    estimatedMonthlyCost: "Est. Monthly Cost",
    seoulRegionRef: "Reference estimate",
    keyStrengths: "Key Strengths",
    considerations: "Trade-offs",
    activeAwsComponents: "Active AWS Components",
    liveUpdated: "Live count",
    emptyInventoryHint: "Add AWS services from the left sidebar.",

    // Export Modal
    exportModalTitle: "Export Architecture Diagram",
    exportPngTitle: "PNG Image",
    exportPngDesc: "High-DPI raster image for slides & docs",
    exportSvgTitle: "SVG Vector",
    exportSvgDesc: "Lossless scalable vector graphic",
    exportPdfTitle: "PDF Document",
    exportPdfDesc: "Diagram + component specification report",
    exportDrawioTitle: "draw.io File",
    exportDrawioDesc: "Editable AWS4 shapes in diagrams.net",
    exportMermaidTitle: "Mermaid Code",
    exportMermaidDesc: "Flowchart code for GitHub & Notion",
    exportJsonTitle: "ArchiPilot Project",
    exportJsonDesc: "Share & re-import project anytime",
    pngOptionsTitle: "PNG Export Options",
    pngOptionsDesc:
      "Automatically frames the entire diagram cleanly regardless of your current zoom or pan.",
    resolutionScale: "Resolution Scale",
    scale2x: "(Standard HD)",
    scale3x: "(Print / Slides)",
    transparentBgPng: "Transparent background (ideal for slide decks)",
    svgOptionsTitle: "SVG Vector Options",
    svgOptionsDesc:
      "Exports crisp scalable vectors ready for Figma, Illustrator, Keynote, or web docs.",
    transparentBgSvg: "Transparent background",
    pdfOptionsTitle: "PDF Document Options",
    pdfOptionsDesc:
      "Landscape A4 layout with a clean header banner and high-resolution diagram.",
    pdfReportOptionTitle: "Include Spec Report (2 Pages · Recommended)",
    pdfReportOptionDesc:
      "Page 1: Full AWS Diagram · Page 2: Overview & Component Inventory Table",
    pdfDiagramOnlyTitle: "Diagram Only (1 Page)",
    pdfDiagramOnlyDesc:
      "Single landscape A4 page containing the header and diagram only",
    drawioOptionsTitle: "draw.io (diagrams.net) Native XML",
    drawioOptionsDesc:
      "Maps official AWS4 icons (mxgraph.aws4), nested VPC/Subnet containers, and connector styles into a native .drawio file.",
    drawioTip1: "Open the downloaded file on ",
    drawioTip2:
      " or the VS Code draw.io extension to keep editing all AWS shapes natively.",
    mermaidPreviewTitle: "Mermaid Code Preview",
    copyCode: "Copy Code",
    copied: "Copied",
    jsonOptionsTitle: "ArchiPilot Project File (.json)",
    jsonOptionsDesc:
      'Saves all node positions, groups, connections, and notes as JSON. Re-open anytime via "Import" in the toolbar.',
    generating: "Generating...",
    downloadSuffix: "Download",
    exportErrFallback: "Export failed. Please try again.",
    clipboardCopyErr: "Failed to copy to clipboard.",
    exportOkPng: "PNG image downloaded.",
    exportOkSvg: "SVG vector file downloaded.",
    exportOkPdf: "PDF architecture document downloaded.",
    exportOkDrawio:
      "draw.io XML downloaded. You can open it directly on app.diagrams.net.",
    exportOkMermaid: "Mermaid (.mmd) file downloaded.",
    exportOkJson: "Project JSON file downloaded.",

    // Welcome Modal
    welcomeSubtitle: "Visual AWS Architecture Blueprint & Editing Studio",
    welcomeIntroBefore: "",
    welcomeIntroAfter:
      " helps you skip the blank canvas when designing AWS cloud architectures. Pick a curated preset, auto-wire add-ons with one click, customize freely, and export to production-ready formats.",
    welcomeCard1Title: "9 AWS Presets",
    welcomeCard1Sub: "Basic EC2 to GenAI",
    welcomeCard2Title: "Smart Auto-Wire",
    welcomeCard2Sub: "1-click place & link",
    welcomeCard3Title: "6 Export Formats",
    welcomeCard3Sub: "PNG·PDF·draw.io",
    welcomeHelpLink: "View Detailed User Guide & Shortcuts",
    dontShowAgain: "Don't show again",
    getStarted: "Get Started",

    // Help Modal
    helpModalTitle: "ArchiPilot User Guide",
    helpModalSub:
      "Quick guide to choosing presets, editing, shortcuts, and exporting",
    helpTabQuick: "Quick Start",
    helpTabTips: "Editing & Cloning Tips",
    helpTabShortcuts: "Shortcuts & Export",
    helpEscHint: "Press ESC to close this guide",

    // Footer
    footerCreatedBy: "Created by nchime",
    footerBlogTooltip: "Visit nchime homepage (https://nchime.github.io)",
  },
} as const;

export type UiTextDict = (typeof UI_TEXT)[Locale];
