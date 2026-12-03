# GrønnBank brukerstøtte

Enkelt saksystem for ansatte i brukerstøtten. Nettleseren kaller Express, og Express leser og lagrer saker i MySQL.

## Teknologi

- Vite, React og JavaScript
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

## Installasjon på Ubuntu Server

Kommandoene under kjøres på `GB-P-WEB01`:

```bash
sudo apt update
sudo apt install -y nginx mysql-server nodejs npm
npm install
mysql -u root -p < database/schema.sql
cp .env.example .env
nano .env
```

I `.env` må `DB_PASSWORD` være passordet til `brukerstotte_app`. Bygg frontend og start backend på serveren:

```bash
npm run build
npm run server
```

Stopp backend med `Ctrl+C`, kopier frontend-filen og aktiver Nginx:

```bash
sudo mkdir -p /var/www/brukerstotte
sudo cp -r dist/. /var/www/brukerstotte/
sudo cp nginx/brukerstotte.conf /etc/nginx/sites-available/brukerstotte.conf
sudo ln -sf /etc/nginx/sites-available/brukerstotte.conf /etc/nginx/sites-enabled/brukerstotte.conf
sudo nginx -t
sudo systemctl reload nginx
```

Start backend igjen med `npm run server`. I en større produksjonsløsning bør backend kjøres som en systemd-tjeneste, men denne kommandoen er nok for å demonstrere oppgaven.

## Test fra subnettene

Systemet skal testes gjennom Nginx fra de to subnettene:

Fra en maskin i `192.168.10.0/24` (role `user`):

```bash
curl -i http://192.168.20.10/api/me
curl -i http://192.168.20.10/api/tickets
```

Fra en maskin i `192.168.20.0/24` (role `admin`):

```bash
curl -i http://192.168.20.10/api/me
curl -i http://192.168.20.10/api/tickets
```

Første kommando viser rollen. Den andre viser sakslisten for `admin` og 403 for `user`.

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

## Brukerroller (IP-basert)

Rollen bestemmes av klientens IP-adresse, og kontrolleres bare i backend:

- `192.168.20.0/24` får rollen `admin` (alle funksjoner)
- `192.168.10.0/24` får rollen `user` (kan registrere saker)
- andre IP-adresser får HTTP 403 på API-et

Nginx sender klientens IP i `X-Real-IP` til backend. Backend stoler bare på headeren når requesten kommer fra den lokale Nginx (127.0.0.1); ellers brukes socket-adressen, så IP-en kan ikke forfises.

## API

| Metode | Sti | Rolle | Svar |
| --- | --- | --- | --- |
| GET | `/api/me` | begge | Klientens rolle |
| GET | `/api/tickets` | admin | Liste med saker. Valgfri `?priority=Low`, `Medium` eller `High`. Ugyldig verdi gir 400 |
| GET | `/api/tickets/:id` | admin | Én sak, eller 404 |
| POST | `/api/tickets` | begge | Ny sak, status 201 |
| PUT | `/api/tickets/:id` | admin | Oppdatert sak |
| PUT | `/api/tickets/:id/close` | admin | Status `Closed` og `closed_at` satt |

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

1. Vis sakslisten med data som allerede ligger i MySQL (fra `192.168.20.0/24`).
2. Opprett en sak og se at den kommer i listen som åpen.
3. Rediger saken og kontroller at endringen lagres.
4. Avslutt saken og kontroller at status blir `Closed`.
5. I MySQL: `SELECT id, subject, status, closed_at FROM brukerstotte.tickets;`
6. Vis at en klient fra `192.168.10.0/24` bare kan registrere saker, og at andre IP-er får 403.
