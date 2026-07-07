import { z } from 'zod';

export const SearchNearbySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(100).max(50000).default(5000), // Rango: 100m a 50km
  limit: z.coerce.number().min(1).max(100).default(30),        // Paginación estricta
});

export type SearchNearbyQuery = z.infer<typeof SearchNearbySchema>;
