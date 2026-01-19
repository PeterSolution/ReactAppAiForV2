import React, { useEffect, useState } from 'react';
import apiConfig from '../../Data/backEndConnection';
import './TopStatsBar.css';

type Entry = {
  id: number;
  personId: number;
  data: string;
  place: string | null;
};

type EntersInRowRecord = {
  userId: number;
  EntersInRow: number;
  LastEdit: string | null;
};

interface Props {
  userId: number;
  userName: string;
  showTodayStart?: boolean; // domyślnie false
  onTodayStatusChange?: (text: string) => void;
}

const TopStatsBar: React.FC<Props> = ({
  userId,
  userName,
  showTodayStart = false,
  onTodayStatusChange,
}) => {
  const [totalEntries, setTotalEntries] = useState<number>(0);
  const [onTimeStreak, setOnTimeStreak] = useState<number>(0);
  const [todayFirstEnter, setTodayFirstEnter] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const entriesResp = await fetch(`${apiConfig.getEntriesUrl()}?page=1&pagesize=1000`);
        const entries: Entry[] = await entriesResp.json();

        const userEntries = entries.filter((e) => e.personId === userId);
        setTotalEntries(userEntries.length);

        const todayStr = new Date().toISOString().slice(0, 10);
        const todaysEntries = userEntries
          .filter((e) => e.data.startsWith(todayStr))
          .sort((a, b) => (a.data > b.data ? 1 : -1));

        if (todaysEntries.length > 0) {
          const first = todaysEntries[0].data;
          const time = first.slice(11, 19);
          setTodayFirstEnter(time);
          onTodayStatusChange?.(`Dzisiejsze zaczęcie pracy: ${time}`);
        } else {
          setTodayFirstEnter(null);
          onTodayStatusChange?.('Brak wejścia dzisiaj');
        }

        const baseUrl = apiConfig.getBaseUrl();
        const streakResp = await fetch(`${baseUrl}/entriesInRow/${userId}`);
        if (streakResp.ok) {
          const streakData: EntersInRowRecord[] = await streakResp.json();
          setOnTimeStreak(streakData?.[0]?.EntersInRow ?? 0);
        } else {
          setOnTimeStreak(0);
        }
      } catch (err) {
        console.error('Błąd pobierania danych do górnego paska:', err);
        // bez backendu nadal ma działać UI
        setTotalEntries(0);
        setOnTimeStreak(0);
        setTodayFirstEnter(null);
        onTodayStatusChange?.('Brak wejścia dzisiaj');
      }
    };

    if (userId) fetchData();
  }, [userId, onTodayStatusChange]);

  return (
    <div className="top-stats-wrapper">
      <div className="top-stats-row">
        <div className="stat-card left">
          <h4>Wejścia do pracy</h4>
          <p className="stat-value">{totalEntries}</p>
          <span className="stat-label">Łącznie dla: {userName}</span>
        </div>

        <div className="stat-card right">
          <h4>Wejścia na czas pod rząd</h4>
          <p className="stat-value">{onTimeStreak}</p>
          <span className="stat-label">Aktualna seria</span>
        </div>
      </div>

      {showTodayStart && (
        <div className="today-start">
          {todayFirstEnter ? (
            <span>Dzisiejsze zaczęcie pracy: {todayFirstEnter}</span>
          ) : (
            <span>Brak wejścia dzisiaj</span>
          )}
        </div>
      )}
    </div>
  );
};

export default TopStatsBar;
