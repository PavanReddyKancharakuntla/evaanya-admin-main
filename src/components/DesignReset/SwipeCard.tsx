import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import type { FinishBoard } from './data';
import { Check, X } from 'lucide-react';

interface SwipeCardProps {
    board: FinishBoard;
    onSwipe: (direction: 'left' | 'right') => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({ board, onSwipe }) => {
    const [exitX, setExitX] = useState<number>(0);

    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5]);

    // Background color shifts slightly based on drag
    const bg = useTransform(
        x,
        [-200, 0, 200],
        ['rgba(254, 226, 226, 1)', 'rgba(255, 255, 255, 1)', 'rgba(220, 252, 231, 1)']
    );

    // Overlay opacities
    const approveOpacity = useTransform(x, [50, 150], [0, 1]);
    const rejectOpacity = useTransform(x, [-150, -50], [1, 0]);

    const handleDragEnd = (_: any, info: PanInfo) => {
        if (info.offset.x > 100) {
            setExitX(200);
            onSwipe('right');
        } else if (info.offset.x < -100) {
            setExitX(-200);
            onSwipe('left');
        }
    };

    return (
        <motion.div
            style={{ x, rotate, opacity, background: bg, cursor: 'grab' }}
            whileTap={{ cursor: 'grabbing' }}
            drag="x"
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            onDragEnd={handleDragEnd}
            initial={{ scale: 0.95, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0, x: exitX }}
            exit={{ x: exitX, opacity: 0, transition: { duration: 0.2 } }}
            className="w-full max-w-sm aspect-[3/4] rounded-3xl shadow-2xl overflow-hidden border border-gray-100 relative select-none"
        >
            <img
                src={board.image}
                alt={board.name}
                className="w-full h-3/5 object-cover pointer-events-none"
            />

            <div className="p-6 h-2/5 flex flex-col justify-between">
                <div>
                    <h3 className="text-2xl font-light text-gray-900 mb-1">{board.name}</h3>
                    <p className="text-sm text-gray-500 uppercase tracking-widest font-medium mb-4">
                        {board.carcass} + {board.shutter}
                    </p>

                    {/* Swatches */}
                    <div className="flex gap-2 mb-4">
                        <div className="w-8 h-8 rounded-full border border-gray-200" style={{ backgroundColor: board.colors.base }} />
                        <div className="w-8 h-8 rounded-full border border-gray-200" style={{ backgroundColor: board.colors.accent }} />
                        <div className="w-8 h-8 rounded-full border border-gray-200" style={{ backgroundColor: board.colors.neutral }} />
                    </div>
                </div>

                <div className="text-xs text-center text-gray-400 font-medium">
                    Swipe Right to Approve • Swipe Left to Reject
                </div>
            </div>

            {/* Overlays */}
            <motion.div
                style={{ opacity: approveOpacity }}
                className="absolute top-8 left-8 border-4 border-green-500 rounded-lg p-2 transform -rotate-12"
            >
                <div className="flex items-center gap-2 text-green-500 font-bold text-2xl uppercase tracking-widest">
                    <Check className="w-8 h-8" /> YES
                </div>
            </motion.div>

            <motion.div
                style={{ opacity: rejectOpacity }}
                className="absolute top-8 right-8 border-4 border-red-500 rounded-lg p-2 transform rotate-12"
            >
                <div className="flex items-center gap-2 text-red-500 font-bold text-2xl uppercase tracking-widest">
                    <X className="w-8 h-8" /> NOPE
                </div>
            </motion.div>

        </motion.div>
    );
};
