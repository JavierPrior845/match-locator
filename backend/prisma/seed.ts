import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seeder...');

  // Limpiar BD
  await prisma.barTournament.deleteMany();
  await prisma.event.deleteMany();
  await prisma.match.deleteMany();
  await prisma.bar.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.user.deleteMany();

  // Crear Usuario Owner
  const owner = await prisma.user.create({
    data: {
      email: 'admin@matchlocator.com',
      password: 'hashedpassword',
      role: 'BAR_OWNER'
    }
  });

  // 1. Crear Torneos
  const mundial = await prisma.tournament.create({
    data: {
      name: 'Mundial 2026',
      scope: 'GLOBAL'
    },
  });

  const laliga = await prisma.tournament.create({
    data: {
      name: 'LaLiga',
      scope: 'DOMESTIC',
      countryCode: 'ES'
    },
  });

  // 2. Crear Bares en Madrid
  // Bar 1: Sports Bar Total (Emite todo)
  const bar1 = await prisma.bar.create({
    data: {
      name: 'The Irish Rover',
      address: 'Av. de Brasil, 7, 28020 Madrid',
      lat: 40.4542,
      lng: -3.6946,
      capacity: 300,
      ownerId: owner.id,
      broadcastsAll: true,
    },
  });

  // Bar 2: Bar normal suscrito solo a LaLiga
  const bar2 = await prisma.bar.create({
    data: {
      name: 'Bar La Esquina',
      address: 'Calle de la Princesa, 20, 28008 Madrid',
      lat: 40.4289,
      lng: -3.7162,
      capacity: 50,
      ownerId: owner.id,
      broadcastsAll: false,
      tournaments: {
        create: [
          { tournamentId: laliga.id }
        ]
      }
    },
  });

  // 3. Setear puntos geométricos (PostGIS)
  await prisma.$executeRaw`UPDATE "Bar" SET location = ST_SetSRID(ST_MakePoint(lng, lat), 4326)`;

  console.log('✅ Seeder completado. Creados 2 torneos y 2 bares espaciales.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
