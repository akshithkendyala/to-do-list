import React from 'react';
import { X, Download, Upload, RotateCcw, ShieldCheck, Database } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';
import { getStorageData, setStorageData, STORAGE_KEYS } from '../../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { clearAllData } = useTasks();

  if (!isOpen) return null;

  const handleExportData = () => {
    const backupData = {
      tasks: getStorageData(STORAGE_KEYS.TASKS, []),
      shortGoals: getStorageData(STORAGE_KEYS.SHORT_GOALS, []),
      longGoals: getStorageData(STORAGE_KEYS.LONG_GOALS, []),
      reflections: getStorageData(STORAGE_KEYS.REFLECTIONS, {}),
      notes: getStorageData(STORAGE_KEYS.NOTES, ''),
      exportedAt: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `velocity_pulse_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all tasks, goals, notes, and reflections?")) {
      clearAllData();
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in text-white">
      <div className="relative w-full max-w-md glass-modal rounded-3xl p-6 border border-slate-800 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-bold font-display">
              Settings & Data Backup
            </h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="space-y-3">
          
          {/* Export JSON */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold">Export JSON Backup</h4>
              <p className="text-[11px] text-slate-400">Download local tasks, goals & reflections</p>
            </div>
            <button
              onClick={handleExportData}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-500/20 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>

          {/* Clear All Data */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-rose-400">Clear All App Data</h4>
              <p className="text-[11px] text-slate-400">Wipe all tasks, goals & start completely fresh</p>
            </div>
            <button
              onClick={handleClearAll}
              className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold flex items-center space-x-1.5 border border-rose-500/30 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear All</span>
            </button>
          </div>

        </div>

        <div className="pt-2 text-center text-[10px] text-slate-500">
          VelocityPulse v1.0 • Client-side local persistence active
        </div>

      </div>
    </div>
  );
};
