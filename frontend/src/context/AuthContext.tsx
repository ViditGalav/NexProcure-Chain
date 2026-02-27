import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import toast from 'react-hot-toast';

export type UserRole = 'government' | 'contractor';

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    walletAddress?: string;
    avatar?: string;
}

interface AuthContextType {
    user: AuthUser | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    signup: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
    logout: () => void;
    forgotPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isAuthenticated: false,
    login: async () => false,
    signup: async () => false,
    logout: () => { },
    forgotPassword: async () => false,
});

// Simulated user database (in production, this would be backend API calls)
const DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
    'admin@example.com': {
        password: 'admin123',
        user: { id: '1', name: 'Admin Department', email: 'admin@example.com', role: 'government', avatar: '🏛️' },
    },
    'transport@example.com': {
        password: 'admin123',
        user: { id: '2', name: 'Transport Department', email: 'transport@example.com', role: 'government', avatar: '🚦' },
    },
    'contractor@example.com': {
        password: 'contractor123',
        user: { id: '3', name: 'Contractor One', email: 'contractor@example.com', role: 'contractor', avatar: '🏗️' },
    },
    'supplier@example.com': {
        password: 'contractor123',
        user: { id: '4', name: 'Supplier One', email: 'supplier@example.com', role: 'contractor', avatar: '🔧' },
    },
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(() => {
        const saved = localStorage.getItem('bta_user');
        return saved ? JSON.parse(saved) : null;
    });

    const isAuthenticated = !!user;

    const login = useCallback(async (email: string, password: string): Promise<boolean> => {
        // Simulate API delay
        await new Promise(r => setTimeout(r, 800));

        const entry = DEMO_USERS[email.toLowerCase()];
        if (entry && entry.password === password) {
            setUser(entry.user);
            localStorage.setItem('bta_user', JSON.stringify(entry.user));
            toast.success(`Welcome back, ${entry.user.name}!`);
            return true;
        }

        // Allow any email/password for demo
        if (password.length >= 6) {
            const isGov = email.includes('gov') || email.includes('admin') || email.includes('dept');
            const newUser: AuthUser = {
                id: Date.now().toString(),
                name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                email,
                role: isGov ? 'government' : 'contractor',
                avatar: isGov ? '🏛️' : '🏗️',
            };
            setUser(newUser);
            localStorage.setItem('bta_user', JSON.stringify(newUser));
            toast.success(`Welcome, ${newUser.name}!`);
            return true;
        }

        toast.error('Invalid credentials. Password must be at least 6 characters.');
        return false;
    }, []);

    const signup = useCallback(async (name: string, email: string, password: string, role: UserRole): Promise<boolean> => {
        await new Promise(r => setTimeout(r, 800));

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return false;
        }

        const newUser: AuthUser = {
            id: Date.now().toString(),
            name,
            email,
            role,
            avatar: role === 'government' ? '🏛️' : '🏗️',
        };
        setUser(newUser);
        localStorage.setItem('bta_user', JSON.stringify(newUser));
        toast.success(`Account created! Welcome, ${name}!`);
        return true;
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        localStorage.removeItem('bta_user');
        toast.success('Logged out successfully');
    }, []);

    const forgotPassword = useCallback(async (email: string): Promise<boolean> => {
        await new Promise(r => setTimeout(r, 1000));
        toast.success(`Password reset link sent to ${email}`);
        return true;
    }, []);

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout, forgotPassword }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
