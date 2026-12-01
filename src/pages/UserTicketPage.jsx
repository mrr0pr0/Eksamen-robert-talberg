import { useState } from 'react';
import { createTicket } from '../api/ticketApi.js';
import { Message } from '../components/Message.jsx';
import { TicketForm } from '../components/TicketForm.jsx';

export function UserTicketPage() {
  const [message, setMessage] = useState(null);
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(data) {
    try {
      await createTicket(data);
      setMessage({ text: 'Saken ble registrert.', type: 'success' });
      setFormKey((key) => key + 1);
    } catch (error) {
      setMessage({ text: error.message || 'Noe gikk galt. Prøv igjen.', type: 'error' });
    }
  }

  return (
    <main className="main user-page">
      <div className="topbar">
        <h1>Meld inn en sak</h1>
        <a className="secondary-link" href="/admin">Admin-innlogging</a>
      </div>
      <div className="message-slot">
        {message && <Message text={message.text} type={message.type} />}
      </div>
      <TicketForm key={formKey} ticket={null} onSubmit={handleSubmit} />
    </main>
  );
}
