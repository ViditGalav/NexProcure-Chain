export interface Contractor {
    id: number;
    wallet_address: string;
    name: string;
    email: string;
    phone: string;
    company_registration: string;
    specialization?: string;
    reputation_score: number;
    past_projects: number;
    completed_projects?: number;
    completion_rate: number;
    average_rating: number;
    created_at: string;
}

export interface Tender {
    id: number;
    title: string;
    description: string;
    budget: number;
    deadline: string;
    requirements: string;
    status: 'open' | 'closed' | 'awarded' | 'completed';
    created_by: string;
    winner_id: number | null;
    winner_name: string | null;
    contract_tx_hash: string | null;
    blockchain_tender_id: number | null;
    created_at: string;
    bids?: Bid[];
}

export interface AIBreakdown {
    reputation_score: number;
    risk_assessment: number;
    risk_level: string;
    anomaly_score: number;
    is_anomaly: boolean;
    cost_quality_balance: number;
    final_mcda_score: number;
}

export interface Bid {
    id: number;
    tender_id: number;
    contractor_id: number;
    bid_amount: number;
    proposal: string;
    estimated_completion_days: number;
    ai_score: number;
    ai_breakdown: AIBreakdown | null;
    status: 'submitted' | 'evaluated' | 'won' | 'rejected';
    tx_hash: string | null;
    blockchain_bid_id: number | null;
    submitted_at: string;
    contractor_name?: string;
    contractor_wallet?: string;
    tender_title?: string;
    tender_budget?: number;
    reputation_score?: number;
    past_projects?: number;
    completion_rate?: number;
    average_rating?: number;
}

export interface AuditEntry {
    id: number;
    action: string;
    entity_type: string;
    entity_id: number;
    user_wallet: string;
    details: any;
    block_hash: string | null;
    tx_hash: string | null;
    timestamp: string;
}

export interface DashboardStats {
    totalTenders: number;
    totalContractors: number;
    totalBids: number;
    awardedTenders: number;
    openTenders: number;
    totalBudget: number;
    avgAiScore: number;
    bidsPerTender: { title: string; bid_count: number }[];
    statusDistribution: { status: string; count: number }[];
    recentActivity: AuditEntry[];
}

export interface WalletState {
    address: string | null;
    balance: string | null;
    chainId: number | null;
    isConnected: boolean;
    provider: any;
    signer: any;
}
