import React, { useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Sliders } from 'lucide-react';

interface AdjustmentSliderProps {
    unbalancedImage: string;
    fixedImage: string;
    onComplete: () => void;
}

export const AdjustmentSlider: React.FC<AdjustmentSliderProps> = ({ unbalancedImage, fixedImage, onComplete }) => {
    const [strength, setStrength] = useState(0);
    const [isLocked, setIsLocked] = useState(false);
    const controls = useAnimation();

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isLocked) return;
        setStrength(Number(e.target.value));
    };

    const handleRelease = () => {
        if (strength > 90) {
            // Sweet spot hit!
            setIsLocked(true);
            setStrength(100);
            controls.start({
                scale: [1, 1.05, 1],
                transition: { duration: 0.3 }
            });
            setTimeout(onComplete, 800); // Delay to appreciate the view
        } else {
            // Snap back if not close enough
            setStrength(0);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6">
            <motion.div
                animate={controls}
                className="relative aspect-video rounded-xl overflow-hidden shadow-2xl border border-gray-200"
            >
                {/* Base Image (Unbalanced) */}
                <img
                    src={unbalancedImage}
                    alt="Original"
                    className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Fixed Image (Overlay) - Crossfade */}
                <motion.div
                    className="absolute inset-0 w-full h-full"
                    style={{ opacity: strength / 100 }}
                >
                    <img
                        src={fixedImage}
                        alt="Fixed"
                        className="w-full h-full object-cover"
                    />
                </motion.div>

                {/* "Director Mode" Overlay Logic - shows grid/guides when analyzing? Optional. */}

                {/* Status Indicator */}
                <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-white text-xs font-medium uppercase tracking-wider flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isLocked ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
                    {isLocked ? 'Harmony Restored' : 'Directing...'}
                </div>
            </motion.div>

            {/* Tactile Slider Control */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 space-y-4">
                <div className="flex justify-between items-center text-sm font-medium text-gray-500 uppercase tracking-widest">
                    <span>Clashing</span>
                    <span>Harmonious</span>
                </div>

                <div className="relative h-12 flex items-center">
                    {/* Track */}
                    <div className="absolute inset-x-0 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-amber-200 to-green-400 transition-all duration-75"
                            style={{ width: `${strength}%` }}
                        />
                    </div>

                    {/* Draggable Input */}
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={strength}
                        onChange={handleSliderChange}
                        onMouseUp={handleRelease}
                        onTouchEnd={handleRelease}
                        disabled={isLocked}
                        className="absolute inset-0 w-full opacity-0 cursor-ew-resize z-20"
                    />

                    {/* Custom Handle Visual */}
                    <motion.div
                        className="absolute h-8 w-8 bg-white border-2 border-gray-900 rounded-full shadow-lg flex items-center justify-center z-10 pointer-events-none"
                        style={{ left: `calc(${strength}% - 16px)` }}
                        animate={{ scale: isLocked ? 1.2 : 1 }}
                    >
                        <Sliders className="w-4 h-4 text-gray-900" />
                    </motion.div>
                </div>

                <p className="text-center text-xs text-gray-400">
                    Drag the slider to adjust the material harmony. Release when it feels right.
                </p>
            </div>
        </div>
    );
};
