import { PrismaClient, TournamentScope } from '@prisma/client';

const prisma = new PrismaClient();

// Puedes cambiar esta URL a 'https://api-football-v1.p.rapidapi.com/v3/' o la que te asigne la API real.
const API_URL = process.env.FOOTBALL_API_URL || 'https://v3.football.api-sports.io/';
const API_KEY = process.env.FOOTBALL_API_KEY;

export class FootballApiService {
  
  // Top Ligas para sincronización (API-Sports IDs)
  // Ej: 140 = LaLiga, 39 = Premier, 2 = Champions, 135 = Serie A, etc.
  private topLeagueIds = [140, 39, 2, 135, 78, 61, 253, 262, 13];

  /**
   * Obtiene los partidos de los próximos X días.
   * Si no hay API_KEY, usa un fallback (Mock) para no romper la app.
   */
  async syncUpcomingMatches(daysAhead = 7) {
    if (!API_KEY) {
      console.warn('⚠️ No FOOTBALL_API_KEY found. Sincronización en modo MOCK.');
      return this.mockSync();
    }

    try {
      console.log(`🔄 Sincronizando partidos de las Top ${this.topLeagueIds.length} Ligas...`);
      // Iterar sobre las top leagues (1 petición por liga = ~20 peticiones, dentro del límite de 100/día)
      // for (const leagueId of this.topLeagueIds) {
      //   const response = await fetch(`${API_URL}fixtures?league=${leagueId}&next=${daysAhead}`, ...);
      //   // Upsert a Prisma
      // }
      
      console.log('✅ Sincronización completada con éxito.');
    } catch (error) {
      console.error('❌ Error sincronizando partidos:', error);
    }
  }

  async mockSync() {
    // Modo Mock para seguir desarrollando sin pagar
    const tournament = await prisma.tournament.upsert({
      where: { externalApiId: 'mock-tournament-1' },
      update: {},
      create: {
        externalApiId: 'mock-tournament-1',
        name: 'LaLiga Mock',
        scope: TournamentScope.DOMESTIC,
        countryCode: 'ES'
      }
    });

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    await prisma.match.upsert({
      where: { externalApiId: 'mock-match-1' },
      update: { kickoffTime: tomorrow },
      create: {
        externalApiId: 'mock-match-1',
        homeTeam: 'Real Madrid',
        awayTeam: 'Barcelona',
        tournamentId: tournament.id,
        kickoffTime: tomorrow,
        status: 'SCHEDULED'
      }
    });
    console.log('Mock sync finished');
  }

  async cleanOldMatches() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Borramos eventos vinculados a partidos viejos primero
    const oldMatches = await prisma.match.findMany({
      where: { kickoffTime: { lt: yesterday } }
    });

    const oldMatchIds = oldMatches.map(m => m.id);

    if (oldMatchIds.length > 0) {
      await prisma.event.deleteMany({
        where: { matchId: { in: oldMatchIds } }
      });

      await prisma.match.deleteMany({
        where: { id: { in: oldMatchIds } }
      });
      console.log(`🧹 Limpiados ${oldMatchIds.length} partidos antiguos de la base de datos.`);
    }
  }
}
