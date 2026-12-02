# Handoff-notat

Dette dokumentet beskriver hvor arbeidet stoppet. Les dette først hvis en ny chat skal fortsette arbeidet.

## Prosjekt

Prosjektet er et enkelt brukerstøttesystem for GrønnBank.

Teknologi:

- Vite, React og JavaScript i frontend
- Node.js og Express i backend
- MySQL med `mysql2`
- Nginx i produksjon
- Frontend snakker aldri direkte med MySQL

## Oppgaven

Systemet skal la brukere registrere saker. Support/admin skal kunne se, opprette, redigere og avslutte saker.

**Brukerrollen bestemmes av klientens IP-adresse i backend:**

- `192.168.20.0/24` får rollen `admin` (alle funksjoner)
- `192.168.10.0/24` får rollen `user` (kan registrere saker)
- andre IP-adresser får HTTP 403 på API-et

Det finnes ingen passord-innlogging lenger. Rollen bestemmes bare av IP-en.

## Det som er laget

### Brukergrensesnitt

Filen `src/pages/UserTicketPage.jsx` viser et skjema uten innlogging.

Brukeren kan:

- fylle ut en ny sak
- sende saken til `POST /api/tickets`
- se en bekreftelse etter innsending
- trykke på `Admin` (bare `admin` ser sakslisten på `/admin`)

### Roller fra IP

Rollen bestemmes bare i backend, i `server/middleware/ipRole.js`:

- Nginx sender klientens IP til backend i `X-Real-IP`.
- Backend stoler bare på `X-Real-IP` når requesten kommer fra den lokale Nginx (127.0.0.1).
- Requester fra andre steder bruker socket-adressen, så IP-en kan ikke forfises.
- IP-en kontrolleres mot subnettene: en `/24` betyr at de tre første octettene bestemmer nettverket.
- Ukjent eller manglende IP avslås med HTTP 403.

`GET /api/me` returnerer klientens rolle, og frontend bruker den til å velge side.

### API-ruter

| Metode | Sti | Rolle |
| --- | --- | --- |
| GET | `/api/me` | begge |
| POST | `/api/tickets` | begge |
| GET | `/api/tickets` | admin |
| GET | `/api/tickets/:id` | admin |
| PUT | `/api/tickets/:id` | admin |
| PUT | `/api/tickets/:id/close` | admin |

Andre `/api`-ruter gir 403 for ukjente IP-er og 404 for øvrige.

## Viktige filer

- `src/main.jsx` velger bruker- eller admin-side basert på URL og rolle
- `src/pages/UserTicketPage.jsx` er bruker-siden
- `src/pages/TicketsPage.jsx` er admin-sakslisten
- `src/api/ticketApi.js` inneholder frontend sine API-kall
- `server/middleware/ipRole.js` finner klient-IP-en og bestemmer rollen
- `server/routes/meRoutes.js` inneholder `GET /api/me`
- `server/routes/ticketRoutes.js` beskytter admin-rutene
- `server/config/env.js` leser `.env`
- `server/database/db.js` kobler Express til MySQL
- `database/schema.sql` oppretter database og `tickets`-tabell
- `nginx/brukerstotte.conf` viser frontend og videresender `/api` (setter `X-Real-IP`)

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

Hvis serveren starter, test i et nytt terminalvindu samme MySQL-forbindelse som Node bruker:

```bash
mysql -h 127.0.0.1 -P 3306 \
  -u brukerstotte_app -p \
  -D brukerstotte \
  -e "SELECT 1;"
```

Send hele feilmeldingen fra `npm run server` i neste chat. Ikke send passordet.

## Verifisering av subnettene

Subnett-tilgangen kan bare testes fra de to subnettene gjennom Nginx:

Fra en maskin i `192.168.10.0/24`:

```bash
curl -i http://192.168.20.10/api/me
curl -i http://192.168.20.10/api/tickets
```

Fra en maskin i `192.168.20.0/24`:

```bash
curl -i http://192.168.20.10/api/me
curl -i http://192.168.20.10/api/tickets
```

Første kommando viser rollen. Den andre viser sakslisten for `admin` og 403 for `user`.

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
