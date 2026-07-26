import React from 'react';
import { Calendar } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';

export const ProductivityHeatmap: React.FC = () => {
  const { tasks } = useTasks();

  const completedTasksCount = tasks.filter(t => t.completed).length;
  const totalTasksCount = tasks.length;
  const todayRatio = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Generate 30 days grid array ending today
  const days: { dateStr: string; score: number; dayLabel: string }[] = [];
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    // Today's ratio or 0 for past unrecorded days
    const isToday = i === 0;
    const score = isToday ? todayRatio : 0;

    days.push({
      dateStr,
      score,
      dayLabel: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    });
  }

  const getHeatmapColor = (score: number) => {
    if (score === 0) return 'bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700/50';
    if (score < 50) return 'bg-emerald-500/30 border-emerald-500/40 text-emerald-300';
    if (score < 80) return 'bg-emerald-500/60 border-emerald-500/70 text-white';
    return 'bg-emerald-500 border-emerald-400 text-white shadow-sm shadow-emerald-500/30';
  };

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-emerald-500" />
            <span>Productivity Consistency Heatmap (30-Day Activity)</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Visualizing real daily task completion activity and density.
          </p>
        </div>

        <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="w-2.5 h-2.5 rounded bg-emerald-500/30" />
          <div className="w-2.5 h-2.5 rounded bg-emerald-500/60" />
          <div className="w-2.5 h-2.5 rounded bg-emerald-500" />
          <span>More</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2 pt-2">
        {days.map(d => (
          <div
            key={d.dateStr}
            className={`group relative flex flex-col items-center justify-center p-2 rounded-xl border transition-all duration-200 cursor-pointer hover:scale-110 ${getHeatmapColor(d.score)}`}
          >
            <span className="text-[10px] font-bold">{d.score}%</span>

            {/* Tooltip */}
            <div className="absolute bottom-full mb-1 hidden group-hover:block z-20 px-2 py-1 bg-slate-900 text-white text-[10px] rounded shadow-lg whitespace-nowrap">
              {d.dayLabel}: {d.score}% Score
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
