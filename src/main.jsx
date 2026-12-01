import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { getAdminSession } from './api/ticketApi.js';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { TicketsPage } from './pages/TicketsPage.jsx';
import { UserTicketPage } from './pages/UserTicketPage.jsx';

function App() {
  const [adminLoggedIn, setAdminLoggedIn] = useState(null);

  useEffect(() => {
    if (window.location.pathname !== '/admin') return;

    getAdminSession()
      .then((session) => setAdminLoggedIn(session.loggedIn))
      .catch(() => setAdminLoggedIn(false));
  }, []);

  if (window.location.pathname !== '/admin') {
    return <UserTicketPage />;
  }

  if (adminLoggedIn === null) {
    return null;
  }

  return adminLoggedIn
    ? <TicketsPage />
    : <AdminLoginPage onLogin={() => setAdminLoggedIn(true)} />;
}

createRoot(document.querySelector('#app')).render(<App />);
