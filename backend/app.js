require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./routes/auth');
const requireAuth = require('./middleware/auth');
const contactRoutes = require('./routes/contacts');
const sosRoutes = require('./routes/sos');
const trackRoutes = require('./routes/track');
const timerRoutes = require('./routes/timer');
const profileRoutes = require('./routes/profile');
const telegramRoutes = require('./routes/telegram');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/track', trackRoutes);
app.use('/api/timer', timerRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/telegram', telegramRoutes);
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/db-test', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ db: 'connected' });
  } catch (err) {
    res.status(500).json({ db: 'failed', error: err.message });
  }
});

app.get('/api/me', requireAuth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, name, email FROM users WHERE id = ?',
    [req.userId]
  );
  res.json(rows[0]);
});

module.exports = app;