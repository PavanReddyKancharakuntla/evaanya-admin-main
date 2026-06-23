import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { DesignResetModal } from './DesignResetModal';

interface DesignResetButtonProps {
    isCollapsed: boolean;
}

// const COOLDOWN_MINUTES = 20;

export const DesignResetButton: React.FC<DesignResetButtonProps> = ({ isCollapsed }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Cooldown logic moved to internal Session Menu
    // Global button is always active now to allow mode selection

    const handleOpen = () => {
        setIsOpen(true);
    };

    const handleClose = () => {
        setIsOpen(false);
    };

    return (
        <>
            <button
                onClick={handleOpen}
                className={`
                    w-full flex items-center gap-3 px-3 py-3 rounded-lg mt-1
                    transition-all duration-200 group
                    text-white/70 hover:bg-white/10 hover:text-white
                `}
                title="Design Reset"
            >
                <RefreshCw className="w-5 h-5 flex-shrink-0 group-hover:rotate-180 transition-transform duration-500" />
                {!isCollapsed && (
                    <div className="flex flex-col items-start">
                        <span className="text-sm font-medium">Design Reset</span>
                    </div>
                )}
            </button>

            <DesignResetModal isOpen={isOpen} onClose={handleClose} />
        </>
    );
};
