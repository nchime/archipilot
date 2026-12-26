# ArchiPilot — AWS Architecture Blueprint Studio

> A web-based AWS architecture studio for picking proven presets, customizing diagrams, and exporting to multiple formats

![License](https://img.shields.io/badge/license-MIT-green.svg)
![TypeScript](https://img.shields.io/badge/language-TypeScript-3178C6.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)
![AWS](https://img.shields.io/badge/cloud-AWS-FF9900.svg)
[![Demo](https://img.shields.io/badge/demo-Vercel-000000.svg)](https://archipilot-three.vercel.app/)
![English](https://img.shields.io/badge/language-English-blue.svg)
[![한국어](https://img.shields.io/badge/README-%ED%95%9C%EA%B5%AD%EC%96%B4-lightgrey.svg)](./README.md)

🌐 [한국어](./README.md) | **English** · 🚀 **Live Demo**: [https://archipilot-three.vercel.app](https://archipilot-three.vercel.app/)

A web-based AWS architecture studio where you can pick a battle-tested AWS blueprint, customize it effortlessly with smart auto-wiring add-ons or drag-and-drop editing, and export directly to **PNG, SVG, PDF Report, draw.io, Mermaid, and JSON**.

![Main Screenshot](./public/og-image.jpg?raw=true)

## Demo Video

![ArchiPilot Walkthrough Demo](./public/demo.gif?raw=true)

> 🎬 [Watch HD Video (MP4)](./public/demo.mp4) · [Try Live Demo on Vercel](https://archipilot-three.vercel.app/)

---

## 1. Service Concept

Designing a cloud architecture from a blank canvas during early product planning or proposal work is slow and repetitive. ArchiPilot removes that friction:

- **Preset-First Workflow**: Start from 9 curated AWS architecture blueprints (Beginner EC2+RDS, 3-Tier Web, Serverless, Microservices, GenAI/RAG, Lean MVP, Data Lake, Media Streaming, Async Batch) with live mini schematics, difficulty badges, and rough monthly cost ranges.
- **Smart Auto-Wiring Add-ons**: Select common building blocks (`ElastiCache Redis`, `RDS/Aurora`, `S3`, `WAF`, `Cognito`, `SQS`, `Bedrock`, etc.) and ArchiPilot automatically places them inside the appropriate subnet or managed zone, expands parent VPC/Subnet containers as needed, and wires realistic connections to your compute/edge nodes.
- **Flexible Visual Editing & Multi-Format Export**: Switch between **Card** and **draw.io-style Icon** node views, clone nodes with incoming/outgoing connections for instant scale-out, tidy diagrams with ELKjs auto-layout, and export cleanly for slides, specs, or further editing in diagrams.net.

---

## 2. Key Features

### 9 Curated AWS Architecture Presets
| Preset | Core Services | Ideal For |
| :--- | :--- | :--- |
| **AWS Beginner Basic Web (EC2 + RDS)** | Route 53, VPC (Public/Private Subnet), EC2, RDS, S3, CloudWatch | AWS beginners, personal & small web apps |
| **Standard 3-Tier Web Application** | CloudFront, WAF, ALB, ECS Fargate, Aurora Multi-AZ, ElastiCache | Production SaaS, e-commerce, web/mobile APIs |
| **Serverless Web & API Architecture** | CloudFront, S3, Cognito, API Gateway, Lambda, DynamoDB, SQS | Pay-per-use workloads & spiky traffic |
| **Microservices & Event-Driven (EKS)** | WAF, API Gateway, EKS, EventBridge, SQS, SNS, Aurora, DynamoDB | Multi-domain enterprise MSA teams |
| **Generative AI / RAG Application** | ALB, ECS Fargate, Amazon Bedrock, OpenSearch Vector DB, S3, Lambda | Enterprise document chatbots & AI SaaS |
| **Lean Startup MVP Web Service** | Route 53, CloudFront, App Runner, RDS Single-AZ, S3, SES | Early-stage MVPs, PoCs, fast launches |
| **Real-Time Data Lake & Analytics** | Kinesis, Data Firehose, S3 (Raw/Curated), Glue, Athena, QuickSight | Clickstream, IoT, serverless BI pipelines |
| **Media Upload & Video Transcoding** | S3 Presigned URL, EventBridge, SQS, Lambda, MediaConvert, CloudFront | Short-form video, VOD, UGC media apps |
| **Async Batch & Workflow Processing** | EventBridge Scheduler, Step Functions, SQS (DLQ), ECS Spot, AWS Batch | Billing, report generation, heavy batch jobs |

### Interactive Editing & Productivity
- **Quick Add (Hybrid Auto-Wiring)**: 15 recommended AWS add-ons with one-click toggle add/remove, `+1` multi-instance support, automatic subnet placement, parent container auto-resizing, and automatic connection wiring.
- **Full AWS Palette (45 Services & Containers)**: Drag-and-drop or click-to-add AWS Cloud, VPC, Public/Private Subnets, Availability Zones, Auto Scaling Groups, and 39+ AWS services.
- **Card vs. draw.io Icon View Toggle**: Switch instantly between horizontal **Card** nodes and **draw.io-style Icon** nodes (icon on top + centered label underneath) in the editor toolbar; exports honor the active view style.
- **Clipboard Copy/Paste & Clone with Connections**:
  - `Cmd/Ctrl + C` / `Cmd/Ctrl + V`: Copy & paste single/multi-selected nodes or entire VPC/Subnet groups (including child nodes and internal edges), even across different presets.
  - `Cmd/Ctrl + Shift + V` (or one-click toast button / Inspector button): Clone a node along with all of its original **incoming and outgoing connections** — ideal for horizontal scaling (e.g., adding a 2nd EC2 or ECS service).
- **ELKjs Auto-Layout**: Left-to-right layered automatic layout with compound VPC/Subnet sizing and automatic edge handle optimization.
- **Universal Reset & Undo/Redo**: Restore any preset, blank canvas, or imported project to its initial opened snapshot; every edit, auto-layout, and reset supports `Cmd/Ctrl + Z` undo.
- **Dark / Light Theme & KO / EN Language Switcher**: Instant theme and bilingual UI toggles in the top-right header, persisted in `localStorage`.
- **Welcome Onboarding & Interactive Help**: First-visit welcome modal ("Don't show again" checkbox) connected directly to a 3-tab user guide & shortcut reference.
- **Local Persistence & JSON Sharing**: Save up to 20 projects in browser `localStorage` or share `.archipilot.json` files across devices and teammates.

### 6 Export Formats
- **PNG (`.png`)**: 2x / 3x high-DPI raster image (light, dark, or transparent background)
- **SVG (`.svg`)**: Lossless scalable vector graphic
- **PDF (`.pdf`)**: Landscape A4 1-page diagram or 2-page architecture specification report (diagram + component inventory table)
- **draw.io (`.drawio`)**: Native mxGraph XML mapped to official `mxgraph.aws4` icons and VPC/Subnet containers for diagrams.net
- **Mermaid (`.mmd`)**: `flowchart LR` code preview, clipboard copy, and download for GitHub & Notion
- **Project JSON (`.archipilot.json`)**: Full project backup for re-importing and continued editing

---

## 3. Installation & Running Locally

### Prerequisites
- **Node.js**: v20+ recommended (verified on v25)
- **npm**: v10+

### Install
```bash
git clone https://github.com/nchime/archipilot.git
cd archipilot
npm install
```

### Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Start
```bash
npm run build
npm run start
```

---

## 4. How to Use

1. **Choose a Preset**: Filter by category or search keywords (`EC2`, `ECS`, `Serverless`, `Bedrock`, `MVP`) and click any card — or click **Blank Canvas** in the top-right to start from scratch.
2. **Quick Add (Auto-Wiring)**: Open the left **Quick Add** tab and click resources like `ElastiCache (Redis)`, `RDS (RDB)`, `Amazon S3`, or `AWS WAF` to auto-place and auto-wire them. Click active items to remove or click `+1` to add another instance.
3. **Customize & Switch View Style**:
   - Toggle **Card / Icon** in the top toolbar for classic draw.io-style AWS icons.
   - Drag services or VPC/Subnet groups from the **All Services** tab directly onto the canvas.
   - Hover a node border and drag a handle to connect nodes; click any node, group, or edge to edit properties in the right Inspector.
4. **Tidy & Reset**: Click **Auto Layout** for ELKjs hierarchical arrangement, or **Reset** to restore the initial snapshot.
5. **Save & Export**: Click **Save** for browser storage, or **Export** to download PNG, SVG, PDF, `.drawio`, Mermaid, or JSON.

### Keyboard Shortcuts
| Action | Shortcut |
| :--- | :--- |
| Copy / Paste (nodes only) | `Cmd + C` / `Cmd + V` (macOS) · `Ctrl + C` / `Ctrl + V` (Windows) |
| Paste with incoming/outgoing connections | `Cmd + Shift + V` (macOS) / `Ctrl + Shift + V` (Windows) |
| Duplicate / Duplicate with connections | `Cmd + D` / `Cmd + Shift + D` (Windows: `Ctrl`) |
| Undo | `Cmd + Z` (macOS) / `Ctrl + Z` (Windows) |
| Redo | `Cmd + Shift + Z` / `Ctrl + Shift + Z` |
| Delete selected node / edge | `Delete` or `Backspace` |
| Resize group (VPC / Subnet) | Select group and drag corner handles |
| Pan / Zoom canvas | Drag empty canvas / mouse wheel or bottom-left controls |

---

## 5. Tech Stack & Project Structure

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (Dark / Light mode), `lucide-react`
- **Diagram & Layout**: `@xyflow/react` (React Flow v12), `elkjs`
- **State**: Zustand
- **Export**: `html-to-image` (PNG/SVG), `jspdf` (PDF), deterministic draw.io XML & Mermaid generators

```text
public/
├── author-icon.jpg                    # Author avatar shown in footer
├── demo.gif                           # Inline animated walkthrough for README
├── demo.mp4                           # HD H.264 walkthrough video
├── favicon.svg                        # Brand cloud SVG favicon
├── og-image.jpg                       # Open Graph preview image for SNS sharing
└── welcome-hero.png                   # Symbolic diagram image for welcome modal

src/
├── app/
│   ├── globals.css
│   ├── layout.tsx                     # Open Graph, Favicon, Theme & Locale providers
│   └── page.tsx                       # Gallery ↔ Editor root + Welcome & Help modals
├── components/
│   ├── canvas/
│   │   ├── ArchitectureCanvas.tsx     # React Flow canvas, shortcuts, drop nesting, toasts
│   │   ├── ArchEdge.tsx               # Sync/Async custom edge with protocol pills
│   │   ├── AwsGroupNode.tsx           # Resizable VPC / Subnet / AZ container node
│   │   └── AwsServiceNode.tsx         # Card & draw.io-style Icon AWS service node
│   ├── common/
│   │   ├── AppFooter.tsx              # Author icon & GitHub link footer
│   │   ├── HelpButton.tsx             # Top-right help trigger & 3-tab user guide modal
│   │   └── WelcomeModal.tsx           # First-visit welcome popup ("Don't show again")
│   ├── editor/
│   │   ├── AwsPaletteSidebar.tsx      # 2-tab Quick Add (Smart) / All Services sidebar
│   │   ├── ExportModal.tsx            # 6-format export modal
│   │   ├── InspectorPanel.tsx         # Overview / Node / Group / Edge inspector
│   │   └── StudioEditor.tsx           # Studio toolbar (style, layout, reset, i18n, theme)
│   ├── gallery/
│   │   └── PresetGallery.tsx          # Preset gallery with live SVG mini-diagrams
│   ├── i18n/
│   │   └── LocaleProvider.tsx         # KO/EN locale context & header toggle button
│   ├── icons/
│   │   └── AwsServiceIcon.tsx         # 45 inline AWS SVG icons
│   └── theme/
│       └── ThemeProvider.tsx          # Dark/Light theme context & header toggle button
├── data/
│   ├── awsCatalog.ts                  # AWS service & group catalog + draw.io shape IDs
│   ├── presets.ts                     # 9 curated AWS architecture presets
│   └── smartAddons.ts                 # 15 smart add-on placement & auto-wiring rules
├── lib/
│   ├── exporters.ts                   # PNG, SVG, PDF, draw.io, Mermaid & JSON exporters
│   ├── i18n.ts                        # Korean & English dictionaries for UI/presets/addons
│   ├── layout.ts                      # ELKjs layered auto-layout & handle optimizer
│   └── smartAdd.ts                    # Smart container placement, resizing & auto-wiring
├── store/
│   └── useArchStore.ts                # Zustand state, clipboard, Undo/Redo & persistence
└── types/
    └── architecture.ts                # Shared TypeScript interfaces
```
