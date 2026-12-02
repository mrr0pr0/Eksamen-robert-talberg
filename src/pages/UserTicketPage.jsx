import { useState } from 'react';
import { createTicket } from '../api/ticketApi.js';
import { Message } from '../components/Message.jsx';
import { TicketForm } from '../components/TicketForm.jsx';

export function UserTicketPage() {
  // Lagrer meldingen som vises etter innsending.
  const [message, setMessage] = useState(null);
  // Brukes til å tømme skjemaet etter at en sak er registrert.
  const [formKey, setFormKey] = useState(0);

  // Sender skjemadata til backend og viser resultatet for brukeren.
  async function handleSubmit(data) {
    try {
      await createTicket(data);
      // Viser bekreftelse og lager et nytt, tomt skjema.
      setMessage({ text: 'Saken ble registrert.', type: 'success' });
      setFormKey((key) => key + 1);
    } catch (error) {
      // Viser feilmeldingen hvis saken ikke kunne registreres.
      setMessage({ text: error.message || 'Noe gikk galt. Prøv igjen.', type: 'error' });
    }
  }

  return (
    <main className="main user-page">
      <div className="topbar">
        <h1>Meld inn en sak</h1>
      </div>
      <div className="message-slot">
        {message && <Message text={message.text} type={message.type} />}
      </div>
      <TicketForm key={formKey} ticket={null} onSubmit={handleSubmit} />
    </main>
  );
}
