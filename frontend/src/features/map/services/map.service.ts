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
  async getNearbyBars(matchId: string, lat: number, lng: number, radius = 5000, userLat?: number, userLng?: number): Promise<BarLocationInfo[]> {
    try {
      const url = new URL(`http://localhost:3000/api/v1/matches/${matchId}/nearby`);
      url.searchParams.append('lat', lat.toString());
      url.searchParams.append('lng', lng.toString());
      url.searchParams.append('radius', radius.toString());
      
      if (userLat !== undefined && userLng !== undefined) {
        url.searchParams.append('userLat', userLat.toString());
        url.searchParams.append('userLng', userLng.toString());
      }

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error('Error recuperando los bares cercanos');
      }
      
      const result: NearbyResponse = await response.json();
      return result.data;
    } catch (error) {
      console.error("API Fetch Error:", error);
      throw error;
    }
  }
};
