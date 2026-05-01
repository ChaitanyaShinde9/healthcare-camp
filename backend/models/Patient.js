const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  patientId: {
    type: String,
    unique: true,
    required: true,
  },
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 0, max: 150 },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  phone: { type: String, required: true, trim: true },
  address: { type: String, trim: true },
  village: { type: String, trim: true },
  chiefComplaint: { type: String, required: true },
  vitals: {
    bloodPressure: { type: String },
    temperature: { type: String },
    pulse: { type: Number },
    weight: { type: Number },
    height: { type: Number },
    oxygenSaturation: { type: Number },
  },
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  status: {
    type: String,
    enum: ['Waiting', 'In Consultation', 'Prescribed', 'Discharged'],
    default: 'Waiting',
  },
  diagnosis: { type: String },
  prescriptions: [
    {
      medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
      medicineName: { type: String },
      dosage: { type: String },
      frequency: { type: String },
      duration: { type: String },
      quantity: { type: Number },
    },
  ],
  notes: { type: String },
  campDate: { type: Date, default: Date.now },
  registeredAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

patientSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

// Auto-generate patientId
patientSchema.statics.generatePatientId = async function (campDate) {
  const date = campDate || new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const count = await this.countDocuments();
  return `PT-${dateStr}-${String(count + 1).padStart(4, '0')}`;
};

module.exports = mongoose.model('Patient', patientSchema);
