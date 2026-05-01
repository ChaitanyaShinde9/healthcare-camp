const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Medicine = require('../models/Medicine');
const { protect } = require('../middleware/auth');

// GET /api/patients - List all patients with filters
router.get('/', protect, async (req, res) => {
  try {
    const { status, doctorId, date, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (doctorId) query.assignedDoctor = doctorId;
    if (date) {
      const start = new Date(date); start.setHours(0, 0, 0, 0);
      const end = new Date(date); end.setHours(23, 59, 59, 999);
      query.campDate = { $gte: start, $lte: end };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { patientId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .populate('assignedDoctor', 'name specialization')
      .sort({ registeredAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), data: patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/patients - Register new patient
router.post('/', protect, async (req, res) => {
  try {
    const patientId = await Patient.generatePatientId();
    const patient = await Patient.create({ ...req.body, patientId });
    res.status(201).json({ success: true, data: patient });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/patients/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedDoctor', 'name specialization phone')
      .populate('prescriptions.medicine', 'name unit');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/patients/:id - Update patient details
router.put('/:id', protect, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('assignedDoctor', 'name specialization');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/patients/:id/assign-doctor
router.put('/:id/assign-doctor', protect, async (req, res) => {
  try {
    const { doctorId } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { assignedDoctor: doctorId, status: 'In Consultation', updatedAt: Date.now() },
      { new: true }
    ).populate('assignedDoctor', 'name specialization');

    await Doctor.findByIdAndUpdate(doctorId, { $inc: { currentPatients: 1 } });
    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/patients/:id/prescribe - Add prescription and deduct stock
router.put('/:id/prescribe', protect, async (req, res) => {
  try {
    const { diagnosis, prescriptions, notes } = req.body;

    // Deduct medicine from stock
    for (const presc of prescriptions) {
      if (presc.medicine && presc.quantity) {
        const med = await Medicine.findById(presc.medicine);
        if (!med) continue;
        if (med.stockQuantity < presc.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${med.name}. Available: ${med.stockQuantity}`,
          });
        }
        await Medicine.findByIdAndUpdate(presc.medicine, {
          $inc: { stockQuantity: -presc.quantity, dispensedQuantity: presc.quantity },
        });
      }
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { diagnosis, prescriptions, notes, status: 'Prescribed', updatedAt: Date.now() },
      { new: true }
    ).populate('assignedDoctor', 'name specialization');

    if (patient.assignedDoctor) {
      await Doctor.findByIdAndUpdate(patient.assignedDoctor._id, {
        $inc: { currentPatients: -1, totalPatientsSeen: 1 },
      });
    }

    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/patients/:id/discharge
router.put('/:id/discharge', protect, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { status: 'Discharged', updatedAt: Date.now() },
      { new: true }
    );
    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/patients/stats/summary
router.get('/stats/summary', protect, async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [total, todayTotal, byStatus, byGender] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ registeredAt: { $gte: today, $lt: tomorrow } }),
      Patient.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Patient.aggregate([{ $group: { _id: '$gender', count: { $sum: 1 } } }]),
    ]);

    res.json({ success: true, data: { total, todayTotal, byStatus, byGender } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
