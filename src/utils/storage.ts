const STORAGE_KEYS = {
  TASKS: 'aurafocus_tasks_v1',
  SHORT_GOALS: 'aurafocus_short_goals_v1',
  LONG_GOALS: 'aurafocus_long_goals_v1',
  STREAK: 'aurafocus_streak_v1',
  REFLECTIONS: 'aurafocus_reflections_v1',
  NOTES: 'aurafocus_quick_notes_v1',
  THEME: 'aurafocus_theme_v1',
  POMODORO: 'aurafocus_pomodoro_v1'
};

export const getStorageData = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

export const setStorageData = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
};

export { STORAGE_KEYS };
