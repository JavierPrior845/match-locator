import React, { useState } from 'react';
import styles from './publishBarModal.module.css';

interface PublishBarModalProps {
  onClose: () => void;
  onPublishSuccess: (newBar: any) => void;
  onOpenLegal: (page: 'privacy' | 'terms') => void;
}

export const PublishBarModal: React.FC<PublishBarModalProps> = ({ onClose, onPublishSuccess, onOpenLegal }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    capacity: 50,
    screensCount: 1,
    requiresBooking: false,
    broadcastsAll: false,
    selectedTournaments: [] as string[]
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.selectedTournaments.length === 0 && !formData.broadcastsAll) {
      alert('Por favor, selecciona al menos un torneo o marca la opción de "Retransmito TODO".');
      return;
    }
    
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
      
      // 3. Llamada API POST al Backend real
      const response = await fetch('http://localhost:3000/api/v1/bars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          lat: parseFloat(lat),
          lng: parseFloat(lon)
        })
      });

      if (!response.ok) throw new Error('Error al guardar el local en la base de datos');
      
      const result = await response.json();
      
      onPublishSuccess({
        id: result.data.id,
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
        reviewsCount: 0,
        tournaments: formData.selectedTournaments,
        broadcastsAll: formData.broadcastsAll
      });
      
      onClose();
    } catch (error) {
      console.error(error);
      alert('Error publicando el local.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTournament = (tournamentId: string) => {
    const isSelected = formData.selectedTournaments.includes(tournamentId);
    setFormData({
      ...formData,
      selectedTournaments: isSelected
        ? formData.selectedTournaments.filter(id => id !== tournamentId)
        : [...formData.selectedTournaments, tournamentId]
    });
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
          
          <div className={styles.tournamentsSection}>
            <label className={styles.sectionLabel}>Torneos que retransmites (Piloto Automático)</label>
            <p className={styles.sectionHint}>Selecciona los torneos y tu local aparecerá automáticamente en el mapa cada vez que haya un partido.</p>
            
            <div className={`${styles.masterSwitch} ${formData.broadcastsAll ? styles.masterSwitchActive : ''}`} onClick={() => setFormData({...formData, broadcastsAll: !formData.broadcastsAll, selectedTournaments: []})}>
              <div className={styles.switchIcon}>⭐</div>
              <div className={styles.switchText}>
                <strong>Sports Bar Total</strong>
                <span>Retransmito TODO (Cualquier liga y partido)</span>
              </div>
              <div className={styles.switchToggle}>
                <div className={styles.toggleKnob}></div>
              </div>
            </div>

            <div className={`${styles.tournamentsGrid} ${formData.broadcastsAll ? styles.gridDisabled : ''}`}>
              {[
                { id: 'mundial', label: '🌍 Mundial 2026 (Global)' },
                { id: 'champions', label: '🏆 Champions League (Global)' },
                { id: 'laliga', label: '🇪🇸 LaLiga EA Sports' },
                { id: 'premier', label: '🇬🇧 Premier League' }
              ].map(t => (
                <div 
                  key={t.id} 
                  className={`${styles.tournamentPill} ${formData.selectedTournaments.includes(t.id) ? styles.activePill : ''}`} 
                  onClick={() => !formData.broadcastsAll && toggleTournament(t.id)}
                >
                  {t.label}
                </div>
              ))}
            </div>
          </div>
          
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '10px' }}>
            Al publicar tu local aceptas nuestros <a href="#" onClick={(e) => { e.preventDefault(); onOpenLegal('terms'); }} style={{ color: 'var(--accent-color)', textDecoration: 'none' }}>Términos de Servicio</a> y <a href="#" onClick={(e) => { e.preventDefault(); onOpenLegal('privacy'); }} style={{ color: 'var(--accent-color)', textDecoration: 'none' }}>Política de Privacidad</a>.
          </div>
          
          <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Registrando y Ubicando...' : 'Publicar Local'}
          </button>
        </form>
      </div>
    </div>
  );
};
