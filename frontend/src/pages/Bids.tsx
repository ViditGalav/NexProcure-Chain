import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, DollarSign, Plus, Eye, Clock, Award } from 'lucide-react';
import { getBids, getTenders, getContractors, submitBid } from '../services/api';
import { submitBidOnChain } from '../services/blockchain';
import { Bid, Tender, Contractor } from '../types';
import { formatCurrency, formatScore, truncateAddress } from '../utils/formatters';
import { useWallet } from '../context/WalletContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

function parseBreakdown(raw: any): any | null {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    try { return JSON.parse(raw); } catch { return null; }
}

function ScoreBadge({ score }: { score: number }) {
    const color = score >= 7 ? 'bg-emerald-100 text-emerald-700' : score >= 4 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700';
    return (
        <div className={`w-14 h-14 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
            <span className="text-lg font-bold">{formatScore(score || 0)}</span>
        </div>
    );
}

export default function Bids() {
    const [bids, setBids] = useState<Bid[]>([]);
    const [tenders, setTenders] = useState<Tender[]>([]);
    const [contractors, setContractors] = useState<Contractor[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterTender, setFilterTender] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
    const { isConnected, address, signer } = useWallet();
    const [form, setForm] = useState({ tender_id: '', contractor_id: '', bid_amount: '', proposal: '', estimated_completion_days: '' });

    const loadData = async () => {
        setLoading(true);
        try {
            const [b, t, c] = await Promise.all([
                getBids(filterTender ? Number(filterTender) : undefined, filterStatus !== 'all' ? filterStatus : undefined),
                getTenders(), getContractors()
            ]);
            setBids(b); setTenders(t); setContractors(c);
        } catch { toast.error('Failed to load'); }
        finally { setLoading(false); }
    };

    useEffect(() => { loadData(); }, [filterTender, filterStatus]);

    const handleSubmitBid = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.tender_id || !form.contractor_id || !form.bid_amount) { toast.error('Fill required fields'); return; }
        setSubmitting(true);
        let txHash = '';

        if (signer && isConnected) {
            try {
                const result = await submitBidOnChain(signer, Number(form.tender_id), parseFloat(form.bid_amount),
                    form.estimated_completion_days ? parseInt(form.estimated_completion_days) : 90, form.proposal || 'Bid proposal');
                txHash = result.txHash;
            } catch { setSubmitting(false); return; }
        }

        try {
            const result = await submitBid({
                tender_id: Number(form.tender_id), contractor_id: Number(form.contractor_id),
                bid_amount: parseFloat(form.bid_amount), proposal: form.proposal,
                estimated_completion_days: form.estimated_completion_days ? parseInt(form.estimated_completion_days) : undefined,
            });
            toast.success(`Bid submitted! AI Score: ${formatScore(result.ai_score || 0)}/10`);
            setShowSubmitModal(false);
            setForm({ tender_id: '', contractor_id: '', bid_amount: '', proposal: '', estimated_completion_days: '' });
            loadData();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to submit');
        } finally { setSubmitting(false); }
    };

    return (
        <div className="page-container">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Bids</h1>
                        <p className="text-slate-500 mt-1">All bid submissions with AI evaluation scores</p>
                    </div>
                    {isConnected && (
                        <button onClick={() => setShowSubmitModal(true)} className="btn-primary flex items-center gap-2" id="submit-bid-btn">
                            <Plus className="w-4 h-4" /> Submit Bid
                        </button>
                    )}
                </div>
            </motion.div>

            {/* Filters */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
                <div className="card p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <select className="input !w-auto" value={filterTender} onChange={e => setFilterTender(e.target.value)} id="filter-tender">
                            <option value="">All Tenders</option>
                            {tenders.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                        </select>
                        <div className="flex items-center gap-1 bg-white rounded-xl p-1 border border-slate-200">
                            {['all', 'evaluated', 'won', 'rejected'].map(s => (
                                <button key={s} onClick={() => setFilterStatus(s)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterStatus === s ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                                        }`}>
                                    {s.charAt(0).toUpperCase() + s.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Bids List */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-20 bg-white rounded-xl animate-pulse" />)}
                </div>
            ) : bids.length === 0 ? (
                <div className="card p-16 text-center">
                    <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No bids found</h3>
                    <p className="text-slate-500">Try adjusting your filters</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {bids.map((bid, index) => (
                        <motion.div key={bid.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
                            <div className="card-interactive p-5" onClick={() => setSelectedBid(bid)} id={`bid-row-${bid.id}`}>
                                <div className="flex items-center gap-4">
                                    <ScoreBadge score={bid.ai_score || 0} />
                                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900 truncate">{bid.tender_title || `Tender #${bid.tender_id}`}</p>
                                            <p className="text-xs text-slate-500 truncate">{bid.contractor_name || `Contractor #${bid.contractor_id}`}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">Amount</p>
                                            <p className="text-sm font-semibold text-emerald-600">{formatCurrency(bid.bid_amount)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">Est. Days</p>
                                            <p className="text-sm text-slate-900">{bid.estimated_completion_days || '-'}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <StatusBadge status={bid.status} />
                                            {bid.tx_hash && <span className="text-[10px] text-slate-400 font-mono">{truncateAddress(bid.tx_hash)}</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* AI Detail Modal */}
            <Modal isOpen={!!selectedBid} onClose={() => setSelectedBid(null)} title="AI Evaluation Breakdown" maxWidth="max-w-xl">
                {selectedBid && (() => {
                    const bd = parseBreakdown(selectedBid.ai_breakdown);
                    return (
                        <div className="space-y-4">
                            <div className="text-center py-2">
                                <p className={`text-4xl font-bold ${(selectedBid.ai_score || 0) >= 7 ? 'text-emerald-600' : (selectedBid.ai_score || 0) >= 4 ? 'text-amber-600' : 'text-red-600'}`}>
                                    {formatScore(selectedBid.ai_score || 0)}
                                </p>
                                <p className="text-sm text-slate-500 mt-1">Final MCDA Score</p>
                            </div>
                            {bd && (
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-4 bg-blue-50 rounded-xl text-center border border-blue-100">
                                        <p className="text-xs text-slate-500 mb-1">⭐ Reputation</p>
                                        <p className="text-xl font-bold text-blue-700">{(bd.reputation_score || 0).toFixed(2)}</p>
                                    </div>
                                    <div className="p-4 bg-purple-50 rounded-xl text-center border border-purple-100">
                                        <p className="text-xs text-slate-500 mb-1">⚖️ Cost-Quality</p>
                                        <p className="text-xl font-bold text-purple-700">{(bd.cost_quality_balance || 0).toFixed(2)}</p>
                                    </div>
                                    <div className="p-4 bg-emerald-50 rounded-xl text-center border border-emerald-100">
                                        <p className="text-xs text-slate-500 mb-1">🎯 Risk</p>
                                        <p className={`text-xl font-bold ${bd.risk_level === 'Low' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                            {(bd.risk_assessment || 0).toFixed(2)}
                                        </p>
                                        <p className={`text-[10px] ${bd.risk_level === 'Low' ? 'text-emerald-600' : 'text-amber-600'}`}>{bd.risk_level || 'N/A'} Risk</p>
                                    </div>
                                    <div className="p-4 bg-red-50 rounded-xl text-center border border-red-100">
                                        <p className="text-xs text-slate-500 mb-1">🔍 Anomaly</p>
                                        <p className={`text-xl font-bold ${bd.is_anomaly ? 'text-red-700' : 'text-emerald-700'}`}>{(bd.anomaly_score || 0).toFixed(2)}</p>
                                        <p className={`text-[10px] ${bd.is_anomaly ? 'text-red-600' : 'text-emerald-600'}`}>{bd.is_anomaly ? '⚠️ Anomaly' : '✓ Normal'}</p>
                                    </div>
                                </div>
                            )}
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div><span className="text-slate-500">Amount:</span> <span className="font-semibold text-emerald-600">{formatCurrency(selectedBid.bid_amount)}</span></div>
                                    <div><span className="text-slate-500">Days:</span> <span className="font-semibold text-slate-900">{selectedBid.estimated_completion_days || '-'}</span></div>
                                </div>
                            </div>
                        </div>
                    );
                })()}
            </Modal>

            {/* Submit Modal */}
            <Modal isOpen={showSubmitModal} onClose={() => setShowSubmitModal(false)} title="Submit New Bid" maxWidth="max-w-xl">
                <form onSubmit={handleSubmitBid} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Tender *</label>
                        <select className="input" value={form.tender_id} onChange={e => setForm({ ...form, tender_id: e.target.value })} required id="bid-tender-select">
                            <option value="">Choose a tender...</option>
                            {tenders.filter(t => t.status === 'open').map(t => <option key={t.id} value={t.id}>{t.title} ({formatCurrency(t.budget)})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Contractor *</label>
                        <select className="input" value={form.contractor_id} onChange={e => setForm({ ...form, contractor_id: e.target.value })} required id="bid-contractor-select">
                            <option value="">Choose...</option>
                            {contractors.map(c => <option key={c.id} value={c.id}>{c.name} (Rep: {c.reputation_score})</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Bid Amount ($) *</label>
                            <input type="number" className="input" value={form.bid_amount} onChange={e => setForm({ ...form, bid_amount: e.target.value })} placeholder="235000" required id="bid-amount" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Est. Days</label>
                            <input type="number" className="input" value={form.estimated_completion_days} onChange={e => setForm({ ...form, estimated_completion_days: e.target.value })} placeholder="90" id="bid-days" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Proposal</label>
                        <textarea className="input h-24 resize-none" value={form.proposal} onChange={e => setForm({ ...form, proposal: e.target.value })} placeholder="Describe your approach..." id="bid-proposal" />
                    </div>
                    {isConnected && (
                        <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3">
                            <span className="text-xl">🦊</span>
                            <div>
                                <p className="text-xs font-semibold text-blue-800">MetaMask Transaction</p>
                                <p className="text-[10px] text-blue-600">This bid will be recorded on the blockchain.</p>
                            </div>
                        </div>
                    )}
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => setShowSubmitModal(false)} className="btn-secondary flex-1">Cancel</button>
                        <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2" id="submit-bid-form">
                            {submitting ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</> : 'Submit & Evaluate'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
