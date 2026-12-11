import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || true
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Catch-all for unknown API endpoints
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const firstMessage = Object.values(err.errors)[0]?.message || 'Validation failed';
    return res.status(400).json({ error: firstMessage });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate value already exists' });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
