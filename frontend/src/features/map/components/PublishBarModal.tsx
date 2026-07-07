import React, { useState } from 'react';
import styles from './publishBarModal.module.css';

interface PublishBarModalProps {
  onClose: () => void;
  onPublishSuccess: (newBar: any) => void;
}

export const PublishBarModal: React.FC<PublishBarModalProps> = ({ onClose, onPublishSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    capacity: 50,
    screensCount: 1,
    requiresBooking: false,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Geocodificación inversa usando Nominatim
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(formData.address)}&format=json&limit=1`);
      const geocodeData = await res.json();
      
      if (!geocodeData || geocodeData.length === 0) {
        alert('No pudimos encontrar las coordenadas de esa dirección. Intenta ser más específico (ej. "Calle Alcalá 50, Madrid").');
        setIsSubmitting(false);
        return;
      }
      
      const { lat, lon } = geocodeData[0];
      
      // Simulación de la API POST al Backend
      const newBar = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        address: formData.address,
        lat: parseFloat(lat),
        lng: parseFloat(lon),
        capacity: formData.capacity,
        screensCount: formData.screensCount,
        requiresBooking: formData.requiresBooking,
        distance_meters: 0,
        imageUrl: 'https://images.unsplash.com/photo-1543007631-283050bb3e8c?auto=format&fit=crop&w=300&q=80',
        rating: 5.0,
        reviewsCount: 0
      };
      
      // Timeout simulando latencia de red
      setTimeout(() => {
        onPublishSuccess(newBar);
        onClose();
        setIsSubmitting(false);
      }, 800);
      
    } catch (error) {
      console.error(error);
      alert('Error publicando el local.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Publicar mi Local</h2>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.formBody}>
          <div className={styles.formGroup}>
            <label>Nombre del Local</label>
            <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ej. Sport Bar El Campeón" />
          </div>
          
          <div className={styles.formGroup}>
            <label>Dirección Completa (Para ubicar en mapa)</label>
            <input required type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Ej. Gran Vía 12, Madrid" />
          </div>
          
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>Aforo Máximo</label>
              <input type="number" min="1" value={formData.capacity} onChange={e => setFormData({...formData, capacity: parseInt(e.target.value) || 0})} />
            </div>
            <div className={styles.formGroup}>
              <label>Pantallas (TV)</label>
              <input type="number" min="1" value={formData.screensCount} onChange={e => setFormData({...formData, screensCount: parseInt(e.target.value) || 0})} />
            </div>
          </div>
          
          <div className={styles.formCheckbox}>
            <input type="checkbox" id="requiresBooking" checked={formData.requiresBooking} onChange={e => setFormData({...formData, requiresBooking: e.target.checked})} />
            <label htmlFor="requiresBooking">¿Requiere reserva previa para los partidos?</label>
          </div>
          
          <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Registrando y Ubicando...' : 'Publicar Local'}
          </button>
        </form>
      </div>
    </div>
  );
};
