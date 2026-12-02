import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { getRole } from './api/ticketApi.js';
import { TicketsPage } from './pages/TicketsPage.jsx';
import { UserTicketPage } from './pages/UserTicketPage.jsx';

function NoAccess() {
  return (
    <main className="main user-page">
      <div className="card">
        <h1>Ingen tilgang</h1>
        <p>Denne siden er bare for administratorer.</p>
      </div>
    </main>
  );
}

function App() {
  const [role, setRole] = useState(null);

  useEffect(() => {
    // Rollen bestemmes av klientens IP-adresse i backend.
    getRole()
      .then((data) => setRole(data.role))
      .catch(() => setRole('none'));
  }, []);

  if (role === null) {
    return null;
  }

  if (window.location.pathname === '/admin') {
    return role === 'admin' ? <TicketsPage /> : <NoAccess />;
  }

  return <UserTicketPage />;
}

createRoot(document.querySelector('#app')).render(<App />);
