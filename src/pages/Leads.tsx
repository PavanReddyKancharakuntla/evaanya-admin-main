import React, { useState } from 'react';
import { useLeads, useTemplates } from '../hooks/useData';
import { format } from 'date-fns';
import { Search, FileText, MessageCircle, ChevronDown, Filter, Mail, Phone, IndianRupee } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { LEAD_STATUS_CONFIG, FUNNEL_CONFIG } from '../config/leadConfig';
import type { ProjectStatus } from '../types/admin';



const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(value);
};

export const Leads: React.FC = () => {
    const { leads, loading } = useLeads();
    const { templates } = useTemplates();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const filteredLeads = leads.filter(lead => {
        const query = searchQuery.toLowerCase();
        const matchesSearch = (
            lead.userProfile?.displayName?.toLowerCase().includes(query) ||
            lead.userProfile?.email?.toLowerCase().includes(query) ||
            lead.userProfile?.phone?.includes(query)
        );
        const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const updateLeadStatus = async (userId: string, projectId: string, newStatus: ProjectStatus) => {
        setUpdatingId(projectId);
        try {
            const projectRef = doc(db, 'users', userId, 'projects', projectId);
            await updateDoc(projectRef, { status: newStatus });
            // The hook will refetch on next render
            window.location.reload();
        } catch (error) {
            console.error('Failed to update status:', error);
        } finally {
            setUpdatingId(null);
        }
    };

    // Calculate funnel stats using config
    const funnelStats = FUNNEL_CONFIG.map(step => ({
        ...step,
        value: step.getValue(leads)
    }));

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
            <div>
                <h1 className="text-2xl font-bold text-ink">Lead Management</h1>
                <p className="text-muted">Users who showed interest (PDF download or WhatsApp)</p>
            </div>

            {/* Conversion Funnel */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
                <h3 className="font-semibold text-ink mb-4">Conversion Funnel</h3>
                <div className="flex items-center justify-between gap-2">
                    {funnelStats.map((step, index, arr) => (
                        <React.Fragment key={step.label}>
                            <div className="flex-1 text-center">
                                <div className={`${step.color} text-white rounded-lg p-4 mb-2`}>
                                    <p className="text-2xl font-bold">{step.value}</p>
                                </div>
                                <p className="text-sm text-muted">{step.label}</p>
                                {index < arr.length - 1 && step.value > 0 && (
                                    <p className="text-xs text-muted mt-1">
                                        {((arr[index + 1].value / step.value) * 100).toFixed(0)}% →
                                    </p>
                                )}
                            </div>
                            {index < arr.length - 1 && (
                                <div className="text-gray-300 text-2xl">→</div>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search leads..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-accent"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'all')}
                        className="pl-10 pr-8 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-accent appearance-none bg-white"
                    >
                        <option value="all">All Status</option>
                        {Object.values(LEAD_STATUS_CONFIG).map(config => (
                            <option key={config.value} value={config.value}>{config.label}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Leads Table */}
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Lead</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Budget</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Actions</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Status</th>
                                <th className="text-left px-6 py-4 text-sm font-medium text-muted">Last Activity</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredLeads.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-muted">
                                        No leads found
                                    </td>
                                </tr>
                            ) : (
                                filteredLeads.map(lead => (
                                    <tr key={lead.project.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                                                    <span className="text-accent font-semibold">
                                                        {(lead.userProfile?.displayName || lead.userProfile?.email || 'U').charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-ink">
                                                        {lead.userProfile?.displayName || 'Unknown User'}
                                                    </p>
                                                    <div className="flex items-center gap-3 text-xs text-muted">
                                                        {lead.userProfile?.email && (
                                                            <span className="flex items-center gap-1">
                                                                <Mail className="w-3 h-3" />
                                                                {lead.userProfile.email}
                                                            </span>
                                                        )}
                                                        {lead.userProfile?.phone && (
                                                            <span className="flex items-center gap-1">
                                                                <Phone className="w-3 h-3" />
                                                                {lead.userProfile.phone}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1 font-medium text-ink">
                                                <IndianRupee className="w-4 h-4" />
                                                {formatCurrency(lead.project.totals?.grandTotal || 0).replace('₹', '')}
                                            </div>
                                            <p className="text-xs text-muted mt-1">
                                                {templates.find(t => t.id === lead.project.selectedTemplateId)?.name || lead.project.selectedTemplateId || 'No Template'}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {lead.pdfDownloaded && (
                                                    <div className="flex items-center gap-1 text-purple-600 bg-purple-50 px-2 py-1 rounded text-xs">
                                                        <FileText className="w-3 h-3" />
                                                        PDF
                                                    </div>
                                                )}
                                                {lead.whatsappClicked && (
                                                    <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-xs">
                                                        <MessageCircle className="w-3 h-3" />
                                                        WhatsApp
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={lead.status}
                                                onChange={(e) => updateLeadStatus(lead.userId, lead.project.id, e.target.value as ProjectStatus)}
                                                disabled={updatingId === lead.project.id}
                                                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${LEAD_STATUS_CONFIG[lead.status].color} border-0 focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer`}
                                            >
                                                {Object.values(LEAD_STATUS_CONFIG).map(config => (
                                                    <option key={config.value} value={config.value}>{config.label}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-muted">
                                            {format(new Date(lead.lastActivity), 'MMM d, yyyy h:mm a')}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
