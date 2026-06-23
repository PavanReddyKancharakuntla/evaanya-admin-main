import React from 'react';
import { Users, FolderOpen, UserCheck, TrendingUp, IndianRupee, BarChart3 } from 'lucide-react';
import { KPICard } from '../components/Dashboard/KPICard';
import { RecentActivity } from '../components/Dashboard/RecentActivity';
import { useDashboardStats, useAllProjects, useUsers, useTemplateStats } from '../hooks/useData';

// Format currency
const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value.toFixed(0)}`;
};

export const Dashboard: React.FC = () => {
    const { stats, loading } = useDashboardStats();
    const { projects } = useAllProjects();
    const { users } = useUsers();
    const { templateStats } = useTemplateStats();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            </div>
        );
    }

    // Count projects by status
    const draftCount = projects.filter(p => p.status === 'draft' || !p.status).length;
    const completedCount = projects.filter(p => p.status === 'completed').length;
    const contactedCount = projects.filter(p => p.status === 'contacted').length;
    const convertedCount = projects.filter(p => p.status === 'converted').length;

    return (
        <div className="space-y-6">
            {/* KPI Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon={Users}
                    color="blue"
                    trend={{ value: 12, isPositive: true }}
                />
                <KPICard
                    title="Total Projects"
                    value={stats.totalProjects}
                    icon={FolderOpen}
                    color="green"
                    trend={{ value: 8, isPositive: true }}
                />
                <KPICard
                    title="Active Leads"
                    value={stats.totalLeads}
                    icon={UserCheck}
                    color="orange"
                    trend={{ value: 15, isPositive: true }}
                />
                <KPICard
                    title="Conversion Rate"
                    value={`${stats.conversionRate.toFixed(1)}%`}
                    icon={TrendingUp}
                    color="purple"
                    trend={{ value: 3, isPositive: true }}
                />
            </div>

            {/* Revenue & Status Cards Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Card */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 lg:col-span-1">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600">
                            <IndianRupee className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-muted">Total Revenue Potential</p>
                            <p className="text-3xl font-bold text-ink">{formatCurrency(stats.totalRevenue)}</p>
                        </div>
                    </div>
                    <div className="text-sm text-muted">
                        Avg. per project: <span className="font-semibold text-ink">{formatCurrency(stats.avgProjectValue)}</span>
                    </div>
                </div>

                {/* Project Status Grid */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 lg:col-span-2">
                    <h3 className="font-semibold text-ink mb-4">Projects by Status</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 rounded-lg bg-gray-50 text-center">
                            <p className="text-2xl font-bold text-gray-600">{draftCount}</p>
                            <p className="text-sm text-muted">Draft</p>
                        </div>
                        <div className="p-4 rounded-lg bg-blue-50 text-center">
                            <p className="text-2xl font-bold text-blue-600">{completedCount}</p>
                            <p className="text-sm text-muted">Completed</p>
                        </div>
                        <div className="p-4 rounded-lg bg-orange-50 text-center">
                            <p className="text-2xl font-bold text-orange-600">{contactedCount}</p>
                            <p className="text-sm text-muted">Contacted</p>
                        </div>
                        <div className="p-4 rounded-lg bg-green-50 text-center">
                            <p className="text-2xl font-bold text-green-600">{convertedCount}</p>
                            <p className="text-sm text-muted">Converted</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Template Performance & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Template Stats */}
                <div className="bg-white rounded-xl p-6 border border-gray-100 lg:col-span-2">
                    <h3 className="font-semibold text-ink mb-4">Template Performance</h3>
                    <div className="space-y-4">
                        {templateStats.map((template, index) => {
                            const colors = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500'];
                            const maxCount = Math.max(...templateStats.map(t => t.count), 1);
                            const percentage = (template.count / maxCount) * 100;

                            return (
                                <div key={template.templateId} className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-lg ${colors[index % colors.length]} flex items-center justify-center`}>
                                        <BarChart3 className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-medium text-ink">{template.name}</span>
                                            <span className="text-sm text-muted">{template.count} projects</span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${colors[index % colors.length]} rounded-full transition-all duration-500`}
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                        <p className="text-xs text-muted mt-1">
                                            Revenue: {formatCurrency(template.totalRevenue)} • Avg: {formatCurrency(template.avgValue)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Recent Activity */}
                <RecentActivity projects={projects} users={users} />
            </div>
        </div>
    );
};
