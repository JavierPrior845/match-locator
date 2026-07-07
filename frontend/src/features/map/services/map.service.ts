export interface BarLocationInfo {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  capacity: number;
  requiresBooking: boolean;
  screensCount: number;
  distance_meters: number;
  imageUrl?: string;
  rating?: number;
  reviewsCount?: number;
}

export interface NearbyResponse {
  success: boolean;
  data: BarLocationInfo[];
  meta?: { limit: number; radius_applied: number };
}

export const MapAPI = {
  /**
   * Obtiene los bares cercanos para un partido concreto.
   * Llama al endpoint geoespacial optimizado en PostGIS.
   */
  async getNearbyBars(matchId: string, lat: number, lng: number, radius = 5000): Promise<BarLocationInfo[]> {
    try {
      const url = new URL(`http://localhost:3000/api/v1/matches/${matchId}/nearby`);
      url.searchParams.append('lat', lat.toString());
      url.searchParams.append('lng', lng.toString());
      url.searchParams.append('radius', radius.toString());

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error('Error recuperando los bares cercanos');
      }
      
      const result: NearbyResponse = await response.json();
      return result.data;
    } catch (error) {
      console.error("API Fetch Error:", error);
      // Para efectos de DEMO si el backend está caído, retornamos un mock enriquecido
      return [
        {
          id: 'demo-1',
          name: 'Sport Bar El Campeón',
          address: 'Plaza Mayor 1, Madrid',
          lat: 40.4155, // Coordenadas fijas reales
          lng: -3.7074,
          capacity: 50,
          requiresBooking: true,
          screensCount: 3,
          distance_meters: 450,
          imageUrl: 'https://images.unsplash.com/photo-1575037614876-c385cb8148fb?auto=format&fit=crop&w=300&q=80',
          rating: 4.8,
          reviewsCount: 124
        },
        {
          id: 'demo-2',
          name: 'Tasca El Penalti',
          address: 'Calle de Alcalá 50, Madrid',
          lat: 40.4183, // Coordenadas fijas reales
          lng: -3.6961,
          capacity: 20,
          requiresBooking: false,
          screensCount: 1,
          distance_meters: 800,
          imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=300&q=80',
          rating: 4.2,
          reviewsCount: 45
        }
      ];
    }
  }
};
