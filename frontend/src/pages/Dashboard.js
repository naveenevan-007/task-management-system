import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { StatCard, Spinner, EmptyState, PageHeader } from '../components/UI';
import { formatDate, priorityConfig, statusConfig, isOverdue } from '../utils/helpers';
import Layout from '../components/Layout';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const Dashboard = () => {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await tasksAPI.getStats();
        setStats(data.stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const textColor = darkMode ? '#e5e7eb' : '#374151';
  const gridColor = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  const donutData = stats ? {
    labels: ['Pending', 'In Progress', 'Completed'],
    datasets: [{
      data: [stats.byStatus.pending, stats.byStatus['in-progress'], stats.byStatus.completed],
      backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  } : null;

  const barData = stats ? {
    labels: ['Low', 'Medium', 'High'],
    datasets: [{
      label: 'Tasks',
      data: [stats.byPriority.low, stats.byPriority.medium, stats.byPriority.high],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderRadius: 6,
      borderSkipped: false,
    }]
  } : null;

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: textColor, font: { size: 12 } }
      }
    }
  };

  const barOptions = {
    ...chartOptions,
    scales: {
      x: { ticks: { color: textColor }, grid: { color: gridColor } },
      y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor }, beginAtZero: true }
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
    </Layout>
  );

  return (
    <Layout>
      <PageHeader
        title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${user?.name?.split(' ')[0]}! 👋`}
        subtitle="Here's what's happening with your tasks today."
        action={<Link to="/tasks/new" className="btn-primary">+ New Task</Link>}
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Tasks" value={stats?.total || 0} icon="📋" />
        <StatCard label="In Progress" value={stats?.byStatus['in-progress'] || 0} icon="🔄" color="text-blue-600" bg="bg-blue-50 dark:bg-blue-900/20" />
        <StatCard label="Completed" value={stats?.byStatus.completed || 0} icon="✅" color="text-green-600" bg="bg-green-50 dark:bg-green-900/20" />
        <StatCard label="Overdue" value={stats?.overdue || 0} icon="⚠️" color="text-red-600" bg="bg-red-50 dark:bg-red-900/20" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm">Status Overview</h3>
            {donutData && donutData.datasets[0].data.some(v => v > 0) ? (
              <div className="max-w-[200px] mx-auto">
                <Doughnut data={donutData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { position: 'bottom', labels: { color: textColor, font: { size: 11 }, padding: 8 } } } }} />
              </div>
            ) : <EmptyState icon="📊" title="No data yet" description="Create tasks to see stats" />}
          </div>
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-sm">By Priority</h3>
            {barData && barData.datasets[0].data.some(v => v > 0) ? (
              <Bar data={barData} options={barOptions} />
            ) : <EmptyState icon="📊" title="No data yet" description="Create tasks to see stats" />}
          </div>
        </div>

        {/* Recent tasks */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Recent Tasks</h3>
            <Link to="/tasks" className="text-xs text-brand-600 dark:text-brand-400 hover:underline">View all</Link>
          </div>
          {stats?.recentTasks?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentTasks.map(task => {
                const sConfig = statusConfig[task.status];
                const overdue = isOverdue(task.dueDate, task.status);
                return (
                  <Link key={task._id} to={`/tasks/${task._id}`} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${priorityConfig[task.priority]?.dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${sConfig.color}`}>{sConfig.label}</span>
                        {task.dueDate && <span className={`text-xs ${overdue ? 'text-red-500' : 'text-gray-400'}`}>📅 {formatDate(task.dueDate)}</span>}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon="✨"
              title="No tasks yet"
              description="Create your first task to get started"
              action={<Link to="/tasks/new" className="btn-primary text-sm">Create task</Link>}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
