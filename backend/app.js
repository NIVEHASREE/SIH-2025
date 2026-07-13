// app.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const adminRoutes = require('./routes/admin_routes');
const entriesRoutes = require('./routes/entries');
const { createAdminIfMissing } = require('./controllers/adminController');

const app = express();
app.use(cors());
// Log every request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} from ${req.ip}`);
  next();
});

app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    createAdminIfMissing();
  })
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => res.send('ASHA backend is up ✅'));
app.use('/api/admin', adminRoutes);
app.use('/api/entries', entriesRoutes);

// Start server
const PORT = process.env.PORT || 2000;
app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
