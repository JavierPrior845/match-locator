import fastify from 'fastify';
import { getNearbyMatchesHandler } from './controllers/search.controller.js';

const app = fastify({ logger: true });

// Endpoint de búsqueda
app.get('/api/v1/matches/:matchId/nearby', getNearbyMatchesHandler);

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
