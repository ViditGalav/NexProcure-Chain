import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, DollarSign, Calendar, User, Award, Clock, FileText } from 'lucide-react';
import { getTender, awardTender } from '../services/api';
import { Tender, Bid } from '../types';
import { formatCurrency, formatDate, formatScore, truncateAddress } from '../utils/formatters';
import { useWallet } from '../context/WalletContext';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

function parseBreakdown(raw: any): any | null {
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    try { return JSON.parse(raw); } catch { return null; }
}

function ScoreCircle({ score }: { score: number }) {
    const color = score >= 7 ? 'text-emerald-600 bg-emerald-50 border-emerald-200' : score >= 4 ? 'text-amber-600 bg-amber-50 border-amber-200' : 'text-red-600 bg-red-50 border-red-200';
    return (
        <div className={`w-16 h-16 rounded-xl border-2 ${color} flex flex-col items-center justify-center`}>
            <span className="text-xl font-bold">{formatScore(score)}</span>
            <span className="text-[8px] opacity-60">/ 10</span>
        </div>
    );
}

function BreakdownBar({ label, score, maxScore = 10 }: { label: string; score: number; maxScore?: number }) {
    const safeScore = typeof score === 'number' && !isNaN(score) ? score : 0;
    const pct = (safeScore / maxScore) * 100;
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-xs">
                <span className="text-slate-500">{label}</span>
                <span className="text-slate-900 font-semibold">{safeScore.toFixed(2)}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" initial={{ width: 0 }}
                    animate={{ width: `${Math.min(pct, 100)}%` }} transition={{ duration: 1, ease: 'easeOut' }} />
            </div>
        </div>
    );
}

export default function TenderDetailPage() {
    const { id } = useParams();
    const [tender, setTender] = useState<Tender | null>(null);
    const [loading, setLoading] = useState(true);
    const { address } = useWallet();

    const loadTender = async () => {
        try { setTender(await getTender(Number(id))); }
        catch { toast.error('Failed to load tender'); }
        finally { setLoading(false); }
    };

    useEffect(() => { loadTender(); }, [id]);

    const handleAward = async (bid: Bid) => {
        if (!window.confirm(`Award this tender to ${bid.contractor_name}?`)) return;
        try {
            await awardTender(Number(id), bid.id, address || 'system');
            toast.success(`Tender awarded to ${bid.contractor_name}!`);
            loadTender();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to award');
        }
    };

    if (loading) return <div className="page-container"><LoadingSpinner text="Loading tender..." /></div>;
    if (!tender) return <div className="page-container text-center text-red-500 py-20">Tender not found</div>;

    const isCreator = address?.toLowerCase() === tender.created_by?.toLowerCase();
    const canAward = isCreator && (tender.status === 'open' || tender.status === 'closed');

    return (
        <div className="page-container">
            <Link to="/tenders" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors mb-6">
                <ArrowLeft className="w-4 h-4" /> Back to Tenders
            </Link>

            {/* Hero Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6 mb-6">
                <div className="flex items-start justify-between mb-4">
                    <StatusBadge status={tender.status} />
                    <span className="text-xs text-slate-400 font-mono">ID: #{tender.id}</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">{tender.title}</h1>
                <p className="text-slate-500 mb-6">{tender.description}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-emerald-500" />
                        <div>
                            <p className="text-xs text-slate-500">Budget</p>
                            <p className="text-sm font-semibold text-emerald-600">{formatCurrency(tender.budget)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <div>
                            <p className="text-xs text-slate-500">Deadline</p>
                            <p className="text-sm font-semibold text-slate-900">{formatDate(tender.deadline)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-purple-500" />
                        <div>
                            <p className="text-xs text-slate-500">Created By</p>
                            <p className="text-sm font-semibold text-slate-900 font-mono">{truncateAddress(tender.created_by)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-amber-500" />
                        <div>
                            <p className="text-xs text-slate-500">Bids</p>
                            <p className="text-sm font-semibold text-slate-900">{tender.bids?.length || 0} submitted</p>
                        </div>
                    </div>
                </div>
                {tender.requirements && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1 font-medium">Requirements</p>
                        <p className="text-sm text-slate-700">{tender.requirements}</p>
                    </div>
                )}
            </motion.div>

            {/* Bids Section */}
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" /> Bids Ranked by AI Score
            </h2>
            {!tender.bids || tender.bids.length === 0 ? (
                <div className="card p-16 text-center">
                    <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">No bids submitted yet</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {tender.bids.map((bid, index) => (
                        <motion.div key={bid.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={`card p-5 ${index === 0 ? 'ring-2 ring-amber-300' : ''}`} id={`bid-card-${bid.id}`}>
                            <div className="flex flex-col md:flex-row gap-5">
                                {/* Score */}
                                <div className="flex-shrink-0 flex flex-col items-center">
                                    <ScoreCircle score={bid.ai_score || 0} />
                                    {index === 0 && <span className="text-xs text-amber-600 mt-1 font-semibold">🏆 Top Bid</span>}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-semibold text-slate-900">{bid.contractor_name || `Contractor #${bid.contractor_id}`}</h3>
                                        <StatusBadge status={bid.status} />
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                                        <div>
                                            <p className="text-xs text-slate-500">Bid Amount</p>
                                            <p className="text-sm font-semibold text-emerald-600">{formatCurrency(bid.bid_amount)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">Est. Days</p>
                                            <p className="text-sm font-semibold text-slate-900 flex items-center gap-1"><Clock className="w-3 h-3" /> {bid.estimated_completion_days}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">Wallet</p>
                                            <p className="text-sm text-slate-600 font-mono">{truncateAddress(bid.contractor_wallet || '')}</p>
                                        </div>
                                    </div>
                                    {bid.proposal && <p className="text-xs text-slate-500 line-clamp-2">{bid.proposal}</p>}
                                </div>

                                {/* AI Breakdown */}
                                {bid.ai_breakdown && (() => {
                                    const bd = parseBreakdown(bid.ai_breakdown);
                                    if (!bd) return null;
                                    return (
                                        <div className="w-full md:w-56 space-y-2">
                                            <p className="text-xs text-slate-500 font-semibold mb-2">AI Breakdown</p>
                                            <BreakdownBar label="Reputation" score={bd.reputation_score || 0} />
                                            <BreakdownBar label="Cost-Quality" score={bd.cost_quality_balance || 0} />
                                            <BreakdownBar label="Risk" score={((1 - (bd.risk_assessment || 0)) * 10)} />
                                            <div className="flex items-center gap-2 text-xs mt-1">
                                                <span className={`${bd.risk_level === 'Low' ? 'text-emerald-600' : bd.risk_level === 'Medium' ? 'text-amber-600' : 'text-red-600'}`}>
                                                    Risk: {bd.risk_level || 'N/A'}
                                                </span>
                                                {bd.is_anomaly && <span className="text-red-600">⚠️ Anomaly</span>}
                                            </div>
                                        </div>
                                    );
                                })()}

                                {/* Award Button */}
                                {canAward && bid.status !== 'won' && bid.status !== 'rejected' && (
                                    <div className="flex-shrink-0 flex items-center">
                                        <button onClick={() => handleAward(bid)} className="btn-accent-green !text-sm flex items-center gap-2" id={`award-bid-${bid.id}`}>
                                            <Award className="w-4 h-4" /> Award
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
