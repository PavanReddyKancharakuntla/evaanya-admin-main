import type { ProjectStatus } from '../types/admin';

export interface StatusConfig {
    label: string;
    value: ProjectStatus;
    color: string;
    description: string;
}

export const LEAD_STATUS_CONFIG: Record<ProjectStatus, StatusConfig> = {
    draft: {
        label: 'Draft',
        value: 'draft',
        color: 'bg-gray-100 text-gray-600',
        description: 'User is editing the project'
    },
    completed: {
        label: 'Completed',
        value: 'completed',
        color: 'bg-blue-100 text-blue-600',
        description: 'Project configuration finished'
    },
    contacted: {
        label: 'Contacted',
        value: 'contacted',
        color: 'bg-orange-100 text-orange-600',
        description: 'Admin has contacted the user'
    },
    converted: {
        label: 'Converted',
        value: 'converted',
        color: 'bg-green-100 text-green-600',
        description: 'Lead converted to customer'
    }
};

export const FUNNEL_CONFIG = [
    {
        id: 'total',
        label: 'Total Leads',
        color: 'bg-gray-500',
        getValue: (leads: any[]) => leads.length
    },
    {
        id: 'pdf',
        label: 'PDF Downloaded',
        color: 'bg-purple-500',
        getValue: (leads: any[]) => leads.filter(l => l.pdfDownloaded).length
    },
    {
        id: 'whatsapp',
        label: 'WhatsApp Clicked',
        color: 'bg-green-500',
        getValue: (leads: any[]) => leads.filter(l => l.whatsappClicked).length
    },
    {
        id: 'contacted',
        label: 'Contacted',
        color: 'bg-orange-500',
        getValue: (leads: any[]) => leads.filter(l => l.status === 'contacted' || l.status === 'converted').length
    },
    {
        id: 'converted',
        label: 'Converted',
        color: 'bg-emerald-500',
        getValue: (leads: any[]) => leads.filter(l => l.status === 'converted').length
    }
];
