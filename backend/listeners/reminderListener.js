const appointmentEvents = require('../events/appointmentEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

appointmentEvents.on('appointment-booked', async (payload) => {
  const { appointmentNo, doctorName, date, timeSlot } = payload || {};
  try {
    const formattedDate =
      date instanceof Date ? date.toISOString().split('T')[0] : String(date);
    console.log(
      `[REMINDER] start [${new Date().toISOString()}] appointmentNo=${appointmentNo} doctor="${doctorName}" date=${formattedDate} slot=${timeSlot}`
    );

    await delay(2000);

    console.log(
      `[REMINDER] done [${new Date().toISOString()}] SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    console.error(
      `[REMINDER] error [${new Date().toISOString()}] ${err.message}`
    );
  }
});

appointmentEvents.on('error', (err) => {
  console.error(
    `[REMINDER] emitter error [${new Date().toISOString()}] ${err.message}`
  );
});
