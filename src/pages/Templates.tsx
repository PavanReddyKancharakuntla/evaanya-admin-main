import React from 'react';
import { useTemplateStats, useAllProjects } from '../hooks/useData';
import { BarChart3, IndianRupee, FolderOpen, TrendingUp, ShoppingBag } from 'lucide-react';

const formatCurrency = (value: number) => {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
    return `₹${value.toFixed(0)}`;
};

export const Templates: React.FC = () => {
    const { templateStats, loading } = useTemplateStats();
    const { projects } = useAllProjects();

    // Calculate product popularity
    const productCounts: Record<string, { name: string; category: string; count: number }> = {};

    projects.forEach(project => {
        (project.items || []).forEach(item => {
            if (item.qty > 0) {
                const key = item.productId;
                if (!productCounts[key]) {
                    productCounts[key] = { name: item.name, category: item.category, count: 0 };
                }
                productCounts[key].count += item.qty;
            }
        });
    });

    const topProducts = Object.values(productCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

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
                <h1 className="text-2xl font-bold text-ink">Template Performance</h1>
                <p className="text-muted">Analyze how each design template is performing</p>
            </div>

            {/* Template Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {templateStats.map((template, index) => {
                    const colors = [
                        { bg: 'bg-blue-500', light: 'bg-blue-50', text: 'text-blue-600' },
                        { bg: 'bg-purple-500', light: 'bg-purple-50', text: 'text-purple-600' }
                    ];
                    const color = colors[index % colors.length];

                    return (
                        <div key={template.templateId} className="bg-white rounded-xl p-6 border border-gray-100">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-xl ${color.bg} flex items-center justify-center`}>
                                        <BarChart3 className="w-7 h-7 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-ink">{template.name}</h3>
                                        <p className="text-sm text-muted">{template.templateId}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className={`${color.light} rounded-lg p-4 text-center`}>
                                    <FolderOpen className={`w-5 h-5 ${color.text} mx-auto mb-2`} />
                                    <p className="text-2xl font-bold text-ink">{template.count}</p>
                                    <p className="text-xs text-muted">Projects</p>
                                </div>
                                <div className={`${color.light} rounded-lg p-4 text-center`}>
                                    <IndianRupee className={`w-5 h-5 ${color.text} mx-auto mb-2`} />
                                    <p className="text-2xl font-bold text-ink">{formatCurrency(template.totalRevenue)}</p>
                                    <p className="text-xs text-muted">Total Value</p>
                                </div>
                                <div className={`${color.light} rounded-lg p-4 text-center`}>
                                    <TrendingUp className={`w-5 h-5 ${color.text} mx-auto mb-2`} />
                                    <p className="text-2xl font-bold text-ink">{formatCurrency(template.avgValue)}</p>
                                    <p className="text-xs text-muted">Avg. Value</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Popular Products */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
                <h3 className="font-semibold text-ink mb-4">Top 10 Popular Products</h3>
                <div className="space-y-3">
                    {topProducts.length === 0 ? (
                        <p className="text-center text-muted py-8">No product data available</p>
                    ) : (
                        topProducts.map((product, index) => {
                            const maxCount = topProducts[0].count;
                            const percentage = (product.count / maxCount) * 100;

                            return (
                                <div key={product.name} className="flex items-center gap-4">
                                    <span className="w-6 text-sm text-muted font-medium">#{index + 1}</span>
                                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                                        <ShoppingBag className="w-5 h-5 text-accent" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-medium text-ink truncate">{product.name}</span>
                                            <span className="text-sm font-semibold text-ink ml-4">{product.count}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-accent rounded-full transition-all duration-500"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs text-muted w-20 text-right">{product.category}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};
