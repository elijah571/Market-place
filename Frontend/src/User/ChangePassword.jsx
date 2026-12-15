import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageTitle from '../components/PageTitle';
import apiClient from '../utils/apiClient';
import '../UserStyles/Form.css';

const ChangePassword = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiClient.put('/users/change-password', form);
      toast.success('Password updated');
      navigate('/profile');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle title="Change Password" />
      <div className="page-shell page-shell--narrow auth-page">
        <div className="nova-card nova-card--pad auth-card">
          <div className="auth-card-head">
            <h2>Change password</h2>
            <p>Update your password to keep your account secure.</p>
          </div>
          <form className="auth-card-form" onSubmit={onSubmit}>
            <div className="nova-field">
              <label htmlFor="current-password">Current password</label>
              <input
                id="current-password"
                type="password"
                placeholder="Current Password"
                value={form.currentPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                required
              />
            </div>
            <div className="nova-field">
              <label htmlFor="new-password">New password</label>
              <input
                id="new-password"
                type="password"
                placeholder="New Password"
                value={form.newPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                required
              />
            </div>
            <div className="nova-field">
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                type="password"
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={(e) => setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                required
              />
            </div>
            <button className="nova-btn nova-btn--block" disabled={saving}>
              {saving ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default ChangePassword;
