import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { WalletProvider } from './context/WalletContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/layout/Header';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import Dashboard from './pages/Dashboard';
import EscrowOrders from './pages/EscrowOrders';
import InternalContracts from './pages/InternalContracts';
import Tenders from './pages/Tenders';
import TenderDetailPage from './pages/TenderDetailPage';
import Contractors from './pages/Contractors';
import Bids from './pages/Bids';
import AuditTrailPage from './pages/AuditTrailPage';
import NotFound from './pages/NotFound';
import { Shield } from 'lucide-react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

function GuestRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();
    if (isAuthenticated) return <Navigate to="/dashboard" replace />;
    return <>{children}</>;
}

function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-page-gradient bg-dots-pattern">
            <Header />
            <main>{children}</main>
            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Shield className="w-4 h-4 text-emerald-600" />
                            <span>Secured by Blockchain Technology</span>
                        </div>
                        <p className="text-sm text-slate-400">
                            © {new Date().getFullYear()} NexProcure Chain.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function AppRoutes() {
    return (
        <Routes>
            {/* Public */}
            <Route path="/" element={<GuestRoute><LandingPage /></GuestRoute>} />
            <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />

            {/* Protected — all wrapped with AppLayout */}
            <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
            <Route path="/tenders" element={<ProtectedRoute><AppLayout><Tenders /></AppLayout></ProtectedRoute>} />
            <Route path="/tenders/:id" element={<ProtectedRoute><AppLayout><TenderDetailPage /></AppLayout></ProtectedRoute>} />
            <Route path="/contractors" element={<ProtectedRoute><AppLayout><Contractors /></AppLayout></ProtectedRoute>} />
            <Route path="/bids" element={<ProtectedRoute><AppLayout><Bids /></AppLayout></ProtectedRoute>} />
            <Route path="/audit-trail" element={<ProtectedRoute><AppLayout><AuditTrailPage /></AppLayout></ProtectedRoute>} />
            <Route path="/contracts" element={<ProtectedRoute><AppLayout><InternalContracts /></AppLayout></ProtectedRoute>} />
            <Route path="/escrow" element={<ProtectedRoute><AppLayout><EscrowOrders /></AppLayout></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default function App() {
    return (
        <Router>
            <AuthProvider>
                <WalletProvider>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: {
                                background: '#ffffff',
                                color: '#1e293b',
                                border: '1px solid #e2e8f0',
                                borderRadius: '12px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                fontSize: '13px',
                            },
                            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
                            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
                        }}
                    />
                    <AppRoutes />
                </WalletProvider>
            </AuthProvider>
        </Router>
    );
}
