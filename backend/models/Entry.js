// models/Entry.js
const mongoose = require('mongoose');

const EntrySchema = new mongoose.Schema({
  ashaId: { type: String, required: true }, // identifies which ASHA worker created this
  patientName: { type: String }, // optional
  age: { type: Number, required: true },
  sex: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  signs: { type: String },
  symptoms: { type: String },
  onsetDate: { type: Date }, // date of onset of illness
  admissionDate: { type: Date },
  foodIntakeHistory: { type: String },
  dischargeDate: { type: Date },
  treatmentGiven: { type: String },
  outcome: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Entry', EntrySchema);
