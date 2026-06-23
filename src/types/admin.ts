// Project types matching the customer app
export type ProjectStatus = 'draft' | 'completed' | 'contacted' | 'converted';

export interface Project {
    id: string;
    createdAt: string;
    status: ProjectStatus;
    pdfDownloaded: string | null;
    whatsappClicked: string | null;
    layout: 'Spectra' | 'Loft' | 'Landmark' | 'Broadway' | null;
    areaRange: string | null;
    homeType: string | null;
    orientation: 'East Facing' | 'West Facing' | null;
    budget: number;
    userBudgetLimit: number;
    laborCost: number;
    budgetOverrideConfirmed: boolean;
    selectedTemplateId: string | null;
    items: CartItem[];
    totals: ProjectTotals;
    lastModified?: string;
}

export interface CartItem {
    id: string;
    productId: string;
    name: string;
    category: string;
    room: string;
    qty: number;
    unitPrice: number;
    variantName: string;
    imageUrl: string;
}

export interface ProjectTotals {
    materials: number;
    modulars: number;
    labor: number;
    grandTotal: number;
}

export interface UserProfile {
    uid: string;
    email: string | null;
    phone: string | null;
    displayName: string | null;
    photoURL: string | null;
    createdAt: string;
    lastActive: string;
    totalProjects: number;
}

// Admin-specific types
export interface AdminUser {
    uid: string;
    email: string;
    displayName: string | null;
    photoURL: string | null;
}

export interface DashboardStats {
    totalUsers: number;
    totalProjects: number;
    totalLeads: number;
    conversionRate: number;
    totalRevenue: number;
    avgProjectValue: number;
}

export interface Lead {
    userId: string;
    userProfile: UserProfile | null;
    project: Project;
    pdfDownloaded: boolean;
    whatsappClicked: boolean;
    status: ProjectStatus;
    lastActivity: string;
}
