import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) { toast.error('Enter your email'); return; }
        setSent(true);
        toast.success('Reset link sent!');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex">
                        <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center">
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                    </Link>
                    <h1 className="text-2xl font-bold text-slate-900 mt-4">{sent ? 'Check Your Email' : 'Reset Password'}</h1>
                    <p className="text-slate-500 mt-1">{sent ? 'We sent a reset link' : 'Enter your email to get a reset link'}</p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    {sent ? (
                        <div className="text-center py-4">
                            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                            <p className="text-slate-600 mb-6">A password reset link has been sent to <strong>{email}</strong></p>
                            <Link to="/login" className="btn-primary inline-flex items-center gap-2">
                                <ArrowLeft className="w-4 h-4" /> Back to Login
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input type="email" className="input !pl-10" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required id="forgot-email" />
                                </div>
                            </div>
                            <button type="submit" className="btn-primary w-full !py-3" id="forgot-submit">Send Reset Link</button>
                        </form>
                    )}
                </div>

                <p className="text-center text-sm text-slate-500 mt-6">
                    <Link to="/login" className="text-blue-600 font-medium hover:text-blue-800 flex items-center justify-center gap-1">
                        <ArrowLeft className="w-3 h-3" /> Back to Sign In
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}
