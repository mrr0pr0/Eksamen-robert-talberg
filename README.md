# GrønnBank brukerstøtte

Enkelt saksystem for ansatte i brukerstøtten. Nettleseren kaller Express, og Express leser og lagrer saker i MySQL.

## Teknologi

- Vite og vanlig JavaScript
- Express
- mysql2
- MySQL, database `brukerstotte` på `127.0.0.1`
- Nginx i produksjon på `GB-P-WEB01` (`192.168.20.10`)

## Opprett database

Kjør skjemaet som MySQL-root på serveren. Det lager databasen, tabellen `tickets`, app-brukeren `brukerstotte_app` og noen eksempelsaker.

```bash
mysql -u root -p < database/schema.sql
```

Bytt passordet i `.env` før du bruker systemet på serveren. Appen skal ikke bruke root. Skjemaet legger ikke inn eksempeldata; sakene hentes alltid fra MySQL.

## Miljøvariabler

```bash
cp .env.example .env
```

`.env` leses bare av backend. Legg aldri databasepassord i frontend eller i variabler som starter med `VITE_`.

## Utvikling

```bash
npm install
npm run server
npm run dev
```

Åpne http://localhost:5173. Vite sender `/api` videre til Express på port 3000.

## Produksjon på GB-P-WEB01

```bash
npm run build
sudo mkdir -p /var/www/brukerstotte
sudo cp -r dist/. /var/www/brukerstotte/
NODE_ENV=production node server/server.js
```

Nginx-filen ligger i `nginx/brukerstotte.conf`. Kopier `dist` til `/var/www/brukerstotte`, legg konfigurasjonen i `sites-enabled`, og kjør `sudo nginx -t && sudo systemctl reload nginx`. Node lytter på port 3000 på samme maskin. MySQL blir på `127.0.0.1`.

## API

| Metode | Sti | Svar |
| --- | --- | --- |
| GET | `/api/tickets` | Liste med saker |
| GET | `/api/tickets/:id` | Én sak, eller 404 |
| POST | `/api/tickets` | Ny sak, status 201 |
| PUT | `/api/tickets/:id` | Oppdatert sak |
| PUT | `/api/tickets/:id/escalate` | Prioritet `High`, status `Escalated`, `escalated_at` satt |
| PUT | `/api/tickets/:id/close` | Status `Closed` og `closed_at` satt |

Feil svar er JSON: `{ "error": "norsk melding" }`.

## Dataflyt

```text
Browser
  ↓
src/api/ticketApi.js
  ↓ HTTP /api/tickets
server/routes/ticketRoutes.js
  ↓
server/controllers/ticketController.js
  ↓
server/repositories/ticketRepository.js
  ↓
MySQL på GB-P-WEB01
```

Nettleseren snakker aldri direkte med databasen. SQL ligger bare i repository-filen.

## Slik viser du løsningen på eksamen

1. Vis sakslisten med data som allerede ligger i MySQL, filter og søk.
2. Opprett en sak og se at den kommer i listen som åpen.
3. Eskaler saken. Prioritet blir `High`, status blir `Escalated`, og raden får rød markering.
4. Avslutt saken og kontroller at den havner under Avsluttede.
5. I MySQL: `SELECT id, priority, status, escalated_at, closed_at FROM brukerstotte.tickets;`
