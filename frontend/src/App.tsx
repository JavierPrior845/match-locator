import { MapView } from './features/map/components/MapView';

function App() {
  // Simulamos que vemos el partido "ESPAÑA VS ALEMANIA"
  const DEMO_MATCH_ID = "match-1234";

  return (
    <main>
      <MapView matchId={DEMO_MATCH_ID} />
    </main>
  );
}

export default App;
