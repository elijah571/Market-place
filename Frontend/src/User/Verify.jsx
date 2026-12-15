import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  verifyAccount,
  removeErrors,
  removeSuccess,
} from '../features/users/userSlice';
import '../UserStyles/Form.css';
import { toast } from 'react-toastify';

const VerifyCode = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [code, setCode] = useState('');

  const { loading, error, verifySuccess } = useSelector((state) => state.user);

  // Handle verification submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code) return toast.error('Please enter the verification code');
    dispatch(verifyAccount(code));
  };

  // Handle success + errors
  useEffect(() => {
    if (verifySuccess) {
      toast.success('Account verified successfully 🎉');

      setTimeout(() => {
        dispatch(removeSuccess());
        navigate('/login');
      }, 2000);
    }

    if (error) {
      toast.error(error);
      setTimeout(() => {
        dispatch(removeErrors());
      }, 2500);
    }
  }, [verifySuccess, error, dispatch, navigate]);

  return (
    <div className="page-shell page-shell--narrow auth-page">
      <div className="nova-card nova-card--pad auth-card">
        <div className="auth-card-head">
          <h2>Verify your email</h2>
          <p>Enter the code we sent to your inbox to activate your account.</p>
        </div>

        <form className="auth-card-form" onSubmit={handleSubmit}>
          <div className="nova-field">
            <label htmlFor="verify-code">Verification code</label>
            <input
              id="verify-code"
              type="text"
              placeholder="Enter verification code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="nova-btn nova-btn--block" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Account'}
          </button>

          <p className="auth-hint">
            Didn&apos;t get it? Check your spam folder or request a new code.
          </p>
        </form>
      </div>
    </div>
  );
};

export default VerifyCode;
