const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Medicine = require('./models/Medicine');
const Patient = require('./models/Patient');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare_camp';

// ─── DUMMY DATA ───────────────────────────────────────────

const users = [
  { name: 'Camp Admin',      email: 'admin@ngo.org',     password: 'admin123',     role: 'admin' },
  { name: 'Priya Volunteer', email: 'priya@ngo.org',     password: 'priya123',     role: 'volunteer' },
  { name: 'Dr. Raj Login',   email: 'raj@ngo.org',       password: 'raj123',       role: 'doctor' },
];

const doctors = [
  { name: 'Dr. Rajesh Sharma',   specialization: 'General Medicine',  phone: '9876543210', registrationNumber: 'MH-10234', isAvailable: true,  totalPatientsSeen: 42 },
  { name: 'Dr. Anita Desai',     specialization: 'Gynaecology',       phone: '9823456701', registrationNumber: 'MH-20451', isAvailable: true,  totalPatientsSeen: 28 },
  { name: 'Dr. Suresh Patil',    specialization: 'Paediatrics',       phone: '9812345678', registrationNumber: 'MH-30892', isAvailable: false, totalPatientsSeen: 35 },
  { name: 'Dr. Meera Kulkarni',  specialization: 'Ophthalmology',     phone: '9845612378', registrationNumber: 'MH-40123', isAvailable: true,  totalPatientsSeen: 19 },
  { name: 'Dr. Vikram Joshi',    specialization: 'Orthopaedics',      phone: '9867453210', registrationNumber: 'MH-50674', isAvailable: true,  totalPatientsSeen: 11 },
];

const medicines = [
  { name: 'Paracetamol 500mg',     genericName: 'Acetaminophen',          category: 'Analgesic',               unit: 'Tablets',         stockQuantity: 500, minimumStockAlert: 50,  dispensedQuantity: 120, batchNumber: 'PCM-001', expiryDate: new Date('2026-12-31'), donatedBy: 'Cipla Foundation' },
  { name: 'Amoxicillin 250mg',     genericName: 'Amoxicillin',            category: 'Antibiotic',              unit: 'Capsules',        stockQuantity: 18,  minimumStockAlert: 30,  dispensedQuantity: 82,  batchNumber: 'AMX-002', expiryDate: new Date('2026-06-30'), donatedBy: 'Sun Pharma' },
  { name: 'ORS Sachet',            genericName: 'Oral Rehydration Salts', category: 'Gastrointestinal',        unit: 'Sachets',         stockQuantity: 200, minimumStockAlert: 40,  dispensedQuantity: 60,  batchNumber: 'ORS-003', expiryDate: new Date('2027-03-31'), donatedBy: 'WHO Donation' },
  { name: 'Metformin 500mg',       genericName: 'Metformin HCl',          category: 'Diabetes',                unit: 'Tablets',         stockQuantity: 180, minimumStockAlert: 30,  dispensedQuantity: 70,  batchNumber: 'MET-004', expiryDate: new Date('2026-09-30'), donatedBy: 'Jan Aushadhi' },
  { name: 'Cetirizine 10mg',       genericName: 'Cetirizine HCl',         category: 'Other',                   unit: 'Tablets',         stockQuantity: 12,  minimumStockAlert: 20,  dispensedQuantity: 48,  batchNumber: 'CTZ-005', expiryDate: new Date('2026-08-31'), donatedBy: 'Zydus Care' },
  { name: 'Antacid Syrup',         genericName: 'Magnesium Hydroxide',    category: 'Gastrointestinal',        unit: 'Syrup (ml)',       stockQuantity: 3000,minimumStockAlert: 300, dispensedQuantity: 500, batchNumber: 'ANT-006', expiryDate: new Date('2026-05-31'), donatedBy: 'Local Donation' },
  { name: 'Vitamin C 500mg',       genericName: 'Ascorbic Acid',          category: 'Vitamins & Supplements',  unit: 'Tablets',         stockQuantity: 300, minimumStockAlert: 50,  dispensedQuantity: 90,  batchNumber: 'VTC-007', expiryDate: new Date('2027-01-31'), donatedBy: 'Cipla Foundation' },
  { name: 'Iron + Folic Acid',     genericName: 'Ferrous Sulphate',       category: 'Vitamins & Supplements',  unit: 'Tablets',         stockQuantity: 350, minimumStockAlert: 60,  dispensedQuantity: 110, batchNumber: 'IFA-008', expiryDate: new Date('2026-11-30'), donatedBy: 'Govt. Supply' },
  { name: 'Azithromycin 500mg',    genericName: 'Azithromycin',           category: 'Antibiotic',              unit: 'Tablets',         stockQuantity: 0,   minimumStockAlert: 20,  dispensedQuantity: 60,  batchNumber: 'AZI-009', expiryDate: new Date('2026-07-31'), donatedBy: 'Sun Pharma' },
  { name: 'Amlodipine 5mg',        genericName: 'Amlodipine Besylate',    category: 'Cardiovascular',          unit: 'Tablets',         stockQuantity: 160, minimumStockAlert: 30,  dispensedQuantity: 40,  batchNumber: 'AML-010', expiryDate: new Date('2026-10-31'), donatedBy: 'Lupin Ltd' },
  { name: 'Betadine Ointment',     genericName: 'Povidone Iodine',        category: 'Dermatology',             unit: 'Cream (gm)',       stockQuantity: 50,  minimumStockAlert: 10,  dispensedQuantity: 20,  batchNumber: 'BET-011', expiryDate: new Date('2026-04-30'), donatedBy: 'Local Donation' },
  { name: 'Eye Drops (Chloramphenicol)', genericName: 'Chloramphenicol',  category: 'Ophthalmology',           unit: 'Drops',           stockQuantity: 30,  minimumStockAlert: 8,   dispensedQuantity: 15,  batchNumber: 'EYE-012', expiryDate: new Date('2026-03-31'), donatedBy: 'Eye Care NGO' },
];

// Patients with varied statuses
const buildPatients = (doctorIds, medicineIds) => [
  {
    patientId: 'PT-20250115-0001',
    name: 'Ravi Kumar', age: 45, gender: 'Male', phone: '9876501234',
    village: 'Dharampur', address: 'Near Gram Panchayat, Dharampur, Nanded',
    chiefComplaint: 'Fever and body ache for 3 days',
    vitals: { bloodPressure: '130/85 mmHg', temperature: '101.2 F', pulse: 88, weight: 68, height: 170, oxygenSaturation: 97 },
    assignedDoctor: doctorIds[0],
    status: 'Discharged',
    diagnosis: 'Viral fever with myalgia',
    prescriptions: [
      { medicine: medicineIds[0], medicineName: 'Paracetamol 500mg', dosage: '500mg', frequency: 'Thrice daily', duration: '5 days', quantity: 15 },
      { medicine: medicineIds[2], medicineName: 'ORS Sachet',        dosage: '1 sachet in 1L water', frequency: 'Twice daily', duration: '3 days', quantity: 6 },
    ],
    notes: 'Advised rest and plenty of fluids. Follow up if no improvement.',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0002',
    name: 'Sunita Bai', age: 32, gender: 'Female', phone: '9823401234',
    village: 'Kolgaon', address: 'Ward 3, Kolgaon, Latur',
    chiefComplaint: 'Excessive bleeding during menstruation, weakness',
    vitals: { bloodPressure: '100/70 mmHg', temperature: '98.4 F', pulse: 96, weight: 52, height: 158, oxygenSaturation: 98 },
    assignedDoctor: doctorIds[1],
    status: 'Prescribed',
    diagnosis: 'Menorrhagia with iron deficiency anaemia',
    prescriptions: [
      { medicine: medicineIds[7], medicineName: 'Iron + Folic Acid', dosage: '1 tablet', frequency: 'Once daily', duration: '30 days', quantity: 30 },
      { medicine: medicineIds[6], medicineName: 'Vitamin C 500mg',   dosage: '500mg',    frequency: 'Once daily', duration: '30 days', quantity: 30 },
    ],
    notes: 'Referred to district hospital for further gynaecological evaluation.',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0003',
    name: 'Ganesh Shinde', age: 58, gender: 'Male', phone: '9811234567',
    village: 'Udgir', address: 'Shinde Wadi, Udgir Taluka',
    chiefComplaint: 'High blood sugar, frequent urination, fatigue',
    vitals: { bloodPressure: '140/90 mmHg', temperature: '98.6 F', pulse: 80, weight: 74, height: 168, oxygenSaturation: 96 },
    assignedDoctor: doctorIds[0],
    status: 'In Consultation',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0004',
    name: 'Lakshmi Pawar', age: 7, gender: 'Female', phone: '9867453201',
    village: 'Murud', address: 'Main Road, Murud Village',
    chiefComplaint: 'Cold, cough and mild fever since 2 days',
    vitals: { bloodPressure: '—', temperature: '99.8 F', pulse: 100, weight: 20, height: 115, oxygenSaturation: 99 },
    assignedDoctor: doctorIds[2],
    status: 'Waiting',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0005',
    name: 'Ramesh Yadav', age: 65, gender: 'Male', phone: '9845600123',
    village: 'Biloli', address: 'Old Market Lane, Biloli',
    chiefComplaint: 'Chest pain and shortness of breath on exertion',
    vitals: { bloodPressure: '160/100 mmHg', temperature: '98.2 F', pulse: 78, weight: 82, height: 172, oxygenSaturation: 94 },
    assignedDoctor: doctorIds[4],
    status: 'In Consultation',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0006',
    name: 'Kavita Jadhav', age: 28, gender: 'Female', phone: '9823456789',
    village: 'Kandhar', address: 'Near Temple, Kandhar',
    chiefComplaint: 'Eye redness and itching for 1 week',
    vitals: { bloodPressure: '110/70 mmHg', temperature: '98.6 F', pulse: 72, weight: 55, height: 160, oxygenSaturation: 99 },
    assignedDoctor: doctorIds[3],
    status: 'Prescribed',
    diagnosis: 'Allergic conjunctivitis',
    prescriptions: [
      { medicine: medicineIds[11], medicineName: 'Eye Drops (Chloramphenicol)', dosage: '2 drops', frequency: 'Thrice daily', duration: '7 days', quantity: 1 },
      { medicine: medicineIds[4],  medicineName: 'Cetirizine 10mg',             dosage: '10mg',    frequency: 'Once daily',   duration: '5 days', quantity: 5 },
    ],
    notes: 'Avoid rubbing eyes. Use cold compress for relief.',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0007',
    name: 'Manoj Teli', age: 40, gender: 'Male', phone: '9867412345',
    village: 'Naigaon', address: 'Bus Stand Area, Naigaon',
    chiefComplaint: 'Knee pain and swelling for 2 weeks',
    vitals: { bloodPressure: '125/82 mmHg', temperature: '98.4 F', pulse: 76, weight: 80, height: 165, oxygenSaturation: 98 },
    status: 'Waiting',
    campDate: new Date(),
  },
  {
    patientId: 'PT-20250115-0008',
    name: 'Saraswati More', age: 52, gender: 'Female', phone: '9812367890',
    village: 'Deglur', address: 'Ambedkar Nagar, Deglur',
    chiefComplaint: 'Burning sensation in stomach, acidity after meals',
    vitals: { bloodPressure: '118/76 mmHg', temperature: '98.6 F', pulse: 74, weight: 60, height: 155, oxygenSaturation: 98 },
    assignedDoctor: doctorIds[0],
    status: 'Discharged',
    diagnosis: 'Gastroesophageal reflux disease (GERD)',
    prescriptions: [
      { medicine: medicineIds[5], medicineName: 'Antacid Syrup', dosage: '10ml', frequency: 'Thrice daily after meals', duration: '10 days', quantity: 300 },
    ],
    notes: 'Avoid spicy food. Eat small frequent meals.',
    campDate: new Date(),
  },
];

// ─── SEED FUNCTION ────────────────────────────────────────

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB:', MONGO_URI);

    // Clear all existing data
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Medicine.deleteMany({}),
      Patient.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Insert Users
    const createdUsers = await User.create(users);
    console.log(`👤 Users created: ${createdUsers.length}`);
    createdUsers.forEach(u => console.log(`   → ${u.role.toUpperCase()}: ${u.email} / password: ${users.find(x=>x.email===u.email).password}`));

    // Insert Doctors
    const createdDoctors = await Doctor.create(doctors);
    console.log(`⚕️  Doctors created: ${createdDoctors.length}`);

    // Insert Medicines
    const createdMedicines = await Medicine.create(medicines);
    console.log(`💊 Medicines created: ${createdMedicines.length}`);

    // Insert Patients (with real doctor & medicine IDs)
    const doctorIds   = createdDoctors.map(d => d._id);
    const medicineIds = createdMedicines.map(m => m._id);
    const patientData = buildPatients(doctorIds, medicineIds);
    const createdPatients = await Patient.create(patientData);
    console.log(`🫀 Patients created: ${createdPatients.length}`);

    // Summary
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Seed completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   Users     : ${createdUsers.length}`);
    console.log(`   Doctors   : ${createdDoctors.length}`);
    console.log(`   Medicines : ${createdMedicines.length}`);
    console.log(`   Patients  : ${createdPatients.length}`);
    console.log('\n🔑 Login credentials:');
    console.log('   admin@ngo.org     / admin123     (Admin)');
    console.log('   priya@ngo.org     / priya123     (Volunteer)');
    console.log('   raj@ngo.org       / raj123       (Doctor)');
    console.log('\n🌐 Open: http://localhost:3000');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();