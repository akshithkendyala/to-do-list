import React, { useState, useEffect } from 'react';
import { BookOpen, Smile, Frown, Meh, Sparkles, Check } from 'lucide-react';
import { DailyReflection as DailyReflectionType } from '../../types';
import { getStorageData, setStorageData, STORAGE_KEYS } from '../../utils/storage';
import { INITIAL_REFLECTION } from '../../utils/sampleData';

export const DailyReflectionComponent: React.FC = () => {
  const [reflection, setReflection] = useState<DailyReflectionType>(() => {
    return getStorageData(STORAGE_KEYS.REFLECTIONS, {
      date: new Date().toISOString().split('T')[0],
      productivityHours: 0,
      reflectionNotes: '',
      mood: 'productive'
    });
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStorageData(STORAGE_KEYS.REFLECTIONS, reflection);
    setSaved(true);
    const t = setTimeout(() => setSaved(false), 1500);
    return () => clearTimeout(t);
  }, [reflection]);

  const moods: { id: DailyReflectionType['mood']; label: string; icon: string }[] = [
    { id: 'great', label: 'Unstoppable', icon: '🚀' },
    { id: 'productive', label: 'Productive', icon: '⚡' },
    { id: 'neutral', label: 'Steady', icon: '⚖️' },
    { id: 'tired', label: 'Tired', icon: '🔋' },
    { id: 'off', label: 'Off Day', icon: '🌧️' }
  ];

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-indigo-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Daily Summary & Reflection Journal
          </h2>
        </div>

        {saved && (
          <span className="text-xs text-emerald-500 font-semibold flex items-center space-x-1">
            <Check className="w-3.5 h-3.5" />
            <span>Saved</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Mood Tracker */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            How was your focus energy today?
          </label>
          <div className="flex flex-wrap gap-2">
            {moods.map(m => (
              <button
                key={m.id}
                onClick={() => setReflection(prev => ({ ...prev, mood: m.id }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition ${
                  reflection.mood === m.id
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Productive Hours */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
            Productive Hours Logged
          </label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={reflection.productivityHours}
            onChange={e => setReflection(prev => ({ ...prev, productivityHours: parseFloat(e.target.value) || 0 }))}
            className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Reflection Journal Text Area */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
          Evening Reflection Notes & Key Wins
        </label>
        <textarea
          rows={4}
          value={reflection.reflectionNotes}
          onChange={e => setReflection(prev => ({ ...prev, reflectionNotes: e.target.value }))}
          placeholder="What went exceptionally well today? What can be optimized tomorrow?"
          className="w-full p-3.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
        />
      </div>
    </div>
  );
};
