import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, FileText, Users, DollarSign, Shield, Menu, X, Wallet, ChevronRight, Copy, LogOut, HelpCircle, ChevronDown, AlertTriangle, FileCheck, Package } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { useAuth } from '../../context/AuthContext';
import { truncateAddress } from '../../utils/formatters';
import { HARDHAT_ACCOUNTS } from '../../utils/constants';
import toast from 'react-hot-toast';

const navGov = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tenders', label: 'Tenders', icon: FileText },
    { to: '/contractors', label: 'Contractors', icon: Users },
    { to: '/bids', label: 'Bids', icon: DollarSign },
    { to: '/contracts', label: 'Contracts', icon: FileCheck },
    { to: '/escrow', label: 'Escrow', icon: Package },
    { to: '/audit-trail', label: 'Blockchain', icon: Shield },
];

const navContractor = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tenders', label: 'Open Tenders', icon: FileText },
    { to: '/bids', label: 'My Bids', icon: DollarSign },
    { to: '/contracts', label: 'Contracts', icon: FileCheck },
    { to: '/escrow', label: 'Escrow', icon: Package },
    { to: '/audit-trail', label: 'Blockchain', icon: Shield },
];

export default function Header() {
    const { address, balance, isConnected, isCorrectNetwork, connectWallet, disconnectWallet } = useWallet();
    const { user, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [walletOpen, setWalletOpen] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const location = useLocation();

    const navItems = user?.role === 'government' ? navGov : navContractor;
    const copyKey = (key: string) => { navigator.clipboard.writeText(key); toast.success('Copied!'); };

    return (
        <>
            <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link to="/dashboard" className="flex items-center gap-3 group">
                            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
                                <Shield className="w-6 h-6 text-white group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200" />
                            </div>
                            <div className="hidden sm:block">
                                <h1 className="text-base font-bold text-slate-900 tracking-tight">NexProcure</h1>
                                <p className="text-[11px] text-slate-500 -mt-0.5">Chain · Web3 Procurement</p>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden md:flex items-center gap-1">
                            {navItems.map(item => {
                                const isActive = location.pathname === item.to ||
                                    (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
                                return (
                                    <NavLink key={item.to} to={item.to}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                            }`}
                                    >
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </NavLink>
                                );
                            })}
                        </nav>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2">
                            {/* Help */}
                            <button onClick={() => setHelpOpen(true)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors hidden sm:block" title="MetaMask Setup">
                                <HelpCircle className="w-4 h-4" />
                            </button>

                            {/* Wallet */}
                            {!isConnected ? (
                                <button onClick={connectWallet} className="btn-primary !px-4 !py-2 flex items-center gap-2 !text-xs" id="connect-wallet-btn">
                                    <Wallet className="w-3.5 h-3.5" /> Connect Wallet
                                </button>
                            ) : (
                                <div className="relative">
                                    <button onClick={() => setWalletOpen(!walletOpen)}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-all text-sm" id="wallet-menu-btn">
                                        {isCorrectNetwork ? <div className="w-2 h-2 rounded-full bg-emerald-500" /> : <AlertTriangle className="w-3 h-3 text-amber-500" />}
                                        <span className="font-mono text-xs text-slate-700">{truncateAddress(address!)}</span>
                                        <ChevronDown className="w-3 h-3 text-slate-400" />
                                    </button>
                                    <AnimatePresence>
                                        {walletOpen && (
                                            <>
                                                <div className="fixed inset-0 z-40" onClick={() => setWalletOpen(false)} />
                                                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                                    className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 p-4 z-50 space-y-3">
                                                    <div>
                                                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Address</p>
                                                        <p className="text-xs font-mono text-slate-700 mt-1 truncate">{address}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Balance</p>
                                                        <p className="text-xl font-bold text-slate-900">{balance ? `${parseFloat(balance).toFixed(4)} ETH` : 'Loading...'}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-2 h-2 rounded-full ${isCorrectNetwork ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                        <span className={`text-xs font-medium ${isCorrectNetwork ? 'text-emerald-700' : 'text-amber-700'}`}>
                                                            {isCorrectNetwork ? 'Hardhat Local ✓' : 'Wrong Network'}
                                                        </span>
                                                    </div>
                                                    <hr className="border-slate-100" />
                                                    <button onClick={() => { disconnectWallet(); setWalletOpen(false); }}
                                                        className="w-full py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all text-center font-medium">
                                                        Disconnect Wallet
                                                    </button>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {/* User + Logout */}
                            {user && (
                                <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-slate-200">
                                    <span className="text-xs text-slate-600 font-medium">{user.name?.split(' ')[0]}</span>
                                    <button onClick={logout} className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors" title="Logout">
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            {/* Mobile Menu Button */}
                            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 hover:bg-slate-100 rounded-lg">
                                {mobileOpen ? <X className="w-5 h-5 text-slate-600" /> : <Menu className="w-5 h-5 text-slate-600" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Nav */}
                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-200 bg-white">
                        <nav className="px-4 py-3 space-y-1">
                            {navItems.map(item => {
                                const isActive = location.pathname === item.to;
                                return (
                                    <NavLink key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
                                        className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                                            }`}>
                                        <div className="flex items-center gap-3">
                                            <item.icon className="w-5 h-5" />
                                            {item.label}
                                        </div>
                                        <ChevronRight className="w-4 h-4 opacity-50" />
                                    </NavLink>
                                );
                            })}
                            <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">
                                <LogOut className="w-5 h-5" /> Logout
                            </button>
                        </nav>
                    </div>
                )}
            </header>

            {/* MetaMask Help Modal */}
            <AnimatePresence>
                {helpOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40" onClick={() => setHelpOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                            className="relative bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full z-10 max-h-[80vh] overflow-y-auto">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-bold text-slate-900">🦊 MetaMask Setup</h2>
                                <button onClick={() => setHelpOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                                    <p className="text-sm font-semibold text-blue-900 mb-1">Step 1: Click "Connect Wallet"</p>
                                    <p className="text-xs text-blue-700">The app automatically adds and switches to the Hardhat network.</p>
                                </div>
                                <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                                    <p className="text-sm font-semibold text-purple-900 mb-2">Step 2: Import a Test Account</p>
                                    <p className="text-xs text-purple-700 mb-3">MetaMask → Account icon → Import account → Paste a key:</p>
                                    {HARDHAT_ACCOUNTS.map((acc, i) => (
                                        <div key={i} className="flex items-center gap-2 p-2 bg-white rounded-lg mb-2 border border-purple-100">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] text-slate-500">{acc.label}</p>
                                                <p className="text-[10px] font-mono text-slate-600 truncate">{acc.privateKey}</p>
                                            </div>
                                            <button onClick={() => copyKey(acc.privateKey)} className="px-2 py-1 bg-slate-900 rounded text-[10px] text-white font-bold flex-shrink-0 hover:bg-slate-700">
                                                <Copy className="w-3 h-3 inline mr-1" />Copy
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <p className="text-sm font-semibold text-emerald-900 mb-1">✓ Done!</p>
                                    <p className="text-xs text-emerald-700">Select the imported account and click "Connect Wallet". Transactions will appear in MetaMask.</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
