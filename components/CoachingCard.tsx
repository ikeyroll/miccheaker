import React from 'react';
import { CheckCircleIcon, ExclamationCircleIcon, LightBulbIcon } from '@heroicons/react/24/solid';
import { CoachingAnalysis } from '../types';

interface CoachingCardProps {
  analysis: CoachingAnalysis;
  score: number;
}

export const CoachingCard: React.FC<CoachingCardProps> = ({ analysis, score }) => {
  return (
    <div className="space-y-6">
      {/* Score Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div>
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Overall Score</h3>
            <p className="text-slate-400 text-xs mt-1">AI calculated based on engagement & closing techniques</p>
        </div>
        <div className="flex items-center gap-3">
             <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="4"
                    />
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke={score > 75 ? "#22c55e" : score > 50 ? "#eab308" : "#ef4444"}
                        strokeWidth="4"
                        strokeDasharray={`${score}, 100`}
                    />
                </svg>
                <span className="absolute text-xl font-bold text-slate-800">{score}</span>
             </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Wins */}
        <div className="bg-green-50 p-6 rounded-xl border border-green-100">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircleIcon className="w-6 h-6 text-green-600" />
            <h3 className="font-bold text-green-900">What Went Well</h3>
          </div>
          <ul className="space-y-3">
            {analysis.strengths.map((point, i) => (
              <li key={i} className="flex gap-3 text-sm text-green-800">
                <span className="bg-green-200 text-green-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Missed Opps */}
        <div className="bg-amber-50 p-6 rounded-xl border border-amber-100">
          <div className="flex items-center gap-2 mb-4">
            <ExclamationCircleIcon className="w-6 h-6 text-amber-600" />
            <h3 className="font-bold text-amber-900">Missed Opportunities</h3>
          </div>
          <ul className="space-y-3">
            {analysis.missedOpportunities.map((point, i) => (
              <li key={i} className="flex gap-3 text-sm text-amber-900">
                 <span className="bg-amber-200 text-amber-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
