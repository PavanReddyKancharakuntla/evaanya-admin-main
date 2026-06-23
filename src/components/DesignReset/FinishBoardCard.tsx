import React from 'react';
import type { FinishBoard } from './data';
import { motion } from 'framer-motion';

interface FinishBoardCardProps {
    board: FinishBoard;
    onClick: () => void;
    selected?: boolean;
}

export const FinishBoardCard: React.FC<FinishBoardCardProps> = ({ board, onClick, selected }) => {
    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={`
        relative cursor-pointer bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300
        border hover:border-gray-300
        ${selected ? 'ring-2 ring-gray-900 border-transparent' : 'border-gray-100'}
      `}
        >
            <div className="p-4 space-y-4">
                {/* Board Image */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                    <img src={board.image} alt={board.name} className="w-full h-full object-cover" />
                </div>

                {/* Swatches Grid */}
                <div className="grid grid-cols-4 gap-2 h-12">
                    {/* Shutter */}
                    <div className="col-span-2 rounded-md relative overflow-hidden" style={{ backgroundColor: board.colors.base }}>
                        <div className="absolute inset-0 flex items-center justify-center text-[8px] text-black/40 font-medium">Shutter</div>
                    </div>
                    {/* Countertop */}
                    <div className="rounded-md relative overflow-hidden" style={{ backgroundColor: board.colors.neutral }}>
                        <div className="absolute inset-0 flex items-center justify-center text-[8px] text-black/40 font-medium">Counter</div>
                    </div>
                    {/* Accent/Hardware */}
                    <div className="rounded-md relative overflow-hidden" style={{ backgroundColor: board.colors.accent }}>
                        <div className="absolute inset-0 flex items-center justify-center text-[8px] text-white/60 font-medium mix-blend-difference">Accent</div>
                    </div>
                </div>

                {/* Details Text */}
                <div className="space-y-1 pt-1 border-t border-gray-100">
                    <div className="flex justify-between items-center text-xs text-gray-500">
                        <span className="font-medium text-gray-900">{board.name}</span>
                        <span>{board.shutterFinish}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
