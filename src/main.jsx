import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';
import './styles/admin.css';
import './styles/user.css';
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from './context/AuthContext';
import { LeagueProvider } from './context/LeagueContext';
import { MatchProvider } from './context/MatchContext';
import { TicketProvider } from './context/TicketContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ToastProvider>
      <AuthProvider>
        <LeagueProvider>
          <MatchProvider>
            <TicketProvider>
              <NotificationProvider>
                <AppRoutes />
              </NotificationProvider>
            </TicketProvider>
          </MatchProvider>
        </LeagueProvider>
      </AuthProvider>
    </ToastProvider>
  </React.StrictMode>
);
