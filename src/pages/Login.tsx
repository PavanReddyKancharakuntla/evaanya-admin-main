import React, { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Navigate } from 'react-router-dom';
import { AlertCircle, Loader2, Shield, Palette } from 'lucide-react';

type LoginMode = 'admin' | 'designer';

export const Login: React.FC = () => {
    const { user, role, loading, loginWithGoogle } = useAdminAuth();
    const [error, setError] = useState<string | null>(null);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const [loginMode, setLoginMode] = useState<LoginMode | null>(null);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
        );
    }

    // Redirect based on role after login
    if (user && role) {
        if (role === 'designer') {
            return <Navigate to="/template-manager" replace />;
        }
        return <Navigate to="/" replace />;
    }

    const handleLogin = async () => {
        setError(null);
        setIsLoggingIn(true);
        try {
            await loginWithGoogle();
        } catch (err: any) {
            setError(err.message || 'Failed to login. Please try again.');
            setLoginMode(null);
        } finally {
            setIsLoggingIn(false);
        }
    };

    // Show login mode selection
    if (!loginMode) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ink to-gray-900 p-4">
                <div className="w-full max-w-lg">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2">Evaanya Portal</h1>
                        <p className="text-gray-400">Choose your login type to continue</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Admin Login Card */}
                        <button
                            onClick={() => setLoginMode('admin')}
                            className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all hover:scale-105 text-left group"
                        >
                            <div className="w-14 h-14 bg-ink/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-ink group-hover:text-white transition-colors">
                                <Shield className="w-7 h-7 text-ink group-hover:text-white" />
                            </div>
                            <h2 className="text-xl font-semibold text-ink mb-2">Admin Login</h2>
                            <p className="text-sm text-muted">
                                Access dashboard, analytics, users, leads, and all administrative features
                            </p>
                        </button>

                        {/* Designer Login Card */}
                        <button
                            onClick={() => setLoginMode('designer')}
                            className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all hover:scale-105 text-left group"
                        >
                            <div className="w-14 h-14 bg-accent/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-accent transition-colors">
                                <Palette className="w-7 h-7 text-accent group-hover:text-white" />
                            </div>
                            <h2 className="text-xl font-semibold text-ink mb-2">Interior Designer</h2>
                            <p className="text-sm text-muted">
                                Create and manage templates, upload images, and import products
                            </p>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Show Google login for selected mode
    const isDesignerMode = loginMode === 'designer';

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ink to-gray-900 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        {isDesignerMode ? 'Designer Portal' : 'Evaanya Admin'}
                    </h1>
                    <p className="text-gray-400">
                        {isDesignerMode
                            ? 'Sign in to manage templates'
                            : 'Sign in to access the admin dashboard'}
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-8 shadow-xl">
                    <div className="text-center mb-6">
                        <div className={'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ' + (isDesignerMode ? 'bg-accent/10' : 'bg-ink/10')}>
                            {isDesignerMode
                                ? <Palette className="w-8 h-8 text-accent" />
                                : <Shield className="w-8 h-8 text-ink" />
                            }
                        </div>
                        <h2 className="text-xl font-semibold text-ink">
                            {isDesignerMode ? 'Interior Designer Login' : 'Admin Login'}
                        </h2>
                        <p className="text-sm text-muted mt-1">Only authorized emails can access</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    <button
                        onClick={handleLogin}
                        disabled={isLoggingIn}
                        className={'w-full flex items-center justify-center gap-3 px-6 py-4 text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ' + (isDesignerMode ? 'bg-accent hover:bg-accent/90' : 'bg-ink hover:bg-gray-800')}
                    >
                        {isLoggingIn ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <React.Fragment>
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                <span>Sign in with Google</span>
                            </React.Fragment>
                        )}
                    </button>

                    <button
                        onClick={() => setLoginMode(null)}
                        className="w-full mt-4 text-sm text-muted hover:text-ink transition-colors"
                    >
                        Back to login options
                    </button>

                    <p className="text-xs text-center text-muted mt-6">
                        {isDesignerMode
                            ? 'Access restricted to authorized interior designers'
                            : 'Access restricted to authorized administrators only'}
                    </p>
                </div>
            </div>
        </div>
    );
};
