import React from 'react';
import { Flame, Award, Zap, Star } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { useGoals } from '../../context/GoalContext';

export const StreakBadges: React.FC = () => {
  const { tasks } = useTasks();
  const { shortGoals, longGoals } = useGoals();

  const completedTasksCount = tasks.filter(t => t.completed).length;
  
  let completedGoalMilestones = 0;
  shortGoals.forEach(g => g.milestones.forEach(m => { if (m.completed) completedGoalMilestones++; }));
  longGoals.forEach(g => g.milestones.forEach(m => { if (m.completed) completedGoalMilestones++; }));

  const currentStreak = completedTasksCount > 0 ? 1 : 0;
  const longestStreak = completedTasksCount > 0 ? 1 : 0;

  const badges = [
    {
      id: 'badge-1',
      title: 'First Step Pioneer',
      description: 'Complete your first daily focus task',
      icon: <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />,
      unlocked: completedTasksCount >= 1,
      color: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
    },
    {
      id: 'badge-2',
      title: 'Goal Crusher',
      description: 'Achieve short or long term goal milestones',
      icon: <Award className="w-5 h-5 text-emerald-500" />,
      unlocked: completedGoalMilestones >= 1,
      color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    },
    {
      id: 'badge-3',
      title: 'Focus Master',
      description: 'Complete 3+ daily tasks in a single day',
      icon: <Zap className="w-5 h-5 text-indigo-500" />,
      unlocked: completedTasksCount >= 3,
      color: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
    },
    {
      id: 'badge-4',
      title: 'Unstoppable Streak',
      description: 'Maintain consistency and unlock peak performance',
      icon: <Star className="w-5 h-5 text-purple-500 fill-purple-500" />,
      unlocked: completedTasksCount >= 5,
      color: 'border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400'
    }
  ];

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Flame className="w-5 h-5 text-amber-500 animate-bounce" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Streak & Achievement Trophies
          </h3>
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Current Streak: <span className="text-amber-500 font-bold">{currentStreak} Days</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {badges.map(b => (
          <div
            key={b.id}
            className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col items-start justify-between space-y-2 ${
              b.unlocked ? b.color : 'bg-slate-100/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-50'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 shadow-sm">
                {b.icon}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {b.unlocked ? 'Unlocked' : 'Locked'}
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold font-display">{b.title}</h4>
              <p className="text-[11px] opacity-80 mt-0.5">{b.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
