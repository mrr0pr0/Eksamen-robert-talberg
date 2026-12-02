// Oversetter statusverdiene fra databasen til norsk tekst i grensesnittet.
const names = {
  Open: 'Åpen',
  Closed: 'Avsluttet',
};

export function statusText(status) {
  // Returnerer oversettelsen, eller originalverdien hvis den ikke finnes i listen.
  return names[status] || status || '';
}
