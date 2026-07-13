const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String, required: true },
  activated: { type: Boolean, default: false }, // will be toggled when worker activates via OTP in worker app
  createdByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' }
}, { timestamps: true });

module.exports = mongoose.model('Worker', WorkerSchema);
