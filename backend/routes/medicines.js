const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const { protect } = require('../middleware/auth');

// GET /api/medicines
router.get('/', protect, async (req, res) => {
  try {
    const { category, lowStock, search } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    let medicines = await Medicine.find(query).sort({ name: 1 });

    if (lowStock === 'true') {
      medicines = medicines.filter(m => m.stockQuantity <= m.minimumStockAlert);
    }

    res.json({ success: true, data: medicines });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/medicines
router.post('/', protect, async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ success: true, data: medicine });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/medicines/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: medicine });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/medicines/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!medicine) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: medicine });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/medicines/:id/restock - Add stock
router.put('/:id/restock', protect, async (req, res) => {
  try {
    const { quantity, batchNumber, expiryDate, donatedBy } = req.body;
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { stockQuantity: quantity },
        ...(batchNumber && { batchNumber }),
        ...(expiryDate && { expiryDate }),
        ...(donatedBy && { donatedBy }),
        updatedAt: Date.now(),
      },
      { new: true }
    );
    res.json({ success: true, data: medicine });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/medicines/:id (soft delete)
router.delete('/:id', protect, async (req, res) => {
  try {
    await Medicine.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Medicine deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/medicines/stats/inventory
router.get('/stats/inventory', protect, async (req, res) => {
  try {
    const medicines = await Medicine.find({ isActive: true });
    const stats = {
      total: medicines.length,
      lowStock: medicines.filter(m => m.stockQuantity <= m.minimumStockAlert).length,
      outOfStock: medicines.filter(m => m.stockQuantity === 0).length,
      expired: medicines.filter(m => m.expiryDate && new Date() > m.expiryDate).length,
      byCategory: {},
    };
    medicines.forEach(m => {
      stats.byCategory[m.category] = (stats.byCategory[m.category] || 0) + 1;
    });
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
