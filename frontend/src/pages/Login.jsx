import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Leaf, Star, ShoppingBag, ArrowRight } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Login.css';

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    try {
      const response = await api.post('/users/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      const data = response.data;
      login(data.access_token, {
        ...data.user,
        role: data.role,
        is_active: data.is_active,
      });

      if (data.role === 'admin') navigate('/admin');
      else if (data.role === 'driver') navigate('/driver');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await api.post('/users/google-login', {
        credential: credentialResponse.credential,
      });

      const data = response.data;
      login(data.access_token, {
        ...data.user,
        role: data.role,
        is_active: data.is_active,
      });
      if (data.role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Google Login failed');
    }
  };

  return (
    <div className="login-root">
      {/* ── Left panel ── */}
      <div className="login-hero">
        <div className="login-hero-blobs">
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="blob blob-3" />
        </div>

        <div className="login-hero-content">
          {/* Brand */}
          <div className="login-brand">
            <div className="login-brand-icon">
              <img src="/logo.png" alt="FreshCart logo" className="login-brand-logo" />
            </div>
            <span className="login-brand-name">FreshCart</span>
          </div>

          {/* Headline */}
          <h1 className="login-hero-headline">
            Fresh groceries,<br />delivered fast 🌿
          </h1>
          <p className="login-hero-sub">
            Shop smarter with AI-powered recommendations and same-day delivery right to your door.
          </p>

          {/* Feature pills */}
          <div className="login-features">
            {[
              { icon: <Leaf size={14} />, label: '100% Fresh Produce' },
              { icon: <Star size={14} />, label: 'AI Recommendations' },
              { icon: <ShoppingBag size={14} />, label: 'Same-Day Delivery' },
            ].map(({ icon, label }) => (
              <div className="login-feature-pill" key={label}>
                {icon}
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="login-form-panel">
        <div className="login-form-inner animate-fade-in">

          {/* Header */}
          <div className="login-form-header">
            <div className="login-form-badge">Welcome back</div>
            <h2 className="login-form-title">Sign in to your account</h2>
            <p className="login-form-subtitle">Enter your credentials to continue shopping</p>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error" role="alert">
              <span className="login-error-icon">⚠</span>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="login-form" noValidate>

            {/* Email */}
            <div className={`login-field ${focusedField === 'email' ? 'login-field--focused' : ''} ${email ? 'login-field--filled' : ''}`}>
              <label className="login-label" htmlFor="login-email">Email address</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <Mail size={16} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  className="login-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className={`login-field ${focusedField === 'password' ? 'login-field--focused' : ''} ${password ? 'login-field--filled' : ''}`}>
              <label className="login-label" htmlFor="login-password">Password</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="login-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              id="login-submit-btn"
              disabled={loading}
              className={`login-btn-submit ${loading ? 'login-btn-submit--loading' : ''}`}
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="login-divider">
            <span>or continue with</span>
          </div>

          {/* Google */}
          <div className="login-google-wrap">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google Login Failed')}
            />
          </div>

          {/* Footer links */}
          <div className="login-form-footer">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="login-link">Create one free</Link>
            </p>
            <Link to="/" className="login-guest-link">
              Continue as guest →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
