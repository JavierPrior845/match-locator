import React, { useState, useEffect } from 'react';
import styles from './LiveScoreBadge.module.css';
import type { MatchInfo } from '../../matches/components/MatchCarousel';

interface LiveScoreBadgeProps {
  matchId: string;
}

export const LiveScoreBadge: React.FC<LiveScoreBadgeProps> = ({ matchId }) => {
  const [matchData, setMatchData] = useState<MatchInfo | null>(null);

  useEffect(() => {
    // MOCK: Aquí haríamos fetch a la API si el partido es LIVE, con polling cada 30s.
    // Por ahora, usamos el mock local para demostrar la UI.
    const mockData: Record<string, MatchInfo> = {
      'match-1234': { id: 'match-1234', homeTeam: 'ESP', awayTeam: 'GER', status: 'LIVE', homeScore: 1, awayScore: 1, minute: '76\'' },
      'match-5678': { id: 'match-5678', homeTeam: 'BRA', awayTeam: 'ARG', status: 'SCHEDULED', timeInfo: '21:00' },
      'match-9999': { id: 'match-9999', homeTeam: 'ENG', awayTeam: 'FRA', status: 'FINISHED', homeScore: 2, awayScore: 0, timeInfo: 'FT' }
    };
    
    setMatchData(mockData[matchId] || null);
  }, [matchId]);

  if (!matchData || matchData.status !== 'LIVE') return null;

  return (
    <div className={styles.badgeContainer}>
      <div className={styles.liveIndicator}>
        <span className={styles.pulsingDot}></span>
        <span className={styles.minute}>{matchData.minute}</span>
      </div>
      <div className={styles.scoreBoard}>
        <span className={styles.team}>{matchData.homeTeam}</span>
        <span className={styles.score}>{matchData.homeScore} - {matchData.awayScore}</span>
        <span className={styles.team}>{matchData.awayTeam}</span>
      </div>
    </div>
  );
};
