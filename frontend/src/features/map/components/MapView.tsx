import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, CircleMarker } from 'react-leaflet';
import { MapAPI } from '../services/map.service';
import type { BarLocationInfo } from '../services/map.service';
import { SearchBar } from './SearchBar';
import { PublishBarModal } from './PublishBarModal';
import { ShareWatchParty } from '../../social/components/ShareWatchParty';
import { LiveScoreBadge } from './LiveScoreBadge';
import styles from './map.module.css';
import L from 'leaflet';

const DEFAULT_CENTER = { lat: 40.4168, lng: -3.7038 };

export const MapView: React.FC<{ matchId: string, onOpenLegal: (page: 'privacy'|'terms') => void }> = ({ matchId, onOpenLegal }) => {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [bars, setBars] = useState<BarLocationInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [sharedBarId, setSharedBarId] = useState<string | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  // 1. Lectura de Deep Links y Geolocalización inicial
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedLat = params.get('lat');
    const sharedLng = params.get('lng');
    const sharedBar = params.get('bar');

    if (sharedLat && sharedLng && sharedBar) {
      // Venimos de un enlace compartido (Deep Link)
      const lat = parseFloat(sharedLat);
      const lng = parseFloat(sharedLng);
      setCenter({ lat, lng });
      setSharedBarId(sharedBar);
      if (mapRef.current) {
        mapRef.current.flyTo([lat, lng], 16, { duration: 2 }); // Zoom directo al bar
      }
      fetchBars(lat, lng);
    } else if ('geolocation' in navigator) {
      // Flujo normal de geolocalización
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCenter({ lat: latitude, lng: longitude });
          setUserLocation({ lat: latitude, lng: longitude });
          if (mapRef.current) {
            mapRef.current.flyTo([latitude, longitude], 14, { duration: 1.5 });
          }
          fetchBars(latitude, longitude, { lat: latitude, lng: longitude });
        },
        () => {
          fetchBars(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng);
        }
      );
    } else {
      fetchBars(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng);
    }
    
    // Limpiamos los bares al cambiar de partido para forzar el re-render visual
    setBars([]);
    
  }, [matchId]);

  const fetchBars = async (lat: number, lng: number, currentLoc?: {lat: number, lng: number}) => {
    setIsLoading(true);
    try {
      const loc = currentLoc ?? userLocation ?? undefined;
      const data = await MapAPI.getNearbyBars(matchId, lat, lng, 5000, loc?.lat, loc?.lng);
      setBars(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Controlar la vista del mapa tras usar el buscador
  const handleLocationFound = (lat: number, lng: number) => {
    setCenter({ lat, lng });
    if (mapRef.current) {
      mapRef.current.closePopup(); // Cerramos tarjetas abiertas para que no fuercen el re-centrado
      mapRef.current.flyTo([lat, lng], 14, { duration: 1.5 });
    }
    // El fetchBars se disparará gracias al MapMovementTracker
  };

  const handlePublishSuccess = (newBar: BarLocationInfo) => {
    setBars(prev => [...prev, newBar]);
    setCenter({ lat: newBar.lat, lng: newBar.lng });
    if (mapRef.current) {
      mapRef.current.flyTo([newBar.lat, newBar.lng], 16, { duration: 1.5 });
    }
  };

  const handleGoToMyLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setCenter({ lat: latitude, lng: longitude });
        if (mapRef.current) {
          mapRef.current.closePopup(); // Fundamental: cerrar tarjeta para que no arrastre la cámara de vuelta
          mapRef.current.flyTo([latitude, longitude], 15, { duration: 1.5 });
        }
        fetchBars(latitude, longitude, { lat: latitude, lng: longitude });
      });
    } else {
      alert('Tu navegador no soporta geolocalización');
    }
  };

  // 3. Debounce Tracking
  const MapMovementTracker = () => {
    const timeoutRef = useRef<number | null>(null);

    useMapEvents({
      moveend: (e) => {
        const map = e.target;
        const newCenter = map.getCenter();
        
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        
        timeoutRef.current = window.setTimeout(() => {
          fetchBars(newCenter.lat, newCenter.lng);
        }, 300);
      }
    });

    return null;
  };

  return (
    <div className={styles.mapWrapper}>
      <SearchBar onLocationFound={handleLocationFound} onPublishClick={() => setShowPublishModal(true)} />

      {isLoading && (
        <div className={styles.mapOverlay}>
          <div className={styles.spinner}></div>
          <p>Buscando locales...</p>
        </div>
      )}
      
      <MapContainer 
        center={center} 
        zoom={14} 
        className={styles.mapContainer}
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapMovementTracker />

        {bars.map((bar) => (
          <Marker 
            key={bar.id} 
            position={[bar.lat, bar.lng]}
            ref={bar.id === sharedBarId ? (ref) => {
              if (ref) {
                // Auto-abrimos la tarjeta con un pequeño retraso
                setTimeout(() => {
                  ref.openPopup();
                  // Evitamos que vuelva a robar el foco de la cámara en el futuro
                  setSharedBarId(null);
                  // Limpiamos la URL (borramos ?bar=...) para una experiencia impecable
                  window.history.replaceState({}, document.title, window.location.pathname);
                }, 1200);
              }
            } : undefined}
          >
            <Popup className={styles.premiumPopup}>
              <div className={styles.popupCard}>
                <LiveScoreBadge matchId={matchId} />
                {bar.imageUrl && (
                  <div className={styles.popupImageContainer}>
                    <img src={bar.imageUrl} alt={bar.name} className={styles.popupImage} />
                  </div>
                )}
                <div className={styles.popupContent}>
                  <h3>{bar.name}</h3>
                  <div className={styles.ratingRow}>
                    <span className={styles.stars}>⭐ {bar.rating?.toFixed(1) || 'N/A'}</span>
                    <span className={styles.reviewsCount}>({bar.reviewsCount || 0} reseñas)</span>
                  </div>
                  <p className={styles.address}>{bar.address}</p>
                  <div className={styles.badges}>
                    <span className={styles.badgeScreens}>📺 {bar.screensCount}</span>
                    {bar.requiresBooking && <span className={styles.badgeBooking}>🎟️ Reserva</span>}
                  </div>
                  <p className={styles.distance}>📍 A {Math.round(bar.distance_meters)} metros</p>
                  <button className={styles.actionButton}>Ver Local</button>
                  <ShareWatchParty barId={bar.id} barName={bar.name} lat={bar.lat} lng={bar.lng} />
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {userLocation && (
          <CircleMarker 
            center={[userLocation.lat, userLocation.lng]} 
            radius={8} 
            pathOptions={{ color: '#fff', fillColor: '#0066ff', fillOpacity: 1, weight: 2 }} 
          >
            <Popup className={styles.premiumPopup}>
              <div className={styles.popupContent} style={{ padding: '8px 12px' }}>
                <h3 style={{ margin: 0, fontSize: '0.9rem' }}>📍 Estás aquí</h3>
              </div>
            </Popup>
          </CircleMarker>
        )}
      </MapContainer>

      <button className={styles.locationButton} onClick={handleGoToMyLocation} title="Ir a mi ubicación">
        📍
      </button>

      {showPublishModal && (
        <PublishBarModal 
          onClose={() => setShowPublishModal(false)}
          onPublishSuccess={handlePublishSuccess}
          onOpenLegal={onOpenLegal}
        />
      )}
    </div>
  );
};
