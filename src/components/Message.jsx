// Viser en melding med stil etter om det er en feil eller en bekreftelse.
export function Message({ text, type }) {
  // Viser ingenting hvis meldingen mangler.
  if (!text) return null;

  return <p className={`message message-${type}`} role="alert">{text}</p>;
}
