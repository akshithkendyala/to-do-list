/**
 * Utility for automatic daily task cleanup and carryover.
 * - Completed tasks from previous days are automatically deleted.
 * - Completed tasks from today remain visible.
 * - Incomplete (undone) tasks from previous days carry over to today so they remain visible and actionable.
 */

export const LAST_ACTIVE_DATE_KEY = 'aurafocus_last_active_date_v1';

export const getLocalDateStr = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export interface GenericTask {
  id: string;
  completed: boolean;
  date?: string;
  dueDate?: string;
  completedAt?: string;
  createdAt?: string;
  [key: string]: any;
}

export interface RolloverResult<T> {
  updatedTasks: T[];
  deletedCount: number;
  autoDeletedIds: string[];
  hasChanges: boolean;
}

export function processDailyTaskRollover<T extends GenericTask>(tasks: T[]): RolloverResult<T> {
  const todayStr = getLocalDateStr(new Date());
  const lastActiveDate = typeof window !== 'undefined' ? localStorage.getItem(LAST_ACTIVE_DATE_KEY) : null;

  const autoDeletedIds: string[] = [];
  const updatedTasks: T[] = [];
  let hasChanges = false;

  for (const task of tasks) {
    if (task.completed) {
      let taskDate = '';
      if (task.completedAt) {
        try {
          const parsed = new Date(task.completedAt);
          if (!isNaN(parsed.getTime())) {
            taskDate = getLocalDateStr(parsed);
          }
        } catch {
          // ignore
        }
      }

      if (!taskDate && task.date) {
        taskDate = task.date;
      }

      if (!taskDate && task.dueDate) {
        taskDate = task.dueDate;
      }

      if (!taskDate && task.createdAt) {
        try {
          const parsed = new Date(task.createdAt);
          if (!isNaN(parsed.getTime())) {
            taskDate = getLocalDateStr(parsed);
          }
        } catch {
          // ignore
        }
      }

      // If completed on a previous day, auto-delete it!
      const isFromPastDay = taskDate ? taskDate < todayStr : Boolean(lastActiveDate && lastActiveDate < todayStr);

      if (isFromPastDay) {
        autoDeletedIds.push(task.id);
        hasChanges = true;
        continue; // Exclude from updatedTasks (delete)
      }

      updatedTasks.push(task);
    } else {
      // Incomplete task: carry over to today
      let taskCopy = { ...task };
      let updatedDateFields = false;

      if (taskCopy.date && taskCopy.date < todayStr) {
        taskCopy.date = todayStr;
        updatedDateFields = true;
      }

      if (taskCopy.dueDate && taskCopy.dueDate < todayStr) {
        taskCopy.dueDate = todayStr;
        updatedDateFields = true;
      }

      if (updatedDateFields) {
        hasChanges = true;
      }

      updatedTasks.push(taskCopy);
    }
  }

  // Update last active date
  if (typeof window !== 'undefined') {
    localStorage.setItem(LAST_ACTIVE_DATE_KEY, todayStr);
  }

  return {
    updatedTasks,
    deletedCount: autoDeletedIds.length,
    autoDeletedIds,
    hasChanges: hasChanges || (lastActiveDate !== todayStr && lastActiveDate !== null)
  };
}
