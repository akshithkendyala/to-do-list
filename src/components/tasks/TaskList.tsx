import React, { useState } from 'react';
import { CheckCircle2, ListTodo, Plus, Sparkles } from 'lucide-react';
import { Task } from '../../types';
import { useTasks } from '../../context/TaskContext';
import { TaskCard } from './TaskCard';
import { TaskFilters } from './TaskFilters';
import { TaskModal } from './TaskModal';

interface TaskListProps {
  onOpenAddTaskModal: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({ onOpenAddTaskModal }) => {
  const { tasks, filteredTasks, filters, setFilters } = useTasks();
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="w-full space-y-4">
      
      {/* Daily Progress Bar Header */}
      <div className="glass-card p-5 relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <ListTodo className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold font-display tracking-tight text-white">
                Daily Focus To-Do List
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {completedCount} of {totalCount} tasks completed today ({completionPercentage}%)
            </p>
          </div>

          {/* Progress Pill Bar */}
          <div className="w-full sm:w-64 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300 font-semibold">
              <span>Completion Rate</span>
              <span className="text-emerald-400 font-bold">{completionPercentage}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-700/80 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Ambient Decorative Blur */}
        <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* Filter Toolbar */}
      <TaskFilters
        filters={filters}
        setFilters={setFilters}
        totalCount={totalCount}
        completedCount={completedCount}
      />

      {/* Task Cards List */}
      {filteredTasks.length > 0 ? (
        <div className="space-y-3">
          {filteredTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={t => setEditingTask(t)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-4 my-8">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20 shadow-inner">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {filters.searchQuery || filters.priority !== 'all' || filters.category !== 'all'
                ? 'No matching tasks found'
                : 'All clear! No tasks remaining.'}
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {filters.searchQuery
                ? 'Try adjusting your search terms or priority filters.'
                : 'Click below to add a new task and stay ahead of your daily goals.'}
            </p>
          </div>
          <button
            onClick={onOpenAddTaskModal}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Task</span>
          </button>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskModal
          isOpen={!!editingTask}
          onClose={() => setEditingTask(null)}
          taskToEdit={editingTask}
        />
      )}

    </div>
  );
};
