import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Calendar, Target, Quote, Tag } from 'lucide-react';
import { ShortTermGoal, LongTermGoal, GoalStatus, TaskCategory, SubTask, Milestone } from '../../types';
import { useGoals } from '../../context/GoalContext';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalType: 'short' | 'long';
  goalToEdit?: ShortTermGoal | LongTermGoal | null;
}

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  goalType,
  goalToEdit
}) => {
  const { addShortGoal, updateShortGoal, addLongGoal, updateLongGoal } = useGoals();

  const [titleOrVision, setTitleOrVision] = useState('');
  const [description, setDescription] = useState('');
  const [motivationQuote, setMotivationQuote] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<GoalStatus>('In Progress');
  const [milestones, setMilestones] = useState<{ id: string; title: string; targetDate?: string; completed: boolean }[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  useEffect(() => {
    if (goalToEdit) {
      if (goalType === 'short') {
        const sg = goalToEdit as ShortTermGoal;
        setTitleOrVision(sg.title);
        setDescription(sg.description);
        setCategory(sg.category);
        setTargetDate(sg.deadline);
        setStatus(sg.status);
        setMilestones(sg.milestones);
      } else {
        const lg = goalToEdit as LongTermGoal;
        setTitleOrVision(lg.vision);
        setMotivationQuote(lg.motivationQuote);
        setCategory(lg.category);
        setTargetDate(lg.targetDate);
        setMilestones(lg.milestones);
      }
    } else {
      setTitleOrVision('');
      setDescription('');
      setMotivationQuote('Consistency is what transforms average into excellence.');
      setCategory('Work');
      setTargetDate('2026-12-31');
      setStatus('In Progress');
      setMilestones([]);
    }
  }, [goalToEdit, goalType, isOpen]);

  if (!isOpen) return null;

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    setMilestones(prev => [
      ...prev,
      { id: `m-${Date.now()}`, title: newMilestoneTitle.trim(), completed: false }
    ]);
    setNewMilestoneTitle('');
  };

  const handleRemoveMilestone = (id: string) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleOrVision.trim()) return;

    if (goalType === 'short') {
      if (goalToEdit) {
        updateShortGoal(goalToEdit.id, {
          title: titleOrVision.trim(),
          description: description.trim(),
          category,
          deadline: targetDate,
          status,
          milestones: milestones as SubTask[]
        });
      } else {
        addShortGoal({
          title: titleOrVision.trim(),
          description: description.trim(),
          category,
          deadline: targetDate,
          status,
          milestones: milestones as SubTask[]
        });
      }
    } else {
      if (goalToEdit) {
        updateLongGoal(goalToEdit.id, {
          vision: titleOrVision.trim(),
          motivationQuote: motivationQuote.trim(),
          category,
          targetDate,
          milestones: milestones.map(m => ({ id: m.id, title: m.title, targetDate: m.targetDate || targetDate, completed: m.completed }))
        });
      } else {
        addLongGoal({
          vision: titleOrVision.trim(),
          motivationQuote: motivationQuote.trim(),
          category,
          targetDate,
          milestones: milestones.map(m => ({ id: m.id, title: m.title, targetDate: m.targetDate || targetDate, completed: m.completed }))
        });
      }
    }

    onClose();
  };

  const categories: TaskCategory[] = ['Work', 'Personal', 'Fitness', 'Learning', 'Focus', 'Design', 'Finance', 'Other'];
  const statuses: GoalStatus[] = ['Not Started', 'In Progress', 'On Track', 'At Risk', 'Completed'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl glass-modal rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              {goalToEdit ? `Edit ${goalType === 'short' ? 'Short-Term' : 'Long-Term'} Goal` : `Create ${goalType === 'short' ? 'Short-Term' : 'Long-Term'} Goal`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          
          {/* Title or Vision */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {goalType === 'short' ? 'Goal Title' : 'Strategic Vision Statement'} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder={goalType === 'short' ? 'e.g., Launch MVP Website V1' : 'e.g., Build an AI Developer Suite & reach $10k MRR'}
              value={titleOrVision}
              onChange={e => setTitleOrVision(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* Short-Term Description OR Long-Term Motivation Quote */}
          {goalType === 'short' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Description & Strategy
              </label>
              <textarea
                rows={2}
                placeholder="Key scope and success criteria..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 flex items-center space-x-1">
                <Quote className="w-3.5 h-3.5 text-amber-500" />
                <span>Motivation Quote</span>
              </label>
              <input
                type="text"
                placeholder="Inspirational motto for this vision..."
                value={motivationQuote}
                onChange={e => setMotivationQuote(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* Category & Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 flex items-center space-x-1">
                <Tag className="w-3.5 h-3.5 text-emerald-500" />
                <span>Category</span>
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as TaskCategory)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Deadline / Target Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                <span>Target Date</span>
              </label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={e => setTargetDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
            </div>

          </div>

          {/* Short Term Status dropdown */}
          {goalType === 'short' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as GoalStatus)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              >
                {statuses.map(s => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Key Milestones */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Key Milestones / Action Steps
            </label>

            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                placeholder="Add key milestone..."
                value={newMilestoneTitle}
                onChange={e => setNewMilestoneTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMilestone();
                  }
                }}
                className="flex-1 px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={handleAddMilestone}
                className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition"
              >
                Add
              </button>
            </div>

            {milestones.length > 0 && (
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {milestones.map(m => (
                  <div key={m.id} className="flex items-center justify-between px-3 py-1.5 bg-slate-100 dark:bg-slate-800/60 rounded-lg text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{m.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMilestone(m.id)}
                      className="text-slate-400 hover:text-rose-500 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold rounded-xl shadow-md shadow-emerald-500/25 active:scale-95 transition"
            >
              {goalToEdit ? 'Save Goal' : 'Create Goal'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
