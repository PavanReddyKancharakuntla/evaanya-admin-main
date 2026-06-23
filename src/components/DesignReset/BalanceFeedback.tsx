import React from 'react';


interface BalanceFeedbackProps {
    score: number;
    label: string;
    text: string;
    minimal?: boolean;
}

export const BalanceFeedback: React.FC<BalanceFeedbackProps> = ({ score, label, text, minimal = false }) => {
    return (
        <div className="flex flex-col items-center space-y-3">
            {!minimal && (
                <div className="w-20 h-20 rounded-full border-4 border-gray-900 flex items-center justify-center mb-2">
                    <span className="text-2xl font-light text-gray-900">{score}</span>
                </div>
            )}

            <h3 className="text-lg font-medium text-gray-900">{label}</h3>
            <p className="text-gray-500 text-center max-w-sm">{text}</p>
        </div>
    );
};
