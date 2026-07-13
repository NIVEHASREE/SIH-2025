// controllers/entriesController.js
const Entry = require('../models/Entry');

// Create new entry
exports.createEntry = async (req, res) => {
  try {
    const data = req.body;
    // Minimal server-side validation
    if (!data.ashaId) return res.status(400).json({ message: 'ashaId is required' });
    if (typeof data.age === 'undefined') return res.status(400).json({ message: 'age is required' });
    if (!data.sex) return res.status(400).json({ message: 'sex is required' });
    console.log("Received body:", req.body);
    const entry = new Entry({
      ashaId: data.ashaId,
      patientName: data.patientName || '',
      age: data.age,
      sex: data.sex,
      signs: data.signs || '',
      symptoms: data.symptoms || '',
      onsetDate: data.onsetDate || null,
      admissionDate: data.admissionDate || null,
      foodIntakeHistory: data.foodIntakeHistory || '',
      dischargeDate: data.dischargeDate || null,
      treatmentGiven: data.treatmentGiven || '',
      outcome: data.outcome || ''
    });

    const saved = await entry.save();
    return res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get entries (optionally by ashaId)
exports.getEntries = async (req, res) => {
  try {
    const { ashaId } = req.query;
    const filter = {};
    if (ashaId) filter.ashaId = ashaId;
    const entries = await Entry.find(filter).sort({ createdAt: -1 });
    return res.json(entries);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};
