import React, { useState } from 'react';
import styles from './searchBar.module.css';

interface SearchBarProps {
  onLocationFound: (lat: number, lng: number) => void;
  onPublishClick: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onLocationFound, onPublishClick }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    try {
      // Usando Nominatim API libre para Geocoding
      const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`);
      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        onLocationFound(parseFloat(lat), parseFloat(lon));
      } else {
        alert('No se encontró la ubicación. Intenta con otro nombre.');
      }
    } catch (error) {
      console.error('Error buscando ubicación:', error);
      alert('Hubo un error de conexión al buscar la ubicación.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className={styles.searchContainer}>
      <form onSubmit={handleSearch} className={styles.searchForm}>
        <input 
          type="text" 
          placeholder="Buscar ciudad, barrio o comunidad..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={styles.searchInput}
        />
        <button type="submit" disabled={isSearching} className={styles.searchButton}>
          {isSearching ? '...' : '🔍 Buscar'}
        </button>
      </form>
      
      <button onClick={onPublishClick} className={styles.publishButton}>
        + Publicar mi local
      </button>
    </div>
  );
};
