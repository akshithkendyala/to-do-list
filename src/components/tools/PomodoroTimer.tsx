import React from 'react';
import { X, Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2 } from 'lucide-react';
import { usePomodoro, AmbientSound } from '../../context/PomodoroContext';
import { useTasks } from '../../context/TaskContext';

export const PomodoroTimer: React.FC = () => {
  const {
    mode,
    timeLeft,
    isRunning,
    startTimer,
    pauseTimer,
    resetTimer,
    setMode,
    ambientSound,
    setAmbientSound,
    activeTaskId,
    isFocusOverlayOpen,
    closeFocusOverlay,
    completedSessions
  } = usePomodoro();

  const { tasks, toggleTaskComplete } = useTasks();
  const activeTask = tasks.find(t => t.id === activeTaskId);

  if (!isFocusOverlayOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const totalTime = mode === 'work' ? 25 * 60 : mode === 'shortBreak' ? 5 * 60 : 15 * 60;
  const progressPct = ((totalTime - timeLeft) / totalTime) * 100;

  const ambientOptions: { id: AmbientSound; label: string; icon: string }[] = [
    { id: 'none', label: 'Mute Sound', icon: '🔇' },
    { id: 'rain', label: 'Soft Rain', icon: '🌧️' },
    { id: 'cafe', label: 'Cozy Cafe', icon: '☕' },
    { id: 'forest', label: 'Deep Forest', icon: '🌲' },
    { id: 'whiteNoise', label: 'White Noise', icon: '🌊' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-2xl animate-fade-in text-white">
      <div className="relative w-full max-w-lg glass-modal rounded-3xl p-8 border border-slate-800 shadow-2xl flex flex-col items-center text-center space-y-6">
        
        {/* Top Close Button */}
        <button
          onClick={closeFocusOverlay}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white rounded-xl transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div>
          <span className="px-3 py-1 text-xs font-bold uppercase rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            {mode === 'work' ? '🧠 Deep Focus Session' : '☕ Rest Break'}
          </span>
          <h2 className="text-2xl font-bold font-display mt-2 tracking-tight">
            Pomodoro Focus Mode
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Completed today: <span className="text-emerald-400 font-bold">{completedSessions} Sessions</span>
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center space-x-2 p-1.5 rounded-2xl bg-slate-900 border border-slate-800">
          <button
            onClick={() => setMode('work')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition ${
              mode === 'work' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Work (25m)
          </button>
          <button
            onClick={() => setMode('shortBreak')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition ${
              mode === 'shortBreak' ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Short Break (5m)
          </button>
          <button
            onClick={() => setMode('longBreak')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition ${
              mode === 'longBreak' ? 'bg-purple-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            Long Break (15m)
          </button>
        </div>

        {/* Large Timer Circle */}
        <div className="relative flex items-center justify-center my-4">
          <div className="w-56 h-56 rounded-full border-4 border-slate-800 flex items-center justify-center relative shadow-inner">
            <span className="text-5xl font-extrabold font-mono tracking-wider text-white">
              {formattedTime}
            </span>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center space-x-4">
          <button
            onClick={resetTimer}
            className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={isRunning ? pauseTimer : startTimer}
            className={`px-8 py-3.5 rounded-2xl text-base font-bold flex items-center space-x-2 shadow-lg transition active:scale-95 ${
              isRunning
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/30'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/30'
            }`}
          >
            {isRunning ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
          </button>
        </div>

        {/* Focus Task Banner */}
        {activeTask && (
          <div className="w-full p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-left">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">Current Task Target:</span>
              <p className="text-xs font-semibold text-white">{activeTask.title}</p>
            </div>
            <button
              onClick={() => toggleTaskComplete(activeTask.id)}
              className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition"
              title="Mark Task Completed"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Ambient Sound Selection */}
        <div className="w-full pt-3 border-t border-slate-800">
          <span className="text-xs text-slate-400 block mb-2 font-medium">Ambient Focus Soundscape</span>
          <div className="flex items-center justify-center space-x-2">
            {ambientOptions.map(opt => (
              <button
                key={opt.id}
                onClick={() => setAmbientSound(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1 transition ${
                  ambientSound === opt.id
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                <span>{opt.icon}</span>
                <span className="hidden sm:inline">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
