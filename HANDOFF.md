# Handoff-notat

Dette dokumentet beskriver hvor arbeidet stoppet. Les dette først hvis en ny chat skal fortsette arbeidet.

## Prosjekt

Prosjektet er et enkelt brukerstøttesystem for GrønnBank.

Teknologi:

- Vite og vanlig JavaScript i frontend
- Node.js og Express i backend
- MySQL med `mysql2`
- Nginx i produksjon
- Frontend snakker aldri direkte med MySQL

## Oppgaven

Systemet skal la brukere registrere saker. Support/admin skal kunne se, opprette, redigere og avslutte saker.

Det finnes nå to visninger:

- `/` viser brukergrensesnittet for å registrere en sak
- `/admin` viser admin-grensesnittet etter innlogging

## Det som er laget

### Brukergrensesnitt

Filen `src/pages/UserTicketPage.jsx` viser et skjema uten innlogging.

Brukeren kan:

- fylle ut en ny sak
- sende saken til `POST /api/tickets`
- se en bekreftelse etter innsending
- trykke på `Admin-innlogging`

### Admin-innlogging

Admin-passordet leses fra backend sin `.env`:

```text
ADMIN_PASSWORD=...
```

Passordet skal ikke ligge i frontend eller i Git.

Innloggingen bruker en enkel midlertidig sesjon i minnet:

- `POST /api/auth/login`
- `GET /api/auth/me`
- admin-sesjonen lagres i en HttpOnly-cookie
- sesjonen forsvinner når Node-serveren starter på nytt

Viktig: Det finnes ikke en logout-funksjon akkurat nå.

### Beskyttede API-ruter

Disse krever admin-innlogging:

- `GET /api/tickets`
- `GET /api/tickets/:id`
- `PUT /api/tickets/:id`
- `PUT /api/tickets/:id/close`

Denne er åpen for brukere:

- `POST /api/tickets`

## Viktige filer

- `src/main.jsx` velger bruker- eller admin-side basert på URL
- `src/pages/UserTicketPage.jsx` er bruker-siden
- `src/pages/AdminLoginPage.jsx` er admin-innloggingen
- `src/pages/TicketsPage.jsx` er admin-sakslisten
- `src/api/ticketApi.js` inneholder frontend sine API-kall
- `server/middleware/adminAuth.js` håndterer admin-sesjonen
- `server/routes/authRoutes.js` inneholder innloggingsrutene
- `server/routes/ticketRoutes.js` beskytter admin-rutene
- `server/config/env.js` leser `.env`
- `server/database/db.js` kobler Express til MySQL
- `database/schema.sql` oppretter database og `tickets`-tabell
- `nginx/brukerstotte.conf` viser frontend og videresender `/api`

## Database

Databaseverdiene ligger i `.env` og skal ikke skrives inn i dette dokumentet.

Forventede variabler:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=brukerstotte
DB_USER=brukerstotte_app
DB_PASSWORD=...
PORT=3000
ADMIN_PASSWORD=...
```

`schema.sql` oppretter databasebrukeren `brukerstotte_app` for `localhost`. Appen bruker `127.0.0.1`. Hvis MySQL gir `Access denied` for `127.0.0.1`, må brukeren også ha tilgang fra `127.0.0.1`.

## Siste kjente status

Lokalt prosjekt:

- `npm run build` fungerer
- `npm run lint` fungerer
- frontend-koden er bygget med Vite

Ubuntu-serveren:

- brukeren kan åpne MySQL i terminalen og se data
- brukeren sier at databasepassordene er like
- det er fortsatt uklart hvorfor Node-applikasjonen ikke får brukt databasen
- den konkrete feilmeldingen fra Ubuntu er ikke sendt ennå

## Neste feilsøkingssteg

Kjør på Ubuntu-serveren:

```bash
npm run server
```

Hvis serveren starter, kjør i et nytt terminalvindu:

```bash
curl -i http://127.0.0.1:3000/api/auth/me
```

For å teste samme MySQL-forbindelse som Node bruker:

```bash
mysql -h 127.0.0.1 -P 3306 \
  -u brukerstotte_app -p \
  -D brukerstotte \
  -e "SELECT 1;"
```

Send hele feilmeldingen fra `npm run server` eller `curl` i neste chat. Ikke send passordet.

## Viktige hensyn

- Ikke legg ekte passord i Git eller i dette dokumentet.
- `.env` skal være i `.gitignore`.
- Ikke legg MySQL-passord i variabler som starter med `VITE_`.
- Hold koden enkel og eksamensvennlig.
- Ikke legg til Better Auth, Clerk eller en full brukerdatabase uten at det blir nødvendig.

## Opprinnelig oppgave

Oppgaven ligger lokalt som:

`/Users/roberttalberg/Downloads/Forberedelse (1).docx`

Den krever planlegging av IT-miljøet og et brukerstøttesystem der supportavdelingen kan administrere saker.
