import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, CheckCircle2 } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { useGoals } from '../../context/GoalContext';

export const CalendarView: React.FC = () => {
  const { tasks } = useTasks();
  const { shortGoals, longGoals } = useGoals();
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const calendarCells = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  return (
    <div className="glass-card p-6 space-y-6">
      
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <CalendarIcon className="w-5 h-5 text-emerald-500" />
          <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
            {monthNames[month]} {year}
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold text-xs border border-emerald-500/20"
          >
            Today
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">
        <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
      </div>

      {/* Month Days Grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarCells.map((dayNum, index) => {
          if (dayNum === null) {
            return <div key={`empty-${index}`} className="h-24 rounded-2xl bg-slate-100/30 dark:bg-slate-900/20" />;
          }

          const isToday = dayNum === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();

          return (
            <div
              key={dayNum}
              className={`h-24 p-2 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                isToday
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-400 font-bold ring-2 ring-emerald-500/30'
                  : 'bg-white/50 dark:bg-slate-900/50 border-slate-200/60 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs">{dayNum}</span>
                {isToday && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
              </div>

              {/* Sample Task Marker */}
              <div className="space-y-1 overflow-hidden">
                {dayNum % 3 === 0 && (
                  <div className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 truncate">
                    • Focus Session
                  </div>
                )}
                {dayNum % 5 === 0 && (
                  <div className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 truncate">
                    • Goal Milestone
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
