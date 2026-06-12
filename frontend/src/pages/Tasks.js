import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { tasksAPI } from '../services/api';
import TaskCard from '../components/TaskCard';
import Layout from '../components/Layout';
import { Spinner, EmptyState, PageHeader } from '../components/UI';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '', status: 'all', priority: 'all', sortBy: 'createdAt', sortOrder: 'desc'
  });
  const [page, setPage] = useState(1);
  const searchRef = useRef(null);
  const searchTimer = useRef(null);

  const fetchTasks = useCallback(async (params) => {
    setLoading(true);
    try {
      const { data } = await tasksAPI.getAll({ ...params, limit: 10 });
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks({ ...filters, page });
  }, [filters.status, filters.priority, filters.sortBy, filters.sortOrder, page, fetchTasks]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setFilters(prev => ({ ...prev, search: value }));
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(1);
      fetchTasks({ ...filters, search: value, page: 1 });
    }, 400);
  };

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleDelete = async (id) => {
    try {
      await tasksAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks({ ...filters, page });
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await tasksAPI.update(id, { status });
      toast.success('Status updated');
      fetchTasks({ ...filters, page });
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <Layout>
      <PageHeader
        title="Tasks"
        subtitle={`${pagination.total} task${pagination.total !== 1 ? 's' : ''} total`}
        action={<Link to="/tasks/new" className="btn-primary">+ New Task</Link>}
      />

      {/* Filters */}
      <div className="card p-4 mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              ref={searchRef}
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Search tasks..."
              className="input"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select value={filters.status} onChange={e => handleFilterChange('status', e.target.value)} className="input w-auto">
              <option value="all">All status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <select value={filters.priority} onChange={e => handleFilterChange('priority', e.target.value)} className="input w-auto">
              <option value="all">All priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={e => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                handleFilterChange('sortBy', sortBy);
                setFilters(prev => ({ ...prev, sortBy, sortOrder }));
              }}
              className="input w-auto"
            >
              <option value="createdAt-desc">Newest first</option>
              <option value="createdAt-asc">Oldest first</option>
              <option value="dueDate-asc">Due date ↑</option>
              <option value="dueDate-desc">Due date ↓</option>
              <option value="priority-desc">Priority ↑</option>
              <option value="title-asc">Title A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="🗒️"
          title="No tasks found"
          description={filters.search || filters.status !== 'all' ? 'Try adjusting your filters.' : 'Create your first task to get started.'}
          action={!filters.search && filters.status === 'all' && <Link to="/tasks/new" className="btn-primary">Create your first task</Link>}
        />
      ) : (
        <>
          <div className="space-y-3">
            {tasks.map(task => (
              <TaskCard key={task._id} task={task} onDelete={handleDelete} onStatusChange={handleStatusChange} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={pagination.current === 1}
                className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Page {pagination.current} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={pagination.current === pagination.pages}
                className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default Tasks;
