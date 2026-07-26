import React, { useState } from 'react';
import { Target, Plus, CheckCircle2, Calendar, Edit3, Trash2, Tag, Flag } from 'lucide-react';
import { ShortTermGoal } from '../../types';
import { useGoals } from '../../context/GoalContext';
import { GoalModal } from './GoalModal';

export const ShortTermGoals: React.FC = () => {
  const { shortGoals, deleteShortGoal, toggleShortGoalMilestone } = useGoals();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<ShortTermGoal | null>(null);

  const statusColors: Record<string, string> = {
    'Completed': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    'On Track': 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    'In Progress': 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    'At Risk': 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    'Not Started': 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20'
  };

  return (
    <div className="space-y-4">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white flex items-center space-x-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <span>Short-Term Goals (1 - 3 Months)</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Key tactical milestones driving your quarterly growth.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingGoal(null);
            setIsModalOpen(true);
          }}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold shadow-md shadow-emerald-500/20 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Short Goal</span>
        </button>
      </div>

      {/* Grid of Goal Cards */}
      {shortGoals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shortGoals.map(goal => {
            const completedMilestones = goal.milestones.filter(m => m.completed).length;
            const totalMilestones = goal.milestones.length;
            const pct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

            return (
              <div
                key={goal.id}
                className="glass-card p-5 flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition-all duration-300 relative group"
              >
                <div>
                  
                  {/* Top Badge & Status */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center space-x-1">
                      <Tag className="w-3 h-3 text-emerald-500" />
                      <span>{goal.category}</span>
                    </span>

                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${statusColors[goal.status] || statusColors['In Progress']}`}>
                      {goal.status}
                    </span>
                  </div>

                  {/* Goal Title & Description */}
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    {goal.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                    {goal.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Milestones Done</span>
                      <span className="text-emerald-500 font-bold">{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Milestones Checklist */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                      Milestones ({completedMilestones}/{totalMilestones})
                    </span>
                    <div className="space-y-1.5">
                      {goal.milestones.map(m => (
                        <label
                          key={m.id}
                          className="flex items-center space-x-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer hover:text-emerald-500 transition"
                        >
                          <input
                            type="checkbox"
                            checked={m.completed}
                            onChange={() => toggleShortGoalMilestone(goal.id, m.id)}
                            className="w-3.5 h-3.5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                          />
                          <span className={m.completed ? 'line-through text-slate-400' : ''}>
                            {m.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Footer Meta & Quick Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">
                  <div className="flex items-center space-x-1 text-slate-500 dark:text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Target: {goal.deadline}</span>
                  </div>

                  <div className="flex items-center space-x-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => {
                        setEditingGoal(goal);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition"
                      title="Edit Goal"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteShortGoal(goal.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                      title="Delete Goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-8 text-center text-xs text-slate-400">
          No short-term goals added yet. Click "Add Short Goal" above to create one.
        </div>
      )}

      {/* Goal Modal */}
      {isModalOpen && (
        <GoalModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          goalType="short"
          goalToEdit={editingGoal}
        />
      )}

    </div>
  );
};
