import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requireKnownRole } from './middleware/ipRole.js';
import meRoutes from './routes/meRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';

const app = express(); // oppretter express-app

app.use(express.json()); // bruker express.json for å lese JSON-data fra requesten

// Alle /api-ruter kontrolleres mot klientens IP-rolle først.
app.use('/api', requireKnownRole); // kontrollerer mot klientens IP-rolle

app.use('/api/me', meRoutes); // bruker meRoutes
app.use('/api/tickets', ticketRoutes); // bruker ticketRoutes

// I produksjon viser Express de ferdigbygde filene fra Vite.
if (process.env.NODE_ENV === 'production') { // hvis NODE_ENV er production, bruker express.static for å servere ferdigbygde filer fra Vite
  app.use(express.static('dist'));
}

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Fant ikke ressursen' }); // returnerer en feilmelding hvis ressursen ikke finnes
});

app.use(errorHandler); // bruker errorHandler for å håndtere feil

app.listen(env.port, () => { // lytter på porten
  console.log(`Server kjører på port ${env.port}`); // logger en melding til konsollen
}); // lytter på porten
