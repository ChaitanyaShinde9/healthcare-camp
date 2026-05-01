const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/medicines', require('./routes/medicines'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Healthcare Camp API is running', timestamp: new Date() });
});

// Dashboard summary endpoint
app.get('/api/dashboard', require('./middleware/auth').protect, async (req, res) => {
  try {
    const Patient = require('./models/Patient');
    const Doctor = require('./models/Doctor');
    const Medicine = require('./models/Medicine');

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalPatients, todayPatients, waitingPatients, inConsultation,
      totalDoctors, availableDoctors,
      totalMedicines, lowStockMedicines
    ] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ registeredAt: { $gte: today, $lt: tomorrow } }),
      Patient.countDocuments({ status: 'Waiting' }),
      Patient.countDocuments({ status: 'In Consultation' }),
      Doctor.countDocuments(),
      Doctor.countDocuments({ isAvailable: true }),
      Medicine.countDocuments({ isActive: true }),
      Medicine.find({ isActive: true }).then(meds =>
        meds.filter(m => m.stockQuantity <= m.minimumStockAlert).length
      ),
    ]);

    res.json({
      success: true,
      data: {
        patients: { total: totalPatients, today: todayPatients, waiting: waitingPatients, inConsultation },
        doctors: { total: totalDoctors, available: availableDoctors },
        medicines: { total: totalMedicines, lowStock: lowStockMedicines },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Healthcare Camp Server running on http://localhost:${PORT}`);
  console.log(`📋 API Docs: http://localhost:${PORT}/api/health`);
});

module.exports = app;
