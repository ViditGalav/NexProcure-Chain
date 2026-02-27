import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, FileText, Users, DollarSign, Shield, X, Building2, Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const navItemsGovernment = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, emoji: '📊' },
    { to: '/tenders', label: 'Tenders', icon: FileText, emoji: '📋' },
    { to: '/contractors', label: 'Contractors', icon: Users, emoji: '👷' },
    { to: '/bids', label: 'All Bids', icon: DollarSign, emoji: '💰' },
    { to: '/audit-trail', label: 'Audit Trail', icon: Shield, emoji: '🔍' },
];

const navItemsContractor = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, emoji: '📊' },
    { to: '/tenders', label: 'Open Tenders', icon: FileText, emoji: '📋' },
    { to: '/bids', label: 'My Bids', icon: DollarSign, emoji: '💰' },
    { to: '/audit-trail', label: 'Audit Trail', icon: Shield, emoji: '🔍' },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const { user } = useAuth();
    const { isConnected, isCorrectNetwork } = useWallet();
    const location = useLocation();
    const navItems = user?.role === 'government' ? navItemsGovernment : navItemsContractor;

    return (
        <>
            {/* Overlay for mobile */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside className={`fixed top-16 left-0 bottom-0 z-40 w-64 bg-[#0b1120]/95 backdrop-blur-2xl border-r border-white/[0.04] 
        transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full p-4">
                    {/* Mobile close */}
                    <button onClick={onClose} className="absolute top-4 right-4 lg:hidden p-1 hover:bg-white/5 rounded-lg text-gray-400">
                        <X size={18} />
                    </button>

                    {/* User Card */}
                    <div className="mb-6 p-4 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${user?.role === 'government' ? 'bg-blue-500/15' : 'bg-purple-500/15'
                                }`}>
                                {user?.avatar || '👤'}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                                <p className={`text-[10px] font-bold uppercase tracking-wider ${user?.role === 'government' ? 'text-blue-400' : 'text-purple-400'
                                    }`}>{user?.role}</p>
                            </div>
                        </div>
                        {/* Wallet Status */}
                        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[11px] ${isConnected && isCorrectNetwork
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : isConnected
                                    ? 'bg-amber-500/10 text-amber-400'
                                    : 'bg-white/[0.03] text-gray-500'
                            }`}>
                            <Wallet size={12} />
                            {isConnected && isCorrectNetwork ? '🟢 Wallet Connected' : isConnected ? '🟡 Wrong Network' : '⚪ Wallet Not Connected'}
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-1">
                        <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold px-3 mb-2">Navigation</p>
                        {navItems.map(item => {
                            const isActive = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={onClose}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group ${isActive
                                            ? 'bg-gradient-to-r from-blue-500/15 to-purple-500/10 text-white border border-white/[0.06]'
                                            : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
                                        }`}
                                    id={`sidebar-${item.label.toLowerCase().replace(' ', '-')}`}
                                >
                                    <span className="text-base">{item.emoji}</span>
                                    <span className="font-medium">{item.label}</span>
                                    {isActive && (
                                        <motion.div layoutId="sidebar-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>

                    {/* Bottom: Blockchain Status */}
                    <div className="mt-auto p-3 bg-white/[0.02] rounded-xl border border-white/[0.04]">
                        <p className="text-[10px] text-gray-600 uppercase tracking-widest font-bold mb-2">Blockchain</p>
                        <div className="flex items-center justify-between text-[11px]">
                            <span className="text-gray-500">Network</span>
                            <span className="text-emerald-400 font-semibold">Hardhat Local</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] mt-1">
                            <span className="text-gray-500">Chain ID</span>
                            <span className="text-gray-300 mono">31337</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] mt-1">
                            <span className="text-gray-500">Contracts</span>
                            <span className="text-blue-400 font-semibold">4 Deployed</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
