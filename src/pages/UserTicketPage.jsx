import { createTicket } from '../api/ticketApi.js';
import { showMessage } from '../components/Message.jsx';
import { createTicketForm } from '../components/TicketForm.jsx';

export function mountUserTicketPage(root) {
  function render(messageText = '', messageType = '') {
    const main = document.createElement('main');
    main.className = 'main user-page';

    const heading = document.createElement('h1');
    heading.textContent = 'Meld inn en sak';

    const topbar = document.createElement('div');
    topbar.className = 'topbar';

    const loginLink = document.createElement('a');
    loginLink.className = 'secondary-link';
    loginLink.href = '/admin';
    loginLink.textContent = 'Admin-innlogging';
    topbar.append(heading, loginLink);

    const message = document.createElement('div');
    message.className = 'message-slot';
    if (messageText) showMessage(message, messageText, messageType);

    const form = createTicketForm(null, async (data) => {
      try {
        await createTicket(data);
        render('Saken ble registrert.', 'success');
      } catch (error) {
        render(error.message || 'Noe gikk galt. Prøv igjen.', 'error');
      }
    }, () => {});

    main.append(topbar, message, form);
    root.replaceChildren(main);
  }

  render();
}
