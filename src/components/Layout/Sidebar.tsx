import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    UserCheck,
    Palette,
    Settings,
    ChevronLeft,
    ChevronRight,
    LogOut,
    PlusSquare,
    Layers
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { DesignResetButton } from '../DesignReset/DesignResetButton';

interface SidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (collapsed: boolean) => void;
}

// Menu items with feature permission requirements
const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/', feature: 'dashboard' as const },
    { icon: Users, label: 'Users', path: '/users', feature: 'users' as const },
    { icon: UserCheck, label: 'Leads', path: '/leads', feature: 'leads' as const },
    { icon: Palette, label: 'Templates', path: '/templates', feature: 'templates' as const },
    { icon: PlusSquare, label: 'Template Manager', path: '/template-manager', feature: 'template-manager' as const },
    { icon: Layers, label: 'Category Manager', path: '/category-manager', feature: 'template-manager' as const },
];

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed }) => {
    const { logout, canAccess, role } = useAdminAuth();

    // Filter menu items based on user permissions
    const visibleMenuItems = menuItems.filter(item => canAccess(item.feature));

    return (
        <aside className={`
            fixed left-0 top-0 h-full bg-ink text-white z-40
            transition-all duration-300 ease-in-out flex flex-col
            ${isCollapsed ? 'w-16' : 'w-60'}
        `}>
            {/* Logo */}
            <div className="h-16 flex items-center justify-center border-b border-white/10">
                {isCollapsed ? (
                    <span className="text-xl font-bold text-white">E</span>
                ) : (
                    <div className="text-center">
                        <span className="text-xl font-bold text-white block">Evaanya</span>
                        {role === 'designer' && (
                            <span className="text-xs text-white/50">Designer Portal</span>
                        )}
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6">
                <ul className="space-y-1 px-2">
                    {visibleMenuItems.map((item) => (
                        <li key={item.path}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => `
                                    flex items-center gap-3 px-3 py-3 rounded-lg
                                    transition-all duration-200
                                    ${isActive
                                        ? 'bg-white/20 text-white'
                                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                                    }
                                `}
                            >
                                <item.icon className="w-5 h-5 flex-shrink-0" />
                                {!isCollapsed && (
                                    <span className="text-sm font-medium">{item.label}</span>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Bottom Section */}
            <div className="border-t border-white/10 p-2">
                {/* Settings - only for admins */}
                {canAccess('settings') && (
                    <NavLink
                        to="/settings"
                        className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-3 rounded-lg mb-2
                            transition-all duration-200
                            ${isActive
                                ? 'bg-white/20 text-white'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }
                        `}
                    >
                        <Settings className="w-5 h-5 flex-shrink-0" />
                        {!isCollapsed && <span className="text-sm font-medium">Settings</span>}
                    </NavLink>
                )}

                {/* Logout */}
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
                >
                    <LogOut className="w-5 h-5 flex-shrink-0" />
                    {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
                </button>

                {/* Design Reset Module */}
                <div className="my-2 border-t border-white/5 mx-2"></div>
                <DesignResetButton isCollapsed={isCollapsed} />

                {/* Collapse Toggle */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="w-full flex items-center justify-center gap-3 px-3 py-3 mt-2 rounded-lg text-white/50 hover:bg-white/10 hover:text-white transition-all duration-200"
                >
                    {isCollapsed ? (
                        <ChevronRight className="w-5 h-5" />
                    ) : (
                        <>
                            <ChevronLeft className="w-5 h-5" />
                            <span className="text-sm">Collapse</span>
                        </>
                    )}
                </button>
            </div>
        </aside>
    );
};

