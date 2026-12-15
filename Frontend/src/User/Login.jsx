import React, { useEffect, useState } from 'react';
import '../UserStyles/Form.css';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  login,
  removeErrors,
  removeSuccess,
} from '../features/users/userSlice';
import Loader from '../components/Loader';
import AuthShell from '../components/AuthShell';

const Login = () => {
  const { success, loading, error, isAuthenticated } = useSelector(
    (state) => state.user
  );
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from
    ? `${location.state.from.pathname || '/'}${location.state.from.search || ''}${
        location.state.from.hash || ''
      }`
    : '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loginSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill all required fields');
      return;
    }

    dispatch(login({ email, password }));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => {
    if (success) {
      toast.success('Login successful');
      dispatch(removeSuccess());
      navigate(redirectTo, { replace: true });
    }
  }, [dispatch, success, navigate, redirectTo]);

  if (loading) return <Loader />;

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="picks up right where you left off."
      description="Sign in to keep your cart, saved products, and order history in sync across every device."
      alternateLink={{ to: '/signup', label: 'Create account' }}
    >
      <form className="auth-form" onSubmit={loginSubmit}>
        <div className="auth-form-head">
          <h2>Sign in</h2>
          <p>Enter your details to access your account.</p>
        </div>

        <div className="auth-form-fields">
          <div className="nova-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="nova-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter Password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="auth-form-aux">
            <Link to="/resetToken" className="nova-link">
              Forgot password?
            </Link>
          </div>

          <button className="nova-btn nova-btn--block" type="submit">
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </div>

        <p className="auth-form-links">
          Don&apos;t have an account? <Link to="/signup">Sign up here</Link>
        </p>
      </form>
    </AuthShell>
  );
};

export default Login;
