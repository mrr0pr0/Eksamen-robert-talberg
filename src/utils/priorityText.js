// Oversetter prioritetsverdiene fra databasen til norsk tekst i grensesnittet.
const names = {
  Low: 'Lav',
  Medium: 'Medium',
  High: 'Høy',
};

export function priorityText(priority) {
  // Returnerer oversettelsen, eller originalverdien hvis den ikke finnes i listen.
  return names[priority] || priority || '';
}
