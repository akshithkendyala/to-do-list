import React, { useState, useEffect, useRef } from 'react';
import { Calendar, CheckSquare, Target, Compass, Trash2, Plus, Download, Upload, RefreshCw, CloudCheck, Cloud } from 'lucide-react';
import { fetchCloudData, saveCloudData, clearCloudData, CloudPayload } from './utils/cloudSync';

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

  const [isSyncing, setIsSyncing] = useState(false);
  const isSaving = useRef(false);

  // Sync from Master Cloud Database
  const pullFromCloud = async () => {
    if (isSaving.current) return;
    setIsSyncing(true);
    const cloud = await fetchCloudData();
    if (cloud) {
      setTasks(cloud.tasks || []);
      setShortGoals(cloud.shortGoals || []);
      setLongGoals(cloud.longGoals || []);

      localStorage.setItem('simple_todo_tasks', JSON.stringify(cloud.tasks || []));
      localStorage.setItem('simple_short_goals', JSON.stringify(cloud.shortGoals || []));
      localStorage.setItem('simple_long_goals', JSON.stringify(cloud.longGoals || []));
    }
    setIsSyncing(false);
  };

  // Initial Load & Automatic Sync on Window Focus / App Open
  useEffect(() => {
    pullFromCloud();

    // Sync automatically when user switches back to browser tab or unlocks phone
    const handleFocus = () => {
      pullFromCloud();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, []);

  // Helper to update local state and push immediately to Cloud Database
  const updateAndSave = (newTasks: Task[], newShort: Goal[], newLong: Goal[]) => {
    isSaving.current = true;
    setTasks(newTasks);
    setShortGoals(newShort);
    setLongGoals(newLong);

    localStorage.setItem('simple_todo_tasks', JSON.stringify(newTasks));
    localStorage.setItem('simple_short_goals', JSON.stringify(newShort));
    localStorage.setItem('simple_long_goals', JSON.stringify(newLong));

    saveCloudData({
      tasks: newTasks,
      shortGoals: newShort,
      longGoals: newLong
    }).then(() => {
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
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      date: selectedDate,
      priority: newTaskPriority,
      completed: false
    };
    const updated = [newTask, ...tasks];
    updateAndSave(updated, shortGoals, longGoals);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    updateAndSave(updated, shortGoals, longGoals);
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    updateAndSave(updated, shortGoals, longGoals);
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
    updateAndSave(tasks, updated, longGoals);
    setNewShortGoalTitle('');
    setNewShortGoalDate('');
  };

  const toggleShortGoal = (id: string) => {
    const updated = shortGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g);
    updateAndSave(tasks, updated, longGoals);
  };

  const deleteShortGoal = (id: string) => {
    const updated = shortGoals.filter(g => g.id !== id);
    updateAndSave(tasks, updated, longGoals);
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
    updateAndSave(tasks, shortGoals, updated);
    setNewLongGoalTitle('');
    setNewLongGoalDate('');
  };

  const toggleLongGoal = (id: string) => {
    const updated = longGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g);
    updateAndSave(tasks, shortGoals, updated);
  };

  const deleteLongGoal = (id: string) => {
    const updated = longGoals.filter(g => g.id !== id);
    updateAndSave(tasks, shortGoals, updated);
  };

  // Backup Data Download
  const handleExportBackup = () => {
    const backup = {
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

  // Import Backup JSON
  const handleImportBackup = () => {
    const jsonStr = prompt("Paste your backup JSON code here to import data:");
    if (!jsonStr) return;
    try {
      const data = JSON.parse(jsonStr);
      const importedTasks = Array.isArray(data.tasks) ? data.tasks : tasks;
      const importedShort = Array.isArray(data.shortGoals) ? data.shortGoals : shortGoals;
      const importedLong = Array.isArray(data.longGoals) ? data.longGoals : longGoals;
      updateAndSave(importedTasks, importedShort, importedLong);
      alert("Data imported successfully and synced across all devices!");
    } catch (e) {
      alert("Invalid JSON format. Please check the imported text.");
    }
  };

  // Clear Data (Wipes Cloud + Local Storage)
  const handleClearAll = () => {
    if (window.confirm("Are you sure you want to clear all tasks and goals? This will clear data across all your devices.")) {
      updateAndSave([], [], []);
      clearCloudData();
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
            Simple & convenient task and goal tracking system.
          </p>
        </div>

        {/* Current Date Display & Sync Status */}
        <div className="flex items-center space-x-3">
          <button
            onClick={pullFromCloud}
            disabled={isSyncing}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-lg transition"
            title="Click to force refresh latest cloud data"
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
          <span>Daily Productivity Dashboard • Rate-Limit Safe Lifetime Sync</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportBackup}
            className="flex items-center space-x-1 px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 text-gray-700 transition"
          >
            <Download className="w-3 h-3" />
            <span>Export JSON</span>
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
