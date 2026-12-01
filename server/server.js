import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import ticketRoutes from './routes/ticketRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);

// I produksjon viser Express de ferdigbygde filene fra Vite.
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('dist'));
}

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Fant ikke ressursen' });
});

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Server kjører på port ${env.port}`);
});
