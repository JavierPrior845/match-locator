import React, { useState } from 'react';
import styles from './shareWatchParty.module.css';

interface ShareWatchPartyProps {
  barId: string;
  barName: string;
  lat: number;
  lng: number;
  matchName?: string;
}

export const ShareWatchParty: React.FC<ShareWatchPartyProps> = ({ 
  barId, 
  barName, 
  lat,
  lng,
  matchName = "España vs Alemania" 
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    // 1. Construir la URL de Deep Linking con los parámetros exactos
    const url = new URL(window.location.href);
    url.searchParams.set('bar', barId);
    url.searchParams.set('lat', lat.toString());
    url.searchParams.set('lng', lng.toString());
    
    // Decodificar la URL para que los navegadores/WhatsApp la muestren bonita sin %20 o %C3%B1,
    // aunque técnicamente los parámetros lat/lng/bar no tienen caracteres especiales.
    const shareUrl = decodeURI(url.toString());

    // 2. Construir el texto viral
    const shareText = `🍻 ¡Vamos a ver el ${matchName} en el local ${barName}! Te paso la ubicación exacta aquí:`;

    // 3. Comprobar si el dispositivo soporta Web Share API (Móviles nativos)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Watch Party - Match Locator',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (error) {
        console.log('Share cancelado o fallido', error);
      }
    }

    // 4. Fallback: Copiar al portapapeles si estamos en Desktop o falla el Share API
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Fallo al copiar', err);
    }
  };

  return (
    <button 
      className={`${styles.shareButton} ${copied ? styles.copied : ''}`} 
      onClick={handleShare}
    >
      {copied ? '✅ ¡Enlace Copiado!' : '🔗 Compartir e Invitar'}
    </button>
  );
};
