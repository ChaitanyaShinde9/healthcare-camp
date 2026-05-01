const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  genericName: { type: String, trim: true },
  category: {
    type: String,
    enum: [
      'Antibiotic', 'Analgesic', 'Antifungal', 'Antiviral',
      'Cardiovascular', 'Diabetes', 'Vitamins & Supplements',
      'Gastrointestinal', 'Respiratory', 'Dermatology',
      'Ophthalmology', 'Other'
    ],
    default: 'Other',
  },
  unit: { type: String, default: 'Tablets', enum: ['Tablets', 'Capsules', 'Syrup (ml)', 'Injection (vials)', 'Cream (gm)', 'Drops', 'Sachets', 'Other'] },
  stockQuantity: { type: Number, required: true, default: 0 },
  minimumStockAlert: { type: Number, default: 20 },
  expiryDate: { type: Date },
  batchNumber: { type: String, trim: true },
  dispensedQuantity: { type: Number, default: 0 },
  donatedBy: { type: String, trim: true },
  notes: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

medicineSchema.virtual('isLowStock').get(function () {
  return this.stockQuantity <= this.minimumStockAlert;
});

medicineSchema.virtual('isExpired').get(function () {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

medicineSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Medicine', medicineSchema);
