import { Router } from 'express';
import bcrypt from 'bcryptjs';
import AshaWorker from '../models/AshaWorker.js';
import { sendSMS } from '../utils/sms.js';


const router = Router();


// Step 1: worker enters username/password -> if valid & not activated, issue OTP
router.post('/login', async (req, res) => {
const { username, password } = req.body;
const user = await AshaWorker.findOne({ username: (username || '').toLowerCase() });
if (!user) return res.status(401).json({ message: 'Invalid credentials' });
const ok = await bcrypt.compare(password, user.passwordHash);
if (!ok) return res.status(401).json({ message: 'Invalid credentials' });


// If already activated, you could issue a token (not shown here) or just say activated
if (user.isActivated) return res.json({ status: 'activated' });


// create OTP (6 digits) valid 10 minutes
const otp = String(Math.floor(100000 + Math.random() * 900000));
const expires = new Date(Date.now() + 10 * 60 * 1000);
user.otpCode = otp;
user.otpExpiresAt = expires;
await user.save();


await sendSMS(user.mobile, `Your activation OTP is ${otp}. Valid for 10 minutes.`);
res.json({ status: 'otp_sent', expiresAt: expires });
});


// Step 2: worker submits OTP to activate account
router.post('/verify-otp', async (req, res) => {
const { username, otp } = req.body;
const user = await AshaWorker.findOne({ username: (username || '').toLowerCase() });
if (!user || !user.otpCode) return res.status(400).json({ message: 'No pending OTP' });
if (new Date() > user.otpExpiresAt) return res.status(410).json({ message: 'OTP expired' });
if (otp !== user.otpCode) return res.status(401).json({ message: 'Invalid OTP' });


user.isActivated = true;
user.otpCode = undefined;
user.otpExpiresAt = undefined;
await user.save();
res.json({ status: 'activated' });
});


export default router;