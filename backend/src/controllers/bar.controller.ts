import type { FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CreateBarBody {
  name: string;
  address: string;
  lat: number;
  lng: number;
  capacity: number;
  screenCount: number;
  broadcastsAll: boolean;
}

export async function createBarHandler(
  request: FastifyRequest<{ Body: CreateBarBody }>,
  reply: FastifyReply
) {
  try {
    const { name, address, lat, lng, capacity, screenCount, broadcastsAll } = request.body;

    // Buscar un owner por defecto (el que creamos en el seed)
    const owner = await prisma.user.findFirst();
    if (!owner) throw new Error("No hay usuarios en la DB para asociar el bar");

    // Crear el bar en Prisma
    const newBar = await prisma.bar.create({
      data: {
        name,
        address,
        lat,
        lng,
        capacity: Number(capacity),
        ownerId: owner.id,
        broadcastsAll: broadcastsAll === true
      }
    });

    // Actualizar la geometría de PostGIS para búsquedas espaciales
    await prisma.$executeRaw`
      UPDATE "Bar" 
      SET location = ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326) 
      WHERE id = ${newBar.id}
    `;

    return reply.code(201).send({
      success: true,
      data: newBar
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ 
      success: false, 
      message: 'Error creando el bar en la base de datos' 
    });
  }
}
