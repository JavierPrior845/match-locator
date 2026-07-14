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

async function fetchYelpData(name: string, lat: number, lng: number) {
  const apiKey = process.env.YELP_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ No YELP_API_KEY found. Usando mock (Fallback) para la foto y rating del bar.");
    return {
      imageUrl: "https://images.unsplash.com/photo-1543007631-283050bb3e8c?auto=format&fit=crop&w=300&q=80",
      rating: 5.0,
      reviewsCount: Math.floor(Math.random() * 100) + 1
    };
  }

  try {
    const url = `https://api.yelp.com/v3/businesses/search?term=${encodeURIComponent(name)}&latitude=${lat}&longitude=${lng}&limit=1`;
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'accept': 'application/json'
      }
    });

    if (!response.ok) throw new Error('Yelp API no respondió correctamente');
    
    const data = await response.json();
    if (data.businesses && data.businesses.length > 0) {
      const business = data.businesses[0];
      return {
        imageUrl: business.image_url || "https://images.unsplash.com/photo-1543007631-283050bb3e8c?auto=format&fit=crop&w=300&q=80",
        rating: business.rating || 5.0,
        reviewsCount: business.review_count || 0
      };
    }
  } catch (err) {
    console.error("❌ Error conectando con Yelp API:", err);
  }
  
  // Fallback si falla la petición pero hay API key
  return {
    imageUrl: "https://images.unsplash.com/photo-1543007631-283050bb3e8c?auto=format&fit=crop&w=300&q=80",
    rating: 5.0,
    reviewsCount: 0
  };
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

    // Fetch a Yelp (o Fallback automático si no hay Key)
    const yelpData = await fetchYelpData(name, lat, lng);

    // Crear el bar en Prisma
    const newBar = await prisma.bar.create({
      data: {
        name,
        address,
        lat,
        lng,
        capacity: Number(capacity),
        ownerId: owner.id,
        broadcastsAll: broadcastsAll === true,
        imageUrl: yelpData.imageUrl,
        rating: yelpData.rating,
        reviewsCount: yelpData.reviewsCount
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
