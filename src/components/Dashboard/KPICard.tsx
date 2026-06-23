import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface KPICardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color: 'blue' | 'green' | 'orange' | 'purple';
}

const colorClasses = {
    blue: {
        bg: 'bg-blue-50',
        icon: 'bg-blue-500',
        text: 'text-blue-600',
        bar: 'bg-blue-500'
    },
    green: {
        bg: 'bg-emerald-50',
        icon: 'bg-emerald-500',
        text: 'text-emerald-600',
        bar: 'bg-emerald-500'
    },
    orange: {
        bg: 'bg-orange-50',
        icon: 'bg-orange-500',
        text: 'text-orange-600',
        bar: 'bg-orange-500'
    },
    purple: {
        bg: 'bg-purple-50',
        icon: 'bg-purple-500',
        text: 'text-purple-600',
        bar: 'bg-purple-500'
    }
};

export const KPICard: React.FC<KPICardProps> = ({ title, value, icon: Icon, trend, color }) => {
    const colors = colorClasses[color];

    return (
        <div className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${colors.icon}`}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-sm ${trend.isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                        {trend.isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span>{trend.value}%</span>
                    </div>
                )}
            </div>
            <div>
                <p className="text-sm text-muted mb-1">{title}</p>
                <p className="text-2xl font-bold text-ink">{value}</p>
            </div>
            <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full ${colors.bar} rounded-full`} style={{ width: '70%' }}></div>
            </div>
        </div>
    );
};
