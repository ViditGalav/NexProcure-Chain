import React from 'react';

const statusConfig: Record<string, { label: string; className: string }> = {
    open: { label: 'Open', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    published: { label: 'Published', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    closed: { label: 'Closed', className: 'bg-slate-100 text-slate-600 border-slate-200' },
    awarded: { label: 'Awarded', className: 'bg-blue-50 text-blue-700 border-blue-200' },
    completed: { label: 'Completed', className: 'bg-purple-50 text-purple-700 border-purple-200' },
    submitted: { label: 'Submitted', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    evaluated: { label: 'Evaluated', className: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    won: { label: 'Won', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Rejected', className: 'bg-red-50 text-red-700 border-red-200' },
    pending: { label: 'Pending', className: 'bg-amber-50 text-amber-700 border-amber-200' },
    verified: { label: 'Verified', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};

export default function StatusBadge({ status }: { status: string }) {
    const config = statusConfig[status] || { label: status, className: 'bg-slate-100 text-slate-600 border-slate-200' };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.className}`}>
            {config.label}
        </span>
    );
}
