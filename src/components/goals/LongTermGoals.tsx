import React, { useState } from 'react';
import { Compass, Plus, Calendar, Edit3, Trash2, Quote, Award, Sparkles, CheckCircle2 } from 'lucide-react';
import { LongTermGoal } from '../../types';
import { useGoals } from '../../context/GoalContext';
import { GoalModal } from './GoalModal';

export const LongTermGoals: React.FC = () => {
  const { longGoals, deleteLongGoal, toggleLongGoalMilestone } = useGoals();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<LongTermGoal | null>(null);

  return (
    <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white flex items-center space-x-2">
            <Compass className="w-5 h-5 text-amber-500" />
            <span>Long-Term Visions & Strategic Roadmap</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Macro life & career trajectories defining your long-term legacy.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingGoal(null);
            setIsModalOpen(true);
          }}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-md shadow-amber-500/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Long Vision</span>
        </button>
      </div>

      {/* List of Vision Cards */}
      {longGoals.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {longGoals.map(goal => {
            const completedCount = goal.milestones.filter(m => m.completed).length;
            const totalCount = goal.milestones.length;
            const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            return (
              <div
                key={goal.id}
                className="glass-card p-6 border-l-4 border-l-amber-500 hover:border-r-amber-500/30 transition-all duration-300 relative group"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  
                  {/* Left Column: Vision & Quote */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center space-x-1">
                        <Award className="w-3 h-3" />
                        <span>Major Vision</span>
                      </span>
                      <span className="text-xs font-medium text-slate-400">Category: {goal.category}</span>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                      {goal.vision}
                    </h4>

                    {/* Motivation Quote Box */}
                    {goal.motivationQuote && (
                      <div className="p-3.5 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 italic flex items-start space-x-2">
                        <Quote className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>"{goal.motivationQuote}"</span>
                      </div>
                    )}

                    <div className="flex items-center space-x-3 text-xs text-slate-400 pt-1">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        <span>Target: {goal.targetDate}</span>
                      </span>
                      <span>•</span>
                      <span>Overall Progress: {pct}%</span>
                    </div>
                  </div>

                  {/* Right Column: Roadmap Milestones */}
                  <div className="w-full lg:w-80 glass-panel p-4 rounded-2xl border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span>Roadmap Milestones</span>
                      <span className="text-amber-500">{completedCount}/{totalCount}</span>
                    </div>

                    <div className="space-y-2">
                      {goal.milestones.map(m => (
                        <label
                          key={m.id}
                          className="flex items-start space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer hover:text-amber-500 transition"
                        >
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={() => toggleLongGoalMilestone(goal.id, m.id)}
                            className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-amber-500 focus:ring-amber-500 cursor-pointer"
                          />
                          <span className={m.completed ? 'line-through text-slate-400' : ''}>
                            {m.title}
                          </span>
                        </label>
                      ))}
                    </div>

                    {/* Progress Fill */}
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                </div>

                {/* Edit & Delete Quick Actions */}
                <div className="absolute top-4 right-4 flex items-center space-x-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditingGoal(goal);
                      setIsModalOpen(true);
                    }}
                    className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition"
                    title="Edit Goal"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteLongGoal(goal.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                    title="Delete Goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-8 text-center text-xs text-slate-400">
          No long-term visions added yet. Click "Add Long Vision" to set macro aspirations.
        </div>
      )}

      {/* Goal Modal */}
      {isModalOpen && (
        <GoalModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          goalType="long"
          goalToEdit={editingGoal}
        />
      )}

    </div>
  );
};
