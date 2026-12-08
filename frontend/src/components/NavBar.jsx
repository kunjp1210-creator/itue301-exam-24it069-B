import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = (path) =>
    `navbar__link${location.pathname === path ? ' navbar__link--active' : ''}`;

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand">
          MediSlot
        </Link>

        <nav className="navbar__links" aria-label="Primary navigation">
          <Link to="/" className={navLinkClass('/')}>
            Login
          </Link>
          <Link to="/book" className={navLinkClass('/book')}>
            Book Appointment
          </Link>
          <Link
            to="/my-appointments"
            className={navLinkClass('/my-appointments')}
          >
            My Appointments
          </Link>
          <Link to="/doctor" className={navLinkClass('/doctor')}>
            Doctor Panel
          </Link>
        </nav>

        <div className="navbar__auth">
          {token ? (
            <>
              <span className="navbar__user">
                {user?.name || 'Signed in'} ({role})
              </span>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <span className="navbar__guest">Guest</span>
          )}
        </div>
      </div>
    </header>
  );
}
