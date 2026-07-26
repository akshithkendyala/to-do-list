import React, { useState } from 'react';
import { Award, Info, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import { calculateSuccessScore } from '../../utils/scoreCalculator';
import { useTasks } from '../../context/TaskContext';
import { useGoals } from '../../context/GoalContext';
import { INITIAL_STREAK } from '../../utils/sampleData';

export const SuccessScoreGauge: React.FC = () => {
  const { tasks } = useTasks();
  const { shortGoals, longGoals } = useGoals();
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);

  const breakdown = calculateSuccessScore(tasks, shortGoals, longGoals, INITIAL_STREAK.currentStreak);
  const score = breakdown.score;

  // SVG Gauge calculations
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getRating = (s: number) => {
    if (s >= 90) return { label: 'Unstoppable Elite', color: 'text-emerald-500' };
    if (s >= 75) return { label: 'High Velocity', color: 'text-teal-500' };
    if (s >= 60) return { label: 'Steady Focus', color: 'text-indigo-500' };
    return { label: 'Building Momentum', color: 'text-amber-500' };
  };

  const rating = getRating(score);

  return (
    <div className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
      
      {/* Left: Gauge SVG Visual */}
      <div className="relative flex items-center justify-center shrink-0">
        <svg className="w-44 h-44 transform -rotate-90">
          {/* Track Circle */}
          <circle
            cx="88"
            cy="88"
            r={radius}
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="12"
            fill="transparent"
          />
          {/* Progress Circle */}
          <circle
            cx="88"
            cy="88"
            r={radius}
            className="stroke-emerald-500 transition-all duration-1000 ease-out"
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        {/* Inner Counter */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
            {score}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            / 100 SCORE
          </span>
        </div>
      </div>

      {/* Center: Rating & Metrics */}
      <div className="flex-1 space-y-2 text-center md:text-left">
        <div className="flex items-center justify-center md:justify-start space-x-2">
          <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
          <span className={`text-lg font-bold font-display ${rating.color}`}>
            {rating.label}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
          Calculated continuously using task completion ratio, priority weighting, active goal milestone progression, and daily streak consistency.
        </p>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-2">
          <div className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tasks: <span className="text-emerald-500 font-bold">+{breakdown.tasksCompletedPoints}</span>
          </div>
          <div className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Priority Bonus: <span className="text-indigo-500 font-bold">+{breakdown.priorityBonus}</span>
          </div>
          <div className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Goals: <span className="text-teal-500 font-bold">+{breakdown.goalProgressPoints}</span>
          </div>
          <div className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Streak Bonus: <span className="text-amber-500 font-bold">+{breakdown.streakBonus}</span>
          </div>
        </div>
      </div>

      {/* Right: Breakdown Info Modal Button */}
      <button
        onClick={() => setShowBreakdownModal(true)}
        className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition shrink-0"
      >
        <Info className="w-4 h-4 text-emerald-500" />
        <span>Score Breakdown</span>
      </button>

      {/* Modal */}
      {showBreakdownModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="glass-modal rounded-3xl p-6 max-w-md w-full border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span>Success Score Algorithm</span>
              </h3>
              <button
                onClick={() => setShowBreakdownModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-800/60">
                <span className="text-slate-300">Daily Task Completion (Max 50 pts)</span>
                <span className="font-bold text-emerald-400">{breakdown.tasksCompletedPoints} / 50</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-800/60">
                <span className="text-slate-300">Priority Weighting Bonus (Max 20 pts)</span>
                <span className="font-bold text-indigo-400">{breakdown.priorityBonus} / 20</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-800/60">
                <span className="text-slate-300">Short/Long Goal Progress (Max 20 pts)</span>
                <span className="font-bold text-teal-400">{breakdown.goalProgressPoints} / 20</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-xl bg-slate-800/60">
                <span className="text-slate-300">Daily Streak Multiplier (Max 10 pts)</span>
                <span className="font-bold text-amber-400">{breakdown.streakBonus} / 10</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-sm font-bold">
              <span className="text-white">Total Dynamic Score</span>
              <span className="text-emerald-400 text-lg">{score} / 100</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
