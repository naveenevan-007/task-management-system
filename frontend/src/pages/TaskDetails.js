import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { tasksAPI } from '../services/api';
import Layout from '../components/Layout';
import { Badge, Spinner, Modal, PageHeader } from '../components/UI';
import { priorityConfig, statusConfig, formatDate, formatRelativeDate, isOverdue } from '../utils/helpers';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await tasksAPI.getOne(id);
        setTask(data.task);
      } catch {
        toast.error('Task not found');
        navigate('/tasks');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id, navigate]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await tasksAPI.delete(id);
      toast.success('Task deleted');
      navigate('/tasks');
    } catch {
      toast.error('Failed to delete task');
      setDeleting(false);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      const { data } = await tasksAPI.update(id, { status });
      setTask(data.task);
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return (
    <Layout>
      <div className="flex justify-center py-16"><Spinner size="lg" /></div>
    </Layout>
  );

  if (!task) return null;

  const pConfig = priorityConfig[task.priority];
  const sConfig = statusConfig[task.status];
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <Layout>
      <PageHeader
        title={task.title}
        action={
          <div className="flex gap-2">
            <Link to={`/tasks/${id}/edit`} className="btn-secondary">✏️ Edit</Link>
            <button onClick={() => setDeleteModal(true)} className="btn-danger">🗑️ Delete</button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Description</h2>
            {task.description ? (
              <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">{task.description}</p>
            ) : (
              <p className="text-gray-400 dark:text-gray-500 italic">No description provided.</p>
            )}
          </div>

          {/* Tags */}
          {task.tags?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {task.tags.map(tag => (
                  <span key={tag} className="px-2.5 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 rounded-full text-sm">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Activity log */}
          {task.activityLog?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Activity</h2>
              <div className="space-y-3">
                {[...task.activityLog].reverse().map((log, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-2 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{log.action}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        by {log.user} · {formatRelativeDate(log.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5 space-y-4">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Status</p>
              <select
                value={task.status}
                onChange={e => handleStatusChange(e.target.value)}
                className={`input text-sm font-medium ${sConfig.color}`}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 font-medium uppercase tracking-wide">Priority</p>
              <Badge className={`${pConfig.color} text-sm`}>
                <span className={`w-2 h-2 rounded-full ${pConfig.dot}`} />
                {pConfig.label}
              </Badge>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium uppercase tracking-wide">Due Date</p>
              <p className={`text-sm font-medium ${overdue ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                {task.dueDate ? (
                  <>📅 {formatDate(task.dueDate)} {overdue && <span className="text-red-500 font-normal">(overdue)</span>}</>
                ) : '—'}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium uppercase tracking-wide">Created</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{formatDate(task.createdAt)}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium uppercase tracking-wide">Last Updated</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{formatRelativeDate(task.updatedAt)}</p>
            </div>
          </div>

          <Link to={`/tasks/${id}/edit`} className="btn-primary w-full justify-center">
            ✏️ Edit Task
          </Link>
          <Link to="/tasks" className="btn-secondary w-full justify-center">
            ← All Tasks
          </Link>
        </div>
      </div>

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Task">
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Are you sure you want to delete <strong>"{task.title}"</strong>? This cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={handleDelete} className="btn-danger flex-1" disabled={deleting}>
            {deleting ? <Spinner size="sm" /> : 'Yes, delete'}
          </button>
          <button onClick={() => setDeleteModal(false)} className="btn-secondary flex-1">Cancel</button>
        </div>
      </Modal>
    </Layout>
  );
};

export default TaskDetails;
