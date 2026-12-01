# Build Plan — GrønnBank Support Ticket System

> **Purpose of this file:** step-by-step build instructions for Cursor. Build exactly what is specified here — nothing more. The solution is a school exam project: simple, modular, and easy to explain. The strict anti-overengineering rule from `cursor-support-ticket-prompt.md` applies to every step.
>
> **Exam project for:** GrønnBank AS — internal support ticket system for support employees.

---

## 0. Non-negotiable constraints

Read these first. They override any default habit.

1. **No React, no Vue, no TypeScript, no ORM, no extra frameworks.** Plain JavaScript (ES modules), HTML, CSS, Express, mysql2.
2. **No extra features.** No login, no roles, no email, no uploads, no chat, no dashboard widgets. Only: list, create, view, edit, close, escalate.
3. **Modular structure is mandatory** (see §2). One file per responsibility. No single giant file.
4. **Parameterized SQL only.** Never concatenate user input into a query.
5. **Database credentials only in backend `.env`.** Never in frontend code, never in `VITE_*` variables.
6. **Norwegian UI text** (see §9) and short Norwegian code comments where they help explain the code in the exam.
7. **Work in the order given in §4.** After each step, stop and explain: what changed, which files, how to test, and how the data flow can be explained in the exam. Do not generate everything in one go.
8. The full-stack runs on one Ubuntu server, `GB-P-WEB01` (`192.168.20.10`). MySQL runs on the same machine and listens on `127.0.0.1` only.

---

## 1. Current state of this repo (inspect first, then clean up)

The repo currently contains a **React + Vite scaffold**, which conflicts with the requirements. Before building anything, remove React:

**Delete:**
- `src/App.jsx`, `src/App.css`, `src/main.jsx`, `src/index.css`
- `src/assets/react.svg` (keep `src/assets/` only if used later; otherwise delete the folder)
- `README.md` content about the React template (will be rewritten in step 13)

**Modify `package.json`:**
- Remove dependencies: `react`, `react-dom`
- Remove devDependencies: `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`
- Add dependencies: `express`, `mysql2`, `dotenv`
- Keep: `vite`, `oxlint` (dev), `"type": "module"`
- Final scripts (keep it this simple):
  ```json
  {
    "scripts": {
      "dev": "vite",
      "build": "vite build",
      "preview": "vite preview",
      "lint": "oxlint",
      "server": "node server/server.js"
    }
  }
  ```

**Modify `vite.config.js`** — drop the React plugin and add a dev proxy so the frontend can call `/api` while the Express server runs on port 3000:
```js
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
})
```

**Modify `index.html`** — plain HTML entry pointing at `/src/main.js`, `<div id="app">` as mount point, Norwegian `<html lang="no">`, title `GrønnBank – Brukerstøtte`.

**Test after cleanup:** `npm install` succeeds, `npm run dev` serves an empty page without errors.

---

## 2. Target folder structure (create exactly this)

```text
src/
  api/
    ticketApi.js          # all frontend fetch() calls
  components/
    Sidebar.js            # filters + counts
    TicketTable.js        # ticket list + action buttons
    TicketForm.js         # create/edit form
    TicketDetails.js      # single-ticket view
    Message.js            # success/error messages
  pages/
    TicketsPage.js        # connects everything, owns page state
  utils/
    formatDate.js
    statusText.js
  main.js                 # entry point
  styles.css              # the whole layout

server/
  config/
    env.js                # reads/validates environment variables
  database/
    db.js                 # mysql2 connection pool
  repositories/
    ticketRepository.js   # all SQL lives here
  controllers/
    ticketController.js   # validation + HTTP responses
  routes/
    ticketRoutes.js       # URL paths only
  middleware/
    errorHandler.js       # safe error responses
  server.js               # Express app setup

database/
  schema.sql              # database + table

public/                   # (Vite default, keep)

nginx/
  brukerstotte.conf       # production reverse-proxy config

.env.example
package.json
vite.config.js
index.html
README.md
```

---

## 3. Data flow (this must stay easy to explain)

```text
Browser (DOM components)
  ↓ fetch()
src/api/ticketApi.js
  ↓ HTTP /api/tickets...
Express route (ticketRoutes.js)
  ↓
Controller (ticketController.js) — validates input
  ↓
Repository (ticketRepository.js) — parameterized SQL
  ↓
MySQL pool (db.js) → database `brukerstotte` on 127.0.0.1
```

Every layer has exactly one job. When explaining in the exam: *the browser never talks to MySQL; SQL exists only in the repository; routes only map URLs; controllers only validate and respond.*

---

## 4. Build order (follow strictly, stop and explain after each step)

### Step 1 — Database schema (`database/schema.sql`)

Create database `brukerstotte`, a dedicated app user, and the `tickets` table:

```sql
CREATE DATABASE IF NOT EXISTS brukerstotte
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'brukerstotte_app'@'localhost'
  IDENTIFIED BY 'change_this_password';

GRANT SELECT, INSERT, UPDATE ON brukerstotte.* TO 'brukerstotte_app'@'localhost';
FLUSH PRIVILEGES;

USE brukerstotte;

CREATE TABLE IF NOT EXISTS tickets (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  subject         VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL,
  customer_name   VARCHAR(100) NOT NULL,
  customer_email  VARCHAR(150) NOT NULL,
  priority        ENUM('Low', 'Normal', 'High') NOT NULL DEFAULT 'Normal',
  status          ENUM('Open', 'Pending', 'Escalated', 'Closed') NOT NULL DEFAULT 'Open',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  escalated_at    TIMESTAMP NULL DEFAULT NULL,
  closed_at       TIMESTAMP NULL DEFAULT NULL
);
```

Do not add seed rows or fallback data. The UI must show the rows that already exist in MySQL. Note in a comment: the app user is separate from root on purpose (least privilege).

**Test:** `mysql -u root -p < database/schema.sql`, then `SELECT * FROM brukerstotte.tickets;` shows the rows stored in MySQL (or an empty list when none have been created).

### Step 2 — Environment config (`.env.example`, `server/config/env.js`)

`.env.example`:
```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=brukerstotte
DB_USER=brukerstotte_app
DB_PASSWORD=change_this_password
PORT=3000
```

`env.js`: load with `dotenv`, export a small object with these six values, throw a clear error if any required variable is missing. Nothing else. Add `.env` to `.gitignore` (verify it's already ignored).

### Step 3 — Database connection (`server/database/db.js`)

Create one `mysql2/promise` pool using the env values (`host`, `port`, `database`, `user`, `password`, `connectionLimit: 10` is plenty). Export the pool. One short Norwegian comment explaining that a pool reuses connections.

**Test:** temporary `node -e` snippet that runs `SELECT 1` through the pool, or wait for step 4 and test via repository.

### Step 4 — Repository (`server/repositories/ticketRepository.js`)

Export exactly these async functions, each using `pool.execute` with `?` placeholders:

- `findAllTickets()` — `SELECT ... ORDER BY created_at DESC`
- `findTicketById(id)` — `WHERE id = ?`
- `createTicket(data)` — `INSERT` with subject, description, customer_name, customer_email, priority; status defaults to `Open` in the DB
- `updateTicket(id, data)` — `UPDATE` subject, description, customer_name, customer_email, priority, status `WHERE id = ?`
- `escalateTicket(id)` — `UPDATE tickets SET priority='High', status='Escalated', escalated_at=NOW() WHERE id = ?`
- `closeTicket(id)` — `UPDATE tickets SET status='Closed', closed_at=NOW() WHERE id = ?`

Return query results / `ResultSetHeader` plainly. No business logic here — SQL only.

**Test:** curl after step 6, or a quick `node` REPL call per function.

### Step 5 — Controller (`server/controllers/ticketController.js`)

One exported async function per route. Responsibilities:

- Read params/body.
- Validate: `subject`, `description`, `customer_name`, `customer_email` are required on create and update; email must contain `@`; priority must be one of `Low|Normal|High` if provided; status one of `Open|Pending|Escalated|Closed` if provided. Return `400` with a short Norwegian message (`"Emne er obligatorisk"` etc.) on failure.
- Call the repository.
- Return `404` (`"Saken ble ikke funnet"`) when a row doesn't exist.
- Wrap calls in try/catch and forward to `next(err)` — let the error handler format the response.

**Test:** via curl in step 6.

### Step 6 — Routes (`server/routes/ticketRoutes.js`)

```text
GET    /api/tickets           → controller.getAllTickets
GET    /api/tickets/:id       → controller.getTicketById
POST   /api/tickets           → controller.createTicket
PUT    /api/tickets/:id       → controller.updateTicket
PUT    /api/tickets/:id/escalate → controller.escalateTicket
PUT    /api/tickets/:id/close    → controller.closeTicket
```

Express Router, no logic beyond mapping. **No SQL in this file.**

**Test (curl examples against `http://localhost:3000`):**
```bash
curl http://localhost:3000/api/tickets
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"subject":"Test","description":"Test beskrivelse","customer_name":"Ola Nordmann","customer_email":"ola@example.com","priority":"Normal"}'
curl -X PUT http://localhost:3000/api/tickets/1/escalate
curl -X PUT http://localhost:3000/api/tickets/1/close
```

### Step 7 — Error handler + server entry (`server/middleware/errorHandler.js`, `server/server.js`)

`errorHandler.js`: log the real error server-side, respond `500 { "error": "Noe gikk galt på serveren" }`. **Never** leak SQL, stack traces, or credentials to the browser. A `404` JSON fallback for unknown `/api` routes is fine.

`server.js`:
1. `express()` app
2. `app.use(express.json())`
3. `app.use('/api/tickets', ticketRoutes)`
4. In production mode (when `dist/` exists or `NODE_ENV=production`): `express.static('dist')` — keep this to two lines, comment explains why
5. Unknown `/api` route → 404 JSON
6. `app.use(errorHandler)` last
7. `app.listen(PORT)` — log `Server kjører på port ${PORT}`

**Test:** `npm run server`, then re-run the curl commands from step 6, plus a bad request to confirm the 400 message and an unknown route for the 404.

### Step 8 — Frontend API module (`src/api/ticketApi.js`)

Plain `fetch` wrappers, one function per endpoint, each throwing an `Error` with the backend's Norwegian message on `!response.ok`:

```js
getTickets()
getTicketById(id)
createTicket(ticketData)
updateTicket(id, ticketData)
closeTicket(id)
escalateTicket(id)
```

Base path `/api/tickets`. Comment explaining this is the only place the frontend talks HTTP.

### Step 9 — Components (`src/components/*.js`)

All components are factory functions that return DOM elements and accept simple callback props. No framework, no virtual DOM. Keep render logic in plain functions; re-render by replacing container content (simplest correct approach).

- **`Message.js`** — `showMessage(container, text, type)` where type is `success` | `error`; renders a banner, auto-remove is optional (keep only if trivial).
- **`Sidebar.js`** — renders filter buttons (Alle, Åpne, Ventende, Eskalerte, Avsluttede) with a count badge each, computed from the full ticket list passed in. Active filter gets a CSS class. `onFilterChange(statusKey)` callback (`null` = Alle).
- **`TicketTable.js`** — renders a `<table>` with columns: ID, Emne, Kunde, E-post, Prioritet, Status, Opprettet, Handlinger. Row actions: **Vis**, **Rediger**, **Avslutt sak**, **Eskaler sak**. Escalated rows get a visible CSS class (e.g. red left border or badge `Eskalert`) — escalation must be obvious in the list. Hide/disable *Eskaler* when status is already `Escalated` or `Closed`; hide *Avslutt sak* when `Closed`. Callbacks: `onView(id)`, `onEdit(id)`, `onClose(id)`, `onEscalate(id)`.
- **`TicketForm.js`** — one form used for both create and edit (title switches: `Ny sak` / `Rediger sak`). Fields: Emne, Beskrivelse, Kundenavn, Kunde-e-post, Prioritet (select), plus Status select only in edit mode. Client-side validation mirroring step 5 rules with the same Norwegian error texts. Buttons: **Lagre**, **Avbryt**. Callback `onSubmit(data)`, `onCancel()`.
- **`TicketDetails.js`** — shows one ticket: all fields including Eskalert-tidspunkt and Avsluttet-tidspunkt when set, plus buttons Eskaler sak / Avslutt sak / Rediger where applicable and a Tilbake link. Uses `formatDate` and `statusText` utils.

### Step 10 — Page + entry (`src/pages/TicketsPage.js`, `src/main.js`)

`TicketsPage.js` owns page state: `tickets`, `activeFilter`, `searchText`, `selectedTicket`, `viewMode` (`list` | `details` | `form`). Responsibilities:

- `loadTickets()` via `ticketApi.getTickets()`, then re-render.
- Filtering = activeFilter + search text applied to the in-memory list (client-side, simplest).
- Handlers for view/edit/close/escalate: close/escalate ask `confirm()` with Norwegian text, call the API, show `Message`, reload list. Use `window.confirm` — simplest solution.
- After create/edit submit: call API, show success message, reload, switch back to list view.

`main.js`: imports `styles.css`, creates `TicketsPage`, mounts into `#app`.

### Step 11 — Utils (`src/utils/formatDate.js`, `src/utils/statusText.js`)

- `formatDate(iso)` → `dd.mm.yyyy, hh:mm` using `toLocaleString('no-NO', …)`; return `''` for null.
- `statusText(status)` → map `Open→Åpen`, `Pending→Ventende`, `Escalated→Eskalert`, `Closed→Avsluttet`. Same file may export `priorityText` (Low→Lav, Normal→Normal, High→Høy) — keep both tiny mappers in one small file each or combine; choose the simpler of the two and stay consistent.

### Step 12 — CSS (`src/styles.css`)

One file, plain CSS, no framework. Layout:

- Left sidebar (~180 px), light background, vertical filter list with count badges.
- Main area: heading `Saker` / `Support Tickets` (pick `Saker` to match Norwegian UI), search field + `Ny sak` button top-right, table below.
- Table: full width, zebra rows optional, status pill colors (Open=green, Pending=amber, Escalated=red, Closed=grey).
- Escalated row styling clearly visible (red badge or red border).
- Form and details views as simple centered cards.
- Message banner: green (success) / red (error), top of main area.
- Keep it minimal: ~150–200 lines total. No CSS reset library.

**Test (steps 8–12):** `npm run dev` + `npm run server` simultaneously; verify the proxy works, list loads, create/edit/close/escalate all work end-to-end in the browser, filters and counts update, Norwegian texts are correct.

### Step 13 — Nginx (`nginx/brukerstotte.conf`)

```nginx
server {
    listen 80;
    server_name 192.168.20.10;

    root /var/www/brukerstotte;   # npm run build → dist/ copied here
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Comment the two deployment lines the student must run on GB-P-WEB01 (`npm run build`, copy `dist` to `/var/www/brukerstotte`, symlink config into `sites-enabled`, `nginx -t && systemctl reload nginx`). MySQL stays bound to `127.0.0.1`; only nginx (80) and Node (3000, localhost) matter.

### Step 14 — README (`README.md`)

Short README, Norwegian headings OK, covering:

1. Teknologi (one line each: Vite + vanilla JS, Express, mysql2, MySQL, Nginx).
2. Opprett database: run `database/schema.sql`.
3. `.env` from `.env.example`.
4. Utvikling: `npm install`, `npm run server` (terminal 1), `npm run dev` (terminal 2) → http://localhost:5173.
5. Produksjon på GB-P-WEB01: `npm run build`, copy `dist` → `/var/www/brukerstotte`, `node server/server.js` (or a one-line systemd note — keep it minimal), nginx config from `nginx/brukerstotte.conf`.
6. API table (6 routes from step 6).
7. Data flow diagram (copy §3).
8. How to demo in the exam: existing database rows, create flow, escalate flow, close flow.

---

## 5. API contract (keep responses exactly this shape)

| Endpoint | Success | Body |
|---|---|---|
| `GET /api/tickets` | 200 | `[{id, subject, description, customer_name, customer_email, priority, status, created_at, updated_at, escalated_at, closed_at}, …]` |
| `GET /api/tickets/:id` | 200 / 404 | single ticket object |
| `POST /api/tickets` | 201 / 400 | created ticket object |
| `PUT /api/tickets/:id` | 200 / 400 / 404 | updated ticket object |
| `PUT /api/tickets/:id/escalate` | 200 / 404 | updated ticket object |
| `PUT /api/tickets/:id/close` | 200 / 404 | updated ticket object |

Errors: `{ "error": "<Norwegian message>" }` with status 400/404/500.

---

## 6. Norwegian UI strings (use exactly these)

| Key | Text |
|---|---|
| Page title | Saker |
| New ticket | Ny sak |
| Filters | Alle · Åpne · Ventende · Eskalerte · Avsluttede |
| Search placeholder | Søk etter sak… |
| Table headers | ID · Emne · Kunde · E-post · Prioritet · Status · Opprettet · Handlinger |
| Actions | Vis · Rediger · Avslutt sak · Eskaler sak |
| Form labels | Emne · Beskrivelse · Kundenavn · Kunde-e-post · Prioritet · Status |
| Buttons | Lagre · Avbryt |
| Priorities | Lav · Normal · Høy |
| Statuses | Åpen · Ventende · Eskalert · Avsluttet |
| Confirm close | Er du sikker på at du vil avslutte denne saken? |
| Confirm escalate | Er du sikker på at du vil eskalere denne saken? |
| Validation errors | Emne er obligatorisk · Beskrivelse er obligatorisk · Kundenavn er obligatorisk · Ugyldig e-postadresse |
| Generic error | Noe gikk galt. Prøv igjen. |
| Not found | Saken ble ikke funnet |

---

## 7. Definition of done

- [ ] React scaffold fully removed; no React anywhere in `package.json`, `vite.config.js`, or source.
- [ ] Folder structure matches §2 exactly.
- [ ] All 6 API routes work via curl (step 6 tests).
- [ ] Browser: list, filter + counts, search, create, view, edit, close, escalate all work; escalated tickets are visually distinct.
- [ ] Escalation sets priority `High`, status `Escalated`, and stores `escalated_at` (verify with `SELECT` in MySQL).
- [ ] All SQL is parameterized; credentials only in `.env`; `.env` git-ignored.
- [ ] Error handler never leaks internals.
- [ ] `npm run build` produces `dist/`; nginx config included.
- [ ] README covers setup, production deploy, API table and data flow.
- [ ] Code is small and readable — a student can explain every file in the exam.
