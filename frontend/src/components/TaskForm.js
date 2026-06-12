import React, { useState } from 'react';
import { Spinner } from './UI';

const TaskForm = ({ initialValues = {}, onSubmit, submitLabel = 'Save Task', loading }) => {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    status: initialValues.status || 'pending',
    priority: initialValues.priority || 'medium',
    dueDate: initialValues.dueDate ? initialValues.dueDate.split('T')[0] : '',
    tags: initialValues.tags?.join(', ') || ''
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    else if (form.title.length < 3) errs.title = 'Title must be at least 3 characters';
    else if (form.title.length > 100) errs.title = 'Title cannot exceed 100 characters';
    if (form.description.length > 2000) errs.description = 'Description too long';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || undefined,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : []
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="label">Title <span className="text-red-500">*</span></label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          className={`input ${errors.title ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
      </div>

      <div>
        <label className="label">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Add details about this task..."
          rows={4}
          className={`input resize-none ${errors.description ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        <div className="mt-1 flex justify-between">
          {errors.description ? <p className="text-xs text-red-500">{errors.description}</p> : <span />}
          <p className="text-xs text-gray-400">{form.description.length}/2000</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">Status</label>
          <select name="status" value={form.status} onChange={handleChange} className="input">
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label className="label">Priority</label>
          <select name="priority" value={form.priority} onChange={handleChange} className="input">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label className="label">Due Date</label>
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            min={new Date().toISOString().split('T')[0]}
            className="input"
          />
        </div>
      </div>

      <div>
        <label className="label">Tags <span className="text-gray-400 font-normal">(comma separated)</span></label>
        <input
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="frontend, backend, urgent"
          className="input"
        />
      </div>

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? <Spinner size="sm" /> : submitLabel}
      </button>
    </form>
  );
};

export default TaskForm;
