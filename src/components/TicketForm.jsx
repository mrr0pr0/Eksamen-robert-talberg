import { useState } from 'react';

const statuses = [
  { value: 'Open', label: 'Åpen' },
  { value: 'Closed', label: 'Avsluttet' },
];

function isValidEmail(email) {
  const at = email.indexOf('@');
  return at > 0 && at < email.length - 1 && !email.includes(' ');
}

function validate(data, isEdit) {
  if (!data.subject) return 'Emne er obligatorisk';
  if (!data.description) return 'Beskrivelse er obligatorisk';
  if (!data.customer_name) return 'Kundenavn er obligatorisk';
  if (!isValidEmail(data.customer_email)) return 'Ugyldig e-postadresse';
  if (isEdit && !statuses.some((status) => status.value === data.status)) return 'Ugyldig status';
  return '';
}

export function TicketForm({ ticket, onSubmit, onCancel }) {
  const [error, setError] = useState('');
  const isEdit = Boolean(ticket);

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const data = {
      subject: String(formData.get('subject') || '').trim(),
      description: String(formData.get('description') || '').trim(),
      customer_name: String(formData.get('customer_name') || '').trim(),
      customer_email: String(formData.get('customer_email') || '').trim(),
    };

    if (isEdit) {
      data.status = String(formData.get('status') || '');
    }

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
