import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  User, Mail, Lock, Eye, EyeOff,
  CheckCircle, UserPlus, ShoppingBag,
  Truck, Shield, Sparkles, ArrowRight
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Register.css';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    first_name: '', last_name: '',
    email: '', password: '', confirm_password: ''
  });
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  /* Password strength helpers */
  const pwdChecks = {
    length:    form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number:    /\d/.test(form.password),
    special:   /[^A-Za-z0-9]/.test(form.password),
  };
  const strengthScore = Object.values(pwdChecks).filter(Boolean).length;
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][strengthScore];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#eab308', '#22c55e', '#16a34a'][strengthScore];

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) { setError('Passwords do not match'); return; }
    const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=[\]{}|;':",.//<>?`~])[A-Za-z\d!@#$%^&*()_\-+=[\]{}|;':",.//<>?`~]{8,}$/;
    if (!pwdRegex.test(form.password)) {
      setError('Password must be at least 8 chars and contain uppercase, lowercase, number and special character');
      return;
    }
    setLoading(true);
    try {
      await api.post('/users/register', {
        first_name: form.first_name,
        last_name:  form.last_name,
        email:      form.email,
        password:   form.password,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res  = await api.post('/users/google-login', { credential: credentialResponse.credential });
      const data = res.data;
      login(data.access_token, { ...data.user, role: data.role, is_active: data.is_active });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Google Login failed');
    }
  };

  /* ── Success screen ── */
  if (success) return (
    <div className="register-root">
      <div className="register-success">
        <div className="register-success-icon">
          <CheckCircle size={48} color="#16a34a" />
        </div>
        <h2 className="register-success-title">You're all set! 🎉</h2>
        <p className="register-success-sub">Your account has been created. Redirecting you to sign in…</p>
        <div className="register-success-bar">
          <div className="register-success-bar-fill" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="register-root">

      {/* ── Left hero panel ── */}
      <div className="register-hero">
        <div className="register-hero-blobs">
          <div className="reg-blob reg-blob-1" />
          <div className="reg-blob reg-blob-2" />
          <div className="reg-blob reg-blob-3" />
        </div>

        <div className="register-hero-content">
          {/* Brand */}
          <div className="register-brand">
            <div className="register-brand-icon">
              <img src="/logo.png" alt="FreshCart logo" className="register-brand-logo" />
            </div>
            <span className="register-brand-name">FreshCart</span>
          </div>

          <h1 className="register-hero-headline">
            Your fresh start<br />begins here 🛒
          </h1>
          <p className="register-hero-sub">
            Create your free account and enjoy AI-powered shopping, exclusive deals, and same-day delivery.
          </p>

          {/* Perks */}
          <div className="register-perks">
            {[
              { icon: <Truck size={18} />,     title: 'Free Same-Day Delivery',   desc: 'On orders over $30' },
              { icon: <Sparkles size={18} />,  title: 'AI-Powered Picks',         desc: 'Tailored just for you' },
              { icon: <Shield size={18} />,    title: 'Secure & Private',         desc: 'Your data stays yours' },
            ].map(({ icon, title, desc }) => (
              <div className="register-perk" key={title}>
                <div className="register-perk-icon">{icon}</div>
                <div>
                  <p className="register-perk-title">{title}</p>
                  <p className="register-perk-desc">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Stats row */}
          <div className="register-stats">
            {[
              { value: '10K+', label: 'Happy customers' },
              { value: '500+', label: 'Fresh products' },
              { value: '4.9★', label: 'App rating' },
            ].map(({ value, label }) => (
              <div className="register-stat" key={label}>
                <span className="register-stat-value">{value}</span>
                <span className="register-stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="register-form-panel">
        <div className="register-form-inner animate-fade-in">

          {/* Header */}
          <div className="register-form-header">
            <div className="register-form-badge">
              <UserPlus size={12} />
              New account
            </div>
            <h2 className="register-form-title">Create your account</h2>
            <p className="register-form-subtitle">It's free and takes less than a minute</p>
          </div>

          {/* Error */}
          {error && (
            <div className="register-error" role="alert">
              <span className="register-error-icon">⚠</span>
              {error}
            </div>
          )}

          <form onSubmit={submit} className="register-form" noValidate>

            {/* Name row */}
            <div className="register-name-row">
              {[['first_name', 'First name'], ['last_name', 'Last name']].map(([name, label]) => (
                <div
                  key={name}
                  className={`register-field ${focusedField === name ? 'register-field--focused' : ''} ${form[name] ? 'register-field--filled' : ''}`}
                >
                  <label className="register-label" htmlFor={`reg-${name}`}>{label}</label>
                  <div className="register-input-wrap">
                    <span className="register-input-icon"><User size={15} /></span>
                    <input
                      id={`reg-${name}`}
                      name={name}
                      className="register-input"
                      placeholder={label}
                      value={form[name]}
                      onChange={handle}
                      onFocus={() => setFocusedField(name)}
                      onBlur={() => setFocusedField(null)}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Email */}
            <div className={`register-field ${focusedField === 'email' ? 'register-field--focused' : ''} ${form.email ? 'register-field--filled' : ''}`}>
              <label className="register-label" htmlFor="reg-email">Email address</label>
              <div className="register-input-wrap">
                <span className="register-input-icon"><Mail size={15} /></span>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  className="register-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handle}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className={`register-field ${focusedField === 'password' ? 'register-field--focused' : ''} ${form.password ? 'register-field--filled' : ''}`}>
              <label className="register-label" htmlFor="reg-password">Password</label>
              <div className="register-input-wrap">
                <span className="register-input-icon"><Lock size={15} /></span>
                <input
                  id="reg-password"
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  className="register-input"
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={handle}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  required
                />
                <button
                  type="button"
                  className="register-eye-btn"
                  onClick={() => setShowPwd(v => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {/* Strength meter — shown only while typing */}
              {form.password && (
                <div className="register-strength">
                  <div className="register-strength-bar">
                    {[1,2,3,4,5].map(i => (
                      <div
                        key={i}
                        className="register-strength-seg"
                        style={{ background: i <= strengthScore ? strengthColor : '#e5e7eb' }}
                      />
                    ))}
                  </div>
                  <span className="register-strength-label" style={{ color: strengthColor }}>
                    {strengthLabel}
                  </span>
                  <div className="register-pwd-checks">
                    {[
                      [pwdChecks.length,    '8+ characters'],
                      [pwdChecks.uppercase, 'Uppercase'],
                      [pwdChecks.lowercase, 'Lowercase'],
                      [pwdChecks.number,    'Number'],
                      [pwdChecks.special,   'Special char'],
                    ].map(([ok, label]) => (
                      <span key={label} className={`register-pwd-check ${ok ? 'register-pwd-check--ok' : ''}`}>
                        {ok ? <CheckCircle size={11} /> : <span className="check-dot" />}
                        {label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className={`register-field ${focusedField === 'confirm_password' ? 'register-field--focused' : ''} ${form.confirm_password ? 'register-field--filled' : ''}`}>
              <label className="register-label" htmlFor="reg-confirm">Confirm password</label>
              <div className="register-input-wrap">
                <span className="register-input-icon"><Lock size={15} /></span>
                <input
                  id="reg-confirm"
                  name="confirm_password"
                  type={showConfirm ? 'text' : 'password'}
                  className="register-input"
                  placeholder="Re-enter your password"
                  value={form.confirm_password}
                  onChange={handle}
                  onFocus={() => setFocusedField('confirm_password')}
                  onBlur={() => setFocusedField(null)}
                  required
                />
                <button
                  type="button"
                  className="register-eye-btn"
                  onClick={() => setShowConfirm(v => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {/* Match indicator */}
              {form.confirm_password && (
                <p className={`register-match ${form.password === form.confirm_password ? 'register-match--ok' : 'register-match--err'}`}>
                  {form.password === form.confirm_password ? '✓ Passwords match' : '✗ Passwords do not match'}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              id="register-submit-btn"
              disabled={loading}
              className={`register-btn-submit ${loading ? 'register-btn-submit--loading' : ''}`}
            >
              {loading ? (
                <><span className="register-spinner" /> Creating account…</>
              ) : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="register-divider"><span>or sign up with</span></div>

          {/* Google */}
          <div className="register-google-wrap">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError('Google Login Failed')}
            />
          </div>

          {/* Footer */}
          <div className="register-form-footer">
            <p>Already have an account? <Link to="/login" className="register-link">Sign in</Link></p>
            <Link to="/" className="register-guest-link">Continue as guest →</Link>
          </div>

        </div>
      </div>
    </div>
  );
}
