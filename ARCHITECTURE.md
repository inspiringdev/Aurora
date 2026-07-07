# AESTHETIQ — High-Level Architecture

## Product overview

AESTHETIQ is a web platform that delivers personalized, evidence-based facial aesthetics analysis without surgery. Users upload 6 photos, the system analyzes 160+ markers across 10 facial categories, generates a future-self visualization, and produces a 12-week personalized protocol. The platform extends far beyond standard facial analysis with six novel innovations: 3D face morphing, aging simulation, lighting engine, community comparison, AI coaching, and voice/video optimization.

## System architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       CLIENT (Browser)                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Static HTML  │  │  CSS Design  │  │ Vanilla JS + │          │
│  │   Pages      │  │   System     │  │ Three.js +   │          │
│  │  (15 total)  │  │              │  │ Chart.js +   │          │
│  │              │  │              │  │ Web APIs     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│         │                │                  │                   │
│         └────────────────┴──────────────────┘                   │
│                          │                                      │
└──────────────────────────┼──────────────────────────────────────┘
                           │
                           ▼ HTTPS / TLS 1.3
┌─────────────────────────────────────────────────────────────────┐
│                      EDGE / CDN LAYER                           │
│  Cloudflare → static asset cache → HTML/JS/CSS at the edge     │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API GATEWAY / AUTH                           │
│  Auth0 / Clerk → JWT validation → rate limit → route            │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                           │
│  Node.js (Fastify) or Python (FastAPI) — stateless workers     │
│  • /upload     — multipart photo ingest, virus scan, S3 put     │
│  • /analyze    — orchestrator: queues job to GPU workers        │
│  • /progress   — returns latest report + history                │
│  • /protocol   — generates plan from analysis                   │
│  • /coach      — streams chat responses                         │
│  • /community  — k-anonymized aggregations                      │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                       GPU WORKERS                               │
│  RunPod / Modal / AWS GPU — autoscale 0→N                       │
│                                                                 │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐   │
│  │ Landmark   │ │ Geometric  │ │ Scoring    │ │ Morph      │   │
│  │ detector   │ →│ measure    │ →│ model      │ →│ diffusion  │   │
│  │ (468 pt)   │ │ (60 ratios)│ │ (160 mark) │ │ (future-u) │   │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘   │
│                                                                 │
│  Models: MediaPipe Face Mesh · custom CNN · CLIP-guided SDXL    │
└──────┬──────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                        STORAGE LAYER                            │
│                                                                 │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐   │
│  │ PostgreSQL │ │   Redis    │ │ S3 (R2)    │ │ Pinecone   │   │
│  │ users,     │ │ sessions,  │ │ photos     │ │ face       │   │
│  │ reports,   │ │ rate-limit │ │ (1h TTL,   │ │ embedding  │   │
│  │ protocol   │ │            │ │ encrypted) │ │ search     │   │
│  └────────────┘ └────────────┘ └────────────┘ └────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Front-end architecture

```
aesthetiq/
│
├── index.html              ← landing page (root)
├── about.html              ← methodology
├── pages/
│   ├── upload.html         ← 6-photo ingest
│   ├── review.html         ← quality checks
│   ├── analyzing.html      ← 10-stage animated pipeline
│   ├── dashboard.html      ← overview + biometrics + radar + chart
│   ├── analysis.html       ← 160 markers + per-category diagram
│   ├── protocol.html       ← 12-week plan with filters + progress
│   ├── 3d-viewer.html      ← Three.js scene + morph slider
│   ├── aging.html          ← lifestyle inputs + 5/10/20y projection
│   ├── lighting.html       ← 8 lighting environments
│   ├── community.html      ← demographic comparison + recommender
│   ├── coach.html          ← chat UI with quick prompts
│   ├── voice.html          ← voice + video analysis
│   └── pricing.html        ← tiers + feature matrix
│
├── css/style.css           ← design system (tokens + components)
├── js/data.js              ← mock engine (160 markers, biometrics, protocol)
└── assets/                 ← screenshots + future icons
```

## Data flow

```
   User uploads 6 photos
            │
            ▼
   ┌─────────────────────┐
   │  Pre-processing     │  • Resize, normalize, EXIF strip
   │  • virus scan       │  • Quality gate (face detected, lit)
   │  • face detect      │
   └──────────┬──────────┘
              │
              ▼
   ┌─────────────────────┐
   │  Landmark model     │  → 468 points × 6 photos
   │  • 3D face mesh     │  → canonical mesh
   └──────────┬──────────┘
              │
              ▼
   ┌─────────────────────┐
   │  Geometric compute  │  → 60+ ratios
   │  • thirds, fifths   │  • canthal tilt, gonial angle
   │  • symmetry         │  • brow arch, lip ratio, jaw
   └──────────┬──────────┘
              │
              ▼
   ┌─────────────────────┐
   │  Per-marker scoring │  → 160 marker scores (0-100)
   │  • per category     │  • 10 category averages
   │  • weighted overall │  • biometrics (13)
   └──────────┬──────────┘
              │
              ▼
   ┌─────────────────────┐
   │  Human review       │  • aesthetician quality check
   │  • variance flag    │  • reject/approve
   └──────────┬──────────┘
              │
              ▼
   ┌─────────────────────┐
   │  Output bundle      │
   │  • scores JSON      │
   │  • 3D morph GIF     │
   │  • protocol steps   │
   │  • lighting presets │
   │  • style recommender│
   └──────────┬──────────┘
              │
              ▼
   ┌─────────────────────┐
   │  Report delivery    │  • dashboard (HTML)
   │  • PDF download     │  • email summary
   │  • tracking baseline│  • subscribe for re-analyses
   └─────────────────────┘
```

## Privacy architecture

```
User data                    Storage                    Retention
──────────                   ───────                    ─────────
Photos (raw)                 Encrypted S3, no public    1 hour, then auto-purge
                             access, virus-scanned

Biometric scores (numbers)   PostgreSQL, AES-256        Lifetime of account
                             at-rest

Face embeddings              Pinecone, encrypted        Account lifetime
(used only for re-id)        in transit + at rest

Photos on upload page        LocalStorage (browser)     Cleared on logout
(client-side cache)

Community comparisons        Aggregated, k-anonymity    Indefinite
                             enforced server-side

Voice / video recordings     User device only           Never uploaded unless
(client-side microphone)                               explicitly submitted
```

## Novel features — implementation map

| Feature | Front-end | Back-end / ML |
|---|---|---|
| 3D face morph | Three.js + parametric mesh (current repo) | Custom mesh deformation, identity-preserving diffusion |
| Aging simulator | Lifestyle sliders + projection model (current repo) | GAN-based age progression (StyleFlow, SAM) |
| Lighting engine | 8 environments with visual preview (current repo) | Real-time HDR relighting, makeup transfer |
| Community comparison | k-anonymized percentile display (current repo) | PostgreSQL aggregations, ethnicity-aware norms |
| AI Coach | Chat UI with contextual responses (current repo) | Fine-tuned LLM (Llama-3 / Claude) with RAG over user's report |
| Voice & video optimizer | Web Audio + getUserMedia (current repo) | Whisper transcription, pitch/resonance analysis, MediaPipe pose |

## Scalability plan

- **Front-end**: Static → CDN (Cloudflare / Vercel Edge), 1M+ concurrent users
- **API**: Stateless workers behind load balancer → horizontal scaling
- **GPU inference**: Serverless GPU (Modal / RunPod) with autoscaling
- **Storage**: S3 (R2 / Wasabi for cost) with lifecycle policies → 1h TTL for raw photos
- **DB**: Read replicas, partitioning on user_id for reports
- **Cost per report**: ~$0.40 (compute) + $0.10 (storage) at 10K reports/month

## Roadmap

- **v1.0** (this build): Static demo with full UX + mock AI
- **v1.1**: Real landmark detection via MediaPipe (browser-side, no backend needed)
- **v1.2**: Real scoring model + protocol generation (Python backend)
- **v2.0**: 3D morph with custom identity-preserving diffusion
- **v2.5**: Native iOS / Android with on-device inference
- **v3.0**: B2B API for clinics and dating platforms