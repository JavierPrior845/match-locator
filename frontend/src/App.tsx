import { useState } from 'react';
import { MapView } from './features/map/components/MapView';
import { MatchCarousel } from './features/matches/components/MatchCarousel';

function App() {
  const [selectedMatchId, setSelectedMatchId] = useState<string>('match-1234');

  return (
    <main style={{ position: 'relative' }}>
      <MapView matchId={selectedMatchId} />
      <MatchCarousel selectedMatchId={selectedMatchId} onMatchSelect={setSelectedMatchId} />
    </main>
  );
}

export default App;
