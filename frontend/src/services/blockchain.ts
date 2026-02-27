import { ethers } from 'ethers';
import { HARDHAT_RPC_URL } from '../utils/constants';
import { CONTRACT_ADDRESSES } from '../utils/constants';
import TenderManagerABI from '../utils/abis/TenderManager.json';
import BidManagerABI from '../utils/abis/BidManager.json';
import AuditTrailABI from '../utils/abis/AuditTrail.json';
import toast from 'react-hot-toast';

// Optional contracts (escrow + internal approval) - loaded only if deployed
let PlatformTokenABI: { abi: any } | null = null;
let ProcurementOrderABI: { abi: any } | null = null;
let ProcurementApprovalABI: { abi: any } | null = null;
let ContractApprovalABI: { abi: any } | null = null;
try {
    PlatformTokenABI = require('../utils/abis/PlatformToken.json');
} catch {}
try {
    ProcurementOrderABI = require('../utils/abis/ProcurementOrder.json');
} catch {}
try {
    ProcurementApprovalABI = require('../utils/abis/ProcurementApproval.json');
} catch {}
try {
    ContractApprovalABI = require('../utils/abis/ContractApproval.json');
} catch {}

let deployments: { contracts?: Record<string, string> } = {};
try {
    deployments = require('../utils/abis/deployments.json');
} catch {}
const ADDRESSES: Record<string, string> = { ...CONTRACT_ADDRESSES, ...(deployments.contracts || {}) };

const CORE_ABIS: Record<string, any> = {
    TenderManager: TenderManagerABI.abi,
    BidManager: BidManagerABI.abi,
    AuditTrail: AuditTrailABI.abi,
};
function getAbi(name: string): any {
    if (CORE_ABIS[name]) return CORE_ABIS[name];
    if (name === 'PlatformToken' && PlatformTokenABI) return PlatformTokenABI.abi;
    if (name === 'ProcurementOrder' && ProcurementOrderABI) return ProcurementOrderABI.abi;
    if (name === 'ProcurementApproval' && ProcurementApprovalABI) return ProcurementApprovalABI.abi;
    if (name === 'ContractApproval' && ContractApprovalABI) return ContractApprovalABI.abi;
    return null;
}

export function hasEscrowDeployment(): boolean {
    return !!(ADDRESSES.PlatformToken && ADDRESSES.ProcurementOrder && getAbi('PlatformToken') && getAbi('ProcurementOrder'));
}
export function hasApprovalDeployment(): boolean {
    return !!(ADDRESSES.ProcurementApproval && getAbi('ProcurementApproval'));
}

// Get a contract instance connected to the signer (for write operations via MetaMask)
function getContract(name: string, signer: ethers.JsonRpcSigner): ethers.Contract {
    const addr = ADDRESSES[name];
    const abi = getAbi(name);
    if (!addr || !abi) throw new Error(`Contract ${name} not deployed or ABI missing. Run deploy script.`);
    return new ethers.Contract(addr, abi, signer);
}

// Get a read-only contract instance (no MetaMask needed)
function getReadContract(name: string): ethers.Contract | null {
    const addr = ADDRESSES[name];
    const abi = getAbi(name);
    if (!addr || !abi) return null;
    const provider = new ethers.JsonRpcProvider(HARDHAT_RPC_URL);
    return new ethers.Contract(addr, abi, provider);
}

/**
 * Create a tender ON-CHAIN via MetaMask
 * This triggers a MetaMask popup for the user to sign the transaction
 */
export async function createTenderOnChain(
    signer: ethers.JsonRpcSigner,
    title: string,
    description: string,
    budget: number,
    deadline: string,
    requirements: string
): Promise<{ txHash: string; blockchainTenderId: number }> {
    const contract = getContract('TenderManager', signer);

    // Convert budget to wei (multiply by 10^18 for precision)
    const budgetWei = ethers.parseEther(budget.toString());
    // Convert deadline to unix timestamp
    const deadlineTimestamp = Math.floor(new Date(deadline).getTime() / 1000);

    const loadingToast = toast.loading('⏳ Confirm transaction in MetaMask...');

    try {
        const tx = await contract.createTender(title, description, budgetWei, deadlineTimestamp, requirements);
        toast.dismiss(loadingToast);
        const miningToast = toast.loading('⛏️ Mining transaction...');

        const receipt = await tx.wait();
        toast.dismiss(miningToast);

        // Parse the TenderCreated event to get the tender ID
        const event = receipt.logs.find((log: any) => {
            try {
                const parsed = contract.interface.parseLog({ topics: log.topics as string[], data: log.data });
                return parsed?.name === 'TenderCreated';
            } catch { return false; }
        });

        let blockchainTenderId = 0;
        if (event) {
            const parsed = contract.interface.parseLog({ topics: event.topics as string[], data: event.data });
            blockchainTenderId = Number(parsed?.args[0] || 0);
        }

        toast.success(`✅ Tender created on blockchain!\nTx: ${tx.hash.slice(0, 10)}...`, { duration: 5000 });

        return { txHash: tx.hash, blockchainTenderId };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
            toast.error('Transaction rejected by user');
        } else {
            toast.error(`Transaction failed: ${err.reason || err.message?.slice(0, 80)}`);
        }
        throw err;
    }
}

/**
 * Submit a bid ON-CHAIN via MetaMask
 */
export async function submitBidOnChain(
    signer: ethers.JsonRpcSigner,
    tenderId: number,
    amount: number,
    completionDays: number,
    proposal: string
): Promise<{ txHash: string; blockchainBidId: number }> {
    const contract = getContract('BidManager', signer);

    const amountWei = ethers.parseEther(amount.toString());

    const loadingToast = toast.loading('⏳ Confirm bid transaction in MetaMask...');

    try {
        const tx = await contract.submitBid(tenderId, amountWei, completionDays, proposal);
        toast.dismiss(loadingToast);
        const miningToast = toast.loading('⛏️ Mining bid transaction...');

        const receipt = await tx.wait();
        toast.dismiss(miningToast);

        // Parse BidSubmitted event
        const event = receipt.logs.find((log: any) => {
            try {
                const parsed = contract.interface.parseLog({ topics: log.topics as string[], data: log.data });
                return parsed?.name === 'BidSubmitted';
            } catch { return false; }
        });

        let blockchainBidId = 0;
        if (event) {
            const parsed = contract.interface.parseLog({ topics: event.topics as string[], data: event.data });
            blockchainBidId = Number(parsed?.args[0] || 0);
        }

        toast.success(`✅ Bid submitted on blockchain!\nTx: ${tx.hash.slice(0, 10)}...`, { duration: 5000 });

        return { txHash: tx.hash, blockchainBidId };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
            toast.error('Transaction rejected by user');
        } else {
            toast.error(`Bid transaction failed: ${err.reason || err.message?.slice(0, 80)}`);
        }
        throw err;
    }
}

/**
 * Award a tender ON-CHAIN via MetaMask
 */
export async function awardTenderOnChain(
    signer: ethers.JsonRpcSigner,
    tenderId: number,
    winnerAddress: string
): Promise<{ txHash: string }> {
    const contract = getContract('TenderManager', signer);

    const loadingToast = toast.loading('⏳ Confirm award transaction in MetaMask...');

    try {
        const tx = await contract.awardTender(tenderId, winnerAddress);
        toast.dismiss(loadingToast);
        const miningToast = toast.loading('⛏️ Mining award transaction...');

        await tx.wait();
        toast.dismiss(miningToast);

        toast.success(`✅ Tender awarded on blockchain!\nTx: ${tx.hash.slice(0, 10)}...`, { duration: 5000 });

        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
            toast.error('Transaction rejected by user');
        } else {
            toast.error(`Award transaction failed: ${err.reason || err.message?.slice(0, 80)}`);
        }
        throw err;
    }
}

/**
 * Log an action to the AuditTrail contract ON-CHAIN
 */
export async function logAuditOnChain(
    signer: ethers.JsonRpcSigner,
    action: string,
    entityType: string,
    entityId: number,
    details: string
): Promise<{ txHash: string }> {
    const contract = getContract('AuditTrail', signer);

    try {
        const tx = await contract.logAction(action, entityType, entityId, details);
        await tx.wait();
        return { txHash: tx.hash };
    } catch (err: any) {
        console.warn('Audit trail log failed (non-critical):', err.message?.slice(0, 80));
        return { txHash: '' };
    }
}

/**
 * Read tender count from blockchain (no MetaMask needed)
 */
export async function getTenderCountFromChain(): Promise<number> {
    try {
        const contract = getReadContract('TenderManager');
        if (!contract) return 0;
        const count = await contract.tenderCount();
        return Number(count);
    } catch {
        return 0;
    }
}

/**
 * Read bid count from blockchain (no MetaMask needed)
 */
export async function getBidCountFromChain(): Promise<number> {
    try {
        const contract = getReadContract('BidManager');
        if (!contract) return 0;
        const count = await contract.bidCount();
        return Number(count);
    } catch {
        return 0;
    }
}

/**
 * Create an escrow order via ProcurementOrder using the PlatformToken.
 */
export async function createEscrowOrderOnChain(
    signer: ethers.JsonRpcSigner,
    seller: string,
    amount: number,
    productRef: string
): Promise<{ txHash: string; orderId: number }> {
    if (!hasEscrowDeployment()) throw new Error('Escrow contracts not deployed. Run deploy script first.');
    const token = getContract('PlatformToken', signer);
    const escrow = getContract('ProcurementOrder', signer);

    const value = ethers.parseEther(amount.toString());
    const productHash = ethers.id(productRef);

    const loadingToast = toast.loading('⏳ Approve tokens in MetaMask...');

    try {
        const approveTx = await token.approve(ADDRESSES.ProcurementOrder, value);
        await approveTx.wait();
        toast.dismiss(loadingToast);

        const creatingToast = toast.loading('⛏️ Creating escrow order on-chain...');
        const tx = await escrow.createOrder(seller, value, productHash);
        const receipt = await tx.wait();
        toast.dismiss(creatingToast);

        let orderId = 0;
        const event = receipt.logs.find((log: any) => {
            try {
                const parsed = escrow.interface.parseLog({ topics: log.topics as string[], data: log.data });
                return parsed?.name === 'OrderCreated';
            } catch {
                return false;
            }
        });
        if (event) {
            const parsed = escrow.interface.parseLog({ topics: event.topics as string[], data: event.data });
            orderId = Number(parsed?.args[0] || 0);
        }

        toast.success(`✅ Escrow order created!\nTx: ${tx.hash.slice(0, 10)}...`, { duration: 5000 });
        return { txHash: tx.hash, orderId };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
            toast.error('Transaction rejected by user');
        } else {
            toast.error(`Escrow order failed: ${err.reason || err.message?.slice(0, 80)}`);
        }
        throw err;
    }
}

/**
 * Seller confirms an escrow order (Created → Confirmed).
 */
export async function confirmOrderOnChain(signer: ethers.JsonRpcSigner, orderId: number): Promise<{ txHash: string }> {
    if (!hasEscrowDeployment()) throw new Error('Escrow contracts not deployed.');
    const escrow = getContract('ProcurementOrder', signer);
    const loadingToast = toast.loading('⏳ Confirm in MetaMask...');
    try {
        const tx = await escrow.confirmOrder(orderId);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success('Order confirmed by seller.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

/**
 * Seller marks order as delivered; payment is released to seller.
 */
export async function markDeliveredOnChain(signer: ethers.JsonRpcSigner, orderId: number): Promise<{ txHash: string }> {
    if (!hasEscrowDeployment()) throw new Error('Escrow contracts not deployed.');
    const escrow = getContract('ProcurementOrder', signer);
    const loadingToast = toast.loading('⏳ Confirm in MetaMask...');
    try {
        const tx = await escrow.markDelivered(orderId);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success('Order marked delivered; payment released.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

/**
 * Buyer (or owner) cancels an order in Created state; tokens refunded to buyer.
 */
export async function cancelOrderOnChain(signer: ethers.JsonRpcSigner, orderId: number): Promise<{ txHash: string }> {
    if (!hasEscrowDeployment()) throw new Error('Escrow contracts not deployed.');
    const escrow = getContract('ProcurementOrder', signer);
    const loadingToast = toast.loading('⏳ Confirm in MetaMask...');
    try {
        const tx = await escrow.cancelOrder(orderId);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success('Order cancelled; tokens refunded.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

export type EscrowOrderView = {
    orderId: number;
    buyer: string;
    seller: string;
    amount: string;
    state: string;
};

/**
 * Read escrow orders for a given address (as buyer or seller) from ProcurementOrder.
 */
export async function getEscrowOrdersFor(address: string, role: 'buyer' | 'seller'): Promise<EscrowOrderView[]> {
    const contract = getReadContract('ProcurementOrder');
    if (!contract) return [];

    try {
        const ids: bigint[] = role === 'buyer'
            ? await contract.getBuyerOrders(address)
            : await contract.getSellerOrders(address);

        const orders: EscrowOrderView[] = [];
        for (const id of ids) {
            const order = await contract.getOrder(id);
            const stateStr: string = await contract.getOrderStateString(id);
            orders.push({
                orderId: Number(order.orderId),
                buyer: order.buyer,
                seller: order.seller,
                amount: ethers.formatEther(order.amount),
                state: stateStr,
            });
        }
        return orders;
    } catch (err) {
        console.error('Failed to fetch escrow orders:', err);
        return [];
    }
}

// --- Internal contracts (ProcurementApproval) ---
export type InternalContractView = {
    id: number;
    title: string;
    description: string;
    supplierName: string;
    creator: string;
    value: string;
    fileHash: string;
    approvals: number;
    isApproved: boolean;
    lastModified: number;
    startDate: number;
    deliveryDate: number;
    isRejected: boolean;
    rejectionReason: string;
};

export type InternalContractRole = 'NONE' | 'PROCUREMENT' | 'APPROVER' | 'AUDITOR';

export async function getInternalContractRole(address: string): Promise<InternalContractRole> {
    const c = getReadContract('ProcurementApproval');
    if (!c) return 'NONE';
    try {
        const r = await c.getUserRole(address);
        const idx = Number(r);
        const roles: InternalContractRole[] = ['NONE', 'PROCUREMENT', 'APPROVER', 'AUDITOR'];
        return roles[idx] ?? 'NONE';
    } catch {
        return 'NONE';
    }
}

export async function getTotalInternalContracts(): Promise<number> {
    const c = getReadContract('ProcurementApproval');
    if (!c) return 0;
    try {
        return Number(await c.getTotalContracts());
    } catch {
        return 0;
    }
}

export async function getInternalContractByIndex(id: number): Promise<InternalContractView | null> {
    const c = getReadContract('ProcurementApproval');
    if (!c) return null;
    try {
        const t = await c.getContractByIndex(id);
        return {
            id: Number(t[0]),
            title: t[1],
            description: t[2],
            supplierName: t[3],
            creator: t[4],
            value: ethers.formatEther(t[5]),
            fileHash: t[6],
            approvals: Number(t[7]),
            isApproved: t[8],
            lastModified: Number(t[9]),
            startDate: Number(t[10]),
            deliveryDate: Number(t[11]),
            isRejected: t[12],
            rejectionReason: t[13],
        };
    } catch {
        return null;
    }
}

export async function getAllInternalContracts(): Promise<InternalContractView[]> {
    const total = await getTotalInternalContracts();
    const out: InternalContractView[] = [];
    for (let i = 1; i <= total; i++) {
        const v = await getInternalContractByIndex(i);
        if (v) out.push(v);
    }
    return out;
}

export async function createInternalContractOnChain(
    signer: ethers.JsonRpcSigner,
    title: string,
    description: string,
    supplierName: string,
    valueWei: bigint,
    fileHash: string,
    startDate: number,
    deliveryDate: number
): Promise<{ txHash: string; contractId: number }> {
    if (!hasApprovalDeployment()) throw new Error('ProcurementApproval not deployed.');
    const contract = getContract('ProcurementApproval', signer);
    const loadingToast = toast.loading('⏳ Create contract in MetaMask...');
    try {
        const tx = await contract.createContract(title, description, supplierName, valueWei, fileHash, startDate, deliveryDate);
        const receipt = await tx.wait();
        toast.dismiss(loadingToast);
        const event = receipt.logs.find((log: any) => {
            try {
                const p = contract.interface.parseLog({ topics: log.topics as string[], data: log.data });
                return p?.name === 'ContractCreated';
            } catch { return false; }
        });
        let contractId = 0;
        if (event) {
            const p = contract.interface.parseLog({ topics: event.topics as string[], data: event.data });
            contractId = Number(p?.args[0] ?? 0);
        }
        toast.success('Internal contract created.');
        return { txHash: tx.hash, contractId };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

export async function approveInternalContractOnChain(signer: ethers.JsonRpcSigner, contractId: number): Promise<{ txHash: string }> {
    if (!hasApprovalDeployment()) throw new Error('ProcurementApproval not deployed.');
    const contract = getContract('ProcurementApproval', signer);
    const loadingToast = toast.loading('⏳ Approve in MetaMask...');
    try {
        const tx = await contract.approveContract(contractId);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success('Contract approval recorded.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

export async function rejectInternalContractOnChain(signer: ethers.JsonRpcSigner, contractId: number, reason: string): Promise<{ txHash: string }> {
    if (!hasApprovalDeployment()) throw new Error('ProcurementApproval not deployed.');
    const contract = getContract('ProcurementApproval', signer);
    const loadingToast = toast.loading('⏳ Reject in MetaMask...');
    try {
        const tx = await contract.rejectContract(contractId, reason);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success('Contract rejected.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

export async function submitModificationRequestOnChain(
    signer: ethers.JsonRpcSigner,
    contractId: number,
    newTitle: string,
    newDescription: string,
    newValueWei: bigint,
    newDeliveryDate: number,
    newFileHash: string
): Promise<{ txHash: string }> {
    if (!hasApprovalDeployment()) throw new Error('ProcurementApproval not deployed.');
    const contract = getContract('ProcurementApproval', signer);
    const loadingToast = toast.loading('⏳ Submit modification in MetaMask...');
    try {
        const tx = await contract.submitModificationRequest(contractId, newTitle, newDescription, newValueWei, newDeliveryDate, newFileHash);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success('Modification request submitted.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

export async function reviewModificationRequestOnChain(signer: ethers.JsonRpcSigner, contractId: number, approve: boolean): Promise<{ txHash: string }> {
    if (!hasApprovalDeployment()) throw new Error('ProcurementApproval not deployed.');
    const contract = getContract('ProcurementApproval', signer);
    const loadingToast = toast.loading('⏳ Review in MetaMask...');
    try {
        const tx = await contract.reviewModificationRequest(contractId, approve);
        await tx.wait();
        toast.dismiss(loadingToast);
        toast.success(approve ? 'Modification approved.' : 'Modification rejected.');
        return { txHash: tx.hash };
    } catch (err: any) {
        toast.dismiss(loadingToast);
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) toast.error('Transaction rejected');
        else toast.error(err.reason || err.message?.slice(0, 80));
        throw err;
    }
}

export type ModificationRequestView = {
    contractId: number;
    newTitle: string;
    newDescription: string;
    newValue: string;
    newDeliveryDate: number;
    newFileHash: string;
    submittedBy: string;
    isReviewed: boolean;
    isApproved: boolean;
    approvals: number;
};

export async function getModificationRequest(contractId: number, signer: ethers.JsonRpcSigner | null): Promise<ModificationRequestView | null> {
    if (!hasApprovalDeployment() || !signer) return null;
    try {
        const c = getContract('ProcurementApproval', signer);
        const t = await c.getModificationRequest(contractId);
        return {
            contractId: Number(t[0]),
            newTitle: t[1],
            newDescription: t[2],
            newValue: ethers.formatEther(t[3]),
            newDeliveryDate: Number(t[4]),
            newFileHash: t[5],
            submittedBy: t[6],
            isReviewed: t[7],
            isApproved: t[8],
            approvals: Number(t[9]),
        };
    } catch {
        return null;
    }
}

export type AuditLogView = { timestamp: number; action: string; actor: string; notes: string };
export async function getAuditLogsForContract(contractId: number, signer: ethers.JsonRpcSigner): Promise<AuditLogView[]> {
    if (!hasApprovalDeployment()) return [];
    const contract = getContract('ProcurementApproval', signer);
    try {
        const logs = await contract.getAuditLogs(contractId);
        return (logs || []).map((l: any) => ({
            timestamp: Number(l.timestamp),
            action: l.action,
            actor: l.actor,
            notes: l.notes,
        }));
    } catch {
        return [];
    }
}

export type FraudFlagView = { flagged: boolean; reason: string; timestamp: number };
export async function getFraudFlagForContract(contractId: number, signer: ethers.JsonRpcSigner): Promise<FraudFlagView | null> {
    if (!hasApprovalDeployment()) return null;
    const contract = getContract('ProcurementApproval', signer);
    try {
        const [flagged, reason, timestamp] = await contract.getFraudFlag(contractId);
        return { flagged, reason, timestamp: Number(timestamp) };
    } catch {
        return null;
    }
}

export async function hasModificationRequest(contractId: number): Promise<boolean> {
    const c = getReadContract('ProcurementApproval');
    if (!c) return false;
    try {
        return await c.hasModificationRequest(contractId);
    } catch {
        return false;
    }
}

export async function hasUserApprovedContract(contractId: number, user: string): Promise<boolean> {
    const c = getReadContract('ProcurementApproval');
    if (!c) return false;
    try {
        return await c.hasApproved(contractId, user);
    } catch {
        return false;
    }
}
