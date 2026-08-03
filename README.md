## ApexBank Phase 1 – Tech Stack & Feature Overview

This repository contains a suite of interconnected demos that together form a modern, AI‑augmented banking experience. Each folder is a self‑contained app or service; this document gives you a **single place** to understand:

- **What each app does (features)**
- **Its tech stack (frontend, backend, data/ML)**
- **How it fits into the overall story**

For detailed, project‑specific docs, see the existing `README.md` files inside each subfolder.

---

## ApexBank Landing Page (`apexbank-landing-page (1)`)

**Role:** Main customer + employee entry point and integration hub for all other features.

- **Frontend**
  - React 18 + TypeScript, Vite
  - Tailwind‑style utility classes (custom colors like `#0a192f`, `#c5a059`)
  - Views:
    - Customer landing / marketing page
    - Customer auth + dashboard
    - Employee auth + **Employee Dashboard**
    - Embedded / linked experiences:
      - KYC Verification (`AegisKYC` iframe)
      - DigiWallet inline dashboard
      - QR Shield scanner
      - Agentic Bank iframe
      - Foreclosure / RetainAI iframe
      - Policy Change (Regulatory Sentinel) iframe
      - Terms & Conditions flagging
      - Shadow‑Labour Ledger
- **Backend**
  - Node.js + Express
  - MongoDB (+ Mongoose) for user accounts
  - JWT authentication, bcrypt password hashing
  - REST APIs for:
    - Customer registration/login
    - Employee/manager registration/login
    - Health checks

**Key features**

- Dual‑role authentication (customer vs employee/manager)
- Single launching surface for all AI/agentic prototypes
- Consistent ApexBank look‑and‑feel across embedded tools

Reference: `apexbank-landing-page (1)/README.md`

---

## DigiWallet (`digiwallet/`)

**Role:** Smart personal finance and subscription management for customers.

- **Frontend**
  - React + TypeScript, Vite
  - Modern dashboard UI for:
    - Smart buckets / goal‑based saving
    - Health score / financial wellness indicators
    - Subscription insights and controls
- **Backend**
  - Python (FastAPI/Flask style) – see `backend/requirements.txt`
  - REST APIs for:
    - Account aggregates
    - Transaction breakdowns
    - Subscription detection and management

**Key features**

- Inline dashboard experience embedded inside ApexBank landing page
- Customer‑only access, driven by ApexBank auth/session

Reference: `digiwallet/README.md`

---

## AegisKYC (`AegisKYC/`)

**Role:** Full‑stack, production‑style KYC platform integrated into ApexBank’s customer dashboard.

- **Frontend**
  - Pure HTML + Tailwind (via CDN) + vanilla JS
  - Pages:
    - `homepage.html` – marketing page with “Get Started” and “Login”
    - `login.html` / `signup.html` – user auth
    - `dashboard.html` – user KYC status, consent, and activity
    - `kyc_complete.html` – multi‑step, AI‑augmented KYC journey
    - `document_analysis.html`, `admin_dashboard.html`, `org_dashboard.html`, etc.
  - Features (selected):
    - KYC progress, credential card, identity score
    - Consent requests and approvals
    - Rich status banners and timelines
- **Backend**
  - Python 3.8+ with Flask 3.x
  - MongoDB (Atlas or local) via custom DB layer
  - Microservice‑style modules:
    - `auth_service.py` – auth + sessions
    - `kyc_verification_service.py` – orchestration of KYC stages
    - `adaptive_verification_service.py` – risk‑based branching
    - `identity_vault.py`, `cryptographic_credential_service.py` – AES‑256‑GCM + RSA‑2048
    - `behavioral_trust_analyzer.py`, `device_fingerprint_service.py`, `geolocation_service.py`
    - `document_validator.py`, OCR + OpenCV image analysis
  - 25+ REST endpoints under `/api/auth/*`, `/api/kyc/*`, `/api/admin/*`, `/api/org/*`

**Key features**

- Full KYC pipeline (upload docs, face/liveness, risk scoring, AML screening)
-.Cryptographic credential issuance and verification
- Organization + admin dashboards (consent, audit, bias, analytics)
- Integrated into ApexBank via the **KYC** button (iframe pointing to `http://localhost:5003`)

Reference: `AegisKYC/README.md`

---

## RSoft Agentic Bank (`Agent/rsoft-agentic-bank/`)

**Role:** Agent‑centric lending protocol where AI agents, not humans, register, get risk‑scored, and autonomously manage loans.

- **Backend**
  - Python + FastAPI
  - Key modules:
    - `models/agent.py`, `models/loan.py` – Pydantic models
    - `services/event_bus.py` – event‑driven architecture
    - `services/orchestrator.py` – controls when/which risk agents run
    - `services/risk_scoring.py` – multi‑agent risk scoring
    - `services/reputation.py` – decoupled reputation engine
    - `contracts/registry.py`, `contracts/lending_pool.py` – simulated on‑chain components
    - `routers/agents.py`, `routers/lending.py` – REST APIs under `/api/agents/*`, `/api/lending/*`
  - Core ideas:
    - Event‑driven risk scoring (AGENT_REGISTERED, LOAN_REQUESTED, LOAN_REPAID, etc.)
    - Clear separation of **risk_score** vs **reputation** (short‑term vs long‑term)
- **Frontend**
  - Next.js (React) app in `frontend/`
  - Pages for:
    - Dashboard (pool stats, agents list)
    - Agents, Lending, Register Agent

**Key features**

- KYA (Know Your Agent) identity + API‑key auth for agents
- Real‑time, multi‑agent risk evaluation before loan approval
- Dynamic interest rate, max loan, and collateral formulas
- Embedded into ApexBank as the **Agentic Bank** iframe view

Reference: `Agent/rsoft-agentic-bank/README.md`

---

## RetainAI Foreclosure Prediction (`foreclosure/`)

**Role:** NBFC loan foreclosure early‑warning and retention recommendation system (Revenue Leakage view in ApexBank).

- **Backend**
  - Python 3.x + Flask
  - SQLite (`database/nbfc.db`) with schema + seed scripts
  - Modules:
    - `backend/app.py` – API entry (27 endpoints)
    - `backend/auth.py` – JWT + RBAC (RM, manager)
    - `backend/database.py`, `backend/models.py`
  - ML pipeline:
    - `ml/feature_engineering.py` – build behavioral + financial features
    - `ml/predict.py` – risk score, time‑to‑foreclosure, revenue‑at‑risk, and AI action suggestions
- **Frontend**
  - HTML/CSS/JS dashboard in `frontend/`
  - Charts (Chart.js) + KPIs for:
    - Foreclosure risk distribution
    - Revenue at risk
    - Per‑customer detail views and recommended actions

**Key features**

- Per‑customer foreclosure probability (0–100%)
- Time‑to‑foreclosure estimates
- Revenue‑at‑risk calculations
- Dynamic, explanation‑driven action recommendations
- Exposed in ApexBank as the **Revenue Leakage** employee feature

Reference: `foreclosure/README.md`

---

## Regulatory Sentinel – Policy Change (`policy change/regulatory-sentinel/`)

**Role:** Multi‑agent RegTech system that ingests regulations (PDF/text), maps them to internal policies, and produces explainable diffs + remediation proposals with human approval.

- **Backend**
  - Python 3.11+, FastAPI
  - LangGraph‑based workflow (`src/graph/*`)
  - SQLAlchemy models (`src/database/models.py`), SQLite DB (`regulatory_sentinel.db`)
  - Agents under `src/agents/`:
    - Orchestrator, Policy Generator, Regulatory Ingestion, RAG Impact, Diff Engine, Remediation, Human Approval, Audit
  - Services (`src/services/*`):
    - PDF extraction, embeddings, clause parsing, diff computation
  - API under `src/api/main.py`:
    - `/health`, `/stats`, `/policies`, `/regulations`
    - `/workflow/run`, `/approvals/*`, `/audit/*`
- **Frontend**
  - Dashboard UI in `frontend/` (served by the FastAPI app via `run.py`)
  - Views for:
    - Regulation ingestion
    - Impact dashboards
    - Pending approvals
    - Audit trail exploration

**Key features**

- Autonomous generation of 1000+ internal policies (across several risk/compliance domains)
- Regulatory ingestion + vector‑based RAG mapping clause→policy
- Semantic diffs and AI remediation proposals with risk scoring
- Hard, non‑bypassable human‑approval gate and full audit logging
- Surfaced in ApexBank as the **Policy Change** employee tool

Reference: `policy change/regulatory-sentinel/README.md`

---

## QR Shield (`qr/`)

**Role:** AI‑assisted QR safety scanner integrated into ApexBank for customers.

- **Frontend**
  - React + TypeScript, Vite (app UI)
  - Camera access and QR scanning (JS APIs)
- **Backend**
  - Python (FastAPI/Flask) – see `qr/backend/requirements.txt`
  - REST endpoint(s) to:
    - Accept QR payloads
    - Analyze risk signals
    - Return classification/explanation

**Key features**

- Scan QR codes from ApexBank UI
- Server‑side risk analysis (e.g., phishing, suspicious URLs)
- Clear “safe vs risky” feedback with reasons

Reference: `qr/README.md`

---

## Terms and Conditions Flagging (`terms and conditions flagging/`)

**Role:** AI assistant that scans long T&Cs and flags risky or unusual clauses for customers.

- **Frontend**
  - React app bootstrapped via AI Studio
  - UI for:
    - Pasting or uploading T&Cs
    - Highlighting flagged sections and risk labels
- **Backend / AI**
  - Google Gemini API (see `.env.local` / `GEMINI_API_KEY`)
  - Prompt‑driven analysis of legal text

**Key features**

- In‑browser T&C upload/paste
- AI‑driven highlighting of clauses (e.g., data sharing, arbitration, unusual fees)
- Simple explainer text for each flagged section

Reference: `terms and conditions flagging/README.md`

---

## Shadow‑Labor Ledger (`shadow/`)

**Role:** Alternative credit scoring for unpaid caregivers, used as the **Shadow Labour** feature inside ApexBank.

- **Backend**
  - Node.js + Express
  - MongoDB + Mongoose
  - Services:
    - VCS (Validated Contribution Score) engine
    - NLP classification + fraud detection
    - Bias audit, fraud alerts, model‑drift monitoring
- **Frontend**
  - React 18 + Tailwind CSS + Recharts
  - Role‑based dashboards:
    - Caregiver, Verifier, Lender, Admin
  - Exposes:
    - VCS score + breakdown
    - Activity logging and testimonies
    - Lender and admin analytics

**Key features**

- Converts daily caregiving activities into a numeric, explainable VCS (0–1000)
- Lender‑facing APIs for risk bands and suggested loan limits
- Built‑in bias auditing and fraud analysis

Reference: `shadow/README.md`

---

## AI Studio Apps (Utility / Prototyping READMEs)

Several folders (`digiwallet/`, `qr/`, `terms and conditions flagging/`, etc.) contain short “Run and deploy your AI Studio app” READMEs generated by Google AI Studio. They describe how to run those individual apps on their own (usually:

```bash
npm install
npm run dev
```

with `GEMINI_API_KEY` in `.env.local`), but the **canonical integration** for this repo is via the ApexBank landing page as described above.

---

## How It All Fits Together

- **ApexBank landing page** is the single authenticated entry point (customer/employee) and UX shell.
- **Customer journey** can move between:
  - Core banking UX (landing + customer dashboard)
  - DigiWallet (smart personal finance)
  - AegisKYC (identity verification and credentialing)
  - QR Shield (payment safety)
  - T&C Flagging and Shadow‑Labour Ledger (better financial literacy + inclusion)
- **Employee journey** uses the **Employee Dashboard** to reach:
  - RetainAI foreclosure / Revenue Leakage
  - Regulatory Sentinel (policy change)
  - RSoft Agentic Bank (agent‑centric lending)

Each sub‑app can be run and tested independently using its own `README.md`, but this top‑level document should give you a clear map of **which folder does what, on which stack, for which user**.

