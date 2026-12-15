import React, { useState, useEffect } from 'react';
import '../UserStyles/Form.css';
import { useDispatch, useSelector } from 'react-redux';
import {
  resetPassword,
  removeErrors,
  removeSuccess,
} from '../features/users/userSlice';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';
import { useNavigate, useParams } from 'react-router-dom';

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userId } = useParams();

  const { loading, error, resetPasswordSuccess } = useSelector(
    (state) => state.user
  );

  const [formData, setFormData] = useState({
    resetToken: '',
    newPassword: '',
  });

  const { resetToken, newPassword } = formData;

  const changeHandler = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const submitHandler = (e) => {
    e.preventDefault();

    if (!resetToken || !newPassword) {
      toast.error('All fields are required');
      return;
    }

    dispatch(resetPassword({ userId, resetToken, newPassword }));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeErrors());
    }

    if (resetPasswordSuccess) {
      toast.success('Password reset successfully');

      dispatch(removeSuccess());

      setTimeout(() => {
        navigate('/login');
      }, 1000);
    }
  }, [error, resetPasswordSuccess, dispatch, navigate]);

  return (
    <div className="page-shell page-shell--narrow auth-page">
      {loading && <Loader />}

      <div className="nova-card nova-card--pad auth-card">
        <div className="auth-card-head">
          <h2>Create a new password</h2>
          <p>Enter the code from your email and choose a new password.</p>
        </div>

        <form className="auth-card-form" onSubmit={submitHandler}>
          <div className="nova-field">
            <label htmlFor="reset-token">Reset code</label>
            <input
              id="reset-token"
              type="text"
              name="resetToken"
              placeholder="Enter 6-digit reset code"
              value={resetToken}
              onChange={changeHandler}
            />
          </div>

          <div className="nova-field">
            <label htmlFor="reset-new-password">New password</label>
            <input
              id="reset-new-password"
              type="password"
              name="newPassword"
              placeholder="Enter new password"
              value={newPassword}
              onChange={changeHandler}
            />
          </div>

          <button type="submit" className="nova-btn nova-btn--block">
            Reset Password
          </button>

          <p className="auth-hint">
            Password must contain uppercase, lowercase, number &amp; symbol.
          </p>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
