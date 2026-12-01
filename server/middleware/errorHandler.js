export function errorHandler(error, _req, res, next) {
  console.error(error);

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(500).json({ error: 'Noe gikk galt på serveren' });
}
