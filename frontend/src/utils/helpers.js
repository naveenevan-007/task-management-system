import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatRelativeDate = (date) => {
  if (!date) return '—';
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return formatDistanceToNow(d, { addSuffix: true });
};

export const isOverdue = (dueDate, status) => {
  if (!dueDate || status === 'completed') return false;
  return isPast(new Date(dueDate));
};

export const priorityConfig = {
  high:   { label: 'High',   color: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400',    dot: 'bg-red-500' },
  medium: { label: 'Medium', color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400', dot: 'bg-amber-500' },
  low:    { label: 'Low',    color: 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400', dot: 'bg-green-500' }
};

export const statusConfig = {
  pending:     { label: 'Pending',     color: 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300' },
  'in-progress': { label: 'In Progress', color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400' },
  completed:   { label: 'Completed',   color: 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400' }
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const cn = (...classes) => classes.filter(Boolean).join(' ');
