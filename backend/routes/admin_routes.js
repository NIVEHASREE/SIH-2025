// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { login, createWorker, listWorkers, authMiddleware,createAdminIfMissing,activateWorker, sendSMS } = require('../controllers/adminController');

router.post('/login', login);
router.post('/workers', authMiddleware, createWorker);
router.get('/workers', authMiddleware, listWorkers);
router.post('/workers/activate', authMiddleware, activateWorker);

module.exports = router;
