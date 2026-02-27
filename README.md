<div align="center">

# 🛡️ NexProcure Chain

### AI-Powered Tender Allocation on Ethereum

[![Solidity](https://img.shields.io/badge/Solidity-^0.8.0-363636?style=for-the-badge&logo=solidity)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.0-FFF100?style=for-the-badge&logo=ethereum)](https://hardhat.org/)
[![Ethers.js](https://img.shields.io/badge/Ethers.js-6.0-2535A0?style=for-the-badge&logo=ethereum)](https://docs.ethers.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

**A full-stack decentralized application (DApp) for transparent, automated tender allocation using blockchain transparency, smart contract automation, and AI-driven bid evaluation.**

[🚀 Live Demo](#-quick-start) · [📖 Documentation](#-architecture) · [🎯 Features](#-key-features) · [🛠️ Tech Stack](#️-tech-stack)

<br/>

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#️-tech-stack)
- [Architecture](#-architecture)
- [Smart Contracts](#-smart-contracts)
- [AI Evaluation Engine](#-ai-evaluation-engine)
- [Screenshots](#-screenshots)
- [Quick Start](#-quick-start)
- [API Reference](#-api-reference)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)

---

## 🌟 Overview

Procurement in large organizations is often plagued by **corruption, opacity, and inefficiency**. This platform solves this by building a trustless, transparent system where:

- 🔗 **Every tender and bid is recorded on the Ethereum blockchain** — immutable and auditable
- 🤖 **AI algorithms evaluate bids objectively** using Multi-Criteria Decision Analysis (MCDA)
- 📜 **Smart contracts enforce rules** — no human intervention in award decisions
- 🔍 **Complete audit trail** — every action is traceable to a wallet address

> **This is not just a frontend mockup.** It's a fully functional DApp with 4 deployed smart contracts, a Python-inspired AI scoring engine, and end-to-end MetaMask integration.

---

## 🎯 Key Features

### 🏛️ For Government Agencies
| Feature | Description |
|---------|-------------|
| **Tender Management** | Create, publish, and manage procurement tenders with budget, deadline, and requirements |
| **AI-Powered Bid Evaluation** | Automatic MCDA scoring of all bids based on reputation, cost-quality balance, and risk |
| **Blockchain Award** | Award contracts via smart contract transactions — tamper-proof and transparent |
| **Audit Trail** | Complete blockchain-backed history of every action taken on the platform |

### 🏗️ For Contractors
| Feature | Description |
|---------|-------------|
| **Bid Submission** | Submit proposals with amount, timeline, and scope — recorded on-chain |
| **AI Score Transparency** | See exactly how your bid was evaluated with detailed score breakdown |
| **MetaMask Integration** | Connect your Ethereum wallet for on-chain identity and transactions |
| **Reputation Tracking** | Build your reputation score based on past project performance |

### 🔄 Unified Procurement & Extended Services Flow
| Step | Description |
|------|-------------|
| **1. Tenders** | Publish tenders (TenderManager), receive bids (BidManager), AI evaluation, award winner on-chain. |
| **2. Internal Contracts** | After award, create internal procurement contracts (ProcurementApproval); approvers approve/reject; optional modification requests with fraud detection; auditors view audit logs. |
| **3. Escrow & Delivery** | Create escrow orders (ProcurementOrder) with PlatformToken (PTKN); seller confirms → marks delivered → payment released. |

One end-to-end process: **Tender → Bid & Award → Internal Contract Approval → Escrow Order (payment & delivery)**.

### 🔐 Blockchain & Security
| Feature | Description |
|---------|-------------|
| **8 Smart Contracts** | TenderManager, BidManager, AuditTrail, ReputationSystem, PlatformToken, ProcurementOrder, ProcurementApproval, ContractApproval |
| **On-Chain Verification** | All critical operations leave an immutable blockchain footprint |
| **MetaMask Wallet** | Full wallet integration with Hardhat local network auto-configuration |
| **Anomaly Detection** | AI flags suspicious bids (unusually low prices, risk factors) |

---

## 🛠️ Tech Stack

### Frontend
```
React 18 + TypeScript    →  Component-based UI with strict typing
Vite 5                   →  Lightning-fast HMR and build
TailwindCSS 3.4          →  Utility-first styling with custom design system
Framer Motion            →  Smooth page transitions and micro-animations
Ethers.js v6             →  Ethereum blockchain interaction
React Router v6          →  Client-side routing with auth guards
React Hot Toast          →  Notification system
Lucide React             →  Icon library
```

### Backend
```
Node.js + Express        →  REST API server
TypeScript               →  Full type safety
SQLite (better-sqlite3)  →  Lightweight embedded database
bcrypt                   →  Password hashing
CORS + Helmet            →  Security middleware
```

### Blockchain
```
Solidity ^0.8.0          →  Smart contract language
Hardhat                  →  Development framework & local chain
OpenZeppelin             →  Security-audited contract patterns
Ethers.js v6             →  Contract deployment & interaction
```

### AI / ML
```
Multi-Criteria Decision Analysis (MCDA)    →  Weighted scoring algorithm
Anomaly Detection                          →  Statistical outlier identification
Risk Assessment Engine                     →  Multi-factor risk scoring
Cost-Quality Balance                       →  Budget efficiency analysis
```

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React + Vite)                  │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│   │  Landing  │  │Dashboard │  │ Tenders  │  │    Bids      │   │
│   │   Page    │  │   Page   │  │   Page   │  │    Page      │   │
│   └──────────┘  └──────────┘  └──────────┘  └──────────────┘   │
│           │              │             │              │          │
│   ┌───────┴──────────────┴─────────────┴──────────────┴──────┐  │
│   │              WalletContext (MetaMask + Ethers.js)         │  │
│   └──────────────────────────┬───────────────────────────────┘  │
└──────────────────────────────┼──────────────────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │  Backend API │  │  Blockchain  │  │   MetaMask   │
    │  (Express)   │  │  (Hardhat)   │  │   Wallet     │
    │              │  │              │  │              │
    │  ┌────────┐  │  │  ┌────────┐  │  │  Signs txns  │
    │  │ SQLite │  │  │  │Smart   │  │  │  Manages     │
    │  │   DB   │  │  │  │Contracts│ │  │  accounts    │
    │  └────────┘  │  │  └────────┘  │  │              │
    │              │  │              │  │              │
    │  AI Scoring  │  │  4 Deployed  │  │  Auto-config │
    │  Engine      │  │  Contracts   │  │  Hardhat Net │
    └──────────────┘  └──────────────┘  └──────────────┘
```

---

## 📜 Smart Contracts

### Contract Architecture

| Contract | Purpose | Key Functions |
|----------|---------|--------------|
| **TenderManager.sol** | Manages tender lifecycle | `createTender()`, `closeTender()`, `awardTender()` |
| **BidManager.sol** | Handles bid submissions | `submitBid()`, `getBidsForTender()`, `updateBidStatus()` |
| **AuditTrail.sol** | Immutable action logging | `recordAction()`, `getAuditEntry()`, `verifyIntegrity()` |
| **ReputationSystem.sol** | Contractor reputation scores | `updateReputation()`, `getReputation()`, `calculateScore()` |

### Contract Interaction Flow

```
Tender Created (TenderManager)
       │
       ├── Recorded in AuditTrail
       │
       ▼
Bids Submitted (BidManager)
       │
       ├── Each bid recorded in AuditTrail
       ├── Contractor reputation checked (ReputationSystem)
       │
       ▼
AI Evaluation (Backend)
       │
       ├── MCDA scoring with 4 criteria
       ├── Anomaly detection
       │
       ▼
Award Decision (TenderManager)
       │
       ├── Winner recorded on-chain
       ├── Reputation updated (ReputationSystem)
       └── Audit entry created (AuditTrail)
```

---

## 🧠 AI Evaluation Engine

The bid evaluation uses a **Multi-Criteria Decision Analysis (MCDA)** algorithm with four weighted factors:

### Scoring Formula

```
Final Score = (w₁ × Reputation) + (w₂ × CostQuality) + (w₃ × RiskAssessment) + (w₄ × AnomalyPenalty)

Where:
  w₁ = 0.30  (Reputation Weight)
  w₂ = 0.35  (Cost-Quality Weight)  
  w₃ = 0.25  (Risk Assessment Weight)
  w₄ = 0.10  (Anomaly Detection Weight)
```

### Evaluation Criteria

| Criterion | Weight | What It Measures |
|-----------|--------|-----------------|
| **Reputation Score** | 30% | Past project completion rate, ratings, and project history |
| **Cost-Quality Balance** | 35% | How the bid amount compares to budget — penalizes both under and overbidding |
| **Risk Assessment** | 25% | Delivery timeline risk, capacity analysis, and financial stability indicators |
| **Anomaly Detection** | 10% | Statistical outlier detection — flags suspiciously low or high bids |

### Risk Levels
- 🟢 **Low Risk** (score < 0.3) — Bid is within normal parameters
- 🟡 **Medium Risk** (0.3 ≤ score < 0.6) — Some concerning factors identified
- 🔴 **High Risk** (score ≥ 0.6) — Significant risk factors, requires manual review

---

## 📸 Screenshots

### Landing Page
> Clean, professional landing page with 3D emoji avatars, mesh gradient backgrounds, and animated statistics

### Dashboard
> Role-based dashboard with real-time stats, quick actions, and system status monitoring

### Tender Management
> Card-based tender listing with status filters, search, and blockchain-recorded creation

### AI Bid Evaluation
> Transparent AI scoring with detailed MCDA breakdown for every bid submission

### Blockchain Audit Trail
> Complete immutable history of all platform actions, searchable and filterable

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ 
- **MetaMask** browser extension
- **Git**

### 1. Clone & Install

```bash
git clone <your-repository-url>
cd <your-project-directory>

# Install all dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd contracts && npm install && cd ..
```

### 2. Start Hardhat Blockchain (Terminal 1)

```bash
cd contracts
npx hardhat node
```
> This starts a local Ethereum blockchain at `http://127.0.0.1:8545` with 20 test accounts (10,000 ETH each)

### 3. Deploy Smart Contracts (Terminal 2)

```bash
cd contracts
npx hardhat run scripts/deploy.ts --network localhost
```
> Deploys TenderManager, BidManager, AuditTrail, and ReputationSystem contracts

### 4. Seed Database & Start Backend (Terminal 2)

```bash
cd backend
npx ts-node src/seed.ts
npx ts-node-dev --respawn --transpile-only src/app.ts
```
> Backend API starts at `http://localhost:5000`

### 5. Start Frontend (Terminal 3)

```bash
cd frontend
npm run dev
```
> Frontend starts at `http://localhost:5173`

### 6. Configure MetaMask

| Setting | Value |
|---------|-------|
| **Network Name** | `Hardhat Localhost` |
| **RPC URL** | `http://127.0.0.1:8545` |
| **Chain ID** | `31337` |
| **Currency** | `ETH` |

**Import test account:**
```
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| 🏛️ Admin | `admin@example.com` | `admin123` |
| 🏗️ Contractor | `contractor@example.com` | `contractor123` |

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with email/password |
| POST | `/api/auth/signup` | Register new account |

### Tenders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tenders` | List all tenders (with optional status filter) |
| GET | `/api/tenders/:id` | Get tender details with all bids |
| POST | `/api/tenders` | Create new tender (blockchain tx) |
| POST | `/api/tenders/:id/award` | Award tender to winning bid |

### Bids
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bids` | List bids (filter by tender/status) |
| POST | `/api/bids` | Submit bid with AI evaluation |
| GET | `/api/bids/:id/evaluation` | Get detailed AI score breakdown |

### Contractors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contractors` | List all registered contractors |
| POST | `/api/contractors` | Register new contractor |

### Blockchain
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/audit-trail` | Get blockchain audit trail |
| GET | `/api/blockchain/stats` | Get blockchain network statistics |
| GET | `/api/dashboard/stats` | Get dashboard statistics |

---

## 📁 Project Structure

```
project-root/
├── 📁 frontend/                    # React + Vite + TypeScript
│   ├── 📁 src/
│   │   ├── 📁 components/          # Reusable UI components
│   │   │   ├── 📁 common/          # Modal, StatusBadge, LoadingSpinner
│   │   │   └── 📁 layout/          # Header navigation
│   │   ├── 📁 context/             # React contexts
│   │   │   ├── AuthContext.tsx      # Authentication state
│   │   │   └── WalletContext.tsx    # MetaMask wallet state
│   │   ├── 📁 pages/               # Route pages
│   │   │   ├── LandingPage.tsx      # Public landing page
│   │   │   ├── Dashboard.tsx        # Role-based dashboard
│   │   │   ├── Tenders.tsx          # Tender management
│   │   │   ├── TenderDetailPage.tsx # Tender detail + bid ranking
│   │   │   ├── Bids.tsx             # Bid management with AI scores
│   │   │   ├── Contractors.tsx      # Contractor management
│   │   │   └── AuditTrailPage.tsx   # Blockchain audit log
│   │   ├── 📁 services/            # API & blockchain services
│   │   │   ├── api.ts              # REST API client (Axios)
│   │   │   └── blockchain.ts       # Smart contract interactions
│   │   ├── 📁 utils/               # Helpers
│   │   │   ├── constants.ts        # Contract addresses, config
│   │   │   ├── formatters.ts       # Currency, date, address formatting
│   │   │   └── emoji3d.ts          # 3D emoji CDN utility
│   │   └── index.css               # Design system (CSS custom props)
│   ├── tailwind.config.ts          # Tailwind configuration
│   └── vite.config.ts              # Vite + proxy configuration
│
├── 📁 backend/                     # Node.js + Express + TypeScript
│   ├── 📁 src/
│   │   ├── app.ts                  # Express server entry
│   │   ├── database.ts             # SQLite schema & initialization
│   │   ├── seed.ts                 # Sample data seeder
│   │   ├── 📁 routes/              # API route handlers
│   │   └── 📁 services/            # AI scoring engine
│   │       └── aiScoring.ts        # MCDA algorithm implementation
│   └── bta.db                      # SQLite database file
│
├── 📁 contracts/                   # Solidity + Hardhat
│   ├── 📁 contracts/               # Smart contract source
│   │   ├── TenderManager.sol       # Tender lifecycle management
│   │   ├── BidManager.sol          # Bid submission & tracking
│   │   ├── AuditTrail.sol          # Immutable action logging
│   │   └── ReputationSystem.sol    # Contractor reputation
│   ├── 📁 scripts/
│   │   └── deploy.ts              # Contract deployment script
│   └── hardhat.config.ts           # Hardhat configuration
│
└── README.md                       # This file
```

---

## 🔧 Technical Highlights

### Blockchain Integration
- **MetaMask auto-configuration** — automatically adds Hardhat network and prompts wallet connection
- **Transaction lifecycle** — loading states, tx hash tracking, confirmation handling
- **Dual-layer persistence** — critical data on-chain + full data in SQLite for performance
- **Event-driven updates** — wallet and chain change listeners for real-time UI updates

### AI Scoring Engine
- **Weighted MCDA** — configurable weights for each evaluation criterion
- **Statistical anomaly detection** — Z-score based outlier identification
- **Risk matrix** — multi-factor risk assessment with 3-tier classification
- **Transparent scoring** — full breakdown visible to all stakeholders

### Frontend Architecture
- **Context-based state management** — AuthContext + WalletContext for clean separation
- **Protected routing** — role-based access control with route guards
- **Responsive design** — mobile-first with breakpoints for tablet and desktop
- **Rich UI** — mesh gradients, dot patterns, 3D emojis, micro-animations

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

