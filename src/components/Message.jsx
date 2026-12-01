export function Message({ text, type }) {
  if (!text) return null;

  return <p className={`message message-${type}`} role="alert">{text}</p>;
}
