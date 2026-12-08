import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { user, role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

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
            Use this workspace to manage daily appointments and advance patient
            statuses along the visit lifecycle: booked → checked-in →
            in-consultation → completed.
          </p>
        </div>
      </div>
    </section>
  );
}
