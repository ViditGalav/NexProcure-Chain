import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EMOJI_3D } from '../utils/emoji3d';
import toast from 'react-hot-toast';

function Emoji({ name, size = 48, className = '' }: { name: keyof typeof EMOJI_3D; size?: number; className?: string }) {
    const fallback: Record<string, string> = { shield: '🛡️', key: '🔑', building: '🏢', worker: '👷', sparkles: '✨', wave: '👋' };
    return (
        <span className={`emoji-3d ${className}`}>
            <img src={EMOJI_3D[name]} alt={name} width={size} height={size}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.removeAttribute('style'); }}
                style={{ display: 'inline-block' }} />
            <span style={{ display: 'none', fontSize: size * 0.75 }}>{fallback[name] || '❓'}</span>
        </span>
    );
}

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) { toast.error('Please fill all fields'); return; }
        setLoading(true);
        try {
            await login(email, password);
            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch (err: any) {
            toast.error(err.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const quickLogin = async (em: string, pw: string) => {
        setLoading(true);
        try {
            await login(em, pw);
            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch {
            toast.error('Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-auth-gradient bg-grid-pattern flex items-center justify-center p-4 relative overflow-hidden">
            {/* Floating blobs */}
            <div className="blob-blue" style={{ top: '10%', left: '-5%' }} />
            <div className="blob-purple" style={{ bottom: '10%', right: '-5%' }} />

            {/* Floating emojis */}
            <div className="absolute top-20 right-[20%] opacity-40 animate-float-slow hidden lg:block"><Emoji name="shield" size={48} /></div>
            <div className="absolute bottom-32 left-[15%] opacity-30 animate-float-slow hidden lg:block" style={{ animationDelay: '1.5s' }}><Emoji name="key" size={40} /></div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-block">
                        <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20 mx-auto">
                            <Shield className="w-8 h-8 text-white" />
                        </div>
                    </Link>
                    <div className="mt-4 flex items-center justify-center gap-2">
                        <Emoji name="wave" size={28} />
                        <h1 className="text-2xl font-bold text-slate-900">Welcome Back</h1>
                    </div>
                    <p className="text-slate-500 mt-1">Sign in to your account</p>
                </div>

                {/* Form Card */}
                <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/60 p-8">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type="email" className="input !pl-10 !bg-white/80" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" id="login-email" />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-sm font-medium text-slate-700">Password</label>
                                <Link to="/forgot-password" className="text-xs text-blue-600 hover:text-blue-800">Forgot?</Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type={showPw ? 'text' : 'password'} className="input !pl-10 !pr-10 !bg-white/80" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" id="login-password" />
                                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 !py-3" id="login-submit">
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-slate-100">
                        <p className="text-xs text-slate-500 text-center mb-3 font-medium flex items-center justify-center gap-1">
                            <Emoji name="sparkles" size={14} /> Quick Demo Login
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            <button onClick={() => quickLogin('admin@example.com', 'admin123')}
                                className="p-3 bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-100 rounded-xl hover:shadow-md transition-all text-center group" id="demo-gov">
                                <div className="emoji-3d group-hover:scale-110 transition-transform inline-block mb-1"><Emoji name="building" size={28} /></div>
                                <p className="text-[10px] text-blue-600 font-semibold uppercase tracking-wider">Admin</p>
                                <p className="text-[10px] text-slate-500 mt-0.5 font-mono">admin@example.com</p>
                            </button>
                            <button onClick={() => quickLogin('contractor@example.com', 'contractor123')}
                                className="p-3 bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-100 rounded-xl hover:shadow-md transition-all text-center group" id="demo-contractor">
                                <div className="emoji-3d group-hover:scale-110 transition-transform inline-block mb-1"><Emoji name="worker" size={28} /></div>
                                <p className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">Contractor</p>
                                <p className="text-[10px] text-slate-500 mt-0.5 font-mono">contractor@example.com</p>
                            </button>
                        </div>
                    </div>
                </div>

                <p className="text-center text-sm text-slate-500 mt-6">
                    Don't have an account? <Link to="/signup" className="text-blue-600 font-medium hover:text-blue-800">Sign Up</Link>
                </p>
            </motion.div>
        </div>
    );
}
