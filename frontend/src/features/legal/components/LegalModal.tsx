import React from 'react';
import styles from './legalModal.module.css';

interface LegalModalProps {
  page: 'privacy' | 'terms';
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ page, onClose }) => {
  const isPrivacy = page === 'privacy';

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{isPrivacy ? 'Política de Privacidad' : 'Términos de Servicio'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>
        
        <div className={styles.bodyScroll}>
          {isPrivacy ? (
            <div className={styles.textContent}>
              <p>Última actualización: Agosto 2026</p>
              
              <h3>1. Información que recopilamos</h3>
              <p>
                <strong>Ubicación GPS:</strong> Solo recopilamos tu ubicación cuando pulsas el botón de "Ir a mi ubicación". Esta información se procesa localmente en tu dispositivo para centrar el mapa y no se almacena en nuestros servidores.
              </p>
              <p>
                <strong>Datos de Locales:</strong> Si eres el dueño de un bar y decides publicarlo, la información introducida (Nombre, Dirección, Aforo) se guardará en nuestra base de datos para mostrarla públicamente en el mapa.
              </p>

              <h3>2. Uso de la Información</h3>
              <p>Utilizamos los datos exclusivamente para facilitar a los usuarios la localización de eventos deportivos cercanos. No vendemos ni compartimos información personal con terceros.</p>

              <h3>3. Derechos del Usuario (GDPR)</h3>
              <p>Tienes derecho a solicitar la eliminación de tu local de nuestra plataforma en cualquier momento contactando con nuestro soporte.</p>
            </div>
          ) : (
            <div className={styles.textContent}>
              <p>Última actualización: Agosto 2026</p>
              
              <h3>1. Uso Aceptable</h3>
              <p>Match Locator es una plataforma diseñada para conectar aficionados con locales deportivos. Te comprometes a usar la plataforma de buena fe y a no publicar información falsa sobre locales, aforos o eventos.</p>

              <h3>2. Contenido de los Usuarios</h3>
              <p>Al publicar un local, garantizas que eres el propietario o tienes autorización legal para registrarlo en la plataforma. Nos reservamos el derecho de eliminar cualquier local que reciba reportes de falsedad, lenguaje ofensivo o incumplimiento de normativas.</p>

              <h3>3. Disponibilidad del Servicio</h3>
              <p>El servicio se ofrece "tal cual". No garantizamos que la plataforma esté 100% libre de errores o interrupciones, aunque nos esforzamos por mantener los más altos estándares de calidad (¡como nuestro código!).</p>
            </div>
          )}
        </div>
        
        <div className={styles.footer}>
          <button className={styles.acceptBtn} onClick={onClose}>Entendido, volver al mapa</button>
        </div>
      </div>
    </div>
  );
};
