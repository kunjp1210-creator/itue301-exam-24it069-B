import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user, role } = useAuth();

  return (
    <section className="page-section">
      <div className="card">
        <h1>Doctor Panel</h1>
        <p className="subtitle">
          Signed in as <strong>{user?.name || 'Doctor'}</strong> ({role}).
        </p>
        <div className="placeholder-box">
          <h2>Patient Visit Status Updates</h2>
          <p>
            Status transition controls (booked → checked-in → in-consultation →
            completed) and doctor availability toggles will appear here.
          </p>
        </div>
      </div>
    </section>
  );
}
