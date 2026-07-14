import cron from 'node-cron';
import { FootballApiService } from '../services/footballApi.service.js';

const footballService = new FootballApiService();

export function startSyncCron() {
  console.log('⏳ Inicializando Cron Jobs de Sincronización de Fútbol...');

  // Sincronizar partidos nuevos (Todos los días a las 02:00 AM)
  cron.schedule('0 2 * * *', async () => {
    console.log('[CRON] Iniciando sincronización diaria de partidos futuros...');
    await footballService.syncUpcomingMatches(7);
  });

  // Limpiar partidos antiguos (Todos los días a las 04:00 AM)
  cron.schedule('0 4 * * *', async () => {
    console.log('[CRON] Iniciando limpieza de partidos antiguos...');
    await footballService.cleanOldMatches();
  });

  // Para entorno de desarrollo, lo ejecutamos una vez al arrancar para tener datos frescos
  if (process.env.NODE_ENV !== 'production') {
    setTimeout(() => {
      footballService.syncUpcomingMatches(7);
    }, 5000); // Esperar 5 seg a que levante el servidor
  }
}
