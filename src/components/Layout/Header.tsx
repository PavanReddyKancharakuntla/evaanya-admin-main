import React from 'react';
import { Search, Bell, Mail } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

interface HeaderProps {
    isCollapsed: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isCollapsed }) => {
    const { user } = useAdminAuth();

    // Get greeting based on time of day
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    const displayName = user?.displayName || user?.email?.split('@')[0] || 'Admin';

    return (
        <header className={`
            fixed top-0 right-0 h-16 bg-white border-b border-gray-100 z-30
            flex items-center justify-between px-6
            transition-all duration-300
            ${isCollapsed ? 'left-16' : 'left-60'}
        `}>
            {/* Left: Page Title & Search */}
            <div className="flex items-center gap-6">
                <div>
                    <h1 className="text-lg font-semibold text-ink">Hello {displayName.split(' ')[0]}, {getGreeting()}</h1>
                    <p className="text-xs text-muted">Let's check your analytics today</p>
                </div>

                {/* Search */}
                <div className="relative hidden md:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Quick Search..."
                        className="pl-10 pr-4 py-2 w-64 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20"
                    />
                </div>
            </div>

            {/* Right: Actions & Profile */}
            <div className="flex items-center gap-4">
                {/* Notifications */}
                <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <Mail className="w-5 h-5 text-gray-600" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <Bell className="w-5 h-5 text-gray-600" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full"></span>
                </button>

                {/* Profile */}
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                    {user?.photoURL ? (
                        <img
                            src={user.photoURL}
                            alt={displayName}
                            className="w-9 h-9 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center">
                            <span className="text-accent font-semibold text-sm">
                                {displayName.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}
                    <div className="hidden lg:block">
                        <p className="text-sm font-medium text-ink">{displayName}</p>
                        <p className="text-xs text-muted">Admin</p>
                    </div>
                </div>
            </div>
        </header>
    );
};
