import React from 'react';
import { 
  CheckCircle2, 
  Flame, 
  Search, 
  Timer, 
  Volume2, 
  VolumeX, 
  Moon, 
  Sun, 
  Settings,
  Sparkles,
  Command
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { usePomodoro } from '../../context/PomodoroContext';
import { useTasks } from '../../context/TaskContext';

interface HeaderProps {
  onOpenCommandPalette: () => void;
  onOpenShortcuts: () => void;
  onOpenSettings: () => void;
  successScore: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCommandPalette,
  onOpenShortcuts,
  onOpenSettings,
  successScore
}) => {
  const { isDarkMode, toggleDarkMode, soundEnabled, toggleSound } = useTheme();
  const { openFocusOverlay } = usePomodoro();
  const { tasks } = useTasks();

  const completedCount = tasks.filter(t => t.completed).length;

  const today = new Date();
  const dateFormatted = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'short', 
    day: 'numeric' 
  });

  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left: Brand Logo & Greeting */}
        <div className="flex items-center space-x-4">
          <div className="relative group flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-indigo-600 text-white shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-6 h-6 animate-pulse-subtle" />
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white dark:border-slate-900" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold font-display tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-600 dark:from-white dark:via-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                Velocity<span className="text-emerald-500 dark:text-emerald-400">Pulse</span>
              </h1>
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                PRO
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {greeting}, Architect • <span className="text-slate-700 dark:text-slate-300">{dateFormatted}</span>
            </p>
          </div>
        </div>

        {/* Center: Command Palette Trigger Button */}
        <button
          onClick={onOpenCommandPalette}
          className="flex-1 max-w-md hidden md:flex items-center justify-between px-3.5 py-2 text-sm text-slate-400 dark:text-slate-500 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl transition-all shadow-inner"
        >
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-slate-400" />
            <span>Search tasks, goals, categories...</span>
          </div>
          <div className="flex items-center space-x-1 text-xs font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 shadow-xs text-slate-400">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </button>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center justify-between md:justify-end space-x-2.5">

          {/* Mobile Search Button */}
          <button
            onClick={onOpenCommandPalette}
            className="md:hidden p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title="Search (Ctrl+K)"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Streak Badge */}
          <div 
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold shadow-xs cursor-pointer hover:scale-105 transition"
            title="Current Productivity Streak"
          >
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-bounce" />
            <span>{completedCount > 0 ? 1 : 0} Days</span>
          </div>

          {/* Score Badge */}
          <div 
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold shadow-xs"
            title="Daily Success Score"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{successScore}/100</span>
          </div>

          {/* Focus Mode Button */}
          <button
            onClick={openFocusOverlay}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 active:scale-95 transition"
            title="Start Pomodoro Focus Mode"
          >
            <Timer className="w-4 h-4" />
            <span className="hidden sm:inline">Focus Mode</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title={soundEnabled ? 'Disable Audio Feedback' : 'Enable Audio Feedback'}
          >
            {soundEnabled ? <Volume2 className="w-4.5 h-4.5 text-emerald-500" /> : <VolumeX className="w-4.5 h-4.5 text-slate-400" />}
          </button>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5 text-slate-600" />}
          </button>

          {/* Settings Modal Toggle */}
          <button
            onClick={onOpenSettings}
            className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title="Settings & Data Management"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>

          {/* Profile Avatar */}
          <div className="relative cursor-pointer hover:scale-105 transition">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-md">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold">
                AK
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
          </div>

        </div>
      </div>
    </header>
  );
};
