---
name: eksamensvennlig-react-express-mysql
description: Skriv enkel, tydelig og eksamensvennlig JavaScript-kode for denne Vite-appen med React i frontend, Express i backend og MySQL. Bruk denne skillen når kode i brukerstøttesystemet skal lages eller endres.
---

# Enkel kodestil med React, Express og MySQL

## Målet

Skriv kode som Robert kan forstå, forklare og endre selv på eksamen. Behold prosjektets nåværende React-, Express- og MySQL-arkitektur.

- Vite og React i frontend
- JavaScript i frontend og backend
- En enkel Express-backend
- MySQL på `GB-P-WEB01` eller lokalt på serveren
- Nginx som eventuell webserver og proxy til backend

Frontend skal aldri koble direkte til MySQL. Nettleseren sender HTTP-forespørsler til backend, og backend leser eller lagrer data i MySQL.

## Viktigste regler

1. Gjør bare det som står i oppgaven eller som brukeren ber om.
2. Bruk den enkleste løsningen som fungerer.
3. Ikke legg til ekstra sider, knapper, funksjoner eller tabeller uten en konkret grunn.
4. Ikke installer nye biblioteker uten at løsningen trenger dem.
5. Behold eksisterende navn og struktur når en liten endring er nok.
6. Del større oppgaver i små, logiske steg.
7. Hver funksjon skal helst ha én tydelig jobb.
8. Ikke legg databasekode i React-komponenter.
9. Ikke legg databasepassord eller andre hemmeligheter i Vite-koden.
10. Hvis noe er uklart og kan endre løsningen, spør før du bygger videre.

## Prosjektets arkitektur

```text
Nettleser
   |
React i Vite
   | HTTP /api/...
Express-backend
   | mysql2
MySQL
```

Bruk de eksisterende hovedområdene:

- `src/pages/`: hovedsider
- `src/components/`: gjenbrukbare React-komponenter
- `src/api/`: frontend-funksjoner som kaller backend-API-et
- `src/utils/`: små hjelpefunksjoner
- `server/routes/`: API-ruter
- `server/controllers/`: håndtering av HTTP-forespørsler
- `server/repositories/`: SQL-spørringer og lagring
- `server/database/`: databasetilkobling
- `database/schema.sql`: database-skjema

Ikke opprett flere mapper eller abstraksjonslag enn dette uten en konkret grunn.

## Før du skriver kode

- Finn de filer som faktisk må endres.
- Kontroller tabellene og kolonnene som finnes i MySQL.
- Kontroller om backend allerede har en rute eller repository-funksjon.
- Forklar kort hva som skal endres.
- Ikke opprett en ny database hvis databasen allerede finnes.
- Bruk eksisterende kolonnenavn; ikke finn på nye navn.

## React og frontend

Prosjektet bruker allerede React, så behold React og JavaScript.

La en side hente data, vise data og håndtere brukerens handlinger. La API-detaljene ligge i `src/api/`.

Eksempel:

```jsx
import { useEffect, useState } from 'react';
import { getTickets } from '../api/ticketApi.js';

export function TicketsPage() {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    getTickets().then(setTickets);
  }, []);

  return (
    <div>
      {tickets.map((ticket) => (
        <p key={ticket.id}>{ticket.subject}</p>
      ))}
    </div>
  );
}
```

Frontend-funksjoner skal kalle API-et og behandle HTTP-feil på en tydelig måte:

```js
export async function getTickets() {
  const response = await fetch('/api/tickets');

  if (!response.ok) {
    throw new Error('Kunne ikke hente saker');
  }

  return response.json();
}
```

## Backend og API

Bruk Express og tydelige ruter:

```text
GET    /api/tickets       Hent saker
GET    /api/tickets/:id   Hent én sak
POST   /api/tickets       Opprett sak
PUT    /api/tickets/:id   Endre sak
DELETE /api/tickets/:id   Slett eller avslutt sak etter oppgavens regler
```

Bruk `async`/`await`, tydelige statuskoder og en enkel JSON-feil som brukeren kan forstå.

Hold arbeidsdelingen enkel:

- route: kobler HTTP-metode og sti til controller
- controller: leser request, validerer og sender svar
- repository: utfører SQL-spørringer

## MySQL og miljøvariabler

Backend kobler normalt til MySQL lokalt på Ubuntu-serveren:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=brukerstotte
DB_USER=brukerstotte_app
DB_PASSWORD=ikke-skriv-passord-i-kode
```

Bruk en egen databasebruker for appen. Ikke bruk root i applikasjonen.

Legg tilkoblingsinformasjonen i backendens miljøvariabler. Frontend-variabler som begynner med `VITE_` havner i nettleseren, så MySQL-bruker og passord skal aldri bruke dette prefikset.

Eksempel på tilkobling:

```js
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});
```

## Repository og SQL

Hold SQL i `server/repositories/`, ikke i React og helst ikke direkte i en route eller controller.

Bruk parameterverdier i SQL:

```js
const [rows] = await pool.execute(
  'SELECT * FROM tickets WHERE id = ?',
  [ticketId],
);

return rows;
```

Ikke sett sammen SQL med tekst fra et skjema. Ikke legg SQL-feildetaljer eller passord i API-svaret.

## Skjema og validering

Ved innsending:

1. Stopp standard handling.
2. Les feltene.
3. Kontroller at nødvendige felt er fylt ut.
4. Send data til API-et.
5. Vis en enkel feilmelding hvis noe gikk galt.
6. Tøm eller oppdater skjemaet hvis lagringen gikk bra.

Valider både i frontend for god brukeropplevelse og i backend fordi frontend ikke kan stoles på alene.

## Feil og meldinger

Vis meldinger brukeren forstår:

```jsx
{error && <p role="alert">{error}</p>}
```

Ikke vis databasepassord, full SQL eller interne feildetaljer i nettleseren.

## Kommentarer

Bruk korte kommentarer når de forklarer hvorfor koden finnes:

```js
// Parameteren hindrer brukerinput fra å bli en del av selve SQL-teksten.
```

Ikke kommenter hver eneste linje.

## Ting som normalt ikke skal endres

Ikke legg uten konkret oppgave til:

- innlogging eller brukerroller
- flere servere eller databaser
- ny frontendplattform
- ORM eller avansert state management
- flere sider eller skjema
- tester eller ekstra funksjoner som ikke trengs
- passord i frontend eller Git
- omstrukturering av hele prosjektet
- omskriving av fungerende kode bare for å gjøre den «mer profesjonell»

## Når oppgaven er stor

Del arbeidet i små endringer:

1. Kontroller tabellen og feltene i MySQL.
2. Lag eller oppdater repository-funksjonen.
3. Lag eller oppdater API-ruten og controlleren.
4. Legg API-kallet i `src/api/`.
5. Oppdater React-komponenten eller siden.
6. Test i nettleseren og fra serveren.

Stopp etter hver logiske del og forklar hva som ble gjort.

## Eksamensregel

Hvis Robert ikke kan forklare hvordan nettleseren, API-et og MySQL henger sammen, er løsningen sannsynligvis for komplisert. Velg den enklere løsningen og forklar dataflyten med egne ord.
