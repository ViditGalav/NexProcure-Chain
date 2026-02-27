import axios from 'axios';
import { DashboardStats, Tender, Contractor, Bid, AuditEntry } from '../types';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' },
});

// Dashboard
export const getDashboardStats = () => api.get<DashboardStats>('/dashboard/stats').then(r => r.data);

// Tenders
export const getTenders = (status?: string) => api.get<Tender[]>('/tenders', { params: { status } }).then(r => r.data);
export const getTender = (id: number) => api.get<Tender>(`/tenders/${id}`).then(r => r.data);
export const createTender = (data: Partial<Tender>) => api.post<Tender>('/tenders', data).then(r => r.data);
export const closeTender = (id: number, wallet: string) => api.post(`/tenders/${id}/close`, { wallet }).then(r => r.data);
export const awardTender = (id: number, bidId: number, wallet: string, txHash?: string) =>
    api.post(`/tenders/${id}/award`, { bid_id: bidId, wallet, tx_hash: txHash }).then(r => r.data);

// Contractors
export const getContractors = () => api.get<Contractor[]>('/contractors').then(r => r.data);
export const getContractor = (id: number) => api.get<Contractor>(`/contractors/${id}`).then(r => r.data);
export const registerContractor = (data: Partial<Contractor>) => api.post<Contractor>('/contractors', data).then(r => r.data);

// Bids
export const getBids = (tenderId?: number, status?: string) =>
    api.get<Bid[]>('/bids', { params: { tender_id: tenderId, status } }).then(r => r.data);
export const submitBid = (data: Partial<Bid>) => api.post<Bid>('/bids', data).then(r => r.data);
export const getBidEvaluation = (id: number) => api.get(`/bids/${id}/evaluation`).then(r => r.data);

// Audit Trail
export const getAuditTrail = (params?: { entity_type?: string; wallet?: string; page?: number }) =>
    api.get('/audit-trail', { params }).then(r => r.data);
export const verifyAuditTrail = () => api.get('/audit-trail/verify').then(r => r.data);

// Blockchain
export const getBlockchainStats = () => api.get('/blockchain/stats').then(r => r.data);

export default api;
