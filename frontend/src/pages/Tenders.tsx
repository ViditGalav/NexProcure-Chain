import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, FileText, DollarSign, Calendar, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTenders, createTender } from '../services/api';
import { createTenderOnChain } from '../services/blockchain';
import { Tender } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useWallet } from '../context/WalletContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import toast from 'react-hot-toast';

const statusBadge = (status: string) => {
    const map: Record<string, string> = {
        open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        closed: 'bg-slate-100 text-slate-600 border-slate-200',
        awarded: 'bg-blue-50 text-blue-700 border-blue-200',
        completed: 'bg-purple-50 text-purple-700 border-purple-200',
    };
    return map[status] || map.open;
};

export default function Tenders() {
    const [tenders, setTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const { isConnected, address, signer } = useWallet();
    const { user } = useAuth();
    const canCreate = user?.role === 'government';

    const [form, setForm] = useState({ title: '', description: '', budget: '', deadline: '', requirements: '' });

    const loadTenders = async () => {
        setLoading(true);
        try {
            const data = await getTenders(filter !== 'all' ? filter : undefined);
            setTenders(data);
        } catch {
            toast.error('Failed to load tenders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadTenders(); }, [filter]);

    const filteredTenders = tenders.filter(t =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase())
    );

    const stats = {
        all: tenders.length,
        open: tenders.filter(t => t.status === 'open').length,
        awarded: tenders.filter(t => t.status === 'awarded').length,
        closed: tenders.filter(t => t.status === 'closed').length,
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title || !form.budget || !form.deadline) {
            toast.error('Please fill required fields');
            return;
        }
        setSubmitting(true);
        let txHash = '';

        if (signer && isConnected) {
            try {
                const result = await createTenderOnChain(signer, form.title, form.description, parseFloat(form.budget), form.deadline, form.requirements);
                txHash = result.txHash;
            } catch {
                setSubmitting(false);
                return;
            }
        }

        try {
            await createTender({
                title: form.title, description: form.description,
                budget: parseFloat(form.budget), deadline: form.deadline,
                requirements: form.requirements, created_by: address || 'system',
            });
            toast.success('Tender created successfully!');
            setShowCreateModal(false);
            setForm({ title: '', description: '', budget: '', deadline: '', requirements: '' });
            loadTenders();
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to create tender');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Tenders</h1>
                        <p className="text-slate-500 mt-1">Browse and manage all procurement tenders</p>
                    </div>
                    {canCreate && (
                        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2" id="create-tender-btn">
                            <Plus className="w-4 h-4" /> New Tender
                        </button>
                    )}
                </div>
            </motion.div>

            {/* Search & Filter */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
                <div className="card p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <input type="text" className="input !pl-10" placeholder="Search tenders..." value={search} onChange={e => setSearch(e.target.value)} id="search-tenders" />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Status Tabs */}
            <div className="flex items-center gap-1 mb-6 bg-white rounded-xl p-1 shadow-sm border border-slate-200 w-fit">
                {[
                    { key: 'all', label: `All (${stats.all})` },
                    { key: 'open', label: `Open (${stats.open})` },
                    { key: 'awarded', label: `Awarded (${stats.awarded})` },
                    { key: 'closed', label: `Closed (${stats.closed})` },
                ].map(tab => (
                    <button key={tab.key} onClick={() => setFilter(tab.key)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === tab.key ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                            }`}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tenders Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-white rounded-xl animate-pulse" />)}
                </div>
            ) : filteredTenders.length > 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTenders.map((tender, index) => (
                        <motion.div key={tender.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                            <Link to={`/tenders/${tender.id}`} id={`tender-card-${tender.id}`}>
                                <div className="card-interactive p-6 h-full">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="font-semibold text-slate-900 line-clamp-2">{tender.title}</h3>
                                        <span className={`badge ml-2 flex-shrink-0 ${statusBadge(tender.status)}`}>{tender.status}</span>
                                    </div>
                                    <p className="text-sm text-slate-500 line-clamp-2 mb-4">{tender.description || 'No description available.'}</p>
                                    <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-100">
                                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{formatCurrency(tender.budget)}</span>
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(tender.deadline)}</span>
                                    </div>
                                    <div className="flex items-center gap-1 mt-3 text-xs text-slate-400">
                                        <FileText className="w-3 h-3" />
                                        <span>{tender.bids?.length || 0} bids received</span>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            ) : (
                <div className="card p-16 text-center">
                    <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No tenders found</h3>
                    <p className="text-slate-500 mb-6">
                        {search ? 'Try adjusting your search' : 'Get started by creating your first tender'}
                    </p>
                    {canCreate && !search && (
                        <button onClick={() => setShowCreateModal(true)} className="btn-primary">Create Tender</button>
                    )}
                </div>
            )}

            {/* Create Tender Modal */}
            <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Tender" maxWidth="max-w-lg">
                <form onSubmit={handleCreate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Tender Title *</label>
                        <input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Highway Construction Phase 2" required id="tender-title-input" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                        <textarea className="input h-24 resize-none" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Project details and scope..." id="tender-desc-input" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Budget ($) *</label>
                            <input type="number" className="input" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} placeholder="500000" required id="tender-budget-input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Deadline *</label>
                            <input type="date" className="input" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} required id="tender-deadline-input" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Requirements</label>
                        <textarea className="input h-20 resize-none" value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} placeholder="Minimum qualifications..." id="tender-req-input" />
                    </div>
                    {isConnected && (
                        <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3">
                            <span className="text-xl">🦊</span>
                            <div>
                                <p className="text-xs font-semibold text-blue-800">MetaMask Transaction</p>
                                <p className="text-[10px] text-blue-600">This tender will be recorded on the blockchain.</p>
                            </div>
                        </div>
                    )}
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary flex-1">Cancel</button>
                        <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2" id="submit-tender-btn">
                            {submitting ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</> : 'Create Tender'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
