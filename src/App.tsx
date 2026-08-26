import React, { useState, useEffect, useRef } from 'react';
import { Calendar, CheckSquare, Target, Compass, Trash2, Plus, Download, Upload, RefreshCw, Layers } from 'lucide-react';
import { fetchAndMergeCloudData, saveCloudData, clearCloudData } from './utils/cloudSync';
import { getStorageData, setStorageData, hydrateStorageFromIDB, STORAGE_KEYS } from './utils/storage';
import { soundManager } from './utils/sound';
import { triggerTaskConfetti } from './utils/confetti';
import { processDailyTaskRollover, getLocalDateStr } from './utils/taskCleanup';

interface Task {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
  createdAt?: string;
  completedAt?: string;
}

interface Goal {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
  createdAt?: string;
}

export default function App() {
  const getTodayStr = () => getLocalDateStr(new Date());

  // Selected date for viewing/adding To-Do list
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());

  // Filter mode: 'date' (selected date) vs 'all' (lifetime history)
  const [viewMode, setViewMode] = useState<'date' | 'all'>('date');

  // Data States hydrated from persistent dual-layer storage with initial daily rollover processing
  const [tasks, setTasks] = useState<Task[]>(() => {
    const raw = getStorageData<Task[]>(STORAGE_KEYS.TASKS, []);
    const { updatedTasks } = processDailyTaskRollover(raw);
    return updatedTasks;
  });

  const [shortGoals, setShortGoals] = useState<Goal[]>(() => {
    return getStorageData<Goal[]>(STORAGE_KEYS.SHORT_GOALS, []);
  });

  const [longGoals, setLongGoals] = useState<Goal[]>(() => {
    return getStorageData<Goal[]>(STORAGE_KEYS.LONG_GOALS, []);
  });

  const [deletedIds, setDeletedIds] = useState<string[]>(() => {
    return getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);
  });

  // Form inputs
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const [newShortGoalTitle, setNewShortGoalTitle] = useState('');
  const [newShortGoalDate, setNewShortGoalDate] = useState('');

  const [newLongGoalTitle, setNewLongGoalTitle] = useState('');
  const [newLongGoalDate, setNewLongGoalDate] = useState('');

  const [isSyncing, setIsSyncing] = useState(false);
  const isSaving = useRef(false);

  // Safe Non-Destructive Cloud & Local Sync respecting tombstone tombstones
  const pullFromCloud = async (
    currentT = tasks,
    currentS = shortGoals,
    currentL = longGoals,
    currentD = deletedIds
  ) => {
    if (isSaving.current) return;
    setIsSyncing(true);
    try {
      const { merged, changed } = await fetchAndMergeCloudData({
        tasks: currentT,
        shortGoals: currentS,
        longGoals: currentL,
        deletedIds: currentD
      });

      if (changed) {
        // Run daily task rollover on merged cloud data to clean past completed tasks
        const { updatedTasks, autoDeletedIds } = processDailyTaskRollover(merged.tasks);
        const updatedD = Array.from(new Set([...(merged.deletedIds || currentD), ...autoDeletedIds]));

        setTasks(updatedTasks);
        setShortGoals(merged.shortGoals);
        setLongGoals(merged.longGoals);
        setDeletedIds(updatedD);

        setStorageData(STORAGE_KEYS.TASKS, updatedTasks);
        setStorageData(STORAGE_KEYS.SHORT_GOALS, merged.shortGoals);
        setStorageData(STORAGE_KEYS.LONG_GOALS, merged.longGoals);
        setStorageData(STORAGE_KEYS.DELETED_IDS, updatedD);
      }
    } catch (e) {
      console.warn('Cloud sync skipped, local data intact:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Initial Load: Hydrate from IndexedDB first, process rollover, then merge safely
  useEffect(() => {
    const initPersistence = async () => {
      await hydrateStorageFromIDB();
      const freshTasks = getStorageData<Task[]>(STORAGE_KEYS.TASKS, []);
      const freshShort = getStorageData<Goal[]>(STORAGE_KEYS.SHORT_GOALS, []);
      const freshLong = getStorageData<Goal[]>(STORAGE_KEYS.LONG_GOALS, []);
      const freshDeleted = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);

      // Process daily rollover (auto-delete past completed, carry over undone)
      const { updatedTasks, hasChanges, autoDeletedIds } = processDailyTaskRollover(freshTasks);
      const finalDeleted = autoDeletedIds.length > 0
        ? Array.from(new Set([...freshDeleted, ...autoDeletedIds]))
        : freshDeleted;

      setTasks(updatedTasks);
      setShortGoals(freshShort);
      setLongGoals(freshLong);
      setDeletedIds(finalDeleted);

      if (hasChanges) {
        setStorageData(STORAGE_KEYS.TASKS, updatedTasks);
        setStorageData(STORAGE_KEYS.DELETED_IDS, finalDeleted);
      }

      pullFromCloud(updatedTasks, freshShort, freshLong, finalDeleted);
    };

    initPersistence();

    const handleFocusOrRollover = () => {
      const currentTasks = getStorageData<Task[]>(STORAGE_KEYS.TASKS, tasks);
      const currentShort = getStorageData<Goal[]>(STORAGE_KEYS.SHORT_GOALS, shortGoals);
      const currentLong = getStorageData<Goal[]>(STORAGE_KEYS.LONG_GOALS, longGoals);
      const currentDeleted = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, deletedIds);

      const { updatedTasks, hasChanges, autoDeletedIds } = processDailyTaskRollover(currentTasks);
      if (hasChanges) {
        const updatedDeleted = Array.from(new Set([...currentDeleted, ...autoDeletedIds]));
        updateAndSave(updatedTasks, currentShort, currentLong, updatedDeleted);
      } else {
        pullFromCloud(currentTasks, currentShort, currentLong, currentDeleted);
      }
    };

    window.addEventListener('focus', handleFocusOrRollover);
    document.addEventListener('visibilitychange', handleFocusOrRollover);

    // Periodic check every 30 seconds for seamless midnight day rollover
    const intervalId = setInterval(handleFocusOrRollover, 30000);

    return () => {
      window.removeEventListener('focus', handleFocusOrRollover);
      document.removeEventListener('visibilitychange', handleFocusOrRollover);
      clearInterval(intervalId);
    };
  }, []);

  // Dual-layer save (LocalStorage + IndexedDB + Cloud Sync)
  const updateAndSave = (
    newTasks: Task[],
    newShort: Goal[],
    newLong: Goal[],
    newDeleted: string[] = deletedIds
  ) => {
    isSaving.current = true;
    setTasks(newTasks);
    setShortGoals(newShort);
    setLongGoals(newLong);
    setDeletedIds(newDeleted);

    setStorageData(STORAGE_KEYS.TASKS, newTasks);
    setStorageData(STORAGE_KEYS.SHORT_GOALS, newShort);
    setStorageData(STORAGE_KEYS.LONG_GOALS, newLong);
    setStorageData(STORAGE_KEYS.DELETED_IDS, newDeleted);

    saveCloudData({
      tasks: newTasks,
      shortGoals: newShort,
      longGoals: newLong,
      deletedIds: newDeleted
    }).finally(() => {
      setTimeout(() => {
        isSaving.current = false;
      }, 500);
    });
  };

  // Handlers for Tasks
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      date: selectedDate,
      priority: newTaskPriority,
      completed: false,
      createdAt: new Date().toISOString()
    };
    const updated = [newTask, ...tasks];
    updateAndSave(updated, shortGoals, longGoals);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    let isCompleting = false;
    const updated = tasks.map(t => {
      if (t.id === id) {
        isCompleting = !t.completed;
        return {
          ...t,
          completed: isCompleting,
          completedAt: isCompleting ? new Date().toISOString() : undefined
        };
      }
      return t;
    });

    if (isCompleting) {
      triggerTaskConfetti();
      soundManager.playTaskCompleteSound();
    } else {
      soundManager.playUncheckSound();
    }

    updateAndSave(updated, shortGoals, longGoals);
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    const updatedDeleted = Array.from(new Set([...deletedIds, id]));
    updateAndSave(updated, shortGoals, longGoals, updatedDeleted);
  };

  // Handlers for Short Goals
  const handleAddShortGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortGoalTitle.trim()) return;
    const newGoal: Goal = {
      id: `short-${Date.now()}`,
      title: newShortGoalTitle.trim(),
      targetDate: newShortGoalDate || '2026-12-31',
      completed: false,
      createdAt: new Date().toISOString()
    };
    const updated = [...shortGoals, newGoal];
    updateAndSave(tasks, updated, longGoals);
    setNewShortGoalTitle('');
    setNewShortGoalDate('');
  };

  const toggleShortGoal = (id: string) => {
    let isCompleting = false;
    const updated = shortGoals.map(g => {
      if (g.id === id) {
        isCompleting = !g.completed;
        return { ...g, completed: isCompleting };
      }
      return g;
    });

    if (isCompleting) {
      soundManager.playTaskCompleteSound();
    } else {
      soundManager.playUncheckSound();
    }

    updateAndSave(tasks, updated, longGoals);
  };

  const deleteShortGoal = (id: string) => {
    const updated = shortGoals.filter(g => g.id !== id);
    const updatedDeleted = Array.from(new Set([...deletedIds, id]));
    updateAndSave(tasks, updated, longGoals, updatedDeleted);
  };

  // Handlers for Long Goals
  const handleAddLongGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLongGoalTitle.trim()) return;
    const newGoal: Goal = {
      id: `long-${Date.now()}`,
      title: newLongGoalTitle.trim(),
      targetDate: newLongGoalDate || '2027-12-31',
      completed: false,
      createdAt: new Date().toISOString()
    };
    const updated = [...longGoals, newGoal];
    updateAndSave(tasks, shortGoals, updated);
    setNewLongGoalTitle('');
    setNewLongGoalDate('');
  };

  const toggleLongGoal = (id: string) => {
    let isCompleting = false;
    const updated = longGoals.map(g => {
      if (g.id === id) {
        isCompleting = !g.completed;
        return { ...g, completed: isCompleting };
      }
      return g;
    });

    if (isCompleting) {
      soundManager.playTaskCompleteSound();
    } else {
      soundManager.playUncheckSound();
    }

    updateAndSave(tasks, shortGoals, updated);
  };

  const deleteLongGoal = (id: string) => {
    const updated = longGoals.filter(g => g.id !== id);
    const updatedDeleted = Array.from(new Set([...deletedIds, id]));
    updateAndSave(tasks, shortGoals, updated, updatedDeleted);
  };

  // Backup Data Download
  const handleExportBackup = () => {
    const backup = {
      tasks,
      shortGoals,
      longGoals,
      deletedIds,
      exportedAt: new Date().toISOString()
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const a = document.createElement('a');
    a.setAttribute("href", dataStr);
    a.setAttribute("download", `productivity_backup_${getTodayStr()}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  // Import Backup JSON
  const handleImportBackup = () => {
    const jsonStr = prompt("Paste your backup JSON code here to import data:");
    if (!jsonStr) return;
    try {
      const data = JSON.parse(jsonStr);
      const importedTasks = Array.isArray(data.tasks) ? data.tasks : tasks;
      const importedShort = Array.isArray(data.shortGoals) ? data.shortGoals : shortGoals;
      const importedLong = Array.isArray(data.longGoals) ? data.longGoals : longGoals;
      const importedDeleted = Array.isArray(data.deletedIds) ? data.deletedIds : deletedIds;
      updateAndSave(importedTasks, importedShort, importedLong, importedDeleted);
      alert("Data imported successfully and saved to IndexedDB & LocalStorage!");
    } catch (e) {
      alert("Invalid JSON format. Please check the imported text.");
    }
  };

  // Clear Data (Wipes Cloud + Local Storage + IndexedDB)
  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all tasks and goals? This action will reset local storage and cloud databases.")) {
      updateAndSave([], [], [], []);
      clearCloudData();
    }
  };

  // Filter tasks based on view mode (selectedDate vs all history)
  const filteredTasks = viewMode === 'date'
    ? tasks.filter(t => t.date === selectedDate)
    : [...tasks].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  // Quick date jump helpers
  const setTodayDate = () => { setSelectedDate(getTodayStr()); setViewMode('date'); };
  const setTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
    setViewMode('date');
  };
  const setNextDayDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    setSelectedDate(d.toISOString().split('T')[0]);
    setViewMode('date');
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 px-4 py-8 max-w-4xl mx-auto space-y-10">

      {/* Header */}
      <header className="border-b border-gray-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Daily Productivity Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Permanent dual-layer storage • Offline safe • IndexedDB protected
          </p>
        </div>

        {/* Current Date Display & Sync Controls */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => pullFromCloud(tasks, shortGoals, longGoals)}
            disabled={isSyncing}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-lg transition"
            title="Click to force sync with cloud storage"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-black' : 'text-gray-600'}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Cloud ☁️'}</span>
          </button>

          <div className="flex items-center space-x-2 bg-gray-50 px-3.5 py-1.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700">
            <Calendar className="w-4 h-4 text-gray-600" />
            <span>Today: {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
      </header>

      {/* SECTION 1: TO-DO LIST */}
      <section className="card space-y-6">

        {/* Section Header & Date Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-black" />
            <h2 className="text-xl font-bold text-gray-900">To-Do List</h2>
            <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full font-bold">
              {tasks.length} Saved
            </span>
          </div>

          {/* Date Picker, Quick Selection & All Tasks Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === 'date' ? 'all' : 'date')}
              className={`px-3 py-1 text-xs font-semibold rounded-md border flex items-center space-x-1 transition ${
                viewMode === 'all'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{viewMode === 'all' ? 'Showing All History' : 'Show All Tasks'}</span>
            </button>

            {viewMode === 'date' && (
              <>
                <button
                  onClick={setTodayDate}
                  className={`px-3 py-1 text-xs font-semibold rounded-md border transition ${
                    selectedDate === getTodayStr()
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Today
                </button>
                <button
                  onClick={setTomorrowDate}
                  className={`px-3 py-1 text-xs font-semibold rounded-md border transition ${
                    selectedDate === (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; })()
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  onClick={setNextDayDate}
                  className={`px-3 py-1 text-xs font-semibold rounded-md border transition ${
                    selectedDate === (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().split('T')[0]; })()
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Day After
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => { setSelectedDate(e.target.value); setViewMode('date'); }}
                  className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-md font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-black"
                />
              </>
            )}
          </div>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder={`Add task for ${selectedDate}...`}
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <select
            value={newTaskPriority}
            onChange={e => setNewTaskPriority(e.target.value as 'Low' | 'Medium' | 'High')}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>

          <button
            type="submit"
            className="px-5 py-2 bg-black text-white font-semibold text-sm rounded-lg hover:bg-gray-800 transition flex items-center justify-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </form>

        {/* Task List */}
        <div className="space-y-2 pt-2">
          {filteredTasks.length > 0 ? (
            filteredTasks.map(task => (
              <div
                key={task.id}
                className={`flex items-center justify-between p-3.5 rounded-lg border transition ${
                  task.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="w-4 h-4 text-black rounded border-gray-300 focus:ring-black cursor-pointer"
                  />
                  <span className={`text-sm font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">
                    {task.date || 'No Date'}
                  </span>

                  <span className={`text-xs px-2 py-0.5 rounded font-semibold border ${
                    task.priority === 'High'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : task.priority === 'Medium'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {task.priority}
                  </span>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-gray-400 hover:text-red-600 transition p-1"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 text-center py-6 border border-dashed border-gray-200 rounded-lg">
              {viewMode === 'date'
                ? `No tasks added for ${selectedDate}. Type above to add a task!`
                : 'No tasks saved yet. Add a task to get started!'}
            </p>
          )}
        </div>

      </section>

      {/* SECTION 2: SHORT-TERM GOALS */}
      <section className="card space-y-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-black" />
            <h2 className="text-xl font-bold text-gray-900">Short-Term Goals</h2>
          </div>
          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full font-bold">
            {shortGoals.length} Goals
          </span>
        </div>

        {/* Add Short Goal Form */}
        <form onSubmit={handleAddShortGoal} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="e.g., Complete online course by next month..."
            value={newShortGoalTitle}
            onChange={e => setNewShortGoalTitle(e.target.value)}
            className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <input
            type="date"
            value={newShortGoalDate}
            onChange={e => setNewShortGoalDate(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-black"
          />

          <button
            type="submit"
            className="px-5 py-2 bg-black text-white font-semibold text-sm rounded-lg hover:bg-gray-800 transition flex items-center justify-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Goal</span>
          </button>
        </form>

        {/* Short-Term Goals List */}
        <div className="space-y-2 pt-2">
          {shortGoals.length > 0 ? (
            shortGoals.map(goal => (
              <div
                key={goal.id}
                className={`flex items-center justify-between p-3.5 rounded-lg border transition ${
                  goal.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={goal.completed}
                    onChange={() => toggleShortGoal(goal.id)}
                    className="w-4 h-4 text-black rounded border-gray-300 focus:ring-black cursor-pointer"
                  />
                  <span className={`text-sm font-medium ${goal.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {goal.title}
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs text-gray-500 font-medium">Target: {goal.targetDate}</span>
                  <button
                    onClick={() => deleteShortGoal(goal.id)}
                    className="text-gray-400 hover:text-red-600 transition p-1"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 text-center py-6 border border-dashed border-gray-200 rounded-lg">
              No short-term goals added yet.
            </p>
          )}
        </div>
      </section>

      {/* SECTION 3: LONG-TERM GOALS */}
      <section className="card space-y-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center space-x-2">
            <Compass className="w-5 h-5 text-black" />
            <h2 className="text-xl font-bold text-gray-900">Long-Term Goals</h2>
          </div>
          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full font-bold">
            {longGoals.length} Visions
          </span>
        </div>

        {/* Add Long Goal Form */}
        <form onSubmit={handleAddLongGoal} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="e.g., Buy a house / Launch a startup..."
            value={newLongGoalTitle}
            onChange={e => setNewLongGoalTitle(e.target.value)}
            className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <input
            type="date"
            value={newLongGoalDate}
            onChange={e => setNewLongGoalDate(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-black"
          />

          <button
            type="submit"
            className="px-5 py-2 bg-black text-white font-semibold text-sm rounded-lg hover:bg-gray-800 transition flex items-center justify-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vision</span>
          </button>
        </form>

        {/* Long-Term Goals List */}
        <div className="space-y-2 pt-2">
          {longGoals.length > 0 ? (
            longGoals.map(goal => (
              <div
                key={goal.id}
                className={`flex items-center justify-between p-3.5 rounded-lg border transition ${
                  goal.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={goal.completed}
                    onChange={() => toggleLongGoal(goal.id)}
                    className="w-4 h-4 text-black rounded border-gray-300 focus:ring-black cursor-pointer"
                  />
                  <span className={`text-sm font-medium ${goal.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {goal.title}
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs text-gray-500 font-medium">Target: {goal.targetDate}</span>
                  <button
                    onClick={() => deleteLongGoal(goal.id)}
                    className="text-gray-400 hover:text-red-600 transition p-1"
                    title="Delete vision"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400 text-center py-6 border border-dashed border-gray-200 rounded-lg">
              No long-term goals added yet.
            </p>
          )}
        </div>
      </section>

      {/* Footer & Data Controls */}
      <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 border-t border-gray-200 text-xs text-gray-500">
        <div>
          <span>Daily Productivity Dashboard • IndexedDB & LocalStorage Permanent Storage</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportBackup}
            className="flex items-center space-x-1 px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 text-gray-700 transition"
          >
            <Download className="w-3 h-3" />
            <span>Export Backup JSON</span>
          </button>
          <button
            onClick={handleImportBackup}
            className="flex items-center space-x-1 px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 text-gray-700 transition"
          >
            <Upload className="w-3 h-3" />
            <span>Import JSON</span>
          </button>
          <button
            onClick={handleClearAll}
            className="flex items-center space-x-1 px-3 py-1 rounded border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Clear All Data</span>
          </button>
        </div>
      </footer>

    </div>
  );
}
