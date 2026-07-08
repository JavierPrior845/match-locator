import React from 'react';
import styles from './MatchCarousel.module.css';

export type MatchStatus = 'LIVE' | 'SCHEDULED' | 'FINISHED';

export interface MatchInfo {
  id: string;
  homeTeam: string;
  awayTeam: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  minute?: string;
  timeInfo?: string; // ej: "21:00" o "FT"
}

// Mocks temporales hasta que conectemos con el backend
const MOCK_MATCHES: MatchInfo[] = [
  {
    id: 'match-1234',
    homeTeam: 'ESP',
    awayTeam: 'GER',
    status: 'LIVE',
    homeScore: 1,
    awayScore: 1,
    minute: '76\''
  },
  {
    id: 'match-5678',
    homeTeam: 'BRA',
    awayTeam: 'ARG',
    status: 'SCHEDULED',
    timeInfo: '21:00'
  },
  {
    id: 'match-9999',
    homeTeam: 'ENG',
    awayTeam: 'FRA',
    status: 'FINISHED',
    homeScore: 2,
    awayScore: 0,
    timeInfo: 'FT'
  }
];

interface MatchCarouselProps {
  selectedMatchId: string;
  onMatchSelect: (matchId: string) => void;
}

export const MatchCarousel: React.FC<MatchCarouselProps> = ({ selectedMatchId, onMatchSelect }) => {
  return (
    <div className={styles.carouselContainer}>
      <div className={styles.carouselScroll}>
        {MOCK_MATCHES.map((match) => {
          const isSelected = match.id === selectedMatchId;
          
          return (
            <div 
              key={match.id} 
              className={`${styles.matchCard} ${isSelected ? styles.selected : ''} ${match.status === 'FINISHED' ? styles.finished : ''}`}
              onClick={() => onMatchSelect(match.id)}
            >
              {match.status === 'LIVE' && (
                <div className={styles.liveIndicator}>
                  <span className={styles.pulsingDot}></span>
                  <span className={styles.minute}>{match.minute}</span>
                </div>
              )}
              
              {match.status !== 'LIVE' && (
                <div className={styles.timeInfo}>
                  {match.timeInfo}
                </div>
              )}

              <div className={styles.teamsRow}>
                <span className={styles.team}>{match.homeTeam}</span>
                {match.status === 'SCHEDULED' ? (
                  <span className={styles.vs}>vs</span>
                ) : (
                  <span className={styles.score}>{match.homeScore} - {match.awayScore}</span>
                )}
                <span className={styles.team}>{match.awayTeam}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
