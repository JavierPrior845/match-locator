import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class MatchService {
  async getNearbyBarsForMatch(matchId: string, lat: number, lng: number, radius: number, limit: number, userLat?: number, userLng?: number) {
    // Si no tenemos ubicación de usuario, calculamos distancia respecto al centro de búsqueda
    const distLat = userLat ?? lat;
    const distLng = userLng ?? lng;

    // NOTA ARQUITECTURA: ST_DWithin hace uso del índice GIST y calcula en metros si usamos geography.
    // Usamos variables sanitizadas por Prisma ($queryRaw) para evitar SQL Injection.
    const bars = await prisma.$queryRaw`
      SELECT 
        b.id, b.name, b.address, b.lat, b.lng, b.capacity,
        b."imageUrl", b.rating, b."reviewsCount",
        COALESCE(e."requiresBooking", false) as "requiresBooking", 
        COALESCE(e."screensCount", 1) as "screensCount",
        ST_Distance(
          b.location::geography, 
          ST_SetSRID(ST_MakePoint(${distLng}, ${distLat}), 4326)::geography
        ) AS "distance_meters"
      FROM "Bar" b
      LEFT JOIN "Event" e ON b.id = e."barId" AND e."matchId" = ${matchId}::text AND e.status = 'ACTIVE'
      WHERE ST_DWithin(
          b.location::geography,
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
          ${radius}
        )
      ORDER BY "distance_meters" ASC
      LIMIT ${limit};
    `;
    
    return bars;
  }

  async getUpcomingMatches() {
    // Buscar todos los partidos programados para el futuro o en vivo
    const now = new Date();
    // Restamos 2 horas para seguir mostrando los partidos que están en juego
    const cutoff = new Date(now.getTime() - 2 * 60 * 60 * 1000); 

    const matches = await prisma.match.findMany({
      where: {
        kickoffTime: { gte: cutoff }
      },
      include: {
        tournament: true // Necesitamos saber de qué liga es
      },
      orderBy: {
        kickoffTime: 'asc'
      }
    });

    // Agrupación manual para facilitar la vida al frontend
    const grouped = matches.reduce((acc, match) => {
      const matchDate = match.kickoffTime.toDateString(); // Ej: "Thu Jul 16 2026"
      const todayString = now.toDateString();
      
      const tomorrowDate = new Date(now);
      tomorrowDate.setDate(now.getDate() + 1);
      const tomorrowString = tomorrowDate.toDateString();

      let groupKey = 'Otros Días';
      if (matchDate === todayString) groupKey = 'Hoy';
      else if (matchDate === tomorrowString) groupKey = 'Mañana';

      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey]!.push(match);
      return acc;
    }, {} as Record<string, typeof matches>);

    return grouped;
  }
}
