import React, { useState } from 'react';
import { 
  Check, 
  Clock, 
  Copy, 
  Edit3, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  Repeat, 
  Bell, 
  Tag
} from 'lucide-react';
import { Task, Priority } from '../../types';
import { useTasks } from '../../context/TaskContext';
import { usePomodoro } from '../../context/PomodoroContext';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit }) => {
  const { toggleTaskComplete, deleteTask, duplicateTask, toggleSubtask } = useTasks();
  const { setActiveTaskId, openFocusOverlay } = usePomodoro();
  const [showSubtasks, setShowSubtasks] = useState(false);

  const priorityStyles: Record<Priority, { badge: string; border: string; indicator: string }> = {
    critical: {
      badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      border: 'hover:border-rose-500/50 dark:hover:border-rose-500/50',
      indicator: 'bg-rose-500 glow-red'
    },
    high: {
      badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      border: 'hover:border-amber-500/50 dark:hover:border-amber-500/50',
      indicator: 'bg-amber-500 glow-amber'
    },
    medium: {
      badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      border: 'hover:border-indigo-500/50 dark:hover:border-indigo-500/50',
      indicator: 'bg-indigo-500'
    },
    low: {
      badge: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
      border: 'hover:border-slate-300 dark:hover:border-slate-700',
      indicator: 'bg-slate-400'
    }
  };

  const currentPriorityStyle = priorityStyles[task.priority];

  const subtasksCompletedCount = task.subtasks?.filter(s => s.completed).length || 0;
  const subtasksTotalCount = task.subtasks?.length || 0;

  const handleStartFocus = () => {
    setActiveTaskId(task.id);
    openFocusOverlay();
  };

  return (
    <div
      className={`group relative glass-card p-4 transition-all duration-300 ${currentPriorityStyle.border} ${
        task.completed ? 'opacity-65 bg-slate-100/50 dark:bg-slate-900/30' : ''
      }`}
    >
      <div className="flex items-start space-x-3.5">
        
        {/* Animated Checkbox */}
        <button
          onClick={() => toggleTaskComplete(task.id)}
          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 shrink-0 ${
            task.completed
              ? 'bg-emerald-500 border-emerald-500 text-white animate-check-bounce shadow-md shadow-emerald-500/30'
              : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-400 bg-white/50 dark:bg-slate-800/50'
          }`}
          title={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Content Body */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            
            {/* Title */}
            <h3
              className={`text-sm sm:text-base font-semibold text-slate-900 dark:text-white transition-all ${
                task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''
              }`}
            >
              {task.title}
            </h3>

            {/* Badges */}
            <div className="flex items-center space-x-1.5 ml-auto sm:ml-0">
              <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border ${currentPriorityStyle.badge}`}>
                {task.priority}
              </span>
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center space-x-1">
                <Tag className="w-2.5 h-2.5" />
                <span>{task.category}</span>
              </span>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className={`text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-2 ${task.completed ? 'line-through opacity-75' : ''}`}>
              {task.description}
            </p>
          )}

          {/* Task Meta Footer */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 dark:text-slate-500 pt-1">
            {task.dueTime && (
              <div className="flex items-center space-x-1 text-slate-600 dark:text-slate-300 font-medium">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span>{task.dueTime}</span>
              </div>
            )}

            {task.estimatedMinutes && (
              <span>⏱️ {task.estimatedMinutes}m est</span>
            )}

            {task.recurring && task.recurring !== 'none' && (
              <span className="flex items-center space-x-1 text-indigo-500 dark:text-indigo-400">
                <Repeat className="w-3 h-3" />
                <span className="capitalize">{task.recurring}</span>
              </span>
            )}

            {task.reminder && (
              <span className="text-amber-500" title="Reminder Active">
                <Bell className="w-3 h-3" />
              </span>
            )}

            {subtasksTotalCount > 0 && (
              <button
                onClick={() => setShowSubtasks(!showSubtasks)}
                className="flex items-center space-x-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
              >
                <span>Subtasks ({subtasksCompletedCount}/{subtasksTotalCount})</span>
                {showSubtasks ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>

          {/* Subtasks Accordion */}
          {showSubtasks && task.subtasks && (
            <div className="mt-3 pl-2 space-y-1.5 border-l-2 border-slate-200 dark:border-slate-800">
              {task.subtasks.map(st => (
                <div key={st.id} className="flex items-center space-x-2 text-xs">
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() => toggleSubtask(task.id, st.id)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className={st.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}>
                    {st.title}
                  </span>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Hover Quick Actions */}
        <div className="flex items-center space-x-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          
          {/* Start Focus Timer */}
          <button
            onClick={handleStartFocus}
            className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/10 transition"
            title="Focus on this task with Pomodoro Timer"
          >
            <Play className="w-4 h-4 fill-current" />
          </button>

          {/* Edit */}
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title="Edit task"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          {/* Duplicate */}
          <button
            onClick={() => duplicateTask(task.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            title="Duplicate task"
          >
            <Copy className="w-4 h-4" />
          </button>

          {/* Delete */}
          <button
            onClick={() => deleteTask(task.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
