import './styles.css';
import { getAdminSession } from './api/ticketApi.js';
import { mountAdminLoginPage } from './pages/AdminLoginPage.jsx';
import { mountTicketsPage } from './pages/TicketsPage.jsx';
import { mountUserTicketPage } from './pages/UserTicketPage.jsx';

const root = document.querySelector('#app');

async function startApp() {
  if (window.location.pathname !== '/admin') {
    mountUserTicketPage(root);
    return;
  }

  try {
    const session = await getAdminSession();

    if (session.loggedIn) {
      mountTicketsPage(root);
      return;
    }
  } catch {
    // Hvis serveren ikke svarer, vises innloggingen likevel.
  }

  mountAdminLoginPage(root, () => mountTicketsPage(root));
}

startApp();
