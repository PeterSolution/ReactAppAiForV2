import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopStatsBar from './Components/TopStatsBar';
import CameraAndFaces from './Components/CameraAndFaces';
import DashboardRightPanel from './Components/DashboardRightPanel';
import type { UserModel } from '../Interfaces/LoginConfirm';
import './Dashboard.css';

interface LocationState {
  user?: UserModel;
}

const Dashboard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState<UserModel | null>(null);
  const [todayStatusText, setTodayStatusText] = useState<string>('Brak wejścia dzisiaj');

  useEffect(() => {
    const state = location.state as LocationState | undefined;

    // ORYGINALNA LOGIKA LOGOWANIA
    if (state?.user) {
      setUser(state.user);
      localStorage.setItem('loggedUser', JSON.stringify(state.user));
    } else {
      const stored = localStorage.getItem('loggedUser');
      if (stored) {
        try {
          const parsed: UserModel = JSON.parse(stored);
          setUser(parsed);
        } catch {
          navigate('/login');
        }
      } else {
        navigate('/login');
      }
    }
  }, [location, navigate]);

  if (!user) {
    return <div>Ładowanie danych użytkownika...</div>;
  }

  return (
    <div className="dashboard-page dashboard-page--panel">
      {/* GÓRNE STATY */}
      <TopStatsBar
        userId={user.id}
        userName={user.name}
        showTodayStart={false}
        onTodayStatusChange={setTodayStatusText}
      />

      {/* CONTENT: LEWA + PRAWA KOLUMNA */}
      <div className="dashboard-grid">
        {/* LEWA STRONA */}
        <div className="dashboard-left">
          <CameraAndFaces userid={user.id} />
        </div>

        {/* PRAWE MENU / PANEL */}
        <div className="dashboard-right">
          <DashboardRightPanel todayStatusText={todayStatusText} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
