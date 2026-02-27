# Complete System Guide: NexProcure Chain & Extended Services

This document explains **how the entire codebase works**, the **complete flow** from tender to payment, the **role of every major file**, and **how to run the system** with full clarity.

---

## 1. What This System Is and Why It Matters

### In One Sentence
**A single, integrated platform where government (or any buyer) publishes tenders, receives and evaluates bids with AI, awards contracts on-chain, then runs internal contract approval and token-based escrow for payment and delivery—all with blockchain proof.**

### Why It Matters
- **Transparency:** Every tender, bid, award, internal contract, and escrow step is recorded on the blockchain. No one can alter history.
- **Trust:** Payments use escrow: the buyer’s tokens are locked until the seller delivers; then payment is released automatically.
- **Efficiency:** One flow from “publish tender” to “pay supplier”: Tender → Bids → Award → Internal Contract (approvals) → Escrow Order (delivery & payment).
- **Control:** Internal contracts require multiple approvers; modification requests can be flagged for fraud; auditors have a full audit trail.

### The Three Integrated Engines
| Engine | Purpose | Where It Lives |
|--------|---------|----------------|
| **1. Tender + Bids + AI** | Publish tenders, submit bids, AI scoring, award winner on-chain | TenderManager, BidManager, AuditTrail, ReputationSystem + Backend AI + DB |
| **2. Internal Contract Approval** | Create procurement contracts, multi-approve, modification requests, fraud flags, audit logs | ProcurementApproval (smart contract) + Frontend |
| **3. Escrow + Token** | Pay with platform token (PTKN) in escrow; seller confirms → delivers → payment released | PlatformToken, ProcurementOrder (smart contracts) + Frontend |

---

## 2. Complete Flow: Step-by-Step Execution

Below is the **full path** a typical procurement takes. Each step is something a user does in the UI or that the system does automatically.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 1: TENDER & BIDS                                                          │
├─────────────────────────────────────────────────────────────────────────────────┤
│  1. Government user logs in (role: government), connects MetaMask.               │
│  2. Creates a Tender (e.g. "Road Construction – Phase 2").                     │
│     • Frontend: Tenders page → Create Tender form.                               │
│     • Data saved in Backend DB + optionally on-chain (createTenderOnChain).      │
│  3. Contractors see the tender, submit Bids (amount, days, proposal).             │
│     • Frontend: Tender detail → Submit Bid.                                       │
│     • Backend stores bid; optionally bid is also sent on-chain (submitBidOnChain).│
│  4. Government (or system) runs AI evaluation on bids (MCDA scoring).             │
│     • Backend: aiEvaluator service scores each bid.                              │
│  5. Government awards the tender to the winning bidder.                           │
│     • Frontend: Bids page → Award; calls awardTenderOnChain(tenderId, winnerAddr).│
│     • TenderManager (on-chain) marks tender as Awarded and sets winner.          │
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 2: INTERNAL CONTRACT (APPROVAL WORKFLOW)                                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│  6. Procurement officer (deployer / PROCUREMENT role) creates an Internal       │
│     Contract linked to the award: supplier, value, dates, file hash.             │
│     • Frontend: Contracts page → Create Internal Contract.                        │
│     • Calls createInternalContractOnChain(...) → ProcurementApproval contract.   │
│  7. Approvers (accounts configured at deploy) approve or reject the contract.   │
│     • Frontend: Contracts page → Approve / Reject.                               │
│     • approveInternalContractOnChain / rejectInternalContractOnChain.           │
│  8. (Optional) Procurement submits a modification request (e.g. value, dates).  │
│     • submitModificationRequestOnChain; contract may set a fraud flag.           │
│  9. Approvers review the modification (approve or reject).                       │
│     • reviewModificationRequestOnChain(contractId, true/false).                  │
│  10. Auditors view audit log and fraud flags (Contracts → Audit).                │
│      • getAuditLogsForContract, getFraudFlagForContract (require auditor signer).│
└─────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  PHASE 3: ESCROW & PAYMENT                                                       │
├─────────────────────────────────────────────────────────────────────────────────┤
│  11. Buyer (government or contractor) has PlatformToken (PTKN).                  │
│      • Owner can mint PTKN (PlatformToken.mint); in dev, use deployer account.   │
│  12. Buyer creates an Escrow Order: seller address, amount in PTKN, product ref. │
│      • Frontend: Escrow page → Create Order.                                     │
│      • createEscrowOrderOnChain: approve token for ProcurementOrder, then        │
│        createOrder(seller, amount, productHash).                                 │
│  13. Seller sees the order (Escrow page, “As Seller”), clicks Confirm.            │
│      • confirmOrderOnChain(orderId) → state: Created → Confirmed.                │
│  14. After delivery, seller clicks Mark Delivered.                              │
│      • markDeliveredOnChain(orderId) → PTKN released to seller.                  │
│  (Alternatively, buyer can Cancel order while in Created state → refund.)        │
└─────────────────────────────────────────────────────────────────────────────────┘
```

**Summary:**  
**Tender (create → bids → AI → award)** → **Internal Contract (create → approve/reject → optional modify)** → **Escrow (create order → confirm → deliver → payment released).**

---

## 3. Architecture: Three Layers

```
┌──────────────────────────────────────────────────────────────────┐
│  FRONTEND (React + Vite + TypeScript)                            │
│  • Pages: Dashboard, Tenders, Bids, Contractors, Contracts,       │
│    Escrow, Audit Trail                                            │
│  • WalletContext (MetaMask), AuthContext (login/signup)           │
│  • blockchain.ts: all on-chain calls (tenders, bids, escrow,    │
│    internal contracts)                                            │
│  • api.ts: REST calls to backend (tenders, bids, contractors,    │
│    dashboard, audit)                                              │
└──────────────────────────────────────────────────────────────────┘
                    │                              │
                    │ REST (axios)                 │ RPC + MetaMask (ethers)
                    ▼                              ▼
┌──────────────────────────────────────────────────────────────────┐
│  BACKEND (Node.js + Express)                                      │
│  • SQLite DB: tenders, bids, contractors, audit_trail, etc.       │
│  • Routes: /api/tenders, /api/bids, /api/contractors,             │
│    /api/dashboard, /api/audit-trail, /api/escrow                 │
│  • AI: aiEvaluator (MCDA bid scoring)                             │
│  • Serves deployment addresses via /api/escrow/status             │
└──────────────────────────────────────────────────────────────────┘
                    │
                    │ (Backend does NOT send tx to chain; it stores
                    │  off-chain data and runs AI. Frontend sends tx.)
                    ▼
┌──────────────────────────────────────────────────────────────────┐
│  BLOCKCHAIN (Ethereum / Hardhat local)                            │
│  • TenderManager, BidManager, AuditTrail, ReputationSystem        │
│  • PlatformToken (PTKN), ProcurementOrder (escrow)                │
│  • ProcurementApproval (internal contracts), ContractApproval    │
└──────────────────────────────────────────────────────────────────┘
```

- **Frontend** talks to **Backend** for CRUD and AI; talks to **Blockchain** (via MetaMask + Hardhat RPC) for all on-chain actions.
- **Backend** never holds private keys; it only stores data and returns deployment info (e.g. escrow contract addresses).

---

## 4. All Important Files and What They Do

### 4.1 Smart Contracts (`contracts/contracts/`)

| File | Role |
|------|------|
| **TenderManager.sol** | Creates tenders, closes them, awards winner. Stores tender count and mapping. |
| **BidManager.sol** | Submits bids for a tender (tenderId, amount, days, proposal). Links to TenderManager. |
| **AuditTrail.sol** | Logs actions (action type, entity, id, details) for transparency. |
| **ReputationSystem.sol** | Tracks contractor reputation (used by AI/scoring). |
| **PlatformToken.sol** | ERC-20 “PTKN”; owner can mint; used for escrow payments. |
| **ProcurementOrder.sol** | Escrow: createOrder, confirmOrder (seller), markDelivered (seller), cancelOrder (buyer/owner). Holds PTKN until delivered. |
| **ProcurementApproval.sol** | Internal contracts: createContract (procurement), approve/reject (approvers), modification requests, fraud flags, audit logs (auditors). |
| **ContractApproval.sol** | Generic multi-signer contract (e.g. for future use). |

### 4.2 Deployment (`contracts/scripts/deploy.ts`)

- Deploys all 8 contracts in order.
- **TenderManager** first, then **BidManager(TenderManager)**, **AuditTrail**, **ReputationSystem**, **PlatformToken**, **ProcurementOrder(PlatformToken)**, **ProcurementApproval(approvers, auditors)**, **ContractApproval([deployer])**.
- Uses `approver1`, `approver2`, `auditor` from `getSigners()` so the Internal Contract workflow has real roles.
- Writes **contracts/deployments/localhost.json** and copies it + ABIs to **frontend/src/utils/abis/** and **backend/src/config/deployments.json**.

So: **deploy.ts** is what makes the “complete” system (tenders + internal contracts + escrow) usable; after running it, the frontend and backend have the right addresses and ABIs.

### 4.3 Frontend (`frontend/src/`)

| File / Folder | Role |
|---------------|------|
| **App.tsx** | Router: public routes (Landing, Login, Signup, Forgot), protected routes (Dashboard, Tenders, Bids, Contractors, Contracts, Escrow, Audit). Wraps app in AuthProvider and WalletProvider. |
| **main.tsx** | Entry; renders App inside React root. |
| **context/AuthContext.tsx** | Login/signup/logout; user role (government vs contractor). |
| **context/WalletContext.tsx** | MetaMask connect/disconnect; signer, address, balance; Hardhat network switch. |
| **services/blockchain.ts** | **Core of on-chain logic.** Loads ABIs and deployment addresses (with fallbacks). Exposes: createTenderOnChain, submitBidOnChain, awardTenderOnChain, logAuditOnChain; createEscrowOrderOnChain, confirmOrderOnChain, markDeliveredOnChain, cancelOrderOnChain, getEscrowOrdersFor; getInternalContractRole, getAllInternalContracts, createInternalContractOnChain, approve/reject, submitModificationRequestOnChain, reviewModificationRequestOnChain, getModificationRequest, getAuditLogsForContract, getFraudFlagForContract; hasEscrowDeployment, hasApprovalDeployment. |
| **services/api.ts** | REST client: dashboard stats, tenders, bids, contractors, audit trail, blockchain stats. |
| **pages/Dashboard.tsx** | Welcome, “Integrated flow” text (Tender → Contract → Escrow), quick-action cards (Tenders, Bids, Contractors, Contracts, Escrow, Wallet/Audit). |
| **pages/Tenders.tsx** | List/create tenders; sync with backend and optionally on-chain. |
| **pages/TenderDetailPage.tsx** | Single tender; submit bid; view bids. |
| **pages/Bids.tsx** | List bids; evaluate (AI); award (calls backend + awardTenderOnChain). |
| **pages/Contractors.tsx** | List/register contractors (backend). |
| **pages/InternalContracts.tsx** | **Internal contract workflow:** role from chain (PROCUREMENT/APPROVER/AUDITOR); create contract (procurement); approve/reject (approver); submit/view modification (procurement/approver); view audit + fraud (auditor). |
| **pages/EscrowOrders.tsx** | Create escrow order (buyer); list orders as buyer/seller; **Confirm** (seller, Created→Confirmed), **Mark Delivered** (seller, Confirmed→Delivered), **Cancel** (buyer, Created→Cancelled). |
| **pages/AuditTrailPage.tsx** | Shows audit entries (from backend / chain). |
| **pages/LoginPage.tsx, SignupPage.tsx, ForgotPasswordPage.tsx, LandingPage.tsx, NotFound.tsx** | Auth and landing. |
| **components/layout/Header.tsx** | Nav links: Dashboard, Tenders, Contractors, Bids, Contracts, Escrow, Blockchain (Audit). Wallet connect and user menu. |
| **utils/constants.ts** | HARDHAT_CHAIN_ID, HARDHAT_RPC_URL, CONTRACT_ADDRESSES (fallback), HARDHAT_ACCOUNTS. |
| **utils/abis/deployments.json** | Contract addresses (merged with constants in blockchain.ts). After deploy script, contains all 8 addresses. |
| **utils/abis/*.json** | ABIs for each contract (TenderManager, BidManager, etc.). Optional ones (PlatformToken, ProcurementOrder, ProcurementApproval, ContractApproval) loaded with require() so app works even if not yet deployed. |

### 4.4 Backend (`backend/src/`)

| File | Role |
|------|------|
| **app.ts** | Express app; mounts /api/dashboard, /api/tenders, /api/contractors, /api/bids, /api/audit-trail, /api/escrow; health and blockchain stats. |
| **database.ts** | SQLite (sql.js) init; tables for tenders, bids, contractors, audit_trail, etc. |
| **routes/tenders.ts** | CRUD tenders; close; award (with optional tx_hash). |
| **routes/bids.ts** | Create/list bids; evaluation (calls AI). |
| **routes/contractors.ts** | List/register contractors. |
| **routes/dashboard.ts** | Dashboard stats (counts). |
| **routes/audit.ts** | Audit trail list/verify. |
| **routes/escrow.ts** | GET /api/escrow/status: returns paymentToken, escrowContract, approvalContract from deployments.json (safe if missing). |
| **services/aiEvaluator.ts** | MCDA-based bid scoring. |
| **config/deployments.json** | Filled by deploy script; used by escrow route to expose contract addresses. |
| **seed.ts** | Seeds DB with sample tenders/contractors if needed. |

---

## 5. How the Code You Wrote Fits In (Integration Summary)

The “integration” work did the following:

1. **blockchain.ts**
   - Optional loading of deployments and of PlatformToken, ProcurementOrder, ProcurementApproval, ContractApproval ABIs so the app runs even when only core contracts are deployed.
   - **Escrow:** createEscrowOrderOnChain, getEscrowOrdersFor, confirmOrderOnChain, markDeliveredOnChain, cancelOrderOnChain, hasEscrowDeployment().
   - **Internal contracts:** getInternalContractRole, getTotalInternalContracts, getInternalContractByIndex, getAllInternalContracts, createInternalContractOnChain, approveInternalContractOnChain, rejectInternalContractOnChain, submitModificationRequestOnChain, reviewModificationRequestOnChain, getModificationRequest, getAuditLogsForContract, getFraudFlagForContract, hasModificationRequest, hasUserApprovedContract, hasApprovalDeployment().

2. **EscrowOrders.tsx**
   - Create order form; buyer/seller toggle; table of orders with **Confirm** (seller, Created), **Mark Delivered** (seller, Confirmed), **Cancel** (buyer, Created); hasEscrowDeployment() message when escrow not deployed.

3. **InternalContracts.tsx**
   - Fetches role from chain; create form (procurement); approve/reject and modification request/review (approvers); audit log + fraud (auditor); list all contracts with status.

4. **App.tsx**
   - Route `/contracts` → InternalContracts, `/escrow` → EscrowOrders.

5. **Header.tsx**
   - Nav items: Contracts (FileCheck), Escrow (Package) for both government and contractor.

6. **Dashboard.tsx**
   - “Integrated flow” line (Tender → Contracts → Escrow); quick actions for Internal Contracts and Escrow.

7. **deploy.ts**
   - ProcurementApproval deployed with approversList = [approver1, approver2], auditorsList = [auditor].

8. **Backend escrow.ts**
   - Safe read of deployments.json; returns paymentToken, escrowContract, approvalContract.

9. **frontend/src/utils/abis/deployments.json**
   - Fallback deployment file with 4 core contract addresses and empty strings for the 4 optional ones so the app doesn’t break before full deploy.

Together, this gives **one end-to-end process**: Tender → Bids → Award → Internal Contract (approve/modify) → Escrow (create → confirm → deliver → pay).

---

## 6. How to Run the Complete Process

### Prerequisites
- Node.js 18+
- npm (or yarn)
- MetaMask (browser extension)

### Step 1: Install and compile contracts
```bash
cd contracts
npm install
npx hardhat compile
```

### Step 2: Start local blockchain
```bash
# In contracts folder
npx hardhat node
```
Leave this running (default: http://127.0.0.1:8545).

### Step 3: Deploy all contracts
```bash
# New terminal, still in contracts folder
npx hardhat run scripts/deploy.ts --network localhost
```
This deploys all 8 contracts and copies **deployments/localhost.json** and ABIs to **frontend/src/utils/abis/** and **backend/src/config/deployments.json**.

### Step 4: Start backend
```bash
cd backend
npm install
npm run dev
```
Server runs at http://localhost:5000 (or PORT in env). API base: http://localhost:5000/api.

### Step 5: Start frontend
```bash
cd frontend
npm install
npm run dev
```
App runs at http://localhost:5173 (or Vite’s port).

### Step 6: Configure MetaMask
- Network: Localhost 8545 (or add Custom RPC: http://127.0.0.1:8545, Chain ID 31337).
- Import Hardhat accounts (see contracts or constants for private keys) so you have:
  - **Account 0:** Deployer (procurement officer for internal contracts).
  - **Account 1 & 2:** Approvers.
  - **Account 3:** Auditor.

### Step 7: Execute the full flow
1. Open app → Sign up / Log in (e.g. government).
2. Connect MetaMask (Account 0).
3. **Tenders:** Create a tender; (with another account) submit a bid; as government, award the tender.
4. **Contracts:** As Account 0 (procurement), create an internal contract. As Account 1 or 2, approve it. Optionally submit a modification and review it.
5. **Escrow:** Mint PTKN (PlatformToken.mint from Account 0) to a buyer account. As buyer, create an escrow order; as seller, Confirm then Mark Delivered (or as buyer, Cancel if still Created).

---

## 7. Importance of the System (Use Cases)

- **Government procurement:** Transparent, auditable tenders and awards; internal controls via multi-approval contracts; payment only after delivery (escrow).
- **Vendors:** Clear process; payment secured in escrow until they deliver.
- **Auditors:** On-chain and off-chain audit trail; fraud flags on risky modifications.
- **Regulators:** Immutable record of who did what and when.

---

## 8. Quick Reference: Where Is What?

| I want to… | Where to look |
|------------|----------------|
| Create / list tenders | Frontend: Tenders.tsx, TenderDetailPage; Backend: routes/tenders; Chain: TenderManager |
| Submit / list / award bids | Frontend: Bids.tsx, TenderDetailPage; Backend: routes/bids, aiEvaluator; Chain: BidManager, TenderManager |
| Manage internal contracts | Frontend: InternalContracts.tsx; Chain: ProcurementApproval (blockchain.ts) |
| Create / confirm / deliver escrow | Frontend: EscrowOrders.tsx; Chain: PlatformToken, ProcurementOrder (blockchain.ts) |
| See deployment addresses | contracts/deployments/localhost.json, frontend/utils/abis/deployments.json, backend/config/deployments.json |
| Change who can approve/audit | contracts/scripts/deploy.ts (approversList, auditorsList) |

---

This file is the **single place** for: **what the system does**, **how the full flow runs**, **what each main file is for**, **how the integrated code fits in**, and **how to run it end-to-end**.
