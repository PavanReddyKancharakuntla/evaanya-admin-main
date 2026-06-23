import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from '../lib/firebase';

// User roles
export type UserRole = 'admin' | 'designer' | null;

// Role-based email configuration
// Admins have full access to all pages
const ADMIN_EMAILS = [
    'admin@evaanya.com',
    'praneetharavapalli@gmail.com',
    'praneethpv2@gmail.com',  // Has both admin and designer access
    'pavanreddykancharakuntla@gmail.com',
];

// Designers can access template management pages only
const DESIGNER_EMAILS = [
    'praneethpv2@gmail.com',  // Interior Designer access
    'anjaly@tamadamedia.com',
    'designer@evaanya.com',
    'designs@evaanya.com',
];

// Combined whitelist (either admin or designer)
const ALLOWED_EMAILS = [...new Set([...ADMIN_EMAILS, ...DESIGNER_EMAILS])];

interface AdminAuthContextType {
    user: User | null;
    isAdmin: boolean;
    isDesigner: boolean;
    role: UserRole;
    loading: boolean;
    loginWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
    // Helper to check if user can access a specific feature
    canAccess: (feature: 'dashboard' | 'leads' | 'users' | 'templates' | 'template-manager' | 'settings') => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

// Determine role based on email
const getUserRole = (email: string | null): UserRole => {
    if (!email) return null;
    const lowerEmail = email.toLowerCase();

    // Check admin first (higher privilege)
    if (ADMIN_EMAILS.includes(lowerEmail)) return 'admin';
    // Then check designer
    if (DESIGNER_EMAILS.includes(lowerEmail)) return 'designer';

    return null;
};

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<UserRole>(null);
    const [loading, setLoading] = useState(true);

    const isAdmin = role === 'admin';
    const isDesigner = role === 'designer' || role === 'admin'; // Admins can also act as designers

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            console.log('[AdminAuth] Auth state changed:', currentUser?.email);
            setUser(currentUser);

            if (currentUser) {
                // 🛠️ FOR TESTING: Print Token for Postman
                console.log("%c👤 YOUR_USER_ID (UID):", "color: #00aaff; font-size: 14px; font-weight: bold;");
                console.log(currentUser.uid);

                currentUser.getIdToken().then(token => {
                    console.log("%c🔥 YOUR_POSTMAN_AUTH_TOKEN (Copy below):", "color: #ffaa00; font-size: 14px; font-weight: bold;");
                    console.log(token);
                });
            }

            if (currentUser && currentUser.email) {
                const userRole = getUserRole(currentUser.email);
                console.log('[AdminAuth] User role for', currentUser.email, 'is', userRole);
                setRole(userRole);

                if (!userRole) {
                    console.warn('[AdminAuth] User unauthorized, signing out:', currentUser.email);
                    // Sign out unauthorized users
                    await signOut(auth);
                    setUser(null);
                }
            } else {
                console.log('[AdminAuth] No user logged in');
                setRole(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const loginWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const email = result.user.email?.toLowerCase();

            if (!email || !ALLOWED_EMAILS.includes(email)) {
                await signOut(auth);
                throw new Error('Unauthorized: Your email is not authorized for access.');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const logout = async () => {
        await signOut(auth);
        setRole(null);
    };

    // Permission checker for features
    const canAccess = (feature: 'dashboard' | 'leads' | 'users' | 'templates' | 'template-manager' | 'settings'): boolean => {
        if (!role) return false;

        // Admins can access everything
        if (role === 'admin') return true;

        // Designers can only access template-related pages
        if (role === 'designer') {
            return ['template-manager', 'templates'].includes(feature);
        }

        return false;
    };

    return (
        <AdminAuthContext.Provider value={{
            user,
            isAdmin,
            isDesigner,
            role,
            loading,
            loginWithGoogle,
            logout,
            canAccess
        }}>
            {children}
        </AdminAuthContext.Provider>
    );
};

export const useAdminAuth = () => {
    const context = useContext(AdminAuthContext);
    if (context === undefined) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
};

