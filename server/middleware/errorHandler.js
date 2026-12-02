// Samler feil fra rutene og sender en generell feilmelding til klienten.
export function errorHandler(error, _req, res, next) {
  // Skriver den faktiske feilen i serverens terminal.
  console.error(error);

  // Sender feilen videre hvis svaret allerede er sendt.
  if (res.headersSent) {
    next(error);
    return;
  }

  // Returnerer statuskode 500 når serveren ikke klarer å behandle forespørselen.
  res.status(500).json({ error: 'Noe gikk galt på serveren' });
}
