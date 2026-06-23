import React from 'react';
import { Settings as SettingsIcon } from 'lucide-react';

export const Settings: React.FC = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-ink">Settings</h1>
                <p className="text-muted">Configure admin panel settings</p>
            </div>

            <div className="bg-white rounded-xl p-12 border border-gray-100 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <SettingsIcon className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-ink mb-2">Settings Coming Soon</h3>
                <p className="text-muted max-w-md mx-auto">
                    Admin settings including notification preferences, admin user management,
                    and system configuration will be available in a future update.
                </p>
            </div>
        </div>
    );
};
