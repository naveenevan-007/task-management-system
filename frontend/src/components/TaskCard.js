import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from './UI';
import { priorityConfig, statusConfig, formatDate, isOverdue } from '../utils/helpers';

const TaskCard = ({ task, onDelete, onStatusChange }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const overdue = isOverdue(task.dueDate, task.status);
  const pConfig = priorityConfig[task.priority];
  const sConfig = statusConfig[task.status];

  return (
    <div className="card p-4 hover:shadow-md transition-shadow duration-200 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge className={pConfig.color}>
              <span className={`w-1.5 h-1.5 rounded-full ${pConfig.dot}`} />
              {pConfig.label}
            </Badge>
            <Badge className={sConfig.color}>{sConfig.label}</Badge>
            {overdue && <Badge className="text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400">⚠ Overdue</Badge>}
          </div>

          <Link to={`/tasks/${task._id}`} className="font-semibold text-gray-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors line-clamp-1">
            {task.title}
          </Link>

          {task.description && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{task.description}</p>
          )}

          <div className="mt-3 flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
            {task.dueDate && (
              <span className={overdue ? 'text-red-500' : ''}>
                📅 {formatDate(task.dueDate)}
              </span>
            )}
            <span>🕐 {formatDate(task.createdAt)}</span>
            {task.tags?.length > 0 && (
              <span className="flex gap-1">
                {task.tags.slice(0, 3).map(tag => (
                  <span key={tag} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                    {tag}
                  </span>
                ))}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Quick status change */}
          <select
            value={task.status}
            onChange={e => onStatusChange(task._id, e.target.value)}
            className="text-xs bg-transparent border-none text-gray-400 focus:ring-0 cursor-pointer"
            title="Change status"
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <Link
            to={`/tasks/${task._id}/edit`}
            className="p-1.5 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
            title="Edit"
          >
            ✏️
          </Link>

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button onClick={() => onDelete(task._id)} className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
              <button onClick={() => setConfirmDelete(false)} className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">Cancel</button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              title="Delete"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
