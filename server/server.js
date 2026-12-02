import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requireKnownRole } from './middleware/ipRole.js';
import meRoutes from './routes/meRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';

const app = express();

app.use(express.json());

// Alle /api-ruter kontrolleres mot klientens IP-rolle først.
app.use('/api', requireKnownRole);

app.use('/api/me', meRoutes);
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
