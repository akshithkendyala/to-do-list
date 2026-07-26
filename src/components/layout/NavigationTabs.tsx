import React from 'react';
import { 
  LayoutDashboard, 
  Target, 
  BarChart3, 
  Calendar as CalendarIcon, 
  FileText,
  Plus
} from 'lucide-react';
import { ActiveTab } from '../../types';

interface NavigationTabsProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenAddTaskModal: () => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  setActiveTab,
  onOpenAddTaskModal
}) => {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'goals', label: 'Goal Tracking', icon: <Target className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics & Heatmap', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'calendar', label: 'Calendar View', icon: <CalendarIcon className="w-4 h-4" /> },
    { id: 'notes', label: 'Notes & Reflections', icon: <FileText className="w-4 h-4" /> }
  ];

  return (
    <div className="w-full bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 px-4 sm:px-8 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
        
        {/* Navigation Tab Pills */}
        <nav className="flex items-center space-x-1.5 min-w-max">
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Add Task Button */}
        <button
          onClick={onOpenAddTaskModal}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-emerald-500/20 active:scale-95 transition min-w-max"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>

      </div>
    </div>
  );
};
