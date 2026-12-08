import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, authHeaders } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setLoadError('');
      try {
        const response = await fetch(`${API_BASE_URL}/doctors`);
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Failed to load doctors.');
        }
        const list = Array.isArray(data) ? data : data.doctors || data.data || [];
        if (!ignore) {
          setDoctors(list);
          if (list.length > 0) {
            setDoctorId(list[0]._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(
            err.message || 'Unable to load doctors. Please try again.'
          );
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setBookedAppointmentNo('');

    if (!doctorId) {
      setSubmitError('Please select a doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Could not book appointment.');
      }

      const created = data.appointment || data.data || data;
      setBookedAppointmentNo(created.appointmentNo || 'Confirmed');
    } catch (err) {
      setSubmitError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section page-section--narrow">
      <div className="card">
        <h1>Book an Appointment</h1>
        <p className="subtitle">
          Select a specialist, preferred date, time slot, and visit type.
        </p>

        {loadingDoctors && (
          <p className="notice" role="status">
            Loading available doctors...
          </p>
        )}

        {loadError && (
          <p className="alert alert--error" role="alert">
            {loadError}
          </p>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form__field">
            <label htmlFor="book-doctor">Doctor</label>
            <select
              id="book-doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              disabled={loadingDoctors || doctors.length === 0}
              required
            >
              {doctors.length === 0 ? (
                <option value="">No doctors available</option>
              ) : (
                doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {doc.isAvailable === false ? ' [Unavailable]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form__field">
            <label htmlFor="book-date">Appointment Date</label>
            <input
              id="book-date"
              type="date"
              min={getTodayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form__field">
            <label htmlFor="book-timeslot">Time Slot</label>
            <select
              id="book-timeslot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {ALLOWED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="form__fieldset">
            <legend>Visit Type</legend>
            <div className="radio-group">
              <label className="radio-option">
                <input
                  type="radio"
                  name="visitType"
                  value="in-person"
                  checked={visitType === 'in-person'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                In-Person (100% fee)
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="visitType"
                  value="video"
                  checked={visitType === 'video'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                Video Consultation (80% fee)
              </label>
            </div>
          </fieldset>

          <div className="fee-banner" aria-live="polite">
            Payable fee: <strong>₹{payableFee}</strong>
          </div>

          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting || loadingDoctors || !doctorId}
          >
            {submitting ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>

        {submitError && (
          <p className="alert alert--error" role="alert">
            {submitError}
          </p>
        )}

        {bookedAppointmentNo && (
          <p className="alert alert--success" role="status">
            Appointment booked successfully! Appointment Number:{' '}
            <strong>{bookedAppointmentNo}</strong>
          </p>
        )}
      </div>
    </section>
  );
}
