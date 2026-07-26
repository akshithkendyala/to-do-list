import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import { useTasks } from '../../context/TaskContext';

export const AnalyticsCharts: React.FC = () => {
  const { tasks } = useTasks();

  // Weekly Completion Trend Data
  const weeklyData = [
    { day: 'Mon', completed: 5, pending: 1 },
    { day: 'Tue', completed: 7, pending: 2 },
    { day: 'Wed', completed: 6, pending: 0 },
    { day: 'Thu', completed: 8, pending: 1 },
    { day: 'Fri', completed: 4, pending: 2 },
    { day: 'Sat', completed: 9, pending: 0 },
    { day: 'Sun', completed: tasks.filter(t => t.completed).length, pending: tasks.filter(t => !t.completed).length }
  ];

  // Category Distribution Data
  const categoryCounts: Record<string, number> = {};
  tasks.forEach(t => {
    categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
  });

  const pieColors = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#eab308', '#ec4899', '#14b8a6', '#64748b'];

  const categoryData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    value: categoryCounts[cat]
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Weekly Completion Bar Chart */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-emerald-500" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Weekly Task Completion Velocity
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Completed vs pending tasks across current week
            </p>
          </div>
        </div>

        <div className="h-64 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="completed" fill="#22c55e" radius={[6, 6, 0, 0]} name="Completed" />
              <Bar dataKey="pending" fill="#64748b" radius={[6, 6, 0, 0]} name="Pending" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdown Pie Chart */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center space-x-2">
          <PieChartIcon className="w-5 h-5 text-indigo-500" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Category Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Task focus spread by category
            </p>
          </div>
        </div>

        <div className="h-64 w-full flex items-center justify-center pt-4">
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-xs text-slate-400">No category data to display</div>
          )}
        </div>
      </div>

    </div>
  );
};
