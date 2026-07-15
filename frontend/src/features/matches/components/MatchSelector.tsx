import React, { useEffect, useState } from 'react';
import styles from './MatchSelector.module.css';

export interface MatchInfo {
  id: string;
  homeTeam: string;
  awayTeam: string;
  status: 'LIVE' | 'SCHEDULED' | 'FINISHED';
  kickoffTime: string;
  tournament: { name: string };
}

interface MatchSelectorProps {
  selectedMatchId: string;
  onMatchSelect: (matchId: string) => void;
}

export const MatchSelector: React.FC<MatchSelectorProps> = ({ selectedMatchId, onMatchSelect }) => {
  const [groupedMatches, setGroupedMatches] = useState<Record<string, MatchInfo[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false); // Para móvil o colapsar en desktop

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/v1/matches/upcoming');
        const result = await response.json();
        if (result.success) {
          setGroupedMatches(result.data);
          
          // Auto-seleccionar el primer partido si no hay ninguno seleccionado
          if (!selectedMatchId) {
            const firstGroup = result.data['Hoy'] || result.data['Mañana'] || Object.values(result.data)[0];
            if (firstGroup && firstGroup.length > 0) {
              onMatchSelect(firstGroup[0].id);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching upcoming matches:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const formatTime = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Encontrar el partido seleccionado actual para mostrarlo en el botón contraído
  let currentMatchLabel = "Selecciona un partido...";
  if (selectedMatchId) {
    for (const group of Object.values(groupedMatches)) {
      const m = group.find(x => x.id === selectedMatchId);
      if (m) {
        currentMatchLabel = `${m.homeTeam} vs ${m.awayTeam}`;
        break;
      }
    }
  }

  return (
    <div className={styles.selectorContainer}>
      <button className={styles.toggleButton} onClick={() => setIsOpen(!isOpen)}>
        <span className={styles.toggleIcon}>⚽</span>
        <div className={styles.toggleInfo}>
          <span className={styles.toggleLabel}>Partido seleccionado:</span>
          <span className={styles.toggleMatch}>{currentMatchLabel}</span>
        </div>
        <span className={styles.chevron}>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className={styles.dropdownPanel}>
          {isLoading ? (
            <div className={styles.loading}>Cargando agenda deportiva...</div>
          ) : Object.keys(groupedMatches).length === 0 ? (
            <div className={styles.empty}>No hay partidos programados.</div>
          ) : (
            <div className={styles.groupsContainer}>
              {['Hoy', 'Mañana', 'Otros Días'].map(groupKey => {
                const matches = groupedMatches[groupKey];
                if (!matches || matches.length === 0) return null;

                return (
                  <div key={groupKey} className={styles.groupSection}>
                    <h3 className={styles.groupHeader}>{groupKey}</h3>
                    <div className={styles.matchList}>
                      {matches.map(match => (
                        <div 
                          key={match.id}
                          className={`${styles.matchItem} ${match.id === selectedMatchId ? styles.active : ''}`}
                          onClick={() => {
                            onMatchSelect(match.id);
                            setIsOpen(false);
                          }}
                        >
                          <div className={styles.matchInfo}>
                            <span className={styles.tournament}>{match.tournament.name}</span>
                            <div className={styles.teamsRow}>
                              <strong>{match.homeTeam}</strong> vs <strong>{match.awayTeam}</strong>
                            </div>
                          </div>
                          <div className={styles.matchTime}>
                            {match.status === 'LIVE' ? (
                              <span className={styles.liveIndicator}>EN VIVO</span>
                            ) : (
                              formatTime(match.kickoffTime)
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
