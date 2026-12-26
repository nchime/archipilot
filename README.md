# ArchiPilot — AWS 아키텍처 구성도 스튜디오

> 검증된 AWS 아키텍처 프리셋을 선택해 편집하고 다양한 실무 포맷으로 내보내는 웹 스튜디오

![License](https://img.shields.io/badge/license-MIT-green.svg)
![TypeScript](https://img.shields.io/badge/language-TypeScript-3178C6.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)
![AWS](https://img.shields.io/badge/cloud-AWS-FF9900.svg)
[![Demo](https://img.shields.io/badge/demo-Vercel-000000.svg)](https://archipilot-three.vercel.app/)
![한국어](https://img.shields.io/badge/language-%ED%95%9C%EA%B5%AD%EC%96%B4-blue.svg)
[![English](https://img.shields.io/badge/README-English-lightgrey.svg)](./README.en.md)

🌐 **한국어** | [English](./README.en.md) · 🚀 **Live Demo**: [https://archipilot-three.vercel.app](https://archipilot-three.vercel.app/)

검증된 AWS 아키텍처 프리셋을 선택해 서비스 컨셉에 맞게 빠르게 수정하고, **PNG · SVG · PDF 리포트 · draw.io · Mermaid · JSON** 등 다양한 실무 포맷으로 즉시 내보낼 수 있는 웹 기반 AWS 아키텍처 스튜디오입니다.

![메인 화면 스크린샷](./public/og-image.jpg?raw=true)

## 데모 영상

![ArchiPilot 시연 데모](./public/demo.gif?raw=true)

> 🎬 [고화질 MP4 영상 보기](./public/demo.mp4) · [웹에서 직접 체험하기 (Vercel)](https://archipilot-three.vercel.app/)

---

## 1. 서비스 컨셉

초기 서비스 기획이나 인프라 설계 단계에서 백지(Blank Canvas) 상태로 AWS 구성도를 처음부터 그리는 번거로움을 줄이기 위해 만들었습니다.

- **프리셋 기반 빠른 시작**: 실무에서 가장 자주 쓰이는 AWS 아키텍처 패턴 9종(입문용 EC2+RDS Basic, 3-Tier 웹, 서버리스, MSA, 생성형 AI/RAG, 스타트업 MVP 등)을 미리 제공하고, 미니 구조도·난이도·개략 월 비용을 비교해 바로 선택할 수 있습니다.
- **스마트 리소스 자동 반영 (Auto-Wiring)**: `ElastiCache (Redis)`, `RDS/Aurora`, `S3`, `WAF`, `Cognito`, `SQS`, `Bedrock` 등 자주 추가하는 리소스를 선택하면 알맞은 네트워크 영역(Private/Public Subnet, VPC 외부 Managed/Edge 영역)에 자동 배치하고, 기존 컴퓨팅·엣지 노드와 연결선까지 한 번에 구성합니다.
- **자유로운 시각 편집 & 실무 내보내기**: 웹 캔버스에서 **카드형 / 아이콘형(draw.io 스타일)** 뷰 전환, 연결선 포함 복사·붙여넣기, ELKjs 자동 정렬을 활용해 빠르게 구성한 뒤 발표용 이미지(PNG/SVG), 한글 컴포넌트 명세표가 포함된 PDF 리포트, diagrams.net에서 바로 열어 추가 편집 가능한 `.drawio` 파일 등으로 내려받을 수 있습니다.

---

## 2. 주요 기능

### AWS 아키텍처 프리셋 9종
| 프리셋 | 핵심 구성 | 추천 용도 |
| :--- | :--- | :--- |
| **AWS 입문 기본 웹 구성 (EC2 + RDS)** | Route 53, VPC(Public/Private Subnet), EC2, RDS, S3, CloudWatch | AWS 초보자·개인/소규모 웹 기본 구성 |
| **표준 3-Tier 웹 애플리케이션** | CloudFront, WAF, ALB, ECS Fargate, Aurora Multi-AZ, ElastiCache | 커머스·SaaS 상용 웹/앱 서비스 |
| **서버리스 웹 & API 아키텍처** | CloudFront, S3, Cognito, API Gateway, Lambda, DynamoDB, SQS | 유휴 비용 최소화·트래픽 변동 대응 |
| **마이크로서비스 & 이벤트 드리븐** | WAF, API Gateway, EKS, EventBridge, SQS, SNS, Aurora, DynamoDB | 다중 도메인·대규모 조직 MSA |
| **생성형 AI / RAG 애플리케이션** | ALB, ECS Fargate, Amazon Bedrock, OpenSearch Vector DB, S3, Lambda | 사내 문서 검색 챗봇·AI SaaS |
| **스타트업 MVP 초저비용 웹 서비스** | Route 53, CloudFront, App Runner, RDS Single-AZ, S3, SES | 초기 MVP·PoC·빠른 출시 |
| **실시간 데이터 레이크 & 분석** | Kinesis, Data Firehose, S3(Raw/Curated), Glue, Athena, QuickSight | 행동 로그·IoT 분석 파이프라인 |
| **대용량 미디어 업로드 & 변환** | S3 Presigned URL, EventBridge, SQS, Lambda, MediaConvert, CloudFront | 숏폼·VOD·UGC 영상 스트리밍 |
| **비동기 대량 배치 & 워크플로우** | EventBridge Scheduler, Step Functions, SQS(DLQ), ECS Spot, AWS Batch | 정산·리포트 생성·대량 배치 작업 |

### 인터랙티브 편집 & 편의 기능
- **빠른 추가 (하이브리드 자동 연결)**: 추천 리소스 15종을 체크해 즉시 추가·제거하고, 이미 포함된 리소스도 `+1` 버튼으로 복수 인스턴스(예: 추가 S3 버킷, 복제 RDB) 자동 배치 및 상위 서브넷/VPC 크기 자동 확장
- **전체 팔레트 (45종 AWS 서비스 & 그룹)**: VPC, Public/Private Subnet, AZ, Auto Scaling Group 및 AWS 주요 서비스를 드래그 앤 드롭 또는 `+` 버튼으로 자유 배치
- **노드 뷰 스타일 전환 (카드형 ↔ 아이콘형)**: 기존 가로 카드형과 **draw.io 스타일(아이콘 + 하단 텍스트)**을 상단 툴바에서 1클릭 전환 (내보내기에도 그대로 반영)
- **클립보드 복사/붙여넣기 & 연결선 포함 복제**:
  - `Cmd/Ctrl + C` / `Cmd/Ctrl + V`: 단일·다중 노드 및 그룹 통째(내부 자식·내부 선 포함) 복사·붙여넣기 (다른 프리셋 간 붙여넣기 지원)
  - `Cmd/Ctrl + Shift + V` 또는 토스트 `연결선 복제` 버튼 / 인스펙터 `연결 포함 복제`: 서버 증설(Scale-out) 시 원본의 입·출력 흐름선까지 한 번에 복제
- **ELKjs 자동 정렬**: 연결 흐름 기준 좌→우 계층 자동 정렬, 중첩 그룹 크기 재조정 및 연결선 핸들 방향 자동 최적화
- **초기화 & 실행 취소**: 프리셋·빈 캔버스·불러온 프로젝트 모두 초기 상태로 복원 가능하며, 모든 편집·자동 정렬·초기화 작업은 `Cmd/Ctrl + Z`로 되돌리기 지원
- **다크 / 화이트 모드 & 한/영(`KO / EN`) 전환**: 상단 우측 토글로 테마와 언어를 즉시 전환하고 브라우저에 설정 유지
- **최초 접속 웰컴 팝업 & 인터랙티브 도움말**: 첫 방문 안내 모달(`다시 보지 않기` 지원) 및 상단 우측 3탭 사용 가이드
- **로컬 저장 및 JSON 공유**: 브라우저 `localStorage` 보관(닫았다 열어도 유지) 및 `.archipilot.json` 파일로 백업·공유

### 다중 포맷 내보내기
- **PNG (`.png`)**: 2x / 3x 고해상도 래스터 이미지 (흰색·다크·투명 배경 선택)
- **SVG (`.svg`)**: 확대해도 깨지지 않는 벡터 그래픽
- **PDF (`.pdf`)**: 가로 A4 1페이지 구성도 단독 또는 2페이지 설계 리포트(아키텍처 개요 + 사용 컴포넌트 명세표)
- **draw.io (`.drawio`)**: `mxgraph.aws4` 공식 AWS 아이콘 및 VPC/Subnet 컨테이너가 매핑된 diagrams.net 호환 XML
- **Mermaid (`.mmd`)**: GitHub·Notion·Markdown 문서 삽입용 `flowchart LR` 코드 미리보기·복사·다운로드
- **프로젝트 JSON (`.archipilot.json`)**: 전체 노드·그룹·연결선·메모 원본 백업 및 재편집

---

## 3. 설치 및 실행 방법

### 사전 요구사항
- **Node.js**: v20 이상 권장 (v25 환경 검증 완료)
- **npm**: v10 이상

### 설치
```bash
git clone https://github.com/nchime/archipilot.git
cd archipilot
npm install
```

### 개발 서버 실행
```bash
npm run dev
```
실행 후 브라우저에서 [http://localhost:3000](http://localhost:3000)에 접속합니다.

### 프로덕션 빌드 및 실행
```bash
npm run build
npm run start
```

---

## 4. 사용 방법

1. **프리셋 선택**: 첫 화면에서 카테고리를 필터링하거나 키워드(예: `EC2`, `ECS`, `서버리스`, `Bedrock`, `MVP`)를 검색해 원하는 AWS 아키텍처 카드를 클릭합니다. 처음부터 직접 구성하려면 우측 상단의 **빈 캔버스 시작**을 클릭합니다.
2. **빠른 추가 (자동 연결)**: 에디터 좌측 **빠른 추가** 탭에서 `ElastiCache (Redis)`, `RDS (RDB)`, `Amazon S3`, `AWS WAF` 등 필요한 리소스를 클릭하면 알맞은 서브넷/영역에 자동 배치되고 기존 노드와 자동 연결됩니다. 이미 포함된 리소스는 체크 해제로 제거하거나 `+1` 버튼으로 추가 인스턴스를 늘릴 수 있습니다.
3. **세부 편집 & 스타일 전환**:
   - **뷰 스타일**: 상단 툴바의 **카드형 / 아이콘형** 버튼으로 draw.io 스타일 뷰를 전환할 수 있습니다.
   - **직접 배치**: 좌측 **전체 팔레트** 탭에서 원하는 AWS 서비스나 그룹(VPC, Subnet 등)을 캔버스로 드래그합니다.
   - **연결선 추가**: 노드 테두리에 마우스를 올려 나타나는 연결점을 다른 노드로 드래그합니다.
   - **속성 수정**: 노드·그룹·연결선을 클릭해 우측 인스펙터에서 이름, 스펙, 설계 메모, 소속 그룹, 동기/비동기 흐름을 수정합니다.
4. **정돈 및 초기화**:
   - **자동 정렬**: 상단 툴바의 **자동 정렬** 버튼으로 전체 노드와 그룹을 ELKjs 계층 레이아웃으로 깔끔하게 정돈합니다.
   - **초기화**: 상단 툴바의 **초기화** 버튼으로 처음 열었던 초기 상태로 복원할 수 있습니다.
5. **저장 및 내보내기**: 상단 **저장** 버튼으로 브라우저에 보관하거나, **내보내기** 버튼을 눌러 원하는 포맷(PNG, SVG, PDF, draw.io, Mermaid, JSON)으로 다운로드합니다.

### 주요 단축키 및 조작
| 동작 | 방법 |
| :--- | :--- |
| 리소스·그룹 복사 / 붙여넣기 (노드만) | `Cmd + C` / `Cmd + V` (macOS) · `Ctrl + C` / `Ctrl + V` (Windows) |
| 원본 입·출력 연결선 포함 붙여넣기 | `Cmd + Shift + V` (macOS) / `Ctrl + Shift + V` (Windows) |
| 선택한 리소스 즉시 복제 / 연결 포함 복제 | `Cmd + D` / `Cmd + Shift + D` (Windows: `Ctrl`) |
| 실행 취소 (Undo) | `Cmd + Z` (macOS) / `Ctrl + Z` (Windows) |
| 다시 실행 (Redo) | `Cmd + Shift + Z` / `Ctrl + Shift + Z` |
| 선택한 노드·연결선 삭제 | `Delete` 또는 `Backspace` |
| 그룹(VPC/Subnet) 크기 조절 | 그룹 선택 후 모서리 핸들 드래그 |
| 캔버스 이동 / 확대·축소 | 빈 공간 드래그 / 마우스 휠 또는 좌측 하단 컨트롤 |

---

## 5. 기술 스택 및 프로젝트 구조

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (다크/화이트 테마), `lucide-react`
- **Diagram & Layout**: `@xyflow/react` (React Flow v12), `elkjs`
- **State**: Zustand
- **Export**: `html-to-image` (PNG/SVG), `jspdf` (PDF), 자체 결정론적 XML/Mermaid 변환기

```text
public/
├── author-icon.jpg                    # Footer 저작자 아이콘
├── demo.gif                           # README 인라인 시연 애니메이션
├── demo.mp4                           # 고화질 H.264 시연 영상
├── favicon.svg                        # 브랜드 클라우드 파비콘
├── og-image.jpg                       # SNS 공유용 Open Graph 이미지
└── welcome-hero.png                   # 웰컴 팝업 상징 이미지

src/
├── app/
│   ├── globals.css
│   ├── layout.tsx                     # Open Graph / Favicon / Theme & Locale Provider
│   └── page.tsx                       # 갤러리 ↔ 에디터 전환 + Welcome/Help 모달
├── components/
│   ├── canvas/
│   │   ├── ArchitectureCanvas.tsx     # React Flow 캔버스, 단축키, 드롭 소속, 피드백 토스트
│   │   ├── ArchEdge.tsx               # 동기/비동기 커스텀 연결선
│   │   ├── AwsGroupNode.tsx           # VPC / Subnet / AZ 크기 조절 그룹 노드
│   │   └── AwsServiceNode.tsx         # 카드형 / 아이콘형(draw.io 스타일) AWS 서비스 노드
│   ├── common/
│   │   ├── AppFooter.tsx              # 저작자 아이콘 & GitHub 링크 Footer
│   │   ├── HelpButton.tsx             # 우측 상단 도움말 버튼 & 3탭 사용 가이드 모달
│   │   └── WelcomeModal.tsx           # 최초 접속 웰컴 팝업 ("다시 보지 않기" 지원)
│   ├── editor/
│   │   ├── AwsPaletteSidebar.tsx      # 빠른 추가(스마트) / 전체 팔레트 2탭 사이드바
│   │   ├── ExportModal.tsx            # 6종 포맷 내보내기 모달
│   │   ├── InspectorPanel.tsx         # 아키텍처 개요 / 노드·그룹·연결선 속성 패널
│   │   └── StudioEditor.tsx           # 에디터 툴바(뷰 스타일·정렬·초기화·언어·테마)
│   ├── gallery/
│   │   └── PresetGallery.tsx          # 프리셋 카드 갤러리 & 미니 구조도 미리보기
│   ├── i18n/
│   │   └── LocaleProvider.tsx         # 한/영(KO/EN) 언어 상태 및 전환 버튼
│   ├── icons/
│   │   └── AwsServiceIcon.tsx         # 45종 AWS 인라인 SVG 아이콘
│   └── theme/
│       └── ThemeProvider.tsx          # 다크/화이트 테마 상태 및 전환 버튼
├── data/
│   ├── awsCatalog.ts                  # AWS 서비스 & 그룹 메타데이터/draw.io 아이콘 매핑
│   ├── presets.ts                     # 9종 AWS 아키텍처 프리셋 정의
│   └── smartAddons.ts                 # 15종 스마트 추가 리소스 배치/연결 규칙
├── lib/
│   ├── exporters.ts                   # PNG, SVG, PDF, draw.io, Mermaid, JSON 내보내기
│   ├── i18n.ts                        # 한국어/영어 UI·프리셋·애드온 번역 사전
│   ├── layout.ts                      # ELKjs 계층 자동 정렬 & 핸들 방향 최적화
│   └── smartAdd.ts                    # 자동 컨테이너 배치, 그룹 확장, Auto-Wiring 엔진
├── store/
│   └── useArchStore.ts                # Zustand 그래프 상태, 클립보드, Undo/Redo, 저장
└── types/
    └── architecture.ts                # 공통 TypeScript 타입 정의
```
