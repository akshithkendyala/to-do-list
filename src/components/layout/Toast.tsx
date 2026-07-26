import React from 'react';
import { Undo2, X, AlertCircle } from 'lucide-react';
import { Task } from '../../types';

interface ToastProps {
  deletedTask: Task | null;
  onUndo: () => void;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ deletedTask, onUndo, onClose }) => {
  if (!deletedTask) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up flex items-center space-x-3 bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700">
      <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
      <div className="text-xs sm:text-sm">
        <span>Task deleted: </span>
        <span className="font-semibold text-slate-200">"{deletedTask.title}"</span>
      </div>
      <button
        onClick={onUndo}
        className="flex items-center space-x-1 px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition active:scale-95 shadow-sm"
      >
        <Undo2 className="w-3.5 h-3.5" />
        <span>Undo</span>
      </button>
      <button
        onClick={onClose}
        className="p-1 text-slate-400 hover:text-white rounded-lg transition"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
