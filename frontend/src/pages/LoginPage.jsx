import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { token, user, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Registration failed.');
        }

        if (data.token && data.user) {
          login({
            user: data.user,
            token: data.token,
            role: data.user.role,
          });
          navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
          return;
        }

        setSuccessMsg('Account registered! You can now sign in.');
        setMode('login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      const resolvedRole = data.user?.role || data.role || 'patient';
      login({
        user: data.user || { email: email.trim(), role: resolvedRole },
        token: data.token,
        role: resolvedRole,
      });

      navigate(resolvedRole === 'doctor' ? '/doctor' : '/book');
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section page-section--narrow">
      <div className="card">
        <h1>
          {mode === 'login' ? 'MediSlot Clinic Login' : 'Patient Registration'}
        </h1>
        <p className="subtitle">
          {mode === 'login'
            ? 'Sign in to book appointments, track visits, or manage patient flow.'
            : 'Create a patient account to book clinic and video consultations.'}
        </p>

        {token && (
          <div className="notice">
            <p>
              Signed in as <strong>{user?.email || user?.name}</strong> ({role}).
            </p>
            <button type="button" className="btn btn--ghost" onClick={logout}>
              Sign out
            </button>
          </div>
        )}

        <div className="filters-bar" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            className={`btn ${mode === 'login' ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn ${mode === 'register' ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
          >
            Register
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form__field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="Aarav Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form__field">
                <label htmlFor="auth-phone">Phone (10 digits)</label>
                <input
                  id="auth-phone"
                  type="tel"
                  pattern="[0-9]{10}"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form__field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="patient@medislot.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form__field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Patient Account'}
          </button>
        </form>

        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        {successMsg && (
          <p className="alert alert--success" role="status">
            {successMsg}
          </p>
        )}
      </div>
    </section>
  );
}
