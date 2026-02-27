export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function formatDateTime(dateStr: string): string {
    return new Date(dateStr).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function truncateAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function truncateHash(hash: string): string {
    if (!hash) return '';
    return `${hash.slice(0, 10)}...${hash.slice(-6)}`;
}

export function getScoreColor(score: number): string {
    if (score >= 7) return 'text-emerald-400';
    if (score >= 4) return 'text-amber-400';
    return 'text-red-400';
}

export function getScoreBgColor(score: number): string {
    if (score >= 7) return 'from-emerald-500/20 to-emerald-500/5';
    if (score >= 4) return 'from-amber-500/20 to-amber-500/5';
    return 'from-red-500/20 to-red-500/5';
}

export function getScoreRingColor(score: number): string {
    if (score >= 7) return '#10b981';
    if (score >= 4) return '#f59e0b';
    return '#ef4444';
}

export function formatScore(score: number): string {
    return score.toFixed(1);
}
