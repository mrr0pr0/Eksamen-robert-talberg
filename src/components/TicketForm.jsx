const priorities = [
  { value: 'Low', label: 'Lav' },
  { value: 'Normal', label: 'Normal' },
  { value: 'High', label: 'Høy' },
];

const statuses = [
  { value: 'Open', label: 'Åpen' },
  { value: 'Pending', label: 'Ventende' },
  { value: 'Escalated', label: 'Eskalert' },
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

function labeledField(labelText, control) {
  const label = document.createElement('label');
  const text = document.createElement('span');
  text.textContent = labelText;
  label.append(text, control);
  return label;
}

function textInput(name, value) {
  const input = document.createElement('input');
  input.name = name;
  input.value = value;
  return input;
}

export function createTicketForm(ticket, onSubmit, onCancel) {
  const isEdit = Boolean(ticket);
  const form = document.createElement('form');
  form.className = 'card';
  form.noValidate = true;

  const title = document.createElement('h2');
  title.textContent = isEdit ? 'Rediger sak' : 'Ny sak';

  const error = document.createElement('p');
  error.className = 'form-error';

  const subject = textInput('subject', ticket?.subject || '');
  const description = document.createElement('textarea');
  description.name = 'description';
  description.rows = 5;
  description.value = ticket?.description || '';
  const customerName = textInput('customer_name', ticket?.customer_name || '');
  const customerEmail = textInput('customer_email', ticket?.customer_email || '');
  customerEmail.type = 'email';

  const priority = document.createElement('select');
  priority.name = 'priority';
  for (const item of priorities) {
    const option = document.createElement('option');
    option.value = item.value;
    option.textContent = item.label;
    option.selected = (ticket?.priority || 'Normal') === item.value;
    priority.append(option);
  }

  const buttons = document.createElement('div');
  buttons.className = 'form-actions';

  const save = document.createElement('button');
  save.type = 'submit';
  save.className = 'primary';
  save.textContent = 'Lagre';

  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Avbryt';
  cancel.addEventListener('click', onCancel);
  buttons.append(save, cancel);

  form.append(
    title,
    error,
    labeledField('Emne', subject),
    labeledField('Beskrivelse', description),
    labeledField('Kundenavn', customerName),
    labeledField('Kunde-e-post', customerEmail),
    labeledField('Prioritet', priority)
  );

  if (isEdit) {
    const status = document.createElement('select');
    status.name = 'status';
    for (const item of statuses) {
      const option = document.createElement('option');
      option.value = item.value;
      option.textContent = item.label;
      option.selected = ticket.status === item.value;
      status.append(option);
    }
    form.append(labeledField('Status', status));
  }

  form.append(buttons);

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const data = {
      subject: String(formData.get('subject') || '').trim(),
      description: String(formData.get('description') || '').trim(),
      customer_name: String(formData.get('customer_name') || '').trim(),
      customer_email: String(formData.get('customer_email') || '').trim(),
      priority: String(formData.get('priority') || 'Normal'),
    };

    if (isEdit) {
      data.status = String(formData.get('status') || '');
    }

    const message = validate(data, isEdit);
    error.textContent = message;
    if (message) return;

    onSubmit(data);
  });

  return form;
}
