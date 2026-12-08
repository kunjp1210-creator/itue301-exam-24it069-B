const STATUS_STYLES = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#5eead4',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    borderColor: '#d1d5db',
  },
};

function formatDateDDMMYYYY(value) {
  if (!value) return '';
  if (typeof value === 'string') {
    const isoDatePart = value.split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoDatePart)) {
      const [year, month, day] = isoDatePart.split('-');
      return `${day}/${month}/${year}`;
    }
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillStyle = STATUS_STYLES[status] ?? STATUS_STYLES.cancelled;

  return (
    <article className="appointment-card">
      <div className="appointment-card__header">
        <div>
          <span className="appointment-card__no">{appointmentNo}</span>
          <h3 className="appointment-card__doctor">{doctorName}</h3>
        </div>
        <div className="appointment-card__badges">
          {visitType === 'video' && (
            <span className="badge badge--video">VIDEO</span>
          )}
          <span className="badge badge--status" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <dl className="appointment-card__details">
        <div>
          <dt>Date</dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>
        <div>
          <dt>Time Slot</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit Type</dt>
          <dd>{visitType}</dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>₹{fee}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <div className="appointment-card__actions">
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => onCancel?.(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
