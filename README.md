<div align="center">

# 🛡️ NexProcure Chain

### End‑to‑End Web3 Procurement Platform

[![Solidity](https://img.shields.io/badge/Solidity-^0.8.20-363636?style=for-the-badge&logo=solidity)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.19-FFF100?style=for-the-badge&logo=ethereum)](https://hardhat.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

**NexProcure Chain is a full‑stack Web3 application that turns the entire procurement lifecycle—tenders, internal approvals, and escrowed payments—into one transparent, on‑chain process.**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [High‑Level Architecture](#-high-level-architecture)
- [Smart Contracts](#-smart-contracts)
- [Backend API & AI Engine](#-backend-api--ai-engine)
- [Frontend Application](#-frontend-application)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [One‑shot Dev Setup](#one-shot-dev-setup)
  - [Manual Setup](#manual-setup)
- [Development Workflow](#-development-workflow)
- [Security Notes](#-security-notes)
- [License](#-license)

---

## 🌟 Overview

Procurement in large organizations is often plagued by **opacity, fragmented approvals, and slow settlement**. NexProcure Chain solves this by connecting:

1. **Tenders & bids**  
2. **Internal contract approvals (with fraud detection)**  
3. **Token‑based escrow and delivery‑gated settlement**  

into one continuous Web3 flow:

> **Tender → Bids & AI scoring → Award → Internal Contract → Escrow Order → Delivery & Payment**

The platform is designed for experimentation, demos and proof‑of‑concepts where you want to see the **entire procurement pipeline running on a local Ethereum network** with a modern SaaS‑style UI.

---

## 🎯 Key Features

### Procurement & Bidding

- **Tender Management**
  - Create tenders with title, description, budget and deadline.
  - List and filter open, closed, awarded, and completed tenders.
- **Bid Submission**
  - Contractors submit bids with pricing, completion time and proposal details.
- **AI‑Assisted Evaluation**
  - Off‑chain MCDA‑style scoring of bids based on cost, time, reputation and risk.
- **On‑Chain Award**
  - Award tenders via a smart contract transaction for tamper‑proof decisions.

### Internal Contract Workflow

- **On‑Chain Internal Contracts**
  - Procurement officers create detailed contracts tied to awarded tenders.
  - Store value, supplier name, file hash, and delivery dates on chain.
- **Multi‑Role Approvals**
  - Roles: `PROCUREMENT`, `APPROVER`, `AUDITOR`.
  - Approvers approve or reject contracts; procurement can submit modifications.
- **Fraud Detection & Audit Logs**
  - Modification requests near configured thresholds (e.g. +25% value) are auto‑flagged.
  - Per‑contract audit log saved on‑chain; auditors can review all events.

### Escrow & Settlement

- **PTKN Payment Token**
  - ERC‑20 token (`PlatformToken`) used as the payment asset.
- **Procurement Orders / Escrow**
  - Buyer creates an escrow order that holds PTKN in the contract.
  - Seller confirms, then marks delivered; funds are released automatically.
  - Buyer/owner can cancel in allowed states to trigger a refund.

### UX & Analytics

- **Modern Dashboard**
  - KPI cards for tenders, bids, awarded tenders, and contractors.
  - Mini “Pipeline Snapshot” bar chart for open tenders, total bids, and awards.
  - Visual “Procurement Journey” (4 steps) to orient new users.
- **Role‑Aware Pages**
  - Internal Contracts and Escrow adapt actions to your role and wallet address.
- **Integrated Flow Visualization**
  - Navigation and copy consistently reinforce the end‑to‑end pipeline.

---

## 🧱 High‑Level Architecture

```text
Frontend (React + TS)
 ├─ Auth & role handling
 ├─ Wallet (MetaMask) integration
 ├─ Pages: Dashboard, Tenders, Bids, Contractors, Contracts, Escrow, Audit
 └─ Talks to:
      • Backend via REST (/api)
      • Ethereum via ethers.js + MetaMask

Backend (Node + Express + TS)
 ├─ REST API for tenders, bids, contractors, dashboard, audit, escrow status
 ├─ SQLite (sql.js) for persistent off‑chain data
 └─ AI scorer for bids (MCDA-style)

Blockchain (Hardhat Ethereum local network)
 ├─ TenderManager, BidManager, AuditTrail, ReputationSystem
 ├─ PlatformToken (PTKN), ProcurementOrder (escrow)
 └─ ProcurementApproval, ContractApproval (internal workflows)
```

- Frontend and backend can run independently; blockchain is accessed only from the frontend through MetaMask.
- Contract addresses and ABIs are distributed via a Hardhat deploy script into both frontend and backend.

---

## ⚙️ Smart Contracts

All contracts live in `contracts/contracts/` and are deployed by `contracts/scripts/deploy.ts`.

### Core Procurement Contracts

- **`TenderManager.sol`**
  - Manages lifecycle: `createTender`, `closeTender`, `awardTender`, `completeTender`.
  - Stores `Tender` structs with status, creator and winner.
  - Emits `TenderCreated`, `TenderClosed`, `TenderAwarded`, `TenderCompleted`.

- **`BidManager.sol`**
  - Handles `submitBid` and retrieving structured bid data.
  - Linked to `TenderManager` for referential integrity (`tenderId`).

- **`AuditTrail.sol`**
  - Generic on‑chain action logger: `logAction(action, entityType, entityId, details)`.

- **`ReputationSystem.sol`**
  - Tracks reputational metrics per contractor address.

### Payment & Escrow

- **`PlatformToken.sol`**
  - ERC‑20 token `PTKN` with owner‑only `mint`.
  - Used exclusively for procurement orders (escrow).

- **`ProcurementOrder.sol`**
  - Secure order escrow:
    - `createOrder(seller, amount, productHash)`
    - `confirmOrder(orderId)` (seller)
    - `markDelivered(orderId)` (seller, triggers PTKN release)
    - `cancelOrder(orderId)` (buyer or owner, with state checks)
  - Query helpers: `getOrder`, `getBuyerOrders`, `getSellerOrders`, `getOrderStateString`.

### Internal Approvals

- **`ProcurementApproval.sol`**
  - Role‑aware contract for internal contract approvals:
    - `createContract` (PROCUREMENT)
    - `approveContract`, `rejectContract` (APPROVER)
    - `submitModificationRequest`, `reviewModificationRequest` with built‑in fraud detection.
  - Maintains:
    - `ProcurementContract` objects.
    - `ContractModificationRequest` objects.
    - `FraudFlag` state and detailed audit logs.

- **`ContractApproval.sol`**
  - Simple multi‑signer approval contract (generic multi‑sig component).

### Deployment (`contracts/scripts/deploy.ts`)

- Deploys all contracts in order and wires dependencies.
- Assigns roles using the first four Hardhat accounts:
  - `deployer` ⇒ PROCUREMENT role in `ProcurementApproval`.
  - `approver1`, `approver2` ⇒ APPROVER roles.
  - `auditor` ⇒ AUDITOR role.
- Writes deployment info to `contracts/deployments/localhost.json`.
- Copies ABIs and deployment map to:
  - `frontend/src/utils/abis/`
  - `backend/src/config/deployments.json`

---

## 🔌 Backend API & AI Engine

All backend code is under `backend/`.

### App Bootstrap (`backend/src/app.ts`)

- Sets up:
  - Express server with CORS, JSON body parsing, `morgan` logging.
  - Routes:
    - `/api/dashboard`
    - `/api/tenders`
    - `/api/contractors`
    - `/api/bids`
    - `/api/audit-trail`
    - `/api/escrow`
  - Health route: `/api/health`.
  - Blockchain stats: `/api/blockchain/stats`.

### Database (`backend/src/database.ts`)

- Uses `sql.js` (SQLite in WASM) with a wrapper mimicking `better-sqlite3`.
- Stores:
  - Tenders, bids, contractors, and an off‑chain audit trail.
- Persists DB file in `backend/data/tender_system.db`.

### Key Routes

- **Dashboard** – `/api/dashboard/stats`
  - Aggregated counts for the dashboard cards.

- **Tenders** – `/api/tenders`
  - Create/list/close/award tenders in the off‑chain store.

- **Bids** – `/api/bids`
  - Submit and list bids; `/api/bids/:id/evaluation` returns AI score.

- **Contractors** – `/api/contractors`
  - Register and list suppliers.

- **Audit Trail** – `/api/audit-trail`
  - Query and verify off‑chain audit entries.

- **Escrow Status** – `/api/escrow/status`
  - Exposes PlatformToken, ProcurementOrder and ProcurementApproval addresses from the deployment file.

### AI Scorer (`backend/src/services/aiEvaluator.ts`)

- Implements a multi‑criteria scoring function:
  - Inputs: price, completion time, reputation, risk weights.
  - Output: numeric score used for ranking bids in the UI.

---

## 💻 Frontend Application

All frontend code is under `frontend/` (React + TypeScript + Vite + Tailwind).

### Core Building Blocks

- **`src/context/AuthContext.tsx`**
  - Auth state and role (buyer vs contractor).

- **`src/context/WalletContext.tsx`**
  - MetaMask integration:
    - `connectWallet`, `disconnectWallet`
    - `address`, `signer`, `chainId`, `isCorrectNetwork`

- **`src/services/api.ts`**
  - Typed Axios client for all `/api` endpoints.

- **`src/services/blockchain.ts`**
  - Ethers.js layer for all contract interactions:
    - TenderManager, BidManager, AuditTrail
    - PlatformToken, ProcurementOrder, ProcurementApproval, ContractApproval
  - Combines static contract addresses with the latest `deployments.json`.

### Main Pages

- **Landing (`src/pages/LandingPage.tsx`)**
  - Marketing page for NexProcure Chain.
  - Explains the problem and the high‑level solution.

- **Dashboard (`src/pages/Dashboard.tsx`)**
  - Quick actions and KPIs.
  - Shows a visual flow and “Pipeline Snapshot” mini‑chart.

- **Tenders & Bids**
  - `Tenders.tsx`, `TenderDetailPage.tsx`, `Bids.tsx`:
    - Tender creation (with optional on‑chain toggle).
    - Bid submission and AI evaluation.
    - Tender award (off‑chain + `awardTenderOnChain`).

- **Contractors (`src/pages/Contractors.tsx`)**
  - Supplier registry page.

- **Internal Contracts (`src/pages/InternalContracts.tsx`)**
  - Role‑aware UI for ProcurementApproval contract.
  - Modals for modification requests, reject reasons, audit log and fraud flags.

- **Escrow Orders (`src/pages/EscrowOrders.tsx`)**
  - UI for ProcurementOrder contract:
    - Create escrow order as buyer.
    - Confirm / Mark Delivered as seller.
    - Cancel as buyer or owner where allowed.

- **Audit Trail (`src/pages/AuditTrailPage.tsx`)**
  - Displays backend audit trail.

---

## 🗂 Project Structure

```text
NexProcure-Chain/
├─ contracts/                # Hardhat project (Solidity contracts)
│  ├─ contracts/             # TenderManager, BidManager, ProcurementOrder, etc.
│  ├─ scripts/deploy.ts      # Deployment script (all 8 contracts)
│  ├─ deployments/           # Localhost deployment map
│  └─ hardhat.config.ts
│
├─ backend/                  # Node + Express + TypeScript API
│  ├─ src/
│  │  ├─ app.ts              # Server bootstrap
│  │  ├─ database.ts         # sql.js wrapper and DB init
│  │  ├─ routes/             # dashboard, tenders, bids, etc.
│  │  └─ services/aiEvaluator.ts
│  └─ data/                  # SQLite DB file
│
├─ frontend/                 # React + TS + Vite + Tailwind SPA
│  ├─ src/
│  │  ├─ App.tsx             # Routes and layout
│  │  ├─ pages/              # Dashboard, Tenders, Bids, Contracts, Escrow...
│  │  ├─ context/            # AuthContext, WalletContext
│  │  ├─ services/           # api.ts, blockchain.ts
│  │  └─ utils/abis/         # Contract ABIs + deployments.json
│  └─ index.html             # App shell and metadata
│
├─ COMPLETE_SYSTEM_GUIDE.md  # Deep technical system guide
└─ README.md                 # (this file)
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js **18+**
- npm (or yarn/pnpm)
- **MetaMask** browser extension
- A modern browser (Chrome, Edge, Brave, etc.)

### One‑shot Dev Setup

From the repository root:

```bash
# 1. Install all dependencies (contracts, backend, frontend)
npm run install:all

# 2. Compile contracts
npm run hardhat:compile

# 3. Start everything (Hardhat node + backend + frontend)
npm run dev
```

This will:

- Start a Hardhat node on `http://127.0.0.1:8545`.
- Start backend at `http://localhost:5000`.
- Start frontend at `http://localhost:5173`.

> **Note:** The first time you run this, open MetaMask, add the local Hardhat network (chainId `31337`) and import one of the test accounts from the Hardhat node output.

### Manual Setup

If you prefer step‑by‑step:

```bash
# Contracts
cd contracts
npm install
npx hardhat compile
npm run node                 # keep this terminal open (Hardhat node)

# In a new terminal: deploy contracts
cd contracts
npx hardhat run scripts/deploy.ts --network localhost

# Backend
cd ../backend
npm install
npm run dev                  # http://localhost:5000

# Frontend
cd ../frontend
npm install
npm run dev                  # http://localhost:5173
```

Then:

1. Connect MetaMask to `localhost 8545` (Hardhat).
2. Import one of the pre‑funded Hardhat accounts.
3. Visit `http://localhost:5173` and sign up/log in.

---

## 🔄 Development Workflow

Some useful scripts:

```bash
# From root
npm run hardhat:compile   # compile contracts
npm run hardhat:node      # start local chain
npm run hardhat:deploy    # deploy all contracts to localhost

npm run backend:dev       # backend only
npm run frontend:dev      # frontend only

npm test                  # run contract tests (via Hardhat)
```

When you change contracts:

1. `npm run hardhat:compile`
2. Restart Hardhat node if needed.
3. `npm run hardhat:deploy`
4. Refresh frontend so it picks up the new `deployments.json` and ABIs.

---

## 🔐 Security Notes

- This is a **development and demonstration system**:
  - Hardhat accounts and private keys are public and must **never** be used on mainnet or live networks.
  - PTKN has an owner‑only mint; do not deploy this unmodified in production.
- There is no production‑grade auth, rate limiting or monitoring baked in; you must add those before any real deployment.
- Smart contracts have not undergone a formal security audit.

---

## 📄 License

This project is licensed under the **MIT License**. See the [`LICENSE`](LICENSE) file for details.

