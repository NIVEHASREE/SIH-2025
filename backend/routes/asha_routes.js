import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { auth } from '../middleware/auth.js';
import AshaWorker from '../models/AshaWorker.js';


const router = Router();


// Create ASHA worker (username, password, mobile)
router.post('/', auth, async (req, res) => {
const { username, password, mobile } = req.body;
if (!username || !password || !mobile) return res.status(400).json({ message: 'All fields required' });


const exists = await AshaWorker.findOne({ username: username.toLowerCase() });
if (exists) return res.status(409).json({ message: 'Username already taken' });


const passwordHash = await bcrypt.hash(password, 10);
const worker = await AshaWorker.create({
username: username.toLowerCase(),
passwordHash,
mobile,
createdBy: req.user.id
});
res.status(201).json({ id: worker._id, username: worker.username, mobile: worker.mobile, isActivated: worker.isActivated });
});


// (Optional) List workers
router.get('/', auth, async (_req, res) => {
const list = await AshaWorker.find({}, 'username mobile isActivated createdAt').sort({ createdAt: -1 });
res.json(list);
});


export default router;