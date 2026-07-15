import { useState } from 'react';
import { MapView } from './features/map/components/MapView';
import { MatchSelector } from './features/matches/components/MatchSelector';
import { LegalModal } from './features/legal/components/LegalModal';

function App() {
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');
  const [legalPage, setLegalPage] = useState<'privacy' | 'terms' | null>(null);

  return (
    <main style={{ position: 'relative', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <MapView matchId={selectedMatchId} onOpenLegal={setLegalPage} />
      
      {/* El MatchSelector flota por encima del mapa */}
      <MatchSelector selectedMatchId={selectedMatchId} onMatchSelect={setSelectedMatchId} />
      
      <div style={{
        position: 'absolute',
        bottom: '8px',
        left: '8px',
        zIndex: 1000,
        fontSize: '0.65rem',
        color: 'rgba(255, 255, 255, 0.6)',
        background: 'rgba(0, 0, 0, 0.4)',
        padding: '4px 8px',
        borderRadius: '4px',
        backdropFilter: 'blur(4px)',
        pointerEvents: 'auto',
      }}>
        © 2026 Match Locator | <a href="#" onClick={(e) => { e.preventDefault(); setLegalPage('privacy'); }} style={{ color: 'inherit', textDecoration: 'underline' }}>Privacidad</a> | <a href="#" onClick={(e) => { e.preventDefault(); setLegalPage('terms'); }} style={{ color: 'inherit', textDecoration: 'underline' }}>Términos</a>
      </div>

      {legalPage && (
        <LegalModal page={legalPage} onClose={() => setLegalPage(null)} />
      )}
    </main>
  );
}

export default App;
