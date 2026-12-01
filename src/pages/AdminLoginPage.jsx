import { loginAdmin } from '../api/ticketApi.js';

export function mountAdminLoginPage(root, onLogin) {
  const form = document.createElement('form');
  form.className = 'card login-card';

  const title = document.createElement('h1');
  title.textContent = 'Admin-innlogging';

  const message = document.createElement('p');
  message.className = 'form-error';

  const label = document.createElement('label');
  const labelText = document.createElement('span');
  labelText.textContent = 'Admin-passord';

  const password = document.createElement('input');
  password.type = 'password';
  password.required = true;
  label.append(labelText, password);

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'primary';
  button.textContent = 'Logg inn';

  form.append(title, message, label, button);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    message.textContent = '';
    button.disabled = true;

    try {
      await loginAdmin(password.value);
      onLogin();
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
    }
  });

  root.replaceChildren(form);
}
