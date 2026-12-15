import React, { useState, useEffect } from 'react';
import '../UserStyles/Form.css';
import { useDispatch, useSelector } from 'react-redux';
import {
  sendResetToken,
  removeErrors,
  removeSuccess,
} from '../features/users/userSlice';
import { toast } from 'react-toastify';
import Loader from '../components/Loader';
import { useNavigate, Link } from 'react-router-dom';

const ResetPasswordToken = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, resetTokenSent, resetUserId } = useSelector(
    (state) => state.user
  );

  const [email, setEmail] = useState('');

  const submitHandler = (e) => {
    e.preventDefault();

    if (!email) {
      toast.error('Email is required');
      return;
    }

    dispatch(sendResetToken(email));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeErrors());
    }

    if (resetTokenSent && resetUserId) {
      toast.success('Reset token sent to your email');

      dispatch(removeSuccess());

      // ✅ AUTO REDIRECT
      setTimeout(() => {
        navigate(`/reset-password/${resetUserId}`);
      }, 1200);
    }
  }, [error, resetTokenSent, resetUserId, dispatch, navigate]);

  return (
    <div className="page-shell page-shell--narrow auth-page">
      {loading && <Loader />}

      <div className="nova-card nova-card--pad auth-card">
        <div className="auth-card-head">
          <h2>Forgot password?</h2>
          <p>Enter your email and we&apos;ll send you a reset code.</p>
        </div>

        <form className="auth-card-form" onSubmit={submitHandler}>
          <div className="nova-field">
            <label htmlFor="reset-email">Email</label>
            <input
              id="reset-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="nova-btn nova-btn--block">
            Send Reset Token
          </button>

          <p className="auth-hint">
            Check your email for the 6-digit reset code.
          </p>

          <p className="auth-form-links">
            <Link to="/login">Back to login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordToken;
