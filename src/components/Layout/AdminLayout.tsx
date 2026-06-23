import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Loader2 } from 'lucide-react';

export const AdminLayout: React.FC = () => {
    const { user, role, loading } = useAdminAuth();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
        );
    }

    // Allow both admins and designers
    if (!user || !role) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar
                isCollapsed={isSidebarCollapsed}
                setIsCollapsed={setIsSidebarCollapsed}
            />
            <Header isCollapsed={isSidebarCollapsed} />

            {/* Main Content */}
            <main className={`
                pt-20 pb-8 px-6
                transition-all duration-300
                ${isSidebarCollapsed ? 'ml-16' : 'ml-60'}
            `}>
                <Outlet />
            </main>
        </div>
    );
};
