import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, ArrowRight } from 'lucide-react';
import { EMOJI_3D } from '../utils/emoji3d';

function Emoji({ name, size = 48, className = '' }: { name: keyof typeof EMOJI_3D; size?: number; className?: string }) {
    const fallback: Record<string, string> = {
        shield: '🛡️', lock: '🔒', rocket: '🚀', star: '⭐', trophy: '🏆',
        money: '💰', chart: '📈', document: '📄', robot: '🤖', lightning: '⚡',
        target: '🎯', magnify: '🔍', link: '🔗', sparkles: '✨', brain: '🧠',
        scales: '⚖️', globe: '🌍', crown: '👑', fox: '🦊', key: '🔑',
        building: '🏢', worker: '👷', handshake: '🤝', fire: '🔥', gem: '💎',
    };
    return (
        <span className={`emoji-3d ${className}`}>
            <img src={EMOJI_3D[name]} alt={name} width={size} height={size}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.removeAttribute('style'); }}
                style={{ display: 'inline-block' }} />
            <span style={{ display: 'none', fontSize: size * 0.75 }}>{fallback[name] || '❓'}</span>
        </span>
    );
}

const features = [
    { emoji: 'shield' as const, title: 'Blockchain Security', desc: 'Every tender and bid is recorded on an immutable blockchain ledger.', gradient: 'from-blue-500/10 to-cyan-500/10' },
    { emoji: 'brain' as const, title: 'AI-Powered Scoring', desc: 'Multi-criteria AI evaluation ensures objective, fair bid assessment.', gradient: 'from-purple-500/10 to-pink-500/10' },
    { emoji: 'lock' as const, title: 'Tamper-Proof Records', desc: 'Smart contracts enforce transparency and prevent manipulation.', gradient: 'from-emerald-500/10 to-teal-500/10' },
    { emoji: 'chart' as const, title: 'Real-time Analytics', desc: 'Track procurement metrics, spending trends, and performance.', gradient: 'from-amber-500/10 to-orange-500/10' },
];

const steps = [
    { num: '01', emoji: 'document' as const, title: 'Create Tender', desc: 'Government agencies publish procurement tenders with requirements and budget.' },
    { num: '02', emoji: 'money' as const, title: 'Submit Bids', desc: 'Registered contractors submit competitive proposals through the platform.' },
    { num: '03', emoji: 'robot' as const, title: 'AI Evaluation', desc: 'Our MCDA algorithm scores each bid on reputation, cost, and risk factors.' },
    { num: '04', emoji: 'trophy' as const, title: 'Award Contract', desc: 'The selected contractor is awarded via a smart contract transaction.' },
];

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* Nav */}
            <header className="border-b border-slate-200/80 sticky top-0 z-50 bg-white/90 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/20">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-slate-900">NexProcure Chain</h1>
                                <p className="text-[10px] text-slate-500 -mt-0.5">End‑to‑End Web3 Procurement</p>
                            </div>
                        </div>
                        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
                            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
                            <a href="#how" className="hover:text-slate-900 transition-colors">How It Works</a>
                            <a href="#demo" className="hover:text-slate-900 transition-colors">Demo</a>
                        </nav>
                        <div className="flex items-center gap-3">
                            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2">Sign In</Link>
                            <Link to="/signup" className="btn-primary !text-sm" id="get-started-btn">Get Started</Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden bg-hero-gradient bg-grid-pattern">
                {/* Floating blobs */}
                <div className="blob-blue" style={{ top: '-5%', right: '10%' }} />
                <div className="blob-green" style={{ bottom: '0', left: '5%' }} />
                <div className="blob-purple" style={{ top: '30%', left: '60%' }} />

                {/* Decorative floating emojis */}
                <div className="absolute top-24 left-[8%] opacity-60 animate-float-slow hidden lg:block">
                    <Emoji name="shield" size={56} />
                </div>
                <div className="absolute top-40 right-[10%] opacity-50 animate-float-slow hidden lg:block" style={{ animationDelay: '1s' }}>
                    <Emoji name="rocket" size={48} />
                </div>
                <div className="absolute bottom-32 left-[12%] opacity-50 animate-float-slow hidden lg:block" style={{ animationDelay: '2s' }}>
                    <Emoji name="gem" size={40} />
                </div>
                <div className="absolute bottom-24 right-[15%] opacity-60 animate-float-slow hidden lg:block" style={{ animationDelay: '1.5s' }}>
                    <Emoji name="lightning" size={44} />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36">
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                        className="max-w-3xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur text-blue-700 rounded-full px-4 py-1.5 text-xs font-semibold mb-6 border border-blue-100 shadow-sm">
                            <Emoji name="sparkles" size={16} /> Powered by Blockchain & AI
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                            A New OS for
                            <br />
                            <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
                                On‑Chain Procurement
                            </span>
                        </h1>
                        <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
                            NexProcure Chain connects tenders, internal approvals and escrowed payments into one
                            fluid Web3 experience. From RFP to final settlement, every step is transparent, auditable
                            and automated.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link to="/signup" className="btn-accent-blue !px-8 !py-3.5 flex items-center gap-2 text-base" id="hero-cta">
                                <Emoji name="rocket" size={20} /> Start Now — Free <ArrowRight className="w-5 h-5" />
                            </Link>
                            <a href="#how" className="btn-secondary !px-8 !py-3.5 flex items-center gap-2 text-base">
                                See How It Works
                            </a>
                        </div>
                    </motion.div>

                    {/* Hero Stats */}
                    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-20 max-w-4xl mx-auto">
                        {[
                            { emoji: 'magnify' as const, value: '100%', label: 'Transparent' },
                            { emoji: 'robot' as const, value: 'AI', label: 'Bid Scoring' },
                            { emoji: 'link' as const, value: 'On-Chain', label: 'All Records' },
                            { emoji: 'document' as const, value: '4', label: 'Smart Contracts' },
                        ].map((stat, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + i * 0.1 }}
                                className="bg-white/80 backdrop-blur rounded-xl p-5 shadow-sm border border-white/60 text-center group hover:shadow-md transition-all">
                                <div className="emoji-bounce inline-block mb-2">
                                    <Emoji name={stat.emoji} size={36} />
                                </div>
                                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                                <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="py-24 bg-white bg-dots-pattern relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="text-center mb-16">
                        <div className="inline-block mb-4"><Emoji name="fire" size={40} className="emoji-bounce" /></div>
                        <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">Features</p>
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Built for Government Standards</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">Every feature is designed to ensure transparency, fairness, and accountability in public procurement.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((f, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                                className={`bg-gradient-to-br ${f.gradient} rounded-2xl p-6 border border-slate-100 hover:border-blue-200 hover:shadow-xl transition-all group`}>
                                <div className="emoji-bounce inline-block mb-4 group-hover:scale-110 transition-transform">
                                    <Emoji name={f.emoji} size={52} />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how" className="py-24 bg-mesh-gradient bg-grid-pattern relative overflow-hidden">
                <div className="blob-blue" style={{ bottom: '-20%', right: '-5%' }} />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                    <div className="text-center mb-16">
                        <div className="inline-block mb-4"><Emoji name="globe" size={40} className="emoji-bounce" /></div>
                        <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-2">Process</p>
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">How It Works</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto">From tender creation to blockchain-secured award in four simple steps.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {steps.map((s, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                                className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-white/60 relative hover:shadow-lg transition-all group">
                                <span className="text-6xl font-black text-slate-100 absolute top-3 right-4">{s.num}</span>
                                <div className="relative z-10">
                                    <div className="emoji-bounce inline-block mb-4">
                                        <Emoji name={s.emoji} size={48} />
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{s.title}</h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Demo Credentials */}
            <section id="demo" className="py-24 bg-white bg-dots-pattern">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-8 lg:p-12 text-white text-center overflow-hidden">
                        {/* Decorative circles */}
                        <div className="absolute top-0 right-0 w-60 h-60 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/10 rounded-full translate-y-1/2 -translate-x-1/2" />

                        <div className="relative z-10">
                            <div className="emoji-bounce inline-block mb-4"><Emoji name="crown" size={52} /></div>
                            <h2 className="text-3xl font-bold mb-4">Try the Demo</h2>
                            <p className="text-slate-300 mb-8 max-w-lg mx-auto">Experience the full platform with our demo accounts. No setup required.</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-8">
                                <div className="bg-white/10 rounded-xl p-5 backdrop-blur border border-white/10 hover:bg-white/15 transition-all">
                                    <div className="mb-2"><Emoji name="building" size={32} /></div>
                                    <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold mb-2">Admin</p>
                                    <p className="text-sm font-mono">admin@example.com</p>
                                    <p className="text-sm font-mono text-slate-400">admin123</p>
                                </div>
                                <div className="bg-white/10 rounded-xl p-5 backdrop-blur border border-white/10 hover:bg-white/15 transition-all">
                                    <div className="mb-2"><Emoji name="worker" size={32} /></div>
                                    <p className="text-xs text-slate-300 uppercase tracking-wider font-semibold mb-2">Contractor</p>
                                    <p className="text-sm font-mono">contractor@example.com</p>
                                    <p className="text-sm font-mono text-slate-400">contractor123</p>
                                </div>
                            </div>
                            <Link to="/login" className="inline-flex items-center gap-2 bg-white text-slate-900 px-8 py-3.5 rounded-xl font-semibold hover:bg-slate-100 transition-all shadow-lg" id="demo-cta">
                                Sign In Now <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Emoji name="shield" size={18} />
                            <span>Secured by Blockchain Technology</span>
                        </div>
                        <p className="text-sm text-slate-400">© {new Date().getFullYear()} NexProcure Chain.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
