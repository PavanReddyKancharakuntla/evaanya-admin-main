import React from 'react';
import { format } from 'date-fns';
import { FileText, MessageCircle, UserPlus, FolderPlus } from 'lucide-react';
import type { Project, UserProfile } from '../../types/admin';

interface ActivityItem {
    id: string;
    type: 'project_created' | 'pdf_downloaded' | 'whatsapp_clicked' | 'user_joined';
    user: string;
    description: string;
    timestamp: string;
}

interface RecentActivityProps {
    projects: (Project & { userId: string })[];
    users: UserProfile[];
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ projects, users }) => {
    // Generate activity items from projects and users
    const activities: ActivityItem[] = [];

    // Add project activities
    projects.slice(0, 20).forEach(project => {
        const user = users.find(u => u.uid === project.userId);
        const userName = user?.displayName || user?.email?.split('@')[0] || 'User';

        if (project.createdAt) {
            activities.push({
                id: `created-${project.id}`,
                type: 'project_created',
                user: userName,
                description: `Created new project`,
                timestamp: project.createdAt
            });
        }

        if (project.pdfDownloaded) {
            activities.push({
                id: `pdf-${project.id}`,
                type: 'pdf_downloaded',
                user: userName,
                description: 'Downloaded quotation PDF',
                timestamp: project.pdfDownloaded
            });
        }

        if (project.whatsappClicked) {
            activities.push({
                id: `wa-${project.id}`,
                type: 'whatsapp_clicked',
                user: userName,
                description: 'Clicked WhatsApp contact',
                timestamp: project.whatsappClicked
            });
        }
    });

    // Sort by timestamp and take latest 10
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const latestActivities = activities.slice(0, 10);

    const getIcon = (type: ActivityItem['type']) => {
        switch (type) {
            case 'project_created': return FolderPlus;
            case 'pdf_downloaded': return FileText;
            case 'whatsapp_clicked': return MessageCircle;
            case 'user_joined': return UserPlus;
        }
    };

    const getIconColor = (type: ActivityItem['type']) => {
        switch (type) {
            case 'project_created': return 'bg-blue-100 text-blue-600';
            case 'pdf_downloaded': return 'bg-purple-100 text-purple-600';
            case 'whatsapp_clicked': return 'bg-green-100 text-green-600';
            case 'user_joined': return 'bg-orange-100 text-orange-600';
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}hrs ago`;
        return format(date, 'MMM d');
    };

    return (
        <div className="bg-white rounded-xl p-5 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-ink">Activity Log</h3>
                <button className="text-sm text-accent hover:underline">View All</button>
            </div>

            <div className="space-y-4">
                {latestActivities.length === 0 ? (
                    <p className="text-sm text-muted text-center py-4">No recent activity</p>
                ) : (
                    latestActivities.map(activity => {
                        const Icon = getIcon(activity.type);
                        return (
                            <div key={activity.id} className="flex items-start gap-3">
                                <div className={`p-2 rounded-lg ${getIconColor(activity.type)}`}>
                                    <Icon className="w-4 h-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-ink truncate">{activity.user}</p>
                                    <p className="text-xs text-muted">{activity.description}</p>
                                </div>
                                <span className="text-xs text-muted whitespace-nowrap">
                                    {formatTime(activity.timestamp)}
                                </span>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};
