// routes/entries.js
const express = require('express');
const router = express.Router();
const entriesController = require('../controllers/entriesController');

// POST /api/entries/   -> create
router.post('/', entriesController.createEntry);

// GET /api/entries?ashaId=...  -> list
router.get('/', entriesController.getEntries);

module.exports = router;
