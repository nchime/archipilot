import type { ArchEdge, ArchNode, ArchitecturePreset } from "@/types/architecture";
import { MarkerType } from "@xyflow/react";

function svcNode(
  id: string,
  serviceId: string,
  label: string,
  x: number,
  y: number,
  opts?: {
    subtitle?: string;
    description?: string;
    badge?: string;
    parentId?: string;
  }
): ArchNode {
  return {
    id,
    type: "awsService",
    position: { x, y },
    ...(opts?.parentId ? { parentId: opts.parentId } : {}),
    data: {
      serviceId,
      label,
      subtitle: opts?.subtitle,
      description: opts?.description,
      badge: opts?.badge,
    },
  };
}

function grpNode(
  id: string,
  groupKind:
    | "aws_cloud"
    | "region"
    | "vpc"
    | "az"
    | "public_subnet"
    | "private_subnet"
    | "asg",
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts?: {
    subtitle?: string;
    description?: string;
    parentId?: string;
  }
): ArchNode {
  return {
    id,
    type: "awsGroup",
    position: { x, y },
    style: { width, height },
    ...(opts?.parentId ? { parentId: opts.parentId } : {}),
    data: {
      serviceId: `group.${groupKind}`,
      groupKind,
      label,
      subtitle: opts?.subtitle,
      description: opts?.description,
    },
  };
}

function archEdge(
  id: string,
  source: string,
  target: string,
  opts?: {
    label?: string;
    flowType?: "sync" | "async";
    sourceHandle?: "right" | "bottom" | "top" | "left";
    targetHandle?: "left" | "top" | "bottom" | "right";
    color?: string;
  }
): ArchEdge {
  const flowType = opts?.flowType ?? "sync";
  const color = opts?.color ?? (flowType === "async" ? "#E7157B" : "#475569");
  return {
    id,
    source,
    target,
    type: "archEdge",
    sourceHandle: opts?.sourceHandle ?? "right",
    targetHandle: opts?.targetHandle ?? "left",
    animated: flowType === "async",
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color,
      width: 16,
      height: 16,
    },
    data: {
      label: opts?.label,
      flowType,
      color,
    },
  };
}

export const ARCHITECTURE_PRESETS: ArchitecturePreset[] = [
  // 0. AWS Beginner Basic Web Server (EC2 + RDS)
  {
    id: "aws-basic-ec2-rds",
    name: "AWS 입문 기본 웹 구성 (EC2 + RDS)",
    englishName: "Basic Web Server (EC2 + RDS)",
    category: "mvp",
    tagline:
      "AWS 초보자 추천 — 가장 익숙한 단일 서버(EC2)와 관리형 DB(RDS) 기본 구조",
    description:
      "VPC 안에 Public Subnet(EC2 웹·API 서버)과 Private Subnet(RDS 데이터베이스)을 분리 배치하고, 정적 파일은 S3, 모니터링은 CloudWatch로 연결한 AWS 입문용 표준 베이직 템플릿입니다.",
    difficulty: "초급",
    estimatedCost: "$15 ~ $55 / 월 (프리티어 활용 가능)",
    scaleLabel: "입문 / 개인·소규모 웹 서비스",
    highlights: [
      "전통적인 리눅스 서버 구조와 동일해 AWS 초보자도 가장 쉽게 이해·구축 가능",
      "EC2(Public)와 RDS(Private) 서브넷 분리로 DB 외부 노출을 차단하는 기본 보안 준수",
      "프리티어(t3.micro / db.t4g.micro)로 초기 학습·사이드 프로젝트 비용 최소화",
    ],
    tradeoffs: [
      "단일 EC2 장애 시 서비스 중단 발생 — 트래픽 증가 시 ALB + Auto Scaling 확장 권장",
      "OS 보안 패치·웹서버(Nginx)·SSL 인증서 등 기본 서버 관리를 직접 수행 필요",
    ],
    recommendedFor: [
      "AWS를 처음 시작하는 개발자·학생, 포트폴리오 및 소규모 사내 웹 서비스",
      "EC2 + RDS로 단순하게 시작한 뒤 Redis·CloudFront·WAF 등을 하나씩 확장하려는 팀",
    ],
    keyServices: [
      "aws.route53",
      "aws.ec2",
      "aws.rds",
      "aws.s3",
      "aws.cloudwatch",
    ],
    nodes: [
      svcNode("users", "ext.users", "Users / Client", 20, 195, {
        subtitle: "Web / Mobile",
        description: "브라우저 또는 모바일 앱에서 접속하는 최종 사용자",
      }),
      svcNode("r53", "aws.route53", "Route 53", 230, 195, {
        subtitle: "도메인 DNS 연결",
        description: "도메인 이름을 EC2 서버의 탄력적 IP(EIP)로 연결",
      }),
      grpNode("vpc", "vpc", "Basic VPC", 450, 40, 620, 390, {
        subtitle: "10.0.0.0/16 · ap-northeast-2",
        description: "EC2와 RDS를 네트워크 수준에서 분리 배치하는 기본 VPC",
      }),
      grpNode("pub", "public_subnet", "Public Subnet", 28, 56, 260, 306, {
        parentId: "vpc",
        subtitle: "10.0.1.0/24 · 웹/앱 서버",
        description: "인터넷 게이트웨이(IGW)를 통해 외부 접속이 허용된 서브넷",
      }),
      grpNode("priv", "private_subnet", "Private Subnet", 324, 56, 268, 306, {
        parentId: "vpc",
        subtitle: "10.0.10.0/24 · DB 전용",
        description: "외부 인터넷 직접 접근이 차단된 데이터베이스 전용 보안 서브넷",
      }),
      svcNode("ec2", "aws.ec2", "Amazon EC2", 40, 110, {
        parentId: "pub",
        subtitle: "t3.micro · Web + API",
        badge: "Basic Server",
        description:
          "Nginx + Node.js / Spring / Django 등을 단일 서버에서 실행 (Elastic IP 연결)",
      }),
      svcNode("rds", "aws.rds", "Amazon RDS", 44, 110, {
        parentId: "priv",
        subtitle: "PostgreSQL / MySQL · Single-AZ",
        badge: "Database",
        description:
          "자동 백업과 패치를 제공하는 관리형 관계형 데이터베이스 (EC2 보안 그룹에서만 허용)",
      }),
      svcNode("s3", "aws.s3", "Amazon S3", 480, 468, {
        subtitle: "이미지 · 업로드 파일",
        description: "EC2 디스크 대신 사용자 업로드 파일 및 백업을 안전하게 저장",
      }),
      svcNode("cw", "aws.cloudwatch", "CloudWatch", 760, 468, {
        subtitle: "서버 로그 · 비용 알람",
        description: "EC2 CPU/메모리 모니터링 및 프리티어 초과 방지 비용 알람",
      }),
    ],
    edges: [
      archEdge("e1", "users", "r53", {
        label: "DNS",
        sourceHandle: "right",
        targetHandle: "left",
      }),
      archEdge("e2", "r53", "ec2", {
        label: "HTTP / HTTPS",
        sourceHandle: "right",
        targetHandle: "left",
      }),
      archEdge("e3", "ec2", "rds", {
        label: "SQL (3306/5432)",
        sourceHandle: "right",
        targetHandle: "left",
      }),
      archEdge("e4", "ec2", "s3", {
        label: "Upload / Read",
        sourceHandle: "bottom",
        targetHandle: "top",
      }),
      archEdge("e5", "ec2", "cw", {
        label: "Logs / Metrics",
        flowType: "async",
        sourceHandle: "bottom",
        targetHandle: "top",
      }),
    ],
  },

  // 1. Standard 3-Tier Web Application
  {
    id: "aws-3tier-web-ecs",
    name: "표준 3-Tier 웹 애플리케이션",
    englishName: "Standard 3-Tier Web App (ECS + Aurora)",
    category: "web",
    tagline: "상용 웹·앱 서비스의 정석 — 컨테이너 오토스케일링과 Multi-AZ DB",
    description:
      "CloudFront + WAF로 엣지 보안과 캐싱을 확보하고, VPC 내 Public/Private Subnet 분리 구조에서 ECS Fargate와 Aurora PostgreSQL, ElastiCache를 운영하는 가장 검증된 프로덕션 웹 아키텍처입니다.",
    difficulty: "중급",
    estimatedCost: "$180 ~ $450 / 월",
    scaleLabel: "MAU 1만 ~ 20만",
    highlights: [
      "Public / Private Subnet 네트워크 격리로 높은 보안성",
      "ECS Fargate 기반 서버 관리 없는 무중단 배포 및 자동 확장",
      "Aurora Multi-AZ + ElastiCache 조합으로 안정적 고가용성 확보",
    ],
    tradeoffs: [
      "NAT Gateway 및 Multi-AZ 구성으로 최소 고정 비용 발생",
      "초기 VPC 라우팅 및 보안 그룹 설정 필요",
    ],
    recommendedFor: [
      "커머스·커뮤니티·SaaS 정식 상용 서비스",
      "보안과 확장성의 균형이 중요한 웹/모바일 백엔드",
    ],
    keyServices: [
      "aws.cloudfront",
      "aws.waf",
      "aws.alb",
      "aws.ecs_fargate",
      "aws.aurora",
      "aws.elasticache",
      "aws.s3",
    ],
    nodes: [
      svcNode("users", "ext.users", "Users / Client", 20, 210, {
        subtitle: "Web / Mobile",
        description: "브라우저 및 모바일 앱을 통해 접속하는 최종 사용자",
      }),
      svcNode("r53", "aws.route53", "Route 53", 240, 120, {
        subtitle: "DNS Routing",
        description: "커스텀 도메인 DNS 라우팅 및 헬스 체크",
      }),
      svcNode("cf", "aws.cloudfront", "CloudFront", 240, 240, {
        subtitle: "Global CDN",
        description: "정적 자산 캐싱 및 HTTPS TLS 종단 처리",
      }),
      svcNode("waf", "aws.waf", "AWS WAF", 240, 360, {
        subtitle: "Web Firewall",
        description: "SQLi, XSS, 봇 트래픽 차단",
      }),
      grpNode("vpc", "vpc", "Production VPC", 470, 40, 810, 480, {
        subtitle: "10.0.0.0/16 · ap-northeast-2",
        description: "프로덕션 리소스가 격리 배포되는 메인 가상 네트워크",
      }),
      grpNode("pub", "public_subnet", "Public Subnet (2 AZ)", 28, 56, 224, 390, {
        parentId: "vpc",
        subtitle: "10.0.1.0/24, 10.0.2.0/24",
      }),
      grpNode("priv-app", "private_subnet", "Private App Subnet", 280, 56, 230, 390, {
        parentId: "vpc",
        subtitle: "10.0.10.0/24",
      }),
      grpNode("priv-db", "private_subnet", "Private Data Subnet", 540, 56, 240, 390, {
        parentId: "vpc",
        subtitle: "10.0.20.0/24 (Isolated)",
      }),
      svcNode("alb", "aws.alb", "ALB", 22, 110, {
        parentId: "pub",
        subtitle: "L7 Load Balancer",
        description: "HTTPS 트래픽을 ECS Fargate 타깃 그룹으로 분산",
      }),
      svcNode("nat", "aws.nat", "NAT Gateway", 22, 245, {
        parentId: "pub",
        subtitle: "Outbound Internet",
        description: "프라이빗 서브넷의 외부 API/패키지 통신 지원",
      }),
      svcNode("ecs", "aws.ecs_fargate", "ECS Fargate", 25, 110, {
        parentId: "priv-app",
        subtitle: "Auto Scaling (2~10)",
        badge: "Core API",
        description: "Docker 컨테이너 기반 백엔드 API 서버 (무서버 관리)",
      }),
      svcNode("secrets", "aws.secretsmanager", "Secrets Manager", 25, 250, {
        parentId: "priv-app",
        subtitle: "DB Credentials",
        description: "DB 접속 정보 및 외부 API 키 안전 저장",
      }),
      svcNode("aurora", "aws.aurora", "Aurora PostgreSQL", 30, 95, {
        parentId: "priv-db",
        subtitle: "Multi-AZ Cluster",
        badge: "Primary DB",
        description: "고가용성 관계형 메인 데이터베이스 (Writer + Reader)",
      }),
      svcNode("redis", "aws.elasticache", "ElastiCache Redis", 30, 240, {
        parentId: "priv-db",
        subtitle: "Session & Cache",
        description: "조회 성능 향상용 캐시 및 세션 스토어",
      }),
      svcNode("s3", "aws.s3", "Amazon S3", 500, 560, {
        subtitle: "Static Assets & Media",
        description: "프론트엔드 빌드 파일 및 사용자 업로드 이미지 저장",
      }),
      svcNode("cw", "aws.cloudwatch", "CloudWatch", 760, 560, {
        subtitle: "Logs / Metrics / Alarm",
        description: "컨테이너 로그 중앙 수집 및 장애 알림",
      }),
    ],
    edges: [
      archEdge("e1", "users", "r53", { label: "DNS", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e2", "users", "cf", { label: "HTTPS", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e3", "waf", "cf", { label: "Inspect", sourceHandle: "top", targetHandle: "bottom", color: "#DD344C" }),
      archEdge("e4", "cf", "alb", { label: "API Traffic", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e5", "cf", "s3", { label: "Static", sourceHandle: "bottom", targetHandle: "left" }),
      archEdge("e6", "alb", "ecs", { label: "HTTP/8080", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e7", "ecs", "aurora", { label: "SQL/5432", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e8", "ecs", "redis", { label: "Cache", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e9", "ecs", "secrets", { label: "Auth", sourceHandle: "bottom", targetHandle: "top", color: "#DD344C" }),
      archEdge("e10", "ecs", "s3", { label: "Upload", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e11", "ecs", "cw", { label: "Logs", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
    ],
  },

  // 2. Serverless Web & API Backend
  {
    id: "aws-serverless-api",
    name: "서버리스 웹 & API 아키텍처",
    englishName: "Serverless SPA & API (Lambda + DynamoDB)",
    category: "serverless",
    tagline: "사용량 기반 과금 — 운영 부담 제로 & 트래픽 급증 자동 대응",
    description:
      "정적 프론트엔드는 S3+CloudFront로 서빙하고, 인증(Cognito)과 API Gateway + Lambda + DynamoDB로 완전 서버리스 백엔드를 구성합니다. 유휴 비용이 거의 없고 스파이크 트래픽에 즉시 확장됩니다.",
    difficulty: "초급",
    estimatedCost: "$15 ~ $90 / 월",
    scaleLabel: "소규모 ~ 급격한 트래픽 변동",
    highlights: [
      "요청당 과금(Pay-per-use)으로 초기 고정비 극소화",
      "서버 패치·오토스케일링 튜닝 등 인프라 운영 부담 제거",
      "SQS 비동기 워커 분리로 API 응답 속도 안정화",
    ],
    tradeoffs: [
      "Lambda Cold Start 및 실행 시간(최대 15분) 제약",
      "복잡한 관계형 조인이 많은 도메인은 DynamoDB 모델링 난이도 존재",
    ],
    recommendedFor: [
      "트래픽 패턴이 불규칙한 이벤트/캠페인·신규 SaaS",
      "인프라 전담 인력 없이 빠르게 출시해야 하는 팀",
    ],
    keyServices: [
      "aws.cloudfront",
      "aws.s3",
      "aws.cognito",
      "aws.apigateway",
      "aws.lambda",
      "aws.dynamodb",
      "aws.sqs",
    ],
    nodes: [
      svcNode("users", "ext.users", "Users / SPA", 30, 220, {
        subtitle: "React / Next / Mobile",
      }),
      grpNode("cloud", "aws_cloud", "AWS Serverless Architecture", 260, 30, 960, 490, {
        subtitle: "Fully Managed · Pay-per-request",
      }),
      svcNode("cf", "aws.cloudfront", "CloudFront", 40, 80, {
        parentId: "cloud",
        subtitle: "SPA CDN",
        description: "프론트엔드 정적 번들 글로벌 배포",
      }),
      svcNode("s3web", "aws.s3", "S3 (Web Hosting)", 280, 80, {
        parentId: "cloud",
        subtitle: "Static Frontend",
        description: "빌드된 HTML/JS/CSS 정적 파일 호스팅",
      }),
      svcNode("cognito", "aws.cognito", "Amazon Cognito", 40, 345, {
        parentId: "cloud",
        subtitle: "JWT / OAuth Auth",
        description: "회원가입, 소셜 로그인 및 JWT 인증 처리",
      }),
      svcNode("apigw", "aws.apigateway", "API Gateway", 40, 215, {
        parentId: "cloud",
        subtitle: "HTTP / REST API",
        badge: "Entrypoint",
        description: "API 라우팅, JWT 검증, 사용량 제한(Throttling)",
      }),
      svcNode("lambda-api", "aws.lambda", "Lambda (API)", 280, 215, {
        parentId: "cloud",
        subtitle: "Node.js / Python",
        badge: "Serverless",
        description: "핵심 비즈니스 로직을 수행하는 API 핸들러 함수",
      }),
      svcNode("ddb", "aws.dynamodb", "DynamoDB", 540, 120, {
        parentId: "cloud",
        subtitle: "On-Demand NoSQL",
        badge: "Database",
        description: "한 자릿수 ms 지연 시간의 완전관리형 키-값/문서 DB",
      }),
      svcNode("sqs", "aws.sqs", "Amazon SQS", 540, 260, {
        parentId: "cloud",
        subtitle: "Async Job Queue",
        description: "이메일 발송·웹훅 등 비동기 작업 버퍼링",
      }),
      svcNode("lambda-worker", "aws.lambda", "Lambda (Worker)", 760, 260, {
        parentId: "cloud",
        subtitle: "Queue Consumer",
        description: "SQS 메시지를 소비해 백그라운드 작업 처리",
      }),
      svcNode("ses", "aws.ses", "Amazon SES", 760, 385, {
        parentId: "cloud",
        subtitle: "Email Notification",
      }),
      svcNode("cw", "aws.cloudwatch", "CloudWatch", 280, 385, {
        parentId: "cloud",
        subtitle: "Logs & Alarms",
      }),
    ],
    edges: [
      archEdge("e1", "users", "cf", { label: "Static Web", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e2", "users", "apigw", { label: "HTTPS API", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e3", "users", "cognito", { label: "Sign In", sourceHandle: "right", targetHandle: "left", color: "#DD344C" }),
      archEdge("e4", "cf", "s3web", { label: "OAC", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e5", "apigw", "cognito", { label: "Verify JWT", sourceHandle: "bottom", targetHandle: "top", color: "#DD344C" }),
      archEdge("e6", "apigw", "lambda-api", { label: "Invoke", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e7", "lambda-api", "ddb", { label: "CRUD", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e8", "lambda-api", "sqs", { label: "Enqueue", flowType: "async", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e9", "sqs", "lambda-worker", { label: "Trigger", flowType: "async", sourceHandle: "right", targetHandle: "left" }),
      archEdge("e10", "lambda-worker", "ddb", { label: "Update", sourceHandle: "top", targetHandle: "right" }),
      archEdge("e11", "lambda-worker", "ses", { label: "Send Mail", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e12", "lambda-api", "cw", { label: "Logs", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
    ],
  },

  // 3. Microservices & Event-Driven (EKS)
  {
    id: "aws-microservices-eks",
    name: "마이크로서비스 & 이벤트 드리븐",
    englishName: "Event-Driven Microservices (EKS + EventBridge)",
    category: "microservices",
    tagline: "대규모 도메인 분리 — Kubernetes(EKS)와 비동기 이벤트 버스 기반",
    description:
      "회원·주문·결제 등 독립 배포 가능한 마이크로서비스를 EKS에서 운영하고, 서비스 간 결합도를 낮추기 위해 EventBridge와 SQS/SNS를 통해 비동기 이벤트를 교환하는 엔터프라이즈 MSA 구성입니다.",
    difficulty: "고급",
    estimatedCost: "$550 ~ $1,400 / 월",
    scaleLabel: "중·대규모 팀 / 멀티 도메인",
    highlights: [
      "도메인별 독립 배포·확장 및 장애 격리(Fault Isolation)",
      "EventBridge + SQS 기반 느슨한 결합(Loose Coupling)",
      "Polyglot Persistence(서비스별 최적 DB: Aurora / DynamoDB)",
    ],
    tradeoffs: [
      "EKS 컨트롤 플레인·노드 운영 및 분산 추적(Observability) 복잡도 높음",
      "소규모 팀에서는 모놀리스/ECS 대비 초기 오버헤드 큼",
    ],
    recommendedFor: [
      "복수 개발 스쿼드가 협업하는 대형 플랫폼·이커머스·핀테크",
      "Kubernetes 표준 생태계(Helm, ArgoCD, Istio)를 활용하는 조직",
    ],
    keyServices: [
      "aws.waf",
      "aws.apigateway",
      "aws.eks",
      "aws.eventbridge",
      "aws.sqs",
      "aws.aurora",
      "aws.dynamodb",
    ],
    nodes: [
      svcNode("users", "ext.users", "Clients", 20, 235, { subtitle: "Web / App / Partner" }),
      svcNode("waf", "aws.waf", "WAF + CloudFront", 220, 235, { subtitle: "Edge Security" }),
      grpNode("vpc", "vpc", "MSA Production VPC", 440, 30, 860, 500, {
        subtitle: "10.10.0.0/16 · Multi-AZ",
      }),
      svcNode("apigw", "aws.apigateway", "API Gateway / Ingress", 28, 205, {
        parentId: "vpc",
        subtitle: "Routing & Auth",
      }),
      grpNode("eks-grp", "private_subnet", "Amazon EKS Cluster (Private Subnet)", 236, 48, 224, 415, {
        parentId: "vpc",
        subtitle: "Managed Node Group / Karpenter",
      }),
      svcNode("svc-user", "aws.eks", "User Service", 24, 62, {
        parentId: "eks-grp",
        subtitle: "Pod · Auth/Profile",
      }),
      svcNode("svc-order", "aws.eks", "Order Service", 24, 182, {
        parentId: "eks-grp",
        subtitle: "Pod · Checkout",
        badge: "Core",
      }),
      svcNode("svc-pay", "aws.eks", "Payment / Notify", 24, 302, {
        parentId: "eks-grp",
        subtitle: "Pod · Async Consumer",
      }),
      svcNode("eb", "aws.eventbridge", "EventBridge", 495, 195, {
        parentId: "vpc",
        subtitle: "Domain Event Bus",
        description: "OrderCreated, PaymentCompleted 등 도메인 이벤트 라우팅",
      }),
      svcNode("sqs", "aws.sqs", "SQS + DLQ", 495, 330, {
        parentId: "vpc",
        subtitle: "Reliable Queue",
        description: "재시도 및 장애 메시지 격리를 보장하는 큐",
      }),
      svcNode("aurora", "aws.aurora", "Aurora (Order/Pay)", 675, 100, {
        parentId: "vpc",
        subtitle: "Transactional RDB",
      }),
      svcNode("ddb", "aws.dynamodb", "DynamoDB (Catalog)", 675, 225, {
        parentId: "vpc",
        subtitle: "High-Throughput NoSQL",
      }),
      svcNode("sns", "aws.sns", "Amazon SNS", 675, 355, {
        parentId: "vpc",
        subtitle: "Push / Alert Fan-out",
      }),
    ],
    edges: [
      archEdge("e1", "users", "waf", { label: "HTTPS" }),
      archEdge("e2", "waf", "apigw", { label: "Filtered" }),
      archEdge("e3", "apigw", "svc-user", { label: "/users" }),
      archEdge("e4", "apigw", "svc-order", { label: "/orders" }),
      archEdge("e5", "svc-user", "aurora", { label: "SQL" }),
      archEdge("e6", "svc-order", "aurora", { label: "TX" }),
      archEdge("e7", "svc-order", "ddb", { label: "Read" }),
      archEdge("e8", "svc-order", "eb", { label: "OrderCreated", flowType: "async" }),
      archEdge("e9", "eb", "sqs", { label: "Route", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e10", "sqs", "svc-pay", { label: "Consume", flowType: "async", sourceHandle: "left", targetHandle: "right" }),
      archEdge("e11", "svc-pay", "sns", { label: "Notify", flowType: "async", sourceHandle: "bottom", targetHandle: "bottom" }),
    ],
  },

  // 4. Generative AI & RAG Application (Amazon Bedrock)
  {
    id: "aws-genai-rag-bedrock",
    name: "생성형 AI / RAG 애플리케이션",
    englishName: "GenAI & RAG Platform (Bedrock + OpenSearch)",
    category: "ai_data",
    tagline: "사내 문서 기반 AI 챗봇·에이전트 — Bedrock LLM과 벡터 검색 파이프라인",
    description:
      "S3에 업로드된 사내 문서를 Lambda로 청킹·임베딩하여 OpenSearch 벡터 DB에 색인하고, 사용자 질의 시 ECS API가 벡터 검색 + Amazon Bedrock 파운데이션 모델을 호출해 근거 기반 답변을 스트리밍하는 RAG 구성입니다.",
    difficulty: "중급",
    estimatedCost: "$250 ~ $700 / 월",
    scaleLabel: "사내 지식검색 / AI SaaS",
    highlights: [
      "Amazon Bedrock으로 GPU 서버 운영 없이 Claude 등 최신 LLM 호출",
      "문서 색인 파이프라인(비동기)과 실시간 질의 경로 분리",
      "데이터가 AWS 리전 외부로 유출되지 않는 엔터프라이즈 보안",
    ],
    tradeoffs: [
      "OpenSearch Serverless 최소 OCU 비용 및 LLM 토큰 사용량 모니터링 필요",
      "청킹 전략·프롬프트 평가(Eval) 파이프라인 추가 고려 권장",
    ],
    recommendedFor: [
      "사내 문서 검색 AI 어시스턴트, 고객 CS 챗봇",
      "도메인 특화 문서를 활용하는 생성형 AI SaaS",
    ],
    keyServices: [
      "aws.bedrock",
      "aws.opensearch",
      "aws.ecs_fargate",
      "aws.s3",
      "aws.lambda",
      "aws.dynamodb",
      "aws.cognito",
    ],
    nodes: [
      svcNode("users", "ext.users", "AI Web Client", 20, 175, {
        subtitle: "SSE Streaming UI",
      }),
      svcNode("cf", "aws.cloudfront", "CloudFront + Cognito", 230, 175, {
        subtitle: "Auth & Edge",
      }),
      grpNode("vpc", "vpc", "AI Application VPC", 450, 30, 500, 300, {
        subtitle: "Private Backend & Streaming",
      }),
      svcNode("alb", "aws.alb", "ALB", 26, 120, {
        parentId: "vpc",
        subtitle: "SSE / WebSocket",
      }),
      svcNode("api", "aws.ecs_fargate", "RAG Orchestrator API", 250, 120, {
        parentId: "vpc",
        subtitle: "FastAPI / Next.js",
        badge: "Streaming",
        description: "질의 임베딩, 하이브리드 검색, 프롬프트 조합 및 스트리밍 응답",
      }),
      svcNode("bedrock", "aws.bedrock", "Amazon Bedrock", 1010, 70, {
        subtitle: "LLM & Embeddings",
        badge: "GenAI",
        description: "답변 생성 LLM 및 문서/질의 벡터 임베딩 모델 호출",
      }),
      svcNode("os", "aws.opensearch", "OpenSearch Vector DB", 1010, 210, {
        subtitle: "k-NN Vector Index",
        description: "청킹된 문서 벡터 저장 및 유사도 기반 검색",
      }),
      svcNode("ddb", "aws.dynamodb", "DynamoDB", 1010, 355, {
        subtitle: "Chat History & Feedback",
        description: "사용자별 대화 세션 및 피드백 이력 저장",
      }),
      grpNode("ingest", "private_subnet", "Document Ingestion Pipeline", 450, 365, 500, 150, {
        subtitle: "Async Indexing Flow",
      }),
      svcNode("s3doc", "aws.s3", "S3 (Knowledge Docs)", 26, 52, {
        parentId: "ingest",
        subtitle: "PDF / Markdown / Wiki",
      }),
      svcNode("ing-fn", "aws.lambda", "Lambda (Chunk & Embed)", 260, 52, {
        parentId: "ingest",
        subtitle: "Parser & Indexer",
        description: "S3 업로드 이벤트 트리거로 텍스트 추출·청킹·벡터화",
      }),
    ],
    edges: [
      archEdge("e1", "users", "cf", { label: "HTTPS / SSE" }),
      archEdge("e2", "cf", "alb", { label: "API" }),
      archEdge("e3", "alb", "api", { label: "Forward" }),
      archEdge("e4", "api", "os", { label: "Vector Search" }),
      archEdge("e5", "api", "bedrock", { label: "Prompt / Stream", color: "#01A88D" }),
      archEdge("e6", "api", "ddb", { label: "Save Chat" }),
      archEdge("e7", "s3doc", "ing-fn", { label: "S3 Event", flowType: "async" }),
      archEdge("e8", "ing-fn", "bedrock", { label: "Embed", flowType: "async", color: "#01A88D" }),
      archEdge("e9", "ing-fn", "os", { label: "Upsert Vector", flowType: "async" }),
    ],
  },

  // 5. Lean Startup MVP
  {
    id: "aws-lean-startup-mvp",
    name: "스타트업 MVP 초저비용 웹 서비스",
    englishName: "Lean Startup MVP (App Runner + RDS)",
    category: "mvp",
    tagline: "최소 비용·최단 시간 출시 — 복잡한 VPC/K8s 없이 바로 배포",
    description:
      "GitHub 코드나 Docker 이미지만 연결하면 자동 빌드·HTTPS·스케일링을 제공하는 App Runner와 Single-AZ RDS, S3로 구성된 초경량 아키텍처입니다. 초기 제품 시장성 검증(PMF)에 최적화되어 있습니다.",
    difficulty: "초급",
    estimatedCost: "$35 ~ $110 / 월",
    scaleLabel: "초기 MVP / MAU 1만 이하",
    highlights: [
      "VPC/ALB/NAT 등 복잡한 네트워크 구축 없이 반나절 만에 배포",
      "월 5~15만원 수준의 매우 합리적인 초기 인프라 비용",
      "트래픽 성장 시 ECS Fargate + Aurora 구조로 자연스럽게 전환 가능",
    ],
    tradeoffs: [
      "Single-AZ RDS는 장애 시 복구 시간(RTO) 발생 — 정식 성장기엔 Multi-AZ 전환 권장",
      "복잡한 사내 VPN·고급 L7 라우팅 요구에는 제약",
    ],
    recommendedFor: [
      "1~3인 초기 스타트업, 해커톤, 사이드 프로젝트, PoC",
      "인프라보다 제품 개발 속도가 최우선인 팀",
    ],
    keyServices: [
      "aws.route53",
      "aws.cloudfront",
      "aws.apprunner",
      "aws.rds",
      "aws.s3",
      "aws.ses",
    ],
    nodes: [
      svcNode("users", "ext.users", "Users", 30, 195, { subtitle: "Web / Mobile" }),
      svcNode("r53", "aws.route53", "Route 53", 250, 95, { subtitle: "Custom Domain" }),
      svcNode("cf", "aws.cloudfront", "CloudFront", 250, 220, { subtitle: "CDN & SSL" }),
      grpNode("cloud", "aws_cloud", "AWS Managed MVP Stack", 480, 50, 680, 410, {
        subtitle: "Zero-Ops · Low Cost",
      }),
      svcNode("apprunner", "aws.apprunner", "AWS App Runner", 45, 130, {
        parentId: "cloud",
        subtitle: "Auto Build & Scale",
        badge: "Web + API",
        description: "Next.js / Spring / FastAPI 컨테이너 자동 배포 및 HTTPS 제공",
      }),
      svcNode("rds", "aws.rds", "RDS PostgreSQL", 320, 70, {
        parentId: "cloud",
        subtitle: "db.t4g.micro / Single-AZ",
        description: "저비용 관리형 관계형 데이터베이스 (자동 백업 활성화)",
      }),
      svcNode("s3", "aws.s3", "Amazon S3", 320, 185, {
        parentId: "cloud",
        subtitle: "Images & Uploads",
      }),
      svcNode("ses", "aws.ses", "Amazon SES", 320, 300, {
        parentId: "cloud",
        subtitle: "Auth & Alert Emails",
      }),
      svcNode("cw", "aws.cloudwatch", "CloudWatch", 45, 295, {
        parentId: "cloud",
        subtitle: "Basic Logs & Billing Alarm",
      }),
    ],
    edges: [
      archEdge("e1", "users", "r53", { label: "DNS" }),
      archEdge("e2", "users", "cf", { label: "HTTPS" }),
      archEdge("e3", "cf", "apprunner", { label: "Dynamic" }),
      archEdge("e4", "cf", "s3", { label: "Media", sourceHandle: "bottom", targetHandle: "left" }),
      archEdge("e5", "apprunner", "rds", { label: "SQL" }),
      archEdge("e6", "apprunner", "s3", { label: "Presigned" }),
      archEdge("e7", "apprunner", "ses", { label: "Email", flowType: "async" }),
      archEdge("e8", "apprunner", "cw", { label: "Logs", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
    ],
  },

  // 6. Real-time Data Lake & Analytics Pipeline
  {
    id: "aws-data-lake-analytics",
    name: "실시간 데이터 레이크 & 분석 파이프라인",
    englishName: "Serverless Data Lake (Kinesis + Glue + Athena)",
    category: "ai_data",
    tagline: "로그·클릭스트림·IoT 데이터 수집부터 서버리스 SQL 분석과 BI 대시보드까지",
    description:
      "실시간 유입 이벤트를 Kinesis와 Firehose로 S3 데이터 레이크에 적재하고, AWS Glue로 Parquet 변환·카탈로그화한 뒤 Athena와 QuickSight로 서버리스 분석 및 시각화를 수행하는 모던 데이터 파이프라인입니다.",
    difficulty: "중급",
    estimatedCost: "$120 ~ $400 / 월",
    scaleLabel: "일 수백만 ~ 수억 건 이벤트",
    highlights: [
      "별도 데이터 웨어하우스 상시 가동 없이 S3 + Athena로 스캔량 기반 과금",
      "Raw / Curated 2계층 데이터 레이크로 재처리 및 데이터 거버넌스 용이",
      "실시간 스트리밍 수집과 배치 ETL의 깔끔한 결합",
    ],
    tradeoffs: [
      "초저지연 초단위 OLAP 대시보드에는 Redshift 또는 ClickHouse 보완 고려",
      "파티셔닝 및 Parquet 포맷 최적화 미흡 시 Athena 스캔 비용 증가",
    ],
    recommendedFor: [
      "앱 행동 로그 분석, 서비스 지표 대시보드, IoT 텔레메트리",
      "데이터 팀 규모가 작아 서버리스 분석 스택이 필요한 조직",
    ],
    keyServices: [
      "aws.kinesis",
      "aws.firehose",
      "aws.s3",
      "aws.glue",
      "aws.athena",
      "aws.quicksight",
    ],
    nodes: [
      svcNode("src", "ext.users", "Apps / IoT / Logs", 20, 190, {
        subtitle: "Event Producers",
      }),
      grpNode("ingest", "aws_cloud", "1. Streaming Ingestion", 240, 60, 240, 350, {
        subtitle: "Real-time Capture",
      }),
      svcNode("kinesis", "aws.kinesis", "Kinesis Data Streams", 30, 75, {
        parentId: "ingest",
        subtitle: "Real-time Buffer",
      }),
      svcNode("firehose", "aws.firehose", "Data Firehose", 30, 215, {
        parentId: "ingest",
        subtitle: "Batch & Compress",
      }),
      grpNode("lake", "aws_cloud", "2. S3 Data Lake & ETL", 530, 60, 440, 350, {
        subtitle: "Raw → Curated (Parquet)",
      }),
      svcNode("s3raw", "aws.s3", "S3 (Raw Zone)", 30, 75, {
        parentId: "lake",
        subtitle: "JSON / Gzip",
      }),
      svcNode("glue", "aws.glue", "AWS Glue ETL", 30, 215, {
        parentId: "lake",
        subtitle: "Spark / Data Catalog",
        description: "스키마 추론 및 분석 최적 Parquet 파티셔닝 변환",
      }),
      svcNode("s3cur", "aws.s3", "S3 (Curated Zone)", 235, 145, {
        parentId: "lake",
        subtitle: "Parquet / Iceberg",
        badge: "Analytics Ready",
      }),
      grpNode("bi", "aws_cloud", "3. Query & BI", 1020, 60, 240, 350, {
        subtitle: "Serverless Insights",
      }),
      svcNode("athena", "aws.athena", "Amazon Athena", 30, 75, {
        parentId: "bi",
        subtitle: "Presto/Trino SQL",
      }),
      svcNode("qs", "aws.quicksight", "QuickSight BI", 30, 215, {
        parentId: "bi",
        subtitle: "Executive Dashboard",
      }),
    ],
    edges: [
      archEdge("e1", "src", "kinesis", { label: "Events", flowType: "async" }),
      archEdge("e2", "kinesis", "firehose", { label: "Stream", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e3", "firehose", "s3raw", { label: "Deliver", flowType: "async" }),
      archEdge("e4", "s3raw", "glue", { label: "Crawl/Read", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e5", "glue", "s3cur", { label: "Parquet", flowType: "async" }),
      archEdge("e6", "s3cur", "athena", { label: "SQL Scan" }),
      archEdge("e7", "athena", "qs", { label: "Dataset", sourceHandle: "bottom", targetHandle: "top" }),
    ],
  },

  // 7. Media Upload & Video Processing
  {
    id: "aws-media-streaming",
    name: "대용량 미디어 업로드 & 변환 파이프라인",
    englishName: "Media Processing & CDN (S3 + MediaConvert)",
    category: "serverless",
    tagline: "숏폼·강의 영상·대용량 이미지 업로드 및 자동 인코딩/스트리밍 배포",
    description:
      "클라이언트가 Presigned URL로 S3에 직접 대용량 파일을 업로드하면 EventBridge → SQS → Lambda가 MediaConvert 트랜스코딩을 실행하고, 변환된 HLS 스트림을 CloudFront로 전 세계에 고속 배포합니다.",
    difficulty: "중급",
    estimatedCost: "$80 ~ $300 / 월",
    scaleLabel: "VOD / 숏폼 / UGC 미디어",
    highlights: [
      "Presigned URL 직전송으로 API 서버 대역폭 병목 원천 차단",
      "MediaConvert 기반 다중 해상도(1080p/720p/480p) HLS 자동 변환",
      "이벤트 기반 완전 비동기 파이프라인으로 대규모 동시 업로드 처리",
    ],
    tradeoffs: [
      "트랜스코딩 분당 과금 및 CloudFront 대용량 아웃바운드 트래픽 비용 관리 필요",
    ],
    recommendedFor: [
      "온라인 강의 플랫폼, 숏폼 SNS, 커머스 리뷰 영상/이미지 서비스",
    ],
    keyServices: [
      "aws.s3",
      "aws.cloudfront",
      "aws.apigateway",
      "aws.lambda",
      "aws.eventbridge",
      "aws.mediaconvert",
      "aws.dynamodb",
    ],
    nodes: [
      svcNode("users", "ext.users", "Creator / Viewer", 20, 195, {
        subtitle: "Upload & Playback",
      }),
      svcNode("apigw", "aws.apigateway", "API Gateway", 240, 80, {
        subtitle: "Presigned URL API",
      }),
      svcNode("fn-url", "aws.lambda", "Lambda (Sign URL)", 460, 80, {
        subtitle: "Auth & URL Signer",
      }),
      svcNode("s3in", "aws.s3", "S3 (Raw Upload)", 240, 225, {
        subtitle: "Direct Upload Bucket",
        badge: "Ingest",
      }),
      svcNode("eb", "aws.eventbridge", "EventBridge", 460, 225, {
        subtitle: "ObjectCreated Rule",
      }),
      svcNode("sqs", "aws.sqs", "Amazon SQS", 680, 225, {
        subtitle: "Transcode Queue",
      }),
      svcNode("fn-job", "aws.lambda", "Lambda (Submit Job)", 680, 355, {
        subtitle: "Job Trigger",
      }),
      svcNode("mc", "aws.mediaconvert", "MediaConvert", 910, 225, {
        subtitle: "HLS / MP4 / Thumb",
        badge: "Transcoder",
      }),
      svcNode("s3out", "aws.s3", "S3 (Optimized Media)", 910, 80, {
        subtitle: "HLS Segments",
      }),
      svcNode("cf", "aws.cloudfront", "CloudFront CDN", 680, 80, {
        subtitle: "Global Video Delivery",
      }),
      svcNode("ddb", "aws.dynamodb", "DynamoDB", 910, 355, {
        subtitle: "Media Metadata & Status",
      }),
    ],
    edges: [
      archEdge("e1", "users", "apigw", { label: "1. Request URL" }),
      archEdge("e2", "apigw", "fn-url", { label: "Invoke" }),
      archEdge("e3", "users", "s3in", { label: "2. Direct PUT" }),
      archEdge("e4", "s3in", "eb", { label: "S3 Event", flowType: "async" }),
      archEdge("e5", "eb", "sqs", { label: "Buffer", flowType: "async" }),
      archEdge("e6", "sqs", "fn-job", { label: "Trigger", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e7", "fn-job", "mc", { label: "Create Job", flowType: "async" }),
      archEdge("e8", "mc", "s3out", { label: "Output HLS", flowType: "async", sourceHandle: "top", targetHandle: "bottom" }),
      archEdge("e9", "mc", "ddb", { label: "Complete", flowType: "async", sourceHandle: "bottom", targetHandle: "top" }),
      archEdge("e10", "s3out", "cf", { label: "Origin", sourceHandle: "left", targetHandle: "right" }),
      archEdge("e11", "cf", "users", { label: "3. Stream", sourceHandle: "top", targetHandle: "top", color: "#8C4FFF" }),
    ],
  },

  // 8. Async Job & Batch Processing System
  {
    id: "aws-async-batch-worker",
    name: "비동기 대량 배치 & 워크플로우 처리",
    englishName: "Async Batch & Workflow (Step Functions + ECS)",
    category: "microservices",
    tagline: "정산·리포트 생성·대량 알림·크롤링을 안정적으로 오케스트레이션",
    description:
      "정기 스케줄(EventBridge)이나 API 요청으로 시작된 장시간 작업을 Step Functions와 SQS(DLQ 포함)로 안정적으로 분배하고, Spot/Fargate 기반 배치 워커가 병렬 처리한 뒤 결과를 저장·알림 발송하는 구조입니다.",
    difficulty: "중급",
    estimatedCost: "$70 ~ $260 / 월",
    scaleLabel: "정산 / 리포트 / AI 배치 작업",
    highlights: [
      "Step Functions로 다단계 재시도·분기·실패 보상 로직을 시각화 관리",
      "SQS + Dead Letter Queue(DLQ)로 작업 유실 제로 보장",
      "Fargate Spot / AWS Batch 활용으로 대량 연산 비용 최대 70% 절감",
    ],
    tradeoffs: [
      "배치 워커는 멱등성(Idempotency) 설계가 필수",
    ],
    recommendedFor: [
      "정산·빌링 배치, 대량 PDF/엑셀 리포트 생성, 데이터 마이그레이션·크롤러",
    ],
    keyServices: [
      "aws.eventbridge",
      "aws.stepfunctions",
      "aws.sqs",
      "aws.ecs_fargate",
      "aws.batch",
      "aws.s3",
      "aws.rds",
      "aws.sns",
    ],
    nodes: [
      svcNode("sched", "aws.eventbridge", "EventBridge Scheduler", 30, 120, {
        subtitle: "Cron / Rate Trigger",
      }),
      svcNode("apigw", "aws.apigateway", "API Gateway", 30, 260, {
        subtitle: "On-Demand Job API",
      }),
      svcNode("sfn", "aws.stepfunctions", "Step Functions", 260, 190, {
        subtitle: "Workflow Orchestrator",
        badge: "State Machine",
        description: "작업 분할(Map), 재시도, 오류 분기 제어",
      }),
      svcNode("sqs", "aws.sqs", "SQS (Main + DLQ)", 490, 190, {
        subtitle: "Work Queue",
      }),
      grpNode("vpc", "vpc", "Worker VPC (Private Subnet)", 710, 45, 250, 350, {
        subtitle: "Auto-Scaled Spot Workers",
      }),
      svcNode("worker", "aws.ecs_fargate", "ECS Fargate Workers", 35, 70, {
        parentId: "vpc",
        subtitle: "Fargate Spot",
        description: "중단기 비동기 작업 병렬 처리 컨테이너",
      }),
      svcNode("batch", "aws.batch", "AWS Batch", 35, 210, {
        parentId: "vpc",
        subtitle: "Heavy Compute Jobs",
        description: "장시간·고메모리 배치 연산 전담",
      }),
      svcNode("s3", "aws.s3", "Amazon S3", 1020, 75, {
        subtitle: "Reports & Artifacts",
      }),
      svcNode("rds", "aws.rds", "Amazon RDS", 1020, 195, {
        subtitle: "Job State & Results",
      }),
      svcNode("sns", "aws.sns", "SNS / SES Alert", 1020, 315, {
        subtitle: "Completion / Failure",
      }),
    ],
    edges: [
      archEdge("e1", "sched", "sfn", { label: "Schedule", flowType: "async" }),
      archEdge("e2", "apigw", "sfn", { label: "Start Exec" }),
      archEdge("e3", "sfn", "sqs", { label: "Fan-out", flowType: "async" }),
      archEdge("e4", "sqs", "worker", { label: "Poll", flowType: "async" }),
      archEdge("e5", "sfn", "batch", { label: "Heavy Job", flowType: "async", sourceHandle: "bottom", targetHandle: "left" }),
      archEdge("e6", "worker", "s3", { label: "Write File" }),
      archEdge("e7", "worker", "rds", { label: "Commit" }),
      archEdge("e8", "batch", "s3", { label: "Export" }),
      archEdge("e9", "batch", "sns", { label: "Notify", flowType: "async" }),
      archEdge("e10", "worker", "sns", { label: "Alert", flowType: "async" }),
    ],
  },
];

export const PRESET_CATEGORIES: { id: string; label: string }[] = [
  { id: "all", label: "전체 아키텍처" },
  { id: "web", label: "웹 / 상용 서비스" },
  { id: "mvp", label: "스타트업 MVP" },
  { id: "serverless", label: "서버리스" },
  { id: "microservices", label: "MSA / 배치" },
  { id: "ai_data", label: "생성형 AI / 데이터" },
];
