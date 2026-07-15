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
      
      for (const leagueId of this.topLeagueIds) {
        await this.syncLeague(leagueId, daysAhead);
      }
      
      console.log('✅ Sincronización completada con éxito.');
    } catch (error) {
      console.error('❌ Error sincronizando partidos:', error);
    }
  }

  private async syncLeague(leagueId: number, daysAhead: number) {
    try {
      const fixtures = await this.fetchLeagueFixtures(leagueId, daysAhead);
      if (!fixtures || fixtures.length === 0) return;

      for (const item of fixtures) {
        await this.upsertFixture(item);
      }
    } catch (err) {
      console.error(`Error procesando liga ${leagueId}:`, err);
    }
  }

  private async fetchLeagueFixtures(leagueId: number, daysAhead: number): Promise<any[]> {
    const url = `${API_URL}fixtures?league=${leagueId}&next=${daysAhead}`;
    const response = await fetch(url, {
      headers: {
        'x-apisports-key': API_KEY as string,
        'accept': 'application/json'
      }
    });

    if (!response.ok) {
      console.error(`Error en API-Sports para liga ${leagueId}: ${response.status}`);
      return [];
    }

    const data = await response.json() as any;
    if (!data.response || !Array.isArray(data.response)) return [];
    
    return data.response;
  }

  private async upsertFixture(item: any) {
    const { fixture, league, teams } = item;
    if (!fixture || !league || !teams) return;

    // 1. Upsert Tournament
    const tournament = await prisma.tournament.upsert({
      where: { externalApiId: String(league.id) },
      update: { name: league.name, countryCode: league.country },
      create: {
        externalApiId: String(league.id),
        name: league.name,
        scope: TournamentScope.DOMESTIC,
        countryCode: league.country || 'N/A'
      }
    });

    // 2. Upsert Match
    await prisma.match.upsert({
      where: { externalApiId: String(fixture.id) },
      update: {
        kickoffTime: new Date(fixture.date),
        status: fixture.status?.short || 'SCHEDULED'
      },
      create: {
        externalApiId: String(fixture.id),
        homeTeam: teams.home?.name || 'Unknown',
        awayTeam: teams.away?.name || 'Unknown',
        tournamentId: tournament.id,
        kickoffTime: new Date(fixture.date),
        status: fixture.status?.short || 'SCHEDULED'
      }
    });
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
