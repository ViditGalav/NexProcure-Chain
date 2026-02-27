import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Building2, Mail, MapPin, Star, CheckCircle2, Clock, Plus } from 'lucide-react';
import { getContractors, registerContractor } from '../services/api';
import { Contractor } from '../types';
import { truncateAddress } from '../utils/formatters';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const statusStyle: Record<string, string> = {
    verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    suspended: 'bg-red-50 text-red-700 border-red-200',
};

export default function Contractors() {
    const [contractors, setContractors] = useState<Contractor[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showAdd, setShowAdd] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', wallet_address: '', specialization: '', reputation_score: '5' });

    const load = async () => {
        setLoading(true);
        try { setContractors(await getContractors()); } catch { toast.error('Failed to load'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const filtered = contractors.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.email?.toLowerCase().includes(search.toLowerCase())
    );

    const stats = {
        total: contractors.length,
        verified: contractors.filter(c => c.reputation_score >= 7).length,
        pending: contractors.filter(c => c.reputation_score < 7).length,
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.email) { toast.error('Fill required fields'); return; }
        setSubmitting(true);
        try {
            await registerContractor({
                name: form.name, email: form.email,
                wallet_address: form.wallet_address,
                specialization: form.specialization,
                reputation_score: parseFloat(form.reputation_score),
            });
            toast.success('Contractor registered!');
            setShowAdd(false);
            setForm({ name: '', email: '', wallet_address: '', specialization: '', reputation_score: '5' });
            load();
        } catch (err: any) {
            toast.error(err.response?.data?.error || 'Failed to register');
        } finally { setSubmitting(false); }
    };

    return (
        <div className="page-container">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Contractors</h1>
                        <p className="text-slate-500 mt-1">Manage registered vendors and suppliers</p>
                    </div>
                    <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2" id="register-contractor-btn">
                        <Plus className="w-4 h-4" /> Register Contractor
                    </button>
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="card p-4 flex items-center gap-3">
                    <div className="p-2 bg-slate-100 rounded-lg"><Building2 className="w-5 h-5 text-slate-600" /></div>
                    <div>
                        <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                        <p className="text-sm text-slate-500">Total Vendors</p>
                    </div>
                </div>
                <div className="card p-4 flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
                    <div>
                        <p className="text-2xl font-bold text-slate-900">{stats.verified}</p>
                        <p className="text-sm text-slate-500">High Rating</p>
                    </div>
                </div>
                <div className="card p-4 flex items-center gap-3">
                    <div className="p-2 bg-amber-100 rounded-lg"><Clock className="w-5 h-5 text-amber-600" /></div>
                    <div>
                        <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
                        <p className="text-sm text-slate-500">Needs Improvement</p>
                    </div>
                </div>
            </motion.div>

            {/* Search */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-6">
                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input className="input !pl-10" placeholder="Search contractors..." value={search} onChange={e => setSearch(e.target.value)} id="search-contractors" />
                    </div>
                </div>
            </motion.div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-48 bg-white rounded-xl animate-pulse" />)}
                </div>
            ) : filtered.length > 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((c, index) => (
                        <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                            <div className="card p-6" id={`contractor-card-${c.id}`}>
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                                                <Building2 className="w-6 h-6 text-slate-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-slate-900">{c.name}</h3>
                                                <p className="text-xs text-slate-500">{c.specialization || 'General'}</p>
                                            </div>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${c.reputation_score >= 7 ? statusStyle.verified : statusStyle.pending
                                            }`}>
                                            {c.reputation_score >= 7 ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                            {c.reputation_score >= 7 ? 'Verified' : 'Pending'}
                                        </span>
                                    </div>

                                    <div className="space-y-2 text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4 text-slate-400" />
                                            <span className="truncate">{c.email}</span>
                                        </div>
                                        {c.wallet_address && (
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-slate-400" />
                                                <span className="font-mono text-xs">{truncateAddress(c.wallet_address)}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-amber-500 fill-current" />
                                            <span className="font-medium text-sm">{c.reputation_score?.toFixed(1)}</span>
                                        </div>
                                        <span className="text-xs text-slate-500">{c.completed_projects || 0} projects</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            ) : (
                <div className="card p-16 text-center">
                    <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No contractors found</h3>
                    <p className="text-slate-500 mb-6">{search ? 'Try adjusting your search' : 'Register your first contractor'}</p>
                </div>
            )}

            {/* Add Modal */}
            <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Register New Contractor" maxWidth="max-w-lg">
                <form onSubmit={handleAdd} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Name *</label>
                        <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Enter company name" required id="contractor-name" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
                            <input type="email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@company.com" required id="contractor-email" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Wallet Address</label>
                            <input className="input" value={form.wallet_address} onChange={e => setForm({ ...form, wallet_address: e.target.value })} placeholder="0x..." id="contractor-wallet" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Specialization</label>
                            <input className="input" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} placeholder="Infrastructure" id="contractor-spec" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Reputation (0-10)</label>
                            <input type="number" min="0" max="10" step="0.1" className="input" value={form.reputation_score} onChange={e => setForm({ ...form, reputation_score: e.target.value })} id="contractor-rep" />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
                        <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2" id="submit-contractor">
                            {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Register Contractor'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
