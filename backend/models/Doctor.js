const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  registrationNumber: { type: String, trim: true },
  isAvailable: { type: Boolean, default: true },
  currentPatients: { type: Number, default: 0 },
  totalPatientsSeen: { type: Number, default: 0 },
  campDates: [{ type: Date }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Doctor', doctorSchema);
