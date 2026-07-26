import React, { useState, useEffect } from 'react';
import { FileText, Save, Check } from 'lucide-react';
import { getStorageData, setStorageData, STORAGE_KEYS } from '../../utils/storage';
import { INITIAL_QUICK_NOTES } from '../../utils/sampleData';

export const QuickNotes: React.FC = () => {
  const [notes, setNotes] = useState<string>(() => {
    return getStorageData(STORAGE_KEYS.NOTES, '');
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStorageData(STORAGE_KEYS.NOTES, notes);
    setSaved(true);
    const timeout = setTimeout(() => setSaved(false), 1500);
    return () => clearTimeout(timeout);
  }, [notes]);

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-emerald-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Quick Notes & Scratchpad
          </h2>
        </div>

        <div className="flex items-center space-x-1.5 text-xs text-slate-400">
          {saved ? (
            <span className="text-emerald-500 font-semibold flex items-center space-x-1">
              <Check className="w-3.5 h-3.5" />
              <span>Saved</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1">
              <Save className="w-3.5 h-3.5" />
              <span>Auto-saving...</span>
            </span>
          )}
        </div>
      </div>

      <textarea
        rows={12}
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Type any quick thoughts, markdown snippets, or ideas here..."
        className="w-full p-4 text-xs sm:text-sm font-mono bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-slate-900 dark:text-slate-100 leading-relaxed shadow-inner"
      />
    </div>
  );
};
