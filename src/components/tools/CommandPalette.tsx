import React, { useState, useEffect } from 'react';
import { Search, CheckCircle2, Target, X, ArrowRight, CornerDownLeft } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { useGoals } from '../../context/GoalContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: 'dashboard' | 'goals' | 'analytics' | 'calendar' | 'notes') => void;
  onOpenAddTask: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onOpenAddTask
}) => {
  const { tasks, toggleTaskComplete } = useTasks();
  const { shortGoals, longGoals } = useGoals();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredTaskMatches = query.trim()
    ? tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase()) || t.category.toLowerCase().includes(query.toLowerCase()))
    : tasks.slice(0, 4);

  const filteredShortGoalMatches = query.trim()
    ? shortGoals.filter(g => g.title.toLowerCase().includes(query.toLowerCase()))
    : shortGoals.slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl glass-modal rounded-3xl p-4 border border-slate-800 shadow-2xl space-y-4">
        
        {/* Search Header */}
        <div className="relative flex items-center px-4 py-2 border-b border-slate-800">
          <Search className="w-5 h-5 text-emerald-500 mr-3" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command or search tasks & goals..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Shortcuts */}
        <div className="px-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Quick Actions</span>
          <div className="grid grid-cols-2 gap-2 mt-1.5">
            <button
              onClick={() => {
                onOpenAddTask();
                onClose();
              }}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white transition"
            >
              <span>+ Create New Task</span>
              <CornerDownLeft className="w-3.5 h-3.5 text-emerald-500" />
            </button>
            <button
              onClick={() => {
                onSelectTab('goals');
                onClose();
              }}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white transition"
            >
              <span>🎯 Open Goal Tracker</span>
              <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />
            </button>
          </div>
        </div>

        {/* Task Matches */}
        {filteredTaskMatches.length > 0 && (
          <div className="px-4 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Tasks</span>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {filteredTaskMatches.map(t => (
                <div
                  key={t.id}
                  onClick={() => {
                    toggleTaskComplete(t.id);
                    onClose();
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 cursor-pointer border border-slate-800/60 text-xs transition"
                >
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className={`w-4 h-4 ${t.completed ? 'text-emerald-500' : 'text-slate-600'}`} />
                    <span className={t.completed ? 'line-through text-slate-500' : 'text-slate-200 font-medium'}>
                      {t.title}
                    </span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                    {t.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Goal Matches */}
        {filteredShortGoalMatches.length > 0 && (
          <div className="px-4 pb-2 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Goals</span>
            <div className="space-y-1">
              {filteredShortGoalMatches.map(g => (
                <div
                  key={g.id}
                  onClick={() => {
                    onSelectTab('goals');
                    onClose();
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 cursor-pointer border border-slate-800/60 text-xs text-slate-200 transition"
                >
                  <div className="flex items-center space-x-2">
                    <Target className="w-4 h-4 text-emerald-500" />
                    <span>{g.title}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400">{g.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
