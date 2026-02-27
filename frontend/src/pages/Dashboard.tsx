import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Users, DollarSign, Award, Plus, UserPlus, TrendingUp, Wallet, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { getDashboardStats } from '../services/api';
import { EMOJI_3D } from '../utils/emoji3d';
import toast from 'react-hot-toast';

function Emoji({ name, size = 48, className = '' }: { name: keyof typeof EMOJI_3D; size?: number; className?: string }) {
    const fallback: Record<string, string> = {
        wave: '👋', rocket: '🚀', document: '📄', trophy: '🏆', money: '💰',
        chart: '📈', worker: '👷', building: '🏢', shield: '🛡️', fox: '🦊',
        target: '🎯', sparkles: '✨', star: '⭐', fire: '🔥', crown: '👑',
        handshake: '🤝', link: '🔗', scales: '⚖️', brain: '🧠',
    };
    return (
        <span className={`emoji-3d ${className}`}>
            <img src={EMOJI_3D[name]} alt={name} width={size} height={size}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.removeAttribute('style'); }}
                style={{ display: 'inline-block' }} />
            <span style={{ display: 'none', fontSize: size * 0.75 }}>{fallback[name] || '❓'}</span>
        </span>
    );
}

interface Stats {
    totalTenders: number;
    openTenders: number;
    totalBids: number;
    totalContractors: number;
    awardedTenders: number;
}

export default function Dashboard() {
    const { user } = useAuth();
    const { isConnected, connectWallet } = useWallet();
    const [stats, setStats] = useState<Stats>({
        totalTenders: 0, openTenders: 0, totalBids: 0, totalContractors: 0, awardedTenders: 0
    });

    useEffect(() => {
        getDashboardStats()
            .then(data => setStats(data))
            .catch(() => toast.error('Failed to load stats'));
    }, []);

    const isGov = user?.role === 'government';

    const statCards = [
        { emoji: 'document' as const, title: 'Active Tenders', value: stats.openTenders, sub: `${stats.totalTenders} total`, grad: 'from-blue-500/10 to-cyan-500/10', border: 'border-blue-100' },
        { emoji: 'money' as const, title: 'Total Bids', value: stats.totalBids, sub: 'Submissions received', grad: 'from-emerald-500/10 to-teal-500/10', border: 'border-emerald-100' },
        { emoji: 'trophy' as const, title: 'Awarded', value: stats.awardedTenders, sub: 'Contracts executed', grad: 'from-purple-500/10 to-pink-500/10', border: 'border-purple-100' },
        { emoji: 'worker' as const, title: 'Contractors', value: stats.totalContractors, sub: 'Registered vendors', grad: 'from-amber-500/10 to-orange-500/10', border: 'border-amber-100' },
    ];

    return (
        <div className="page-container bg-page-gradient bg-dots-pattern min-h-screen relative">
            {/* Floating decorative emojis */}
            <div className="absolute top-20 right-12 opacity-30 animate-float-slow hidden xl:block"><Emoji name="rocket" size={40} /></div>
            <div className="absolute top-60 right-32 opacity-20 animate-float-slow hidden xl:block" style={{ animationDelay: '2s' }}><Emoji name="sparkles" size={32} /></div>

            {/* Welcome Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 relative">
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-8 text-white overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/4" />
                    <div className="absolute bottom-0 left-1/2 w-36 h-36 bg-emerald-500/10 rounded-full translate-y-1/2" />
                    <div className="relative z-10 flex items-center gap-5">
                        <div className="emoji-bounce hidden sm:block"><Emoji name="wave" size={56} /></div>
                        <div>
                            <h1 className="text-3xl font-bold mb-1">
                                {isGov ? 'Government' : 'Contractor'} Dashboard
                            </h1>
                            <p className="text-slate-300">Welcome back, {user?.name || user?.email}</p>
                            <p className="text-sm text-slate-400">{isGov ? 'Manage tenders, review bids, and award contracts' : 'Browse open tenders and track your bids'}</p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Unified process: Tender → Contract → Escrow */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">Integrated flow:</span> Publish <Link to="/tenders" className="text-blue-600 hover:underline">Tenders</Link> → Bids & award → Create <Link to="/contracts" className="text-blue-600 hover:underline">Internal Contracts</Link> (approve on-chain) → Pay & deliver via <Link to="/escrow" className="text-blue-600 hover:underline">Escrow</Link> (PTKN).
                </p>
            </motion.div>

            {/* Quick Actions */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
                {isGov ? (
                    <>
                        <Link to="/tenders">
                            <div className="action-card bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg shadow-blue-600/20 flex items-center gap-4 h-full">
                                <Emoji name="document" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Create Tender</p>
                                    <p className="text-sm opacity-90">Publish new procurement</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/bids">
                            <div className="action-card bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-lg shadow-emerald-600/20 flex items-center gap-4 h-full">
                                <Emoji name="trophy" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Review Bids</p>
                                    <p className="text-sm opacity-90">Evaluate & award</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/contractors">
                            <div className="action-card bg-gradient-to-br from-purple-600 to-purple-700 shadow-lg shadow-purple-600/20 flex items-center gap-4 h-full">
                                <Emoji name="handshake" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Contractors</p>
                                    <p className="text-sm opacity-90">Manage vendors</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/contracts">
                            <div className="action-card bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-600/20 flex items-center gap-4 h-full">
                                <Emoji name="document" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Internal Contracts</p>
                                    <p className="text-sm opacity-90">Approve on-chain</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/escrow">
                            <div className="action-card bg-gradient-to-br from-teal-600 to-teal-700 shadow-lg shadow-teal-600/20 flex items-center gap-4 h-full">
                                <Emoji name="money" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Escrow Orders</p>
                                    <p className="text-sm opacity-90">PTKN payments</p>
                                </div>
                            </div>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link to="/tenders">
                            <div className="action-card bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg shadow-blue-600/20 flex items-center gap-4 h-full">
                                <Emoji name="document" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Browse Tenders</p>
                                    <p className="text-sm opacity-90">Find open tenders</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/bids">
                            <div className="action-card bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-lg shadow-emerald-600/20 flex items-center gap-4 h-full">
                                <Emoji name="money" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">My Bids</p>
                                    <p className="text-sm opacity-90">Track submissions</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/contracts">
                            <div className="action-card bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-600/20 flex items-center gap-4 h-full">
                                <Emoji name="document" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Contracts</p>
                                    <p className="text-sm opacity-90">Internal approvals</p>
                                </div>
                            </div>
                        </Link>
                        <Link to="/escrow">
                            <div className="action-card bg-gradient-to-br from-teal-600 to-teal-700 shadow-lg shadow-teal-600/20 flex items-center gap-4 h-full">
                                <Emoji name="money" size={44} />
                                <div>
                                    <p className="text-lg font-semibold">Escrow</p>
                                    <p className="text-sm opacity-90">Orders & PTKN</p>
                                </div>
                            </div>
                        </Link>
                        {!isConnected ? (
                            <button onClick={connectWallet}>
                                <div className="action-card bg-gradient-to-br from-slate-800 to-slate-900 shadow-lg shadow-slate-900/20 flex items-center gap-4 h-full w-full text-left">
                                    <Emoji name="fox" size={44} />
                                    <div>
                                        <p className="text-lg font-semibold">Connect Wallet</p>
                                        <p className="text-sm opacity-90">Link MetaMask</p>
                                    </div>
                                </div>
                            </button>
                        ) : (
                            <Link to="/audit-trail">
                                <div className="action-card bg-gradient-to-br from-purple-600 to-purple-700 shadow-lg shadow-purple-600/20 flex items-center gap-4 h-full">
                                    <Emoji name="shield" size={44} />
                                    <div>
                                        <p className="text-lg font-semibold">Blockchain</p>
                                        <p className="text-sm opacity-90">View audit trail</p>
                                    </div>
                                </div>
                            </Link>
                        )}
                    </>
                )}
            </motion.div>

            {/* Stats + mini bar chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-8">
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {statCards.map((s, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
                            <div className={`bg-gradient-to-br ${s.grad} rounded-xl p-5 border ${s.border} shadow-sm`}>
                                <div className="flex items-center gap-4">
                                    <div className="emoji-3d"><Emoji name={s.emoji} size={40} /></div>
                                    <div>
                                        <p className="text-3xl font-bold text-slate-900">{s.value}</p>
                                        <p className="text-sm text-slate-600">{s.title}</p>
                                        <p className="text-xs text-slate-400">{s.sub}</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
                {/* Simple bar visualization */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 h-full shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Emoji name="chart" size={28} />
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">Pipeline Snapshot</p>
                                    <p className="text-xs text-slate-500">Tenders → Bids → Awards</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-3 text-xs">
                            {[
                                { label: 'Open tenders', value: stats.openTenders, color: 'bg-blue-500' },
                                { label: 'Total bids', value: stats.totalBids, color: 'bg-emerald-500' },
                                { label: 'Awarded tenders', value: stats.awardedTenders, color: 'bg-purple-500' },
                            ].map((row, idx) => {
                                const max = Math.max(stats.openTenders, stats.totalBids, stats.awardedTenders, 1);
                                const pct = Math.round((row.value / max) * 100);
                                return (
                                    <div key={idx} className="space-y-1">
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-600">{row.label}</span>
                                            <span className="font-semibold text-slate-900">{row.value}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                            <div className={`${row.color} h-full rounded-full transition-all`} style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>
            </motion.div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Emoji name="target" size={24} />
                                <h2 className="section-heading">Pending Actions</h2>
                            </div>
                            <Link to="/tenders" className="text-sm text-blue-600 hover:text-blue-800 font-medium">View All →</Link>
                        </div>
                        <div className="space-y-3">
                            {stats.totalBids > 0 && (
                                <Link to="/bids">
                                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl cursor-pointer hover:bg-amber-100 transition-all flex items-center gap-3">
                                        <Emoji name="scales" size={28} />
                                        <div className="flex-1">
                                            <p className="font-medium text-amber-900">{stats.totalBids} Bids Pending Review</p>
                                            <p className="text-xs text-amber-700">Evaluate and score submissions</p>
                                        </div>
                                        <span className="px-3 py-1 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-semibold">Action</span>
                                    </div>
                                </Link>
                            )}
                            {stats.openTenders > 0 && (
                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3">
                                    <Emoji name="chart" size={28} />
                                    <div className="flex-1">
                                        <p className="font-medium text-blue-900">{stats.openTenders} Active Tenders</p>
                                        <p className="text-xs text-blue-700">Open for bidding</p>
                                    </div>
                                    <TrendingUp className="w-5 h-5 text-blue-600" />
                                </div>
                            )}
                            {stats.totalBids === 0 && stats.openTenders === 0 && (
                                <p className="text-sm text-slate-500 text-center py-8">No pending actions</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* System Status + Process timeline */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                            <Emoji name="target" size={22} />
                            <p className="text-sm font-semibold text-slate-900">Procurement Journey</p>
                        </div>
                        <ol className="space-y-3 text-xs text-slate-600">
                            <li className="flex items-start gap-3">
                                <span className="mt-0.5 h-6 w-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-semibold">1</span>
                                <div>
                                    <p className="font-semibold text-slate-900">Tenders</p>
                                    <p>Publish opportunities and define requirements and budget.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-0.5 h-6 w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-semibold">2</span>
                                <div>
                                    <p className="font-semibold text-slate-900">Bids & AI evaluation</p>
                                    <p>Suppliers submit proposals; AI scoring surfaces the best options.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-0.5 h-6 w-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-semibold">3</span>
                                <div>
                                    <p className="font-semibold text-slate-900">Internal contracts</p>
                                    <p>On‑chain approvals, fraud checks and full audit trail.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-0.5 h-6 w-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px] font-semibold">4</span>
                                <div>
                                    <p className="font-semibold text-slate-900">Escrow & delivery</p>
                                    <p>PTKN escrow, seller confirmation and automated settlement.</p>
                                </div>
                            </li>
                        </ol>
                    </div>
                    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl p-6 text-white shadow-lg overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center gap-3">
                                <Emoji name="shield" size={28} />
                                <div>
                                    <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">System Status</p>
                                    <p className="text-2xl font-bold">Operational</p>
                                </div>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-300 flex items-center gap-2"><Emoji name="link" size={16} /> Blockchain</span>
                                    <span className="px-2 py-0.5 bg-emerald-500 rounded-full text-[10px] font-semibold">Active</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-300 flex items-center gap-2"><Emoji name="document" size={16} /> Contracts</span>
                                    <span className="px-2 py-0.5 bg-emerald-500 rounded-full text-[10px] font-semibold">Ready</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-300 flex items-center gap-2"><Emoji name="fox" size={16} /> Wallet</span>
                                    <span className={`px-2 py-0.5 ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'} rounded-full text-[10px] font-semibold`}>
                                        {isConnected ? 'Connected' : 'Disconnected'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
