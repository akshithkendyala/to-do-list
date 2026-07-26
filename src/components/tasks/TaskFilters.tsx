import React from 'react';
import { Search, Filter, CheckCircle2, Clock, Flame } from 'lucide-react';
import { Priority, TaskCategory, FilterOptions } from '../../types';

interface TaskFiltersProps {
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  totalCount: number;
  completedCount: number;
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  filters,
  setFilters,
  totalCount,
  completedCount
}) => {
  const priorities: { id: Priority | 'all'; label: string }[] = [
    { id: 'all', label: 'All Priorities' },
    { id: 'critical', label: 'Critical' },
    { id: 'high', label: 'High' },
    { id: 'medium', label: 'Medium' },
    { id: 'low', label: 'Low' }
  ];

  const categories: TaskCategory[] = ['Work', 'Personal', 'Fitness', 'Learning', 'Focus', 'Design', 'Finance', 'Other'];

  return (
    <div className="flex flex-col gap-3 glass-card p-4 mb-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search daily tasks..."
            value={filters.searchQuery}
            onChange={e => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-slate-900 dark:text-white placeholder-slate-400"
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center space-x-1.5 w-full md:w-auto overflow-x-auto no-scrollbar">
          <button
            onClick={() => setFilters(prev => ({ ...prev, status: 'all' }))}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filters.status === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            All ({totalCount})
          </button>
          <button
            onClick={() => setFilters(prev => ({ ...prev, status: 'pending' }))}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center space-x-1 ${
              filters.status === 'pending'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Pending ({totalCount - completedCount})</span>
          </button>
          <button
            onClick={() => setFilters(prev => ({ ...prev, status: 'completed' }))}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center space-x-1 ${
              filters.status === 'completed'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed ({completedCount})</span>
          </button>
        </div>

      </div>

      {/* Priority & Category Dropdown row */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center space-x-1 text-xs text-slate-400 font-medium mr-1">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        {/* Priority buttons */}
        {priorities.map(p => (
          <button
            key={p.id}
            onClick={() => setFilters(prev => ({ ...prev, priority: p.id }))}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              filters.priority === p.id
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-semibold'
                : 'bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border border-transparent hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}

        {/* Category Select */}
        <select
          value={filters.category}
          onChange={e => setFilters(prev => ({ ...prev, category: e.target.value as TaskCategory | 'all' }))}
          className="ml-auto px-3 py-1 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
