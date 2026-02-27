import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
                <p className="text-8xl font-black text-slate-200 mb-4">404</p>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Page Not Found</h1>
                <p className="text-slate-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
                <div className="flex items-center justify-center gap-3">
                    <Link to="/" className="btn-primary flex items-center gap-2">
                        <Home className="w-4 h-4" /> Go Home
                    </Link>
                    <button onClick={() => window.history.back()} className="btn-secondary flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Go Back
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
