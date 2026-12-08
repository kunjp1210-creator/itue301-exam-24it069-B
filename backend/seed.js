const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Shah',
    specialization: 'Orthopedics',
    consultationFee: 800,
    isAvailable: false,
  },
  {
    name: 'Dr. Kavya Desai',
    specialization: 'Pediatrics',
    consultationFee: 450,
    isAvailable: true,
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in backend/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  for (const docData of SEED_DOCTORS) {
    await Doctor.findOneAndUpdate(
      { name: docData.name, specialization: docData.specialization },
      { $setOnInsert: docData },
      { upsert: true, new: true, runValidators: true }
    );
  }

  const doctorEmail = 'doctor@medislot.in';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const doctorPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Mehta',
      email: doctorEmail,
      password: doctorPassword,
      phone: '9876501234',
      role: 'doctor',
    });
    console.log('Seeded doctor account: doctor@medislot.in / Doctor@123');
  }

  const patientEmail = 'patient@medislot.in';
  const existingPatientUser = await User.findOne({ email: patientEmail });
  if (!existingPatientUser) {
    const patientPassword = await bcrypt.hash('Patient@123', 10);
    await User.create({
      name: 'Kunj Patel',
      email: patientEmail,
      password: patientPassword,
      phone: '9876543210',
      role: 'patient',
    });
    console.log('Seeded patient account: patient@medislot.in / Patient@123');
  }

  const totalDoctors = await Doctor.countDocuments();
  console.log(`Seeding complete. Total doctors in database: ${totalDoctors}`);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
