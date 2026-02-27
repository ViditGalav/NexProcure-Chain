import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, User, Building2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EMOJI_3D } from '../utils/emoji3d';
import toast from 'react-hot-toast';

function Emoji({ name, size = 48, className = '' }: { name: keyof typeof EMOJI_3D; size?: number; className?: string }) {
    const fallback: Record<string, string> = { building: '🏢', worker: '👷', rocket: '🚀', crown: '👑' };
    return (
        <span className={`emoji-3d ${className}`}>
            <img src={EMOJI_3D[name]} alt={name} width={size} height={size}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.removeAttribute('style'); }}
                style={{ display: 'inline-block' }} />
            <span style={{ display: 'none', fontSize: size * 0.75 }}>{fallback[name] || '❓'}</span>
        </span>
    );
}

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'government' | 'contractor'>('government');
    const [loading, setLoading] = useState(false);
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password) { toast.error('Please fill all fields'); return; }
        setLoading(true);
        try {
            await signup(name, email, password, role);
            toast.success('Account created!');
            navigate('/dashboard');
        } catch (err: any) {
            toast.error(err.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-auth-gradient bg-grid-pattern flex items-center justify-center p-4 relative overflow-hidden">
            <div className="blob-blue" style={{ top: '-5%', right: '5%' }} />
            <div className="blob-green" style={{ bottom: '5%', left: '0%' }} />

            <div className="absolute top-24 left-[10%] opacity-30 animate-float-slow hidden lg:block"><Emoji name="rocket" size={44} /></div>
            <div className="absolute bottom-24 right-[12%] opacity-40 animate-float-slow hidden lg:block" style={{ animationDelay: '2s' }}><Emoji name="crown" size={40} /></div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
                <div className="text-center mb-8">
                    <Link to="/" className="inline-block">
                        <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg shadow-slate-900/20 mx-auto">
                            <Shield className="w-8 h-8 text-white" />
                        </div>
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mt-4">Create Account</h1>
                    <p className="text-slate-500 mt-1">Join the blockchain procurement platform</p>
                </div>

                <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/60 p-8">
                    {/* Role Selection */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <button type="button" onClick={() => setRole('government')}
                            className={`p-4 rounded-xl border-2 transition-all text-center ${role === 'government' ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50 shadow-md' : 'border-slate-200 hover:border-slate-300 bg-white/50'
                                }`} id="role-gov">
                            <div className="emoji-3d inline-block mb-2"><Emoji name="building" size={36} /></div>
                            <p className={`text-sm font-semibold ${role === 'government' ? 'text-blue-700' : 'text-slate-600'}`}>Government</p>
                            <p className="text-[10px] text-slate-400">Post & manage tenders</p>
                        </button>
                        <button type="button" onClick={() => setRole('contractor')}
                            className={`p-4 rounded-xl border-2 transition-all text-center ${role === 'contractor' ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-emerald-100/50 shadow-md' : 'border-slate-200 hover:border-slate-300 bg-white/50'
                                }`} id="role-contractor">
                            <div className="emoji-3d inline-block mb-2"><Emoji name="worker" size={36} /></div>
                            <p className={`text-sm font-semibold ${role === 'contractor' ? 'text-emerald-700' : 'text-slate-600'}`}>Contractor</p>
                            <p className="text-[10px] text-slate-400">Browse & submit bids</p>
                        </button>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input className="input !pl-10 !bg-white/80" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required id="signup-name" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type="email" className="input !pl-10 !bg-white/80" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required id="signup-email" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input type="password" className="input !pl-10 !bg-white/80" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" required id="signup-password" />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 !py-3" id="signup-submit">
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
                        </button>
                    </form>
                </div>

                <p className="text-center text-sm text-slate-500 mt-6">
                    Already have an account? <Link to="/login" className="text-blue-600 font-medium hover:text-blue-800">Sign In</Link>
                </p>
            </motion.div>
        </div>
    );
}
