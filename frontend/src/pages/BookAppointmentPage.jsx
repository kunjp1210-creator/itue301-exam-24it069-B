import { useEffect, useState } from 'react';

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

const FALLBACK_DOCTORS = [
  {
    _id: 'doc-1',
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: 'doc-2',
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    _id: 'doc-3',
    name: 'Dr. Rohan Shah',
    specialization: 'Orthopedics',
    consultationFee: 800,
    isAvailable: false,
  },
];

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function BookAppointmentPage() {
  const [doctors, setDoctors] = useState(FALLBACK_DOCTORS);
  const [doctorId, setDoctorId] = useState(FALLBACK_DOCTORS[0]._id);
  const [date, setDate] = useState(getTodayISO);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL;
    if (!apiBase) return;

    let ignore = false;
    fetch(`${apiBase}/api/v1/doctors`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((payload) => {
        const list = Array.isArray(payload) ? payload : payload?.doctors;
        if (!ignore && Array.isArray(list) && list.length > 0) {
          setDoctors(list);
          setDoctorId(list[0]._id);
        }
      })
      .catch(() => {
        // Keep fallback doctor list while backend is not connected in Task 1.
      });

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

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedDoctor) return;
    setConfirmation(
      `Appointment request prepared for ${selectedDoctor.name} on ${date} at ${timeSlot} (${visitType}) — Payable fee: ₹${payableFee}.`
    );
  };

  return (
    <section className="page-section page-section--narrow">
      <div className="card">
        <h1>Book an Appointment</h1>
        <p className="subtitle">
          Select a specialist, preferred date, time slot, and visit type.
        </p>

        <form className="form" onSubmit={handleSubmit}>
          <div className="form__field">
            <label htmlFor="book-doctor">Doctor</label>
            <select
              id="book-doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {doc.isAvailable === false ? ' [Unavailable]' : ''}
                </option>
              ))}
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

          <button type="submit" className="btn btn--primary">
            Book Appointment
          </button>
        </form>

        {confirmation && (
          <p className="alert alert--success" role="status">
            {confirmation}
          </p>
        )}
      </div>
    </section>
  );
}
