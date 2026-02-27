export const HARDHAT_CHAIN_ID = 31337;
export const HARDHAT_RPC_URL = 'http://127.0.0.1:8545';

// These are loaded from deployments.json after contract deployment
// Fallback addresses from the latest deployment
export const CONTRACT_ADDRESSES = {
    TenderManager: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9',
    BidManager: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707',
    AuditTrail: '0x0165878A594ca255338adfa4d48449f69242Eb8F',
    ReputationSystem: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853',
};

export const STATUS_COLORS: Record<string, string> = {
    open: 'status-open',
    closed: 'status-closed',
    awarded: 'status-awarded',
    completed: 'status-completed',
    submitted: 'status-submitted',
    evaluated: 'status-evaluated',
    won: 'status-won',
    rejected: 'status-rejected',
};

export const ACTION_ICONS: Record<string, string> = {
    CREATE: '🆕',
    UPDATE: '✏️',
    AWARD: '🏆',
    BID: '💰',
    DELETE: '🗑️',
};

// Well-known Hardhat test accounts (DO NOT use in production!)
// These are the default accounts that Hardhat node creates
export const HARDHAT_ACCOUNTS = [
    {
        address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
        label: 'Account #0 (Deployer)',
    },
    {
        address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
        privateKey: '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d',
        label: 'Account #1',
    },
    {
        address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
        privateKey: '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a',
        label: 'Account #2',
    },
];
