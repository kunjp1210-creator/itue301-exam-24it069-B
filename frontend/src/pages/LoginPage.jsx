import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('patient');
  const [error, setError] = useState('');
  const { token, user, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const displayName = email.split('@')[0] || 'MediSlot User';
    login({
      user: { name: displayName, email: email.trim(), role: selectedRole },
      token: `demo-token-${selectedRole}`,
      role: selectedRole,
    });

    navigate(selectedRole === 'doctor' ? '/doctor' : '/book');
  };

  return (
    <section className="page-section page-section--narrow">
      <div className="card">
        <h1>MediSlot Clinic Login</h1>
        <p className="subtitle">
          Sign in to book appointments, track visits, or manage patient flow.
        </p>

        {token && (
          <div className="notice notice--info">
            <p>
              Currently signed in as <strong>{user?.email || user?.name}</strong>{' '}
              ({role}).
            </p>
            <button type="button" className="btn btn--ghost" onClick={logout}>
              Sign out
            </button>
          </div>
        )}

        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form__field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="patient@medislot.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form__field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form__field">
            <label htmlFor="login-role">Role (Preview)</label>
            <select
              id="login-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>

          <button type="submit" className="btn btn--primary">
            Sign In
          </button>
        </form>
      </div>
    </section>
  );
}
