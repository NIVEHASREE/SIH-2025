// controllers/adminController.js
const Admin = require('../models/Admin');
const Worker = require('../models/Worker');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Create default admin if none exists
const createAdminIfMissing = async () => {
  const adminExists = await Admin.findOne({ username: 'admin' });
  if (!adminExists) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('admin123', salt);
    await Admin.create({ username: 'admin', name: 'Super Admin', password: hashed });
    console.log('Default admin created: username=admin password=admin123');
  }
};

// Admin login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Username & password required' });

    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = { adminId: admin._id, username: admin.username };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

    res.json({ token, username: admin.username, name: admin.name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create ASHA Worker
const createWorker = async (req, res) => {
  try {
    const { username, password, mobile } = req.body;
    if (!username || !password || !mobile) return res.status(400).json({ message: 'All fields required' });

    const existing = await Worker.findOne({ username });
    if (existing) return res.status(400).json({ message: 'Worker username already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const worker = await Worker.create({
      username,
      password: hashed,
      mobile,
      createdByAdmin: req.admin.adminId
    });

    res.status(201).json({ message: 'Worker created', workerId: worker._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// List all workers
const listWorkers = async (req, res) => {
  try {
    const workers = await Worker.find().select('-password').sort({ createdAt: -1 });
    res.json({ workers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Middleware to protect admin routes
const authMiddleware = async (req, res, next) => {
  const authHeader = req.header('Authorization') || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token, auth denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded; // { adminId, username }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

const sendSMS = async (mobile, message) => {
  // Integrate your SMS service here (Twilio, MSG91, etc.)
  console.log(`Sending SMS to ${mobile}: ${message}`);
  return true;
};

const activateWorker = async (req, res) => {
  try {
    const { workerId } = req.body;
    const worker = await Worker.findById(workerId);
    if (!worker) return res.status(404).json({ message: 'Worker not found' });
    if (worker.activated) return res.status(400).json({ message: 'Already activated' });

    // Send SMS
    const smsMessage = `Your ASHA credentials:\nUsername: ${worker.username}\nPassword: ${worker.password}`;
    await sendSMS(worker.mobile, smsMessage);

    // Mark as activated
    worker.activated = true;
    await worker.save();

    res.json({ message: 'Worker activated & SMS sent', workerId: worker._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { login, createWorker, listWorkers, authMiddleware, createAdminIfMissing,activateWorker, sendSMS  };
