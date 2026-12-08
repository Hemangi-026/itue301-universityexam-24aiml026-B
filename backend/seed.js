require('dotenv').config();
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

// Idempotent doctor seed: keyed by name, so re-running never duplicates.
const DOCTORS = [
    { name: 'Dr. Anjali Mehta',    specialization: 'General Physician', consultationFee: 500,  isAvailable: true },
    { name: 'Dr. Rohan Desai',     specialization: 'Cardiologist',      consultationFee: 1500, isAvailable: true },
    { name: 'Dr. Kavita Nair',     specialization: 'Dermatologist',     consultationFee: 800,  isAvailable: true },
    { name: 'Dr. Sameer Joshi',    specialization: 'Pediatrician',      consultationFee: 350,  isAvailable: false }
];

(async () => {
    await connectDB();

    // --- Doctors (upsert by name: no duplicates on re-run) ---
    for (const d of DOCTORS) {
        await Doctor.findOneAndUpdate(
            { name: d.name },
            { ...d },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }
    const all = await Doctor.find().sort({ name: 1 });
    console.log(`Doctors in DB: ${all.length}`);
    all.forEach((d) =>
        console.log(` - ${d.name} | ${d.specialization} | ₹${d.consultationFee} | available: ${d.isAvailable}`)
    );

    // --- Test users (upsert by email) ---
    const adminPass = await bcrypt.hash('admin123', 10);
    await User.findOneAndUpdate(
        { email: 'admin@medislot.test' },
        { name: 'Admin', email: 'admin@medislot.test', password: adminPass, phone: '9999999999', role: 'admin' },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log('Admin user ready: admin@medislot.test / admin123');

    const docPass = await bcrypt.hash('doctor123', 10);
    await User.findOneAndUpdate(
        { email: 'doctor@medislot.test' },
        { name: 'Dr. Anjali', email: 'doctor@medislot.test', password: docPass, phone: '8888888888', role: 'doctor' },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log('Doctor user ready: doctor@medislot.test / doctor123');

    process.exit(0);
})();
