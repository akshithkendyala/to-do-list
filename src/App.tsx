import React, { useState, useEffect, useRef } from 'react';
import { Calendar, CheckSquare, Target, Compass, Trash2, Plus, Download, RefreshCw, Cloud, CloudCheck, CloudOff, Share2 } from 'lucide-react';
import { fetchFromCloud, saveToCloud, getSyncCode, setSyncCode, CloudPayload } from './utils/cloudSync';

interface Task {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
}

interface Goal {
  id: string;
  title: string;
  targetDate: string;
  completed: boolean;
}

export default function App() {
  const getTodayStr = () => new Date().toISOString().split('T')[0];

  // Selected date for viewing/adding To-Do list
  const [selectedDate, setSelectedDate] = useState<string>(getTodayStr());

  // Cloud Sync Code State (detects ?sync=URL_PARAM or uses default)
  const [syncCode, setSyncCodeState] = useState<string>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paramSync = urlParams.get('sync');
    if (paramSync) {
      setSyncCode(paramSync);
      return paramSync;
    }
    return getSyncCode();
  });

  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline'>('synced');
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('');
  const [showSyncSettings, setShowSyncSettings] = useState<boolean>(false);

  // Data States
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('simple_todo_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [shortGoals, setShortGoals] = useState<Goal[]>(() => {
    try {
      const saved = localStorage.getItem('simple_short_goals');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [longGoals, setLongGoals] = useState<Goal[]>(() => {
    try {
      const saved = localStorage.getItem('simple_long_goals');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Form inputs
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const [newShortGoalTitle, setNewShortGoalTitle] = useState('');
  const [newShortGoalDate, setNewShortGoalDate] = useState('');

  const [newLongGoalTitle, setNewLongGoalTitle] = useState('');
  const [newLongGoalDate, setNewLongGoalDate] = useState('');

  const isInitialMount = useRef(true);

  // Local storage backup save
  useEffect(() => {
    localStorage.setItem('simple_todo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('simple_short_goals', JSON.stringify(shortGoals));
  }, [shortGoals]);

  useEffect(() => {
    localStorage.setItem('simple_long_goals', JSON.stringify(longGoals));
  }, [longGoals]);

  // Push updates to Cloud
  const pushToCloud = async (currentTasks: Task[], currentShort: Goal[], currentLong: Goal[]) => {
    setSyncStatus('syncing');
    const payload: CloudPayload = {
      tasks: currentTasks,
      shortGoals: currentShort,
      longGoals: currentLong,
      updatedAt: new Date().toISOString()
    };

    const success = await saveToCloud(syncCode, payload);
    if (success) {
      setSyncStatus('synced');
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } else {
      setSyncStatus('offline');
    }
  };

  // Pull updates from Cloud
  const pullFromCloud = async () => {
    setSyncStatus('syncing');
    const cloudData = await fetchFromCloud(syncCode);
    if (cloudData) {
      if (Array.isArray(cloudData.tasks)) setTasks(cloudData.tasks);
      if (Array.isArray(cloudData.shortGoals)) setShortGoals(cloudData.shortGoals);
      if (Array.isArray(cloudData.longGoals)) setLongGoals(cloudData.longGoals);
      setSyncStatus('synced');
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } else {
      setSyncStatus('synced'); // default
    }
  };

  // Initial cloud fetch on startup
  useEffect(() => {
    pullFromCloud();
  }, [syncCode]);

  // Auto-sync polling every 8 seconds across devices
  useEffect(() => {
    const interval = setInterval(() => {
      pullFromCloud();
    }, 8000);
    return () => clearInterval(interval);
  }, [syncCode]);

  // Auto-push changes when state updates (skipping initial render)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else {
      pushToCloud(tasks, shortGoals, longGoals);
    }
  }, [tasks, shortGoals, longGoals]);

  // Handlers for Tasks
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      date: selectedDate,
      priority: newTaskPriority,
      completed: false
    };
    const updated = [newTask, ...tasks];
    setTasks(updated);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
  };

  // Handlers for Short Goals
  const handleAddShortGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortGoalTitle.trim()) return;
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: newShortGoalTitle.trim(),
      targetDate: newShortGoalDate || '2026-12-31',
      completed: false
    };
    const updated = [...shortGoals, newGoal];
    setShortGoals(updated);
    setNewShortGoalTitle('');
    setNewShortGoalDate('');
  };

  const toggleShortGoal = (id: string) => {
    const updated = shortGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g);
    setShortGoals(updated);
  };

  const deleteShortGoal = (id: string) => {
    const updated = shortGoals.filter(g => g.id !== id);
    setShortGoals(updated);
  };

  // Handlers for Long Goals
  const handleAddLongGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLongGoalTitle.trim()) return;
    const newGoal: Goal = {
      id: Date.now().toString(),
      title: newLongGoalTitle.trim(),
      targetDate: newLongGoalDate || '2027-12-31',
      completed: false
    };
    const updated = [...longGoals, newGoal];
    setLongGoals(updated);
    setNewLongGoalTitle('');
    setNewLongGoalDate('');
  };

  const toggleLongGoal = (id: string) => {
    const updated = longGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g);
    setLongGoals(updated);
  };

  const deleteLongGoal = (id: string) => {
    const updated = longGoals.filter(g => g.id !== id);
    setLongGoals(updated);
  };

  // Change Sync Code Handler
  const handleSaveSyncCode = (newCode: string) => {
    const trimmed = newCode.trim();
    if (!trimmed) return;
    setSyncCode(trimmed);
    setSyncCodeState(trimmed);
    setShowSyncSettings(false);
  };

  // Copy Mobile Share Link
  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?sync=${encodeURIComponent(syncCode)}`;
    navigator.clipboard.writeText(shareUrl);
    alert(`Copied Cloud Sync Link!\n\nOpen this link on your mobile phone to view and sync data in real time:\n\n${shareUrl}`);
  };

  // Backup Data Download
  const handleExportBackup = () => {
    const backup = {
      syncCode,
      tasks,
      shortGoals,
      longGoals,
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

  // Clear Data
  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all tasks and goals from cloud and local storage?")) {
      setTasks([]);
      setShortGoals([]);
      setLongGoals([]);
      localStorage.removeItem('simple_todo_tasks');
      localStorage.removeItem('simple_short_goals');
      localStorage.removeItem('simple_long_goals');
      pushToCloud([], [], []);
    }
  };

  // Filter tasks for selected date
  const filteredTasks = tasks.filter(t => t.date === selectedDate);

  // Quick date jump helpers
  const setTodayDate = () => setSelectedDate(getTodayStr());
  const setTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };
  const setNextDayDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    setSelectedDate(d.toISOString().split('T')[0]);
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
            Simple & convenient task and goal tracking system with real-time cloud sync.
          </p>
        </div>

        {/* Cloud Sync Status Controls */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Real-time Sync Status Pill */}
          <div 
            onClick={() => setShowSyncSettings(!showSyncSettings)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 cursor-pointer text-xs font-semibold transition"
            title="Click to view or change Cloud Sync Code"
          >
            {syncStatus === 'syncing' ? (
              <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            ) : syncStatus === 'synced' ? (
              <CloudCheck className="w-3.5 h-3.5 text-green-600" />
            ) : (
              <CloudOff className="w-3.5 h-3.5 text-red-500" />
            )}
            <span>
              {syncStatus === 'syncing' ? 'Syncing Cloud...' : syncStatus === 'synced' ? 'Cloud Synced' : 'Offline'}
            </span>
          </div>

          {/* Sync Now Button */}
          <button
            onClick={pullFromCloud}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-gray-700 transition"
            title="Sync latest data from cloud"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Now</span>
          </button>

          {/* Mobile Share Link Button */}
          <button
            onClick={handleCopyShareLink}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 transition"
            title="Copy link to sync with Mobile Phone"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Mobile Sync</span>
          </button>

        </div>
      </header>

      {/* Cloud Sync Code Settings Modal */}
      {showSyncSettings && (
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-300 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-1.5">
              <Cloud className="w-4 h-4 text-black" />
              <span>Real-Time Cloud Sync Settings</span>
            </h3>
            <button onClick={() => setShowSyncSettings(false)} className="text-xs text-gray-500 hover:text-black">
              ✕ Close
            </button>
          </div>
          <p className="text-xs text-gray-600">
            Use the same <strong>Sync Code</strong> on your laptop and mobile phone to share and sync your tasks in real time across devices.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              defaultValue={syncCode}
              id="syncCodeInput"
              className="flex-1 px-3 py-1.5 text-xs border border-gray-300 rounded-md font-mono focus:outline-none focus:ring-1 focus:ring-black"
            />
            <button
              onClick={() => {
                const el = document.getElementById('syncCodeInput') as HTMLInputElement;
                if (el) handleSaveSyncCode(el.value);
              }}
              className="px-4 py-1.5 bg-black text-white text-xs font-semibold rounded-md hover:bg-gray-800"
            >
              Set Sync Code
            </button>
          </div>
          {lastSyncedTime && (
            <p className="text-[11px] text-gray-400">
              Last synced with Cloud at: {lastSyncedTime}
            </p>
          )}
        </div>
      )}

      {/* SECTION 1: TO-DO LIST */}
      <section className="card space-y-6">
        
        {/* Section Header & Date Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-black" />
            <h2 className="text-xl font-bold text-gray-900">Daily To-Do List</h2>
          </div>

          {/* Date Picker & Quick Selection */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Viewing Date:</span>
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
              onChange={e => setSelectedDate(e.target.value)}
              className="px-3 py-1 text-xs bg-white border border-gray-300 rounded-md font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder={`Add a task for ${selectedDate}...`}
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
              No tasks added for {selectedDate}. Type above to add your task!
            </p>
          )}
        </div>

      </section>

      {/* SECTION 2: SHORT-TERM GOALS */}
      <section className="card space-y-6">
        <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
          <Target className="w-5 h-5 text-black" />
          <h2 className="text-xl font-bold text-gray-900">Short-Term Goals</h2>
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
        <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
          <Compass className="w-5 h-5 text-black" />
          <h2 className="text-xl font-bold text-gray-900">Long-Term Goals</h2>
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
          <span>Daily Productivity Dashboard • Cloud Real-Time Sync Active (Code: <code className="font-mono bg-gray-100 px-1 py-0.5 rounded">{syncCode}</code>)</span>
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
