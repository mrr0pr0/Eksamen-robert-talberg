import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { getRole } from './api/ticketApi.js';
import { TicketsPage } from './pages/TicketsPage.jsx';
import { UserTicketPage } from './pages/UserTicketPage.jsx';

// Vises når en klient ikke har administratorrolle.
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
  // Lagrer rollen som backend finner for klientens IP-adresse.
  const [role, setRole] = useState(null);

  // Henter rollen når appen starter.
  useEffect(() => {
    // Rollen bestemmes av klientens IP-adresse i backend.
    getRole()
      .then((data) => setRole(data.role))
      .catch(() => setRole('none'));
  }, []);

  // Venter med å vise siden til rollen er hentet.
  if (role === null) {
    return null;
  }

  // Viser adminsiden bare på /admin og bare for administratorer.
  if (window.location.pathname === '/admin') {
    return role === 'admin' ? <TicketsPage /> : <NoAccess />;
  }

  // Alle andre adresser viser skjemaet for å melde inn en sak.
  return <UserTicketPage />;
}

// Kobler React-appen til elementet i HTML-filen.
createRoot(document.querySelector('#app')).render(<App />);
