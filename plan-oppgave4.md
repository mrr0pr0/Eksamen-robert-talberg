# Plan – Oppgave 4

> Videreutvikle brukerstøttesystemet slik at ansatte ved brukerstøtteavdelingen enkelt kan få en oversikt over alle saker med høy prioritet.

## Analyse – hvordan det fungerer nå

**Database** (`database/schema.sql`): tabell `tickets` med feltene `id`, `subject`, `description`, `customer_name`, `customer_email`, `status ENUM('Open','Closed')`, `created_at`, `updated_at`, `closed_at`. Ingen prioritetsfelt.

**Backend** (SQL er samlet i `server/repositories/ticketRepository.js`):

- `findAllTickets()` – henter alle, sortert `created_at DESC`
- `findTicketById`, `createTicket`, `updateTicket`, `closeTicket`
- `ticketController.js` renser/validerer feltene
- `ticketRoutes.js` krever admin-rolle (IP `192.168.20.0/24`) for GET/PUT

**Frontend** (`/admin`-siden):

- `TicketsPage.jsx` henter saker via `getTickets()` fra `ticketApi.js` og viser `TicketTable.jsx`
- `TicketForm.jsx` viser status-select kun ved redigering (bruker-siden kan bare opprette, aldri velge status)
- `statusText.js` oversetter `Open/Closed` til norsk; pill-styling i `styles.css`

## Forslag

Legg til et `priority`-felt på saken (samme mønster som `status`: engelske verdier i DB, norske etiketter i UI, velges bare av admin ved redigering), og gi adminsiden en «Høy prioritet»-visning som filtrerer via API-et.

## 1. Filer som må endres

| Fil | Endring |
| --- | --- |
| `database/schema.sql` | Legg til `priority`-kolonne i `CREATE TABLE` (nye databases) |
| `database/migrations/001_add_priority.sql` | **Ny fil**: `ALTER TABLE` for den eksisterende DB-en |
| `server/repositories/ticketRepository.js` | `priority` i kolonner, insert, update, filter i `findAllTickets` |
| `server/controllers/ticketController.js` | Les/valider `priority`, les `req.query.priority` i `getAllTickets` |
| `src/api/ticketApi.js` | `getTickets(priority)` som setter query parameter |
| `src/pages/TicketsPage.jsx` | Toggle «Alle saker» / «Høy prioritet» |
| `src/components/TicketTable.jsx` | Ny «Prioritet»-kolonne med pill |
| `src/components/TicketForm.jsx` | Prioritet-select ved redigering (som status) |
| `src/utils/priorityText.js` | **Ny fil**: oversetter til norsk (som `statusText.js`) |
| `src/styles.css` | Pills-farger for prioritet |
| `README.md` | (Valgfritt) oppdater API-tabellen |

## 2. Databaseendringer

Ny kolonne i `tickets`, etter `customer_email`:

```sql
priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium'
```

- **Ny database**: kolonnen ligger i `CREATE TABLE` i `schema.sql`.
- **Eksisterende DB (GB-P-WEB01)**: kjør migrasjonen som root (app-brukeren har bare `SELECT/INSERT/UPDATE`, så `ALTER` må kjøres som root):

  ```bash
  mysql -u root -p < database/migrations/001_add_priority.sql
  ```

- Eksisterende saker får `'Medium'` fra default-verdien.

## 3. Backend-endringer

**`ticketRepository.js`**:

- `priority` legges til i `ticketColumns`.
- `createTicket` og `updateTicket` får `priority` med.
- `findAllTickets(priority)` – to grener, enkle å lese:

```js
export async function findAllTickets(priority) {
  if (priority) {
    const [rows] = await pool.execute(
      `SELECT ${ticketColumns} FROM tickets WHERE priority = ? ORDER BY created_at DESC`,
      [priority]
    );
    return rows;
  }

  const [rows] = await pool.execute(
    `SELECT ${ticketColumns} FROM tickets ORDER BY created_at DESC`
  );
  return rows;
}
```

**`ticketController.js`**:

- Ny liste `priorities = ['Low', 'Medium', 'High']` (som `statuses`).
- `readTicket`: `priority: cleanText(body.priority) || 'Medium'` (nøyaktig som status-mønsteret i dag).
- `validateTicket`: sjekker at prioritet er gyldig, ellers `'Ugyldig prioritet'`.
- `getAllTickets` leser query-parameteren:

```js
const priority = cleanText(req.query.priority);
if (priority && !priorities.includes(priority)) {
  res.status(400).json({ error: 'Ugyldig prioritet' });
  return;
}

res.json(await ticketRepository.findAllTickets(priority || undefined));
```

**`ticketRoutes.js`**: ingen endring – `GET /` kaller allerede `requireAdminRole`.

## 4. Frontend-endringer

- **`ticketApi.js`**:

  ```js
  export function getTickets(priority) {
    const query = priority ? `?priority=${priority}` : '';
    return request(`/api/tickets${query}`);
  }
  ```

- **`TicketsPage.jsx`**: ny state `filter` (`'all' | 'high'`). To knapper i verktøyslinjen: «Alle saker» og «Høy prioritet» (aktiv knapp markeres). `loadTickets()` bruker filtren, og `runAction` laster på nytt med aktivt filter.
- **`TicketTable.jsx`**: ny kolonne «Prioritet» med `pill pill-low|medium|high`, oversatt med `priorityText()`.
- **`TicketForm.jsx`**: prioritet-select i redigeringsmodus, akkurat som status-select i dag (Lav/Medium/Høy). Bruker-siden ser feltet ikke – nye saker får default.
- **`priorityText.js`** (ny): `Low → Lav`, `Medium → Medium`, `High → Høy`.
- **`styles.css`**: f.eks. `pill-high` rød/orange, `pill-medium` gul, `pill-low` grå – i samme stil som `pill-open`/`pill-closed`.

## 5. Valgt løsning

For å holde koden enkel velges disse alternativene:

| Spørsmål | Valg | Begrunnelse |
| --- | --- | --- |
| Prioritetsnivåer | `Low`, `Medium`, `High` | Tre nivåer gir nok informasjon uten ekstra logikk. |
| Default-prioritet | `Medium` | Nye og eksisterende saker får en nøytral standardverdi. |
| Filtreringsmetode | Query-parameter: `GET /api/tickets?priority=High` | Gjenbruker eksisterende API-rute og krever minst ekstra kode. |
| Avsluttede saker | Vis alle saker med høy prioritet | Oppgaven sier alle saker med høy prioritet. |

Frontend skal bruke norske tekster (`Lav`, `Medium`, `Høy`), mens databasen bruker `Low`, `Medium` og `High`.

## 6. Test og utrulling

Utviklings-PC-en har ikke direkte tilgang til MySQL-serveren. Derfor skal vi ikke late som om produksjonstestene er utført lokalt. Endringene skal først lagres i Git, og deretter hentes på `GB-P-WEB01`.

### Før endringen sendes til serveren

Kjør bare tester som fungerer lokalt, for eksempel:

```bash
npm run build
npm run lint
```

Kontroller også at migrasjonsfilen finnes og at koden ikke inneholder passord eller andre hemmeligheter.

### Git og server

På utviklings-PC-en:

```bash
git add database/schema.sql database/migrations server src README.md
git commit -m "Legg til prioritet på brukerstøttesaker"
git push
```

På `GB-P-WEB01`:

```bash
cd /opt/Eksamen-robert-talberg
git pull
mysql -u root -p < database/migrations/001_add_priority.sql
npm run build
```

Deretter kopieres den nye frontend-builden til Nginx-mappen, slik det allerede er dokumentert for `GB-P-WEB01`.

### Tester som skal utføres på serveren

1. Kontroller databasen:

   ```sql
   SELECT id, subject, priority FROM brukerstotte.tickets;
   ```

2. Åpne `/admin` fra utviklerklienten på servernettet.
3. Kontroller at «Alle saker» viser alle saker.
4. Velg «Høy prioritet» og kontroller at bare saker med `High` vises.
5. Rediger en sak til `High` og kontroller at den vises i filteret.
6. Kontroller at en ny sak får `Medium` som standard.
7. Test en ugyldig verdi, for eksempel `?priority=Unknown`, og kontroller at API-et svarer med HTTP 400.

Dokumenter resultatene med skjermbilder fra serveren og klienten. Ikke skriv at testene er bestått før de faktisk er kjørt etter `git pull` på serveren.

## 7. Implementeringsrekkefølge

Endringen skal gjøres i små steg:

1. Oppdater `schema.sql` og lag migrasjonsfilen.
2. Oppdater repository og backend-validering.
3. Oppdater API-kallet i frontend.
4. Legg til prioritet i tabellen og redigeringsskjemaet.
5. Legg til filteret «Høy prioritet».
6. Kjør lokal build og lint.
7. Commit og push til Git.
8. Kjør `git pull`, migrasjon og produksjonstester på `GB-P-WEB01`.

## 8. Valg før implementering

### Spørsmål 1: Hvilke prioritetsnivåer skal saken ha?

- [ ] **Low/Medium/High (anbefalt)** – tre nivåer, samme ENUM-mønster som status. Flest av de simple.
- [ ] **Low/High** – kun to nivåer. Enkelt, men færre nyanser.

### Spørsmål 2: Hva skal default-prioriteten være for nye og eksisterende saker?

- [ ] **Medium (anbefalt)** – nøytralt utgangspunkt; admin setter Høy bevisst.
- [ ] **Low** – alt er lavt med mindre admin hever det bevisst.

### Spørsmål 3: Hvordan skal ansatte filtrere ut saker med høy prioritet?

- [ ] **Query parameter (anbefalt)** – `GET /api/tickets?priority=High`. Ett endpoint, fleksibelt, ingen rute-ordningsfeller.
- [ ] **Eget endpoint** – `GET /api/tickets/high-priority`. Tydelig, men ruten må defineres *før* `/:id`, ellers fanges den av `/:id`.
- [ ] **Frontend-filtrering** – ingen backend-endring for filtrering; nettleseren filtrerer den fulle listen.

### Spørsmål 4: Vises avsluttede saker i «Høy prioritet»-visningen?

- [ ] **Vis alle (anbefalt)** – oppgaven sier «alle saker med høy prioritet», så både åpne og avsluttede vises.
- [ ] **Bare åpne** – visningen filtrerer på `priority = 'High' AND status = 'Open'`.

### Svaret

| Spørsmål | Valg |
| --- | --- |
| 1. Prioritetsnivåer | Low/Medium/High |
| 2. Default-prioritet | Medium |
| 3. Filtreringsmetode | Query-parameter |
| 4. Avsluttede saker i visningen | Vis alle |
