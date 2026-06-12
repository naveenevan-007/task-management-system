import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { tasksAPI } from '../services/api';
import TaskForm from '../components/TaskForm';
import Layout from '../components/Layout';
import { PageHeader } from '../components/UI';

const CreateTask = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: res } = await tasksAPI.create(data);
      toast.success('Task created!');
      navigate(`/tasks/${res.task._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <PageHeader
        title="New Task"
        subtitle="Add a task to your list"
        action={<Link to="/tasks" className="btn-secondary">← Back to tasks</Link>}
      />
      <div className="max-w-2xl">
        <div className="card p-6">
          <TaskForm onSubmit={handleSubmit} submitLabel="Create Task" loading={loading} />
        </div>
      </div>
    </Layout>
  );
};

export default CreateTask;
