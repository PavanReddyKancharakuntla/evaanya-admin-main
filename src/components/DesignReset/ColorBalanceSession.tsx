import React, { useState } from 'react';
import { FINISH_BOARDS } from './data';
import type { FinishBoard } from './data';
import { SwipeCard } from './SwipeCard';
import { AdjustmentSlider } from './AdjustmentSlider';
import { motion, AnimatePresence } from 'framer-motion';
import { Sliders, AlertTriangle, Award, Star, Flame, Trophy } from 'lucide-react';

interface ColorBalanceSessionProps {
    onComplete: () => void;
}

type ScreenState = 'menu' | 'intro' | 'playing' | 'summary';
type ChallengeType = 'SWIPE' | 'FIX';

interface Challenge {
    type: ChallengeType;
    board: FinishBoard;
    targetScore?: number; // For Swipe mode: threshold to approve
}

// --- Director Seal Animation ---
const DirectorSeal = ({ show }: { show: boolean }) => (
    <AnimatePresence>
        {show && (
            <motion.div
                initial={{ scale: 2, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: -6 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
            >
                <div className="w-56 h-56 rounded-full border-4 border-gray-900 bg-gray-900/95 backdrop-blur-sm text-white flex flex-col items-center justify-center shadow-2xl skew-x-6">
                    <Award className="w-20 h-20 mb-2 text-amber-400" />
                    <span className="text-sm font-bold uppercase tracking-widest text-gray-300">Director</span>
                    <span className="text-3xl font-serif italic text-white">Approved</span>
                </div>
            </motion.div>
        )}
    </AnimatePresence>
);

export const ColorBalanceSession: React.FC<ColorBalanceSessionProps> = ({ onComplete }) => {
    const [screen, setScreen] = useState<ScreenState>('menu');
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0); // Director Trust Points
    const [streak, setStreak] = useState(0);
    const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

    // Visual States
    const [showSeal, setShowSeal] = useState(false);
    const [showFire, setShowFire] = useState(false);

    // Generate Challenges on Start
    const generateDailySet = () => {
        // Logic for "The Daily Drop" - mix of A and B
        // For now, randomization:
        const set: Challenge[] = [];

        // 1. Mode A Challenge (Swipe) - Pick a "Good" board
        const goodBoards = FINISH_BOARDS.filter(b => b.balanceScore > 85 && !b.id.startsWith('b_err'));
        if (goodBoards.length > 0) {
            set.push({ type: 'SWIPE', board: goodBoards[Math.floor(Math.random() * goodBoards.length)] });
        }

        // 2. Mode B Challenge (Fix)
        const badBoards = FINISH_BOARDS.filter(b => b.id.startsWith('b_err'));
        if (badBoards.length > 0) {
            set.push({ type: 'FIX', board: badBoards[Math.floor(Math.random() * badBoards.length)] });
        }

        // 3. Random Last Challenge
        if (Math.random() > 0.5 && goodBoards.length > 0) {
            set.push({ type: 'SWIPE', board: goodBoards[Math.floor(Math.random() * goodBoards.length)] });
        } else if (badBoards.length > 0) {
            set.push({ type: 'FIX', board: badBoards[Math.floor(Math.random() * badBoards.length)] });
        }

        setChallenges(set);
        setCurrentIndex(0);
        setScore(0);
        setStreak(0);
        setScreen('intro');
    };

    const handleNextChallenge = () => {
        if (currentIndex < challenges.length - 1) {
            setFeedbackMessage(null);
            setCurrentIndex(prev => prev + 1);
        } else {
            // End of Set
            setScreen('summary');
        }
    };

    const triggerSuccess = () => {
        setStreak(prev => prev + 1);
        setScore(prev => prev + 100);

        // Visuals
        setShowSeal(true);
        setTimeout(() => setShowSeal(false), 2000);

        if (streak + 1 >= 3) {
            setShowFire(true);
            setTimeout(() => setShowFire(false), 3000);
        }
    };

    const handleSwipe = (direction: 'left' | 'right') => {
        const currentBoard = challenges[currentIndex].board;
        const isGood = currentBoard.balanceScore > 80;

        // Logic: Right = Approve (Expect Good), Left = Reject (Expect Bad)
        const correct = (direction === 'right' && isGood) || (direction === 'left' && !isGood);

        if (correct) {
            triggerSuccess();
            setFeedbackMessage("Nice eye! That was a balanced choice.");
        } else {
            setStreak(0);
            setFeedbackMessage(isGood ? "Missed opportunity. That was actually a solid palette." : "Careful. That palette had underlying tension.");
        }

        // Delay to show feedback then move next
        setTimeout(handleNextChallenge, 1500);
    };

    const handleFixComplete = () => {
        // Mode B Slider completion counts as success if they hit the sweet spot (which the component enforces)
        triggerSuccess();
        setFeedbackMessage("Harmony Restored. Excellent correction.");
        setTimeout(handleNextChallenge, 2000); // Longer delay to admire fixed room
    };

    // --- Renders ---

    if (screen === 'menu') {
        return (
            <div className="w-full max-w-4xl mx-auto px-6 h-full flex flex-col justify-center items-center text-center space-y-8">
                <div className="space-y-4">
                    <h2 className="text-4xl font-light text-gray-900 tracking-tight">Studio Director</h2>
                    <p className="text-gray-500 max-w-lg mx-auto leading-relaxed">
                        Your daily calibration session is ready. Complete 3 rapid-fire challenges to earn Trust Points and unlock the Penthouse Collection.
                    </p>
                </div>

                <div className="p-8 bg-gray-50 rounded-2xl border border-gray-100 max-w-md w-full">
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-sm font-bold uppercase text-gray-400 tracking-widest">Today's Set</span>
                        <span className="text-xs bg-gray-900 text-white px-2 py-1 rounded">3 Tasks</span>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><Sliders className="w-5 h-5" /></div>
                            <div>
                                <p className="font-medium text-gray-900">Visual Swipe</p>
                                <p className="text-xs text-gray-500">Rapid aesthetic judgment</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600"><AlertTriangle className="w-5 h-5" /></div>
                            <div>
                                <p className="font-medium text-gray-900">Imbalance Fix</p>
                                <p className="text-xs text-gray-500">Tactile harmony correction</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600"><Star className="w-5 h-5" /></div>
                            <div>
                                <p className="font-medium text-gray-900">Director's Choice</p>
                                <p className="text-xs text-gray-500">Random high-tier challenge</p>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={generateDailySet}
                    className="px-12 py-4 bg-gray-900 text-white text-lg font-medium rounded-full shadow-xl hover:bg-black hover:scale-105 transition-all"
                >
                    Start Session &rarr;
                </button>
            </div>
        );
    }

    if (screen === 'intro') {
        // Brief transition screen (can be skipped in code, using effectively as 'start')
        // For smoothness, auto-skip to playing
        setTimeout(() => setScreen('playing'), 100);
        return null;
    }

    if (screen === 'summary') {
        const accuracy = Math.round((score / 300) * 100);
        return (
            <div className="w-full max-w-2xl mx-auto px-6 h-full flex flex-col justify-center items-center text-center space-y-8 animate-in fade-in duration-700">
                <div className="flex flex-col items-center">
                    <Trophy className="w-24 h-24 text-amber-400 mb-6 drop-shadow-xl" />
                    <h2 className="text-3xl font-light text-gray-900 mb-2">Session Complete</h2>
                    <p className="text-gray-500">Director Trust Updated</p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Session Score</p>
                        <p className="text-4xl font-light text-gray-900 mt-2">{score}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Accuracy</p>
                        <p className="text-4xl font-light text-gray-900 mt-2">{accuracy}%</p>
                    </div>
                </div>

                {/* The HOOK */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-8 rounded-2xl w-full shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform cursor-not-allowed">
                    <div className="relative z-10 text-left">
                        <div className="flex items-center gap-2 mb-2 text-amber-400 font-bold uppercase tracking-widest text-xs">
                            <LockIcon className="w-3 h-3" /> Locked
                        </div>
                        <h3 className="text-2xl font-serif italic mb-1">The Penthouse Collection</h3>
                        <p className="text-sm text-gray-400 max-w-xs">
                            Achieve a 7-day streak to unlock ultra-luxury materials and rare finishes.
                        </p>
                    </div>
                    <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 skew-x-12 transform translate-x-4" />
                </div>

                <button onClick={onComplete} className="text-gray-500 underline hover:text-gray-900 text-sm">
                    Return to Dashboard
                </button>
            </div>
        );
    }

    // --- GAMEPLAY SCREEN ---
    const currentChallenge = challenges[currentIndex];

    // Safety check to prevent crash if challenges failed to load
    if (!currentChallenge) {
        return null; // Or render a loading spinner / error state
    }

    return (
        <div className="w-full max-w-5xl mx-auto px-6 h-full flex flex-col justify-center relative">
            <DirectorSeal show={showSeal} />

            {/* Header: Progress & Streak */}
            <div className="absolute top-0 inset-x-0 flex justify-between items-center px-4 py-4">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        Challenge {currentIndex + 1} / {challenges.length}
                    </span>
                </div>

                <div className={`
                    flex items - center gap - 2 px - 4 py - 2 rounded - full border transition - all duration - 300
                    ${showFire ? 'bg-amber-50 border-amber-500 text-amber-600 shadow-lg scale-110' : 'bg-white border-gray-200 text-gray-600'}
`}>
                    {showFire ? <Flame className="w-4 h-4 animate-bounce" /> : <Award className="w-4 h-4" />}
                    <span className="text-sm font-medium">{streak} Streak</span>
                </div>
            </div>

            {/* Main Game Area */}
            <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md mx-auto relative">

                <AnimatePresence mode="wait">
                    {currentChallenge.type === 'SWIPE' ? (
                        <motion.div
                            key={`swipe - ${currentIndex} `}
                            initial={{ x: 300, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -300, opacity: 0 }}
                            className="w-full"
                        >
                            <SwipeCard
                                board={currentChallenge.board}
                                onSwipe={handleSwipe}
                            />
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`fix - ${currentIndex} `}
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full"
                        >
                            {/* Mode B Logic: We need the 'fixed' image. 
                                     Since we implemented AdjustmentSlider generically, we need to extract the 'best' fix option result image 
                                     from the board data. For now, we assume the highest scoring option is the 'fix'. 
                             */}
                            <AdjustmentSlider
                                unbalancedImage={currentChallenge.board.image}
                                fixedImage={
                                    // Find option with score > 90. Fallback to image itself if fails (safety)
                                    currentChallenge.board.fixOptions?.find(o => o.score > 90)?.resultImage || currentChallenge.board.image
                                }
                                onComplete={handleFixComplete}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Immediate Feedback Message */}
                <AnimatePresence>
                    {feedbackMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="absolute -bottom-20 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-xl text-sm font-medium"
                        >
                            {feedbackMessage}
                        </motion.div>
                    )}
                </AnimatePresence>

            </div>
        </div>
    );
};

// Helper Icon
const LockIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
);
