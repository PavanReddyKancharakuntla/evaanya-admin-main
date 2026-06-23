import React, { useState } from 'react';
import { useUsers, useAllProjects, useTemplates } from '../hooks/useData';
import { format } from 'date-fns';
import { Search, Mail, Phone, Calendar, FolderOpen, Download, ChevronDown, ChevronUp, Home, Maximize2, Sun } from 'lucide-react';
import { firebaseConfig } from '../lib/firebase';
import type { Project } from '../types/admin';

// Format currency
const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value.toFixed(0)}`;
};

export const Users: React.FC = () => {
    const { users, loading, rawCount } = useUsers();
    const { projects: allProjects } = useAllProjects();
    const { templates } = useTemplates();
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

    console.log(`Admin Panel: ${users.length} users, ${allProjects.length} total projects`);

    const filteredUsers = users.filter(user => {
        const query = searchQuery.toLowerCase();
        if (!query) return true;
        return (
            (user as any).name?.toLowerCase().includes(query) ||
            user.displayName?.toLowerCase().includes(query) ||
            user.email?.toLowerCase().includes(query) ||
            user.phone?.includes(query)
        );
    });

    // Sort by last active
    filteredUsers.sort((a, b) =>
        new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime()
    );

    // Get projects for a user (handles merged UIDs)
    const getUserProjects = (uid: string): (Project & { userId: string })[] => {
        const uids = uid.split(', ').map(u => u.trim());
        const projects = allProjects.filter(p => uids.includes(p.userId));
        console.log(`User ${uid}: looking for projects from UIDs [${uids.join(', ')}], found ${projects.length} projects`);
        return projects;
    };

    const exportToCSV = () => {
        const headers = ['Name', 'Email', 'Phone', 'Projects', 'Last Active', 'Joined'];
        const rows = filteredUsers.map(u => [
            (u as any).name || u.displayName || '-',
            u.email || '-',
            u.phone || '-',
            u.totalProjects.toString(),
            u.lastActive ? format(new Date(u.lastActive), 'yyyy-MM-dd') : '-',
            u.createdAt ? format(new Date(u.createdAt), 'yyyy-MM-dd') : '-'
        ]);

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users_${format(new Date(), 'yyyy-MM-dd')}.csv`;
        a.click();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-ink">User Management</h1>
                    <p className="text-muted">
                        {users.length} unique users
                        <span className="text-xs opacity-70 ml-2">
                            ({rawCount} raw docs | Project: {firebaseConfig.projectId})
                        </span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 w-64 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-accent"
                        />
                    </div>
                    <button
                        onClick={exportToCSV}
                        className="flex items-center gap-2 px-4 py-2 bg-ink text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted w-8"></th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">User</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Contact</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Projects</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Last Active</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-muted">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map(user => {
                                    const userProjects = getUserProjects(user.uid);
                                    const isExpanded = expandedUserId === user.uid;

                                    return (
                                        <React.Fragment key={user.uid}>
                                            <tr
                                                className="hover:bg-gray-50 transition-colors cursor-pointer"
                                                onClick={() => setExpandedUserId(isExpanded ? null : user.uid)}
                                            >
                                                <td className="px-6 py-4">
                                                    {user.totalProjects > 0 && (
                                                        isExpanded
                                                            ? <ChevronUp className="w-4 h-4 text-muted" />
                                                            : <ChevronDown className="w-4 h-4 text-muted" />
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {user.photoURL ? (
                                                            <img src={user.photoURL} alt="" className="w-10 h-10 rounded-full object-cover" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                                                                <span className="text-accent font-semibold">
                                                                    {((user as any).name || user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                                                                </span>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-medium text-ink">{(user as any).name || user.displayName || 'Unknown'}</p>
                                                            <p className="text-xs text-muted truncate max-w-[200px]">
                                                                {user.uid.includes(',') ? `${user.uid.split(',').length} merged accounts` : user.uid}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        {user.email && (
                                                            <div className="flex items-center gap-2 text-sm text-muted">
                                                                <Mail className="w-3.5 h-3.5" />
                                                                <span>{user.email}</span>
                                                            </div>
                                                        )}
                                                        {user.phone && (
                                                            <div className="flex items-center gap-2 text-sm text-muted">
                                                                <Phone className="w-3.5 h-3.5" />
                                                                <span>{user.phone}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <FolderOpen className="w-4 h-4 text-muted" />
                                                        <span className="font-medium text-ink">{user.totalProjects}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-muted">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        <span>{user.lastActive ? format(new Date(user.lastActive), 'MMM d, yyyy') : '-'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-muted">
                                                        {user.createdAt ? format(new Date(user.createdAt), 'MMM d, yyyy') : '-'}
                                                    </span>
                                                </td>
                                            </tr>

                                            {/* Expanded Project History */}
                                            {isExpanded && userProjects.length > 0 && (
                                                <tr>
                                                    <td colSpan={6} className="px-6 py-4 bg-gray-50">
                                                        <div className="pl-8">
                                                            <h4 className="font-semibold text-ink mb-3">Project History ({userProjects.length} projects)</h4>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                                {userProjects.map((project, idx) => (
                                                                    <div key={project.id || idx} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow">
                                                                        {/* Header with template and status */}
                                                                        <div className="flex items-start justify-between mb-3">
                                                                            <div>
                                                                                <p className="font-semibold text-ink text-sm">
                                                                                    {templates.find(t => t.id === project.selectedTemplateId)?.name || project.selectedTemplateId || 'No Template'}
                                                                                </p>
                                                                                <p className="text-[10px] text-muted">
                                                                                    {project.createdAt ? format(new Date(project.createdAt), 'MMM d, yyyy h:mm a') : 'No date'}
                                                                                </p>
                                                                            </div>
                                                                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${project.status === 'converted' ? 'bg-green-100 text-green-700' :
                                                                                project.status === 'contacted' ? 'bg-orange-100 text-orange-700' :
                                                                                    project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                                                                        'bg-gray-100 text-gray-600'
                                                                                }`}>
                                                                                {project.status || 'draft'}
                                                                            </span>
                                                                        </div>

                                                                        {/* Configuration details */}
                                                                        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs mb-3">
                                                                            {project.layout && (
                                                                                <div className="flex items-center gap-1.5 text-muted">
                                                                                    <Home className="w-3 h-3" />
                                                                                    <span>{project.layout}</span>
                                                                                </div>
                                                                            )}
                                                                            {project.areaRange && (
                                                                                <div className="flex items-center gap-1.5 text-muted">
                                                                                    <Maximize2 className="w-3 h-3" />
                                                                                    <span>{project.areaRange}</span>
                                                                                </div>
                                                                            )}
                                                                            {project.orientation && (
                                                                                <div className="flex items-center gap-1.5 text-muted">
                                                                                    <Sun className="w-3 h-3" />
                                                                                    <span>{project.orientation}</span>
                                                                                </div>
                                                                            )}
                                                                            {project.homeType && (
                                                                                <div className="text-muted">{project.homeType}</div>
                                                                            )}
                                                                        </div>

                                                                        {/* Budget vs Final Cost */}
                                                                        <div className="bg-gray-50 rounded-lg p-2 mb-3">
                                                                            <div className="flex justify-between items-center text-xs mb-1">
                                                                                <span className="text-muted">Budget Limit</span>
                                                                                <span className="font-medium text-ink">{formatCurrency(project.userBudgetLimit || 0)}</span>
                                                                            </div>
                                                                            <div className="flex justify-between items-center text-xs">
                                                                                <span className="text-muted">Final Estimate</span>
                                                                                <span className={`font-bold ${(project.totals?.grandTotal || 0) > (project.userBudgetLimit || 0)
                                                                                    ? 'text-red-600'
                                                                                    : 'text-green-600'
                                                                                    }`}>
                                                                                    {formatCurrency(project.totals?.grandTotal || 0)}
                                                                                </span>
                                                                            </div>
                                                                            {(project.totals?.grandTotal || 0) > (project.userBudgetLimit || 0) && (
                                                                                <p className="text-[10px] text-red-500 mt-1">
                                                                                    Over budget by {formatCurrency((project.totals?.grandTotal || 0) - (project.userBudgetLimit || 0))}
                                                                                </p>
                                                                            )}
                                                                        </div>

                                                                        {/* Cost Breakdown */}
                                                                        {project.totals && (
                                                                            <div className="grid grid-cols-3 gap-1 text-center text-[10px] mb-3">
                                                                                <div className="bg-blue-50 rounded p-1.5">
                                                                                    <p className="font-semibold text-blue-700">{formatCurrency(project.totals.materials || 0)}</p>
                                                                                    <p className="text-blue-600">Materials</p>
                                                                                </div>
                                                                                <div className="bg-purple-50 rounded p-1.5">
                                                                                    <p className="font-semibold text-purple-700">{formatCurrency(project.totals.modulars || 0)}</p>
                                                                                    <p className="text-purple-600">Modulars</p>
                                                                                </div>
                                                                                <div className="bg-orange-50 rounded p-1.5">
                                                                                    <p className="font-semibold text-orange-700">{formatCurrency(project.totals.labor || 0)}</p>
                                                                                    <p className="text-orange-600">Labor</p>
                                                                                </div>
                                                                            </div>
                                                                        )}

                                                                        {/* Items summary */}
                                                                        {project.items && project.items.length > 0 && (
                                                                            <p className="text-[10px] text-muted mb-2">
                                                                                📦 {project.items.filter(i => i.qty > 0).length} items selected
                                                                            </p>
                                                                        )}

                                                                        {/* Action badges */}
                                                                        <div className="flex items-center gap-1 pt-2 border-t border-gray-100">
                                                                            {project.pdfDownloaded && (
                                                                                <span className="px-2 py-0.5 rounded text-[10px] bg-purple-100 text-purple-700">📄 PDF</span>
                                                                            )}
                                                                            {project.whatsappClicked && (
                                                                                <span className="px-2 py-0.5 rounded text-[10px] bg-green-100 text-green-700">💬 WhatsApp</span>
                                                                            )}
                                                                            {!project.pdfDownloaded && !project.whatsappClicked && (
                                                                                <span className="text-[10px] text-muted">No actions taken</span>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
