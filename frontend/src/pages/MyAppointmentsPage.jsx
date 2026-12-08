import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

const SAMPLE_APPOINTMENTS = [
  {
    _id: 'appt-1',
    appointmentNo: 'MS1733640101',
    doctorName: 'Dr. Aarav Mehta',
    date: '2026-12-10T00:00:00.000Z',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    _id: 'appt-2',
    appointmentNo: 'MS1733640102',
    doctorName: 'Dr. Priya Nair',
    date: '2026-12-09T00:00:00.000Z',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 650,
  },
  {
    _id: 'appt-3',
    appointmentNo: 'MS1733640103',
    doctorName: 'Dr. Aarav Mehta',
    date: '2026-12-08T00:00:00.000Z',
    timeSlot: '10:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 500,
  },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(SAMPLE_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo
          ? { ...item, status: 'cancelled' }
          : item
      )
    );
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <h1>My Appointments</h1>
        <p className="subtitle">
          Track upcoming and past clinic visits and manage booked slots.
        </p>
      </div>

      {appointments.length === 0 ? (
        <p className="empty-state">No appointments found.</p>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
