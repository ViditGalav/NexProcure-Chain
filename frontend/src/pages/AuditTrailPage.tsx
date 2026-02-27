import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Clock, User, FileText, Search } from 'lucide-react';
import { getAuditTrail } from '../services/api';
import { truncateAddress } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

interface AuditEntry {
    id: number;
    action: string;
    entity_type: string;
    entity_id: number;
    user_wallet: string;
    details: any;
    tx_hash?: string;
    block_hash?: string;
    timestamp: string;
}

const actionColor: Record<string, string> = {
    CREATE: 'bg-blue-100 text-blue-700',
    BID: 'bg-purple-100 text-purple-700',
    AWARD: 'bg-emerald-100 text-emerald-700',
    UPDATE: 'bg-amber-100 text-amber-700',
    CLOSE: 'bg-slate-100 text-slate-700',
};

function parseDetails(d: any): string {
    if (!d) return '';
    if (typeof d === 'string') {
        try { d = JSON.parse(d); } catch { return d; }
    }
    if (typeof d === 'object') {
        return Object.entries(d).map(([k, v]) => `${k}: ${v}`).join(', ');
    }
    return String(d);
}

export default function AuditTrailPage() {
    const [entries, setEntries] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        getAuditTrail()
            .then((data: any) => {
                // API returns { entries: [...], total, page, limit }
                const list = Array.isArray(data) ? data : (data?.entries || []);
                setEntries(list);
            })
            .catch(() => toast.error('Failed to load audit trail'))
            .finally(() => setLoading(false));
    }, []);

    const filtered = entries.filter(e =>
        e.action?.toLowerCase().includes(search.toLowerCase()) ||
        e.entity_type?.toLowerCase().includes(search.toLowerCase()) ||
        parseDetails(e.details).toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="page-container">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Blockchain Audit Trail</h1>
                <p className="text-slate-500 mt-1">Immutable record of all system actions</p>
            </motion.div>

            {/* Search */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
                <div className="card p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input className="input !pl-10" placeholder="Search audit entries..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="card p-4 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg"><Shield className="w-5 h-5 text-blue-600" /></div>
                    <div>
                        <p className="text-2xl font-bold text-slate-900">{entries.length}</p>
                        <p className="text-sm text-slate-500">Total Records</p>
                    </div>
                </div>
                <div className="card p-4 flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 rounded-lg"><FileText className="w-5 h-5 text-emerald-600" /></div>
                    <div>
                        <p className="text-2xl font-bold text-slate-900">{entries.filter(e => e.tx_hash).length}</p>
                        <p className="text-sm text-slate-500">On-Chain</p>
                    </div>
                </div>
                <div className="card p-4 flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg"><Clock className="w-5 h-5 text-purple-600" /></div>
                    <div>
                        <p className="text-2xl font-bold text-slate-900">{new Set(entries.map(e => e.action)).size}</p>
                        <p className="text-sm text-slate-500">Action Types</p>
                    </div>
                </div>
            </div>

            {/* Entries */}
            {loading ? (
                <LoadingSpinner text="Loading audit trail..." />
            ) : filtered.length === 0 ? (
                <div className="card p-16 text-center">
                    <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-900 mb-2">No audit entries</h3>
                    <p className="text-slate-500">System actions will appear here</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((entry, i) => (
                        <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                            <div className="card p-5" id={`audit-${entry.id}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${actionColor[entry.action] || 'bg-slate-100 text-slate-600'}`}>
                                        <Shield className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${actionColor[entry.action] || 'bg-slate-100 text-slate-600'}`}>
                                                {entry.action}
                                            </span>
                                            <span className="text-xs text-slate-500">{entry.entity_type} #{entry.entity_id}</span>
                                        </div>
                                        <p className="text-sm text-slate-600 truncate">{parseDetails(entry.details)}</p>
                                        <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                                            <span className="flex items-center gap-1"><User className="w-3 h-3" />{truncateAddress(entry.user_wallet || '')}</span>
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(entry.timestamp).toLocaleDateString()}</span>
                                            {entry.tx_hash && <span className="font-mono">{truncateAddress(entry.tx_hash)}</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
