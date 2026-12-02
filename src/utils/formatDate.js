// Gjør datoen fra databasen lesbar for brukeren.
export function formatDate(value) {
  // Viser tom tekst hvis det ikke finnes noen dato.
  if (!value) return '';

  const date = new Date(value);

  // Viser tom tekst hvis datoen ikke kan leses.
  if (Number.isNaN(date.getTime())) return '';

  // Formaterer dato og klokkeslett med norsk visning.
  return date.toLocaleString('no-NO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
