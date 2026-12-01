import { useState } from 'react';
import { loginAdmin } from '../api/ticketApi.js';

export function AdminLoginPage({ onLogin }) {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      await loginAdmin(String(formData.get('password') || ''));
      onLogin();
    } catch (loginError) {
      setError(loginError.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form className="card login-card" onSubmit={handleSubmit}>
      <h1>Admin-innlogging</h1>
      <p className="form-error" role="alert">{error}</p>
      <label>
        <span>Admin-passord</span>
        <input name="password" type="password" required />
      </label>
      <button className="primary" type="submit" disabled={isSubmitting}>
        Logg inn
      </button>
    </form>
  );
}
