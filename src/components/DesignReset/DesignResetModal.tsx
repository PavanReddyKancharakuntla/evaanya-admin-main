import React, { useEffect, useState } from 'react';
import { X, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ColorBalanceSession } from './ColorBalanceSession';

interface DesignResetModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SESSION_DURATION = 90; // seconds

export const DesignResetModal: React.FC<DesignResetModalProps> = ({ isOpen, onClose }) => {
    const [timeLeft, setTimeLeft] = useState(SESSION_DURATION);

    useEffect(() => {
        if (!isOpen) {
            setTimeLeft(SESSION_DURATION);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    onClose(); // Auto close
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/95 backdrop-blur-xl"
                />

                {/* Content */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="relative w-full h-full flex flex-col"
                >
                    {/* Header */}
                    <div className="flex justify-between items-center p-6 container mx-auto max-w-6xl">
                        <div className="flex items-center gap-2 text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm font-mono">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="flex-1 flex items-center justify-center overflow-y-auto">
                        <ColorBalanceSession onComplete={onClose} />
                    </div>

                </motion.div>
            </div>
        </AnimatePresence>
    );
};
