import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class MatchService {
  async getNearbyBarsForMatch(matchId: string, lat: number, lng: number, radius: number, limit: number) {
    // NOTA ARQUITECTURA: ST_DWithin hace uso del índice GIST y calcula en metros si usamos geography.
    // Usamos variables sanitizadas por Prisma ($queryRaw) para evitar SQL Injection.
    const bars = await prisma.$queryRaw`
      SELECT 
        b.id, b.name, b.address, b.lat, b.lng, b.capacity,
        COALESCE(e."requiresBooking", false) as "requiresBooking", 
        COALESCE(e."screensCount", 1) as "screensCount",
        ST_Distance(
          b.location::geography, 
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
        ) AS "distance_meters"
      FROM "Bar" b
      LEFT JOIN "Event" e ON b.id = e."barId" AND e."matchId" = ${matchId} AND e.status = 'ACTIVE'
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
}
