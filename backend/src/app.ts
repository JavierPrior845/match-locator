import fastify from 'fastify';
import cors from '@fastify/cors';
import { getNearbyMatchesHandler, getUpcomingMatchesHandler } from './controllers/search.controller.js';
import { createBarHandler } from './controllers/bar.controller.js';
import { startSyncCron } from './cron/sync.cron.js';

const app = fastify({ logger: true });

// Iniciar Cron Jobs en background
startSyncCron();

// Habilitar CORS para el Frontend
app.register(cors, {
  origin: true
});

// Endpoints
app.get('/api/v1/matches/upcoming', getUpcomingMatchesHandler);
app.get('/api/v1/matches/:matchId/nearby', getNearbyMatchesHandler);
app.post('/api/v1/bars', createBarHandler);

// Healthcheck
app.get('/health', async () => {
  return { status: 'OK' };
});

const start = async () => {
  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Server is running on http://localhost:3000');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
