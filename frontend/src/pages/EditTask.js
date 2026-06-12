import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { tasksAPI } from '../services/api';
import TaskForm from '../components/TaskForm';
import Layout from '../components/Layout';
import { PageHeader, Spinner } from '../components/UI';

const EditTask = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await tasksAPI.getOne(id);
        setTask(data.task);
      } catch {
        toast.error('Task not found');
        navigate('/tasks');
      } finally {
        setFetchLoading(false);
      }
    };
    fetchTask();
  }, [id, navigate]);

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await tasksAPI.update(id, data);
      toast.success('Task updated!');
      navigate(`/tasks/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return (
    <Layout>
      <div className="flex justify-center py-16"><Spinner size="lg" /></div>
    </Layout>
  );

  return (
    <Layout>
      <PageHeader
        title="Edit Task"
        subtitle={task?.title}
        action={<Link to={`/tasks/${id}`} className="btn-secondary">← Cancel</Link>}
      />
      <div className="max-w-2xl">
        <div className="card p-6">
          {task && <TaskForm initialValues={task} onSubmit={handleSubmit} submitLabel="Save Changes" loading={loading} />}
        </div>
      </div>
    </Layout>
  );
};

export default EditTask;
