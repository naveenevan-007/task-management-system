import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { PageHeader, Spinner } from '../components/UI';
import { getInitials, formatDate } from '../utils/helpers';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [activeTab, setActiveTab] = useState('profile');

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
    if (profileErrors[name]) setProfileErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) setPasswordErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileForm.name.trim()) errs.name = 'Name is required';
    if (!profileForm.email) errs.email = 'Email is required';
    if (Object.keys(errs).length > 0) { setProfileErrors(errs); return; }
    setProfileLoading(true);
    try {
      const { data } = await authAPI.updateProfile(profileForm);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!passwordForm.currentPassword) errs.currentPassword = 'Current password required';
    if (!passwordForm.newPassword) errs.newPassword = 'New password required';
    else if (passwordForm.newPassword.length < 6) errs.newPassword = 'Must be at least 6 characters';
    if (passwordForm.newPassword !== passwordForm.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length > 0) { setPasswordErrors(errs); return; }
    setPasswordLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password changed!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <Layout>
      <PageHeader title="Profile" subtitle="Manage your account settings" />

      <div className="max-w-2xl">
        {/* Avatar card */}
        <div className="card p-6 mb-5 flex items-center gap-4">
          <div className="w-16 h-16 bg-brand-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {getInitials(user?.name)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">{user?.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 rounded-full capitalize">{user?.role}</span>
              {user?.createdAt && <span className="text-xs text-gray-400">Member since {formatDate(user.createdAt)}</span>}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 card p-1 w-fit">
          {['profile', 'security'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium rounded-lg capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-brand-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {tab === 'profile' ? '👤 Profile' : '🔒 Security'}
            </button>
          ))}
        </div>

        {activeTab === 'profile' ? (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-5">Personal Information</h3>
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label className="label">Full name</label>
                <input name="name" value={profileForm.name} onChange={handleProfileChange}
                  className={`input ${profileErrors.name ? 'border-red-400' : ''}`} />
                {profileErrors.name && <p className="mt-1 text-xs text-red-500">{profileErrors.name}</p>}
              </div>
              <div>
                <label className="label">Email</label>
                <input name="email" type="email" value={profileForm.email} onChange={handleProfileChange}
                  className={`input ${profileErrors.email ? 'border-red-400' : ''}`} />
                {profileErrors.email && <p className="mt-1 text-xs text-red-500">{profileErrors.email}</p>}
              </div>
              <button type="submit" className="btn-primary" disabled={profileLoading}>
                {profileLoading ? <Spinner size="sm" /> : 'Save changes'}
              </button>
            </form>
          </div>
        ) : (
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-5">Change Password</h3>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {['currentPassword', 'newPassword', 'confirmPassword'].map((field) => (
                <div key={field}>
                  <label className="label">
                    {field === 'currentPassword' ? 'Current password' : field === 'newPassword' ? 'New password' : 'Confirm new password'}
                  </label>
                  <input name={field} type="password" value={passwordForm[field]} onChange={handlePasswordChange}
                    placeholder="••••••••"
                    className={`input ${passwordErrors[field] ? 'border-red-400' : ''}`} />
                  {passwordErrors[field] && <p className="mt-1 text-xs text-red-500">{passwordErrors[field]}</p>}
                </div>
              ))}
              <button type="submit" className="btn-primary" disabled={passwordLoading}>
                {passwordLoading ? <Spinner size="sm" /> : 'Change password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Profile;
