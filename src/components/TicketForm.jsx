import { useState } from 'react';

// Mulige statuser som administrator kan velge når saken redigeres.
const statuses = [
  { value: 'Open', label: 'Åpen' },
  { value: 'Closed', label: 'Avsluttet' },
];

// Samme verdier som i databasen. Etikettene er det administratoren ser.
const priorities = [
  { value: 'Low', label: 'Lav' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'Høy' },
];

// Kontrollerer enkelt at e-postadressen har @ og ingen mellomrom.
function isValidEmail(email) {
  const at = email.indexOf('@');
  return at > 0 && at < email.length - 1 && !email.includes(' ');
}

// Sjekker at obligatoriske felt og eventuell status er gyldige.
function validate(data, isEdit) {
  if (!data.subject) return 'Emne er obligatorisk';
  if (!data.description) return 'Beskrivelse er obligatorisk';
  if (!data.customer_name) return 'Kundenavn er obligatorisk';
  if (!isValidEmail(data.customer_email)) return 'Ugyldig e-postadresse';
  if (isEdit && !priorities.some((priority) => priority.value === data.priority)) return 'Ugyldig prioritet';
  if (isEdit && !statuses.some((status) => status.value === data.status)) return 'Ugyldig status';
  return '';
}

export function TicketForm({ ticket, onSubmit, onCancel }) {
  // Lagrer valideringsfeil som vises i skjemaet.
  const [error, setError] = useState('');
  // Avgjør om skjemaet brukes til å opprette eller redigere en sak.
  const isEdit = Boolean(ticket);

  // Behandler skjemadata når brukeren trykker på lagre.
  function handleSubmit(event) {
    event.preventDefault();

    // Leser feltene fra skjemaet og fjerner mellomrom i starten og slutten.
    const formData = new FormData(event.currentTarget);
    const data = {
      subject: String(formData.get('subject') || '').trim(),
      description: String(formData.get('description') || '').trim(),
      customer_name: String(formData.get('customer_name') || '').trim(),
      customer_email: String(formData.get('customer_email') || '').trim(),
    };

    // Prioritet og status finnes bare når en eksisterende sak redigeres.
    // Nye saker får Medium fra backend, så brukersiden trenger ikke feltet.
    if (isEdit) {
      data.priority = String(formData.get('priority') || '');
      data.status = String(formData.get('status') || '');
    }

    // Viser feilen, eller sender gyldige data videre til siden.
    const message = validate(data, isEdit);
    setError(message);
    if (!message) onSubmit(data);
  }

  return (
    <form className="card" noValidate onSubmit={handleSubmit}>
      <h2>{isEdit ? 'Rediger sak' : 'Ny sak'}</h2>
      <p className="form-error" role="alert">{error}</p>

      <label>
        <span>Emne</span>
        <input name="subject" defaultValue={ticket?.subject || ''} />
      </label>

      <label>
        <span>Beskrivelse</span>
        <textarea name="description" rows="5" defaultValue={ticket?.description || ''} />
      </label>

      <label>
        <span>Kundenavn</span>
        <input name="customer_name" defaultValue={ticket?.customer_name || ''} />
      </label>

      <label>
        <span>Kunde-e-post</span>
        <input
          name="customer_email"
          type="email"
          defaultValue={ticket?.customer_email || ''}
        />
      </label>

      {isEdit && (
        <label>
          <span>Prioritet</span>
          <select name="priority" defaultValue={ticket.priority || 'Medium'}>
            {priorities.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
        </label>
      )}

      {isEdit && (
        <label>
          <span>Status</span>
          <select name="status" defaultValue={ticket.status}>
            {statuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="form-actions">
        <button className="primary" type="submit">Lagre</button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Avbryt
          </button>
        )}
      </div>
    </form>
  );
}
