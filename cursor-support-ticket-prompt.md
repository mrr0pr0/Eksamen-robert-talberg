# Modular Cursor Prompt for Support Ticket System

You are helping me build a small and exam-friendly support ticket system for my GrønnBank AS school project.

Build the application from scratch using:

- Vite
- Plain JavaScript
- HTML and CSS
- Node.js with Express
- MySQL using mysql2
- Nginx in production
- Ubuntu Server

The web server, Node.js backend and MySQL database must run on the same Ubuntu Server:

```text
Server name: GB-P-WEB01
Server IP: 192.168.20.10
Database host: 127.0.0.1
Database name: brukerstotte
```

Do not use React, Vue, TypeScript, an ORM, or a large framework.

## Important project structure rule

Use a modular structure with separate files for routes, API calls, components, pages, database code and ticket logic.

Do not put the whole application in one large file.

Use this structure unless the existing project already has a different structure that must be preserved:

```text
src/
  api/
    ticketApi.js

  components/
    Sidebar.js
    TicketTable.js
    TicketForm.js
    TicketDetails.js
    Message.js

  pages/
    TicketsPage.js

  utils/
    formatDate.js
    statusText.js

  main.js
  styles.css

server/
  config/
    env.js

  database/
    db.js

  repositories/
    ticketRepository.js

  controllers/
    ticketController.js

  routes/
    ticketRoutes.js

  middleware/
    errorHandler.js

  server.js

database/
  schema.sql

public/

.env.example
package.json
vite.config.js
README.md
```

Keep every module small and understandable. Each function should have one clear responsibility.

## Strict anti-overengineering rule

Do not over-engineer this project at all. Choose the simplest solution that meets the requirements and is easy for a student to understand, modify and explain. Do not add abstractions, layers, dependencies, design patterns, features or configuration unless they are clearly necessary. If a simple solution works, use the simple solution. Always ask before introducing anything complex or outside the requirements.

## Main purpose

The system is for support employees. They must be able to:

1. See a list of support tickets.
2. Create a new ticket.
3. Open and view one ticket.
4. Edit a ticket.
5. Close a ticket.
6. Escalate a ticket.

Escalating a ticket must:

- Change the priority to `High`.
- Change the status to `Escalated`.
- Store the escalation time.
- Show clearly in the ticket list that the ticket is escalated.

Do not add login, user roles, email notifications, file uploads, chat, customer portals or advanced dashboards.

## User interface layout

Use the attached ticket-system screenshot only as visual inspiration. Do not copy the whole design and do not create a large commercial helpdesk system.

Create a simple layout with:

- A small left sidebar.
- A top heading such as `Support Tickets`.
- Sidebar filters:
  - All
  - Open
  - Pending
  - Escalated
  - Closed
- Ticket counts beside the filters.
- A search field.
- A `New Ticket` button.
- A simple ticket table.
- A form for creating and editing tickets.
- A simple details view for one ticket.

The table should show:

- Ticket ID
- Subject
- Customer name
- Customer email
- Priority
- Status
- Created date
- Actions

Actions should include:

- View
- Edit
- Close
- Escalate

Use Norwegian text in the user interface:

- Saker
- Ny sak
- Alle
- Åpne
- Ventende
- Eskalerte
- Avsluttede
- Prioritet
- Status
- Kunde
- E-post
- Lagre
- Rediger
- Vis
- Avslutt sak
- Eskaler sak

Use simple Norwegian comments in the code when the comments help me explain the solution during my exam.

## Frontend module responsibilities

### `src/api/ticketApi.js`

This file must contain all frontend HTTP requests to the backend, for example:

```text
getTickets()
getTicketById(id)
createTicket(ticketData)
updateTicket(id, ticketData)
closeTicket(id)
escalateTicket(id)
```

The frontend must never connect directly to MySQL.

### `src/pages/TicketsPage.js`

This file should:

- Load tickets.
- Display the page layout.
- Connect components together.
- Handle simple page state.
- Refresh the ticket list after changes.

### `src/components/Sidebar.js`

This component should display the ticket filters and counts.

### `src/components/TicketTable.js`

This component should display tickets and action buttons.

### `src/components/TicketForm.js`

This component should handle creating and editing tickets.

### `src/components/TicketDetails.js`

This component should display the selected ticket.

### `src/utils/`

Use small helper functions for formatting dates and displaying Norwegian status text.

Do not add a frontend framework.

## Backend module responsibilities

### `server/routes/ticketRoutes.js`

This file must define the ticket API routes:

```text
GET    /api/tickets
GET    /api/tickets/:id
POST   /api/tickets
PUT    /api/tickets/:id
PUT    /api/tickets/:id/escalate
PUT    /api/tickets/:id/close
```

### `server/controllers/ticketController.js`

This file must:

- Read request data.
- Validate required fields.
- Call the repository functions.
- Return suitable HTTP responses.
- Handle simple errors.

### `server/repositories/ticketRepository.js`

This file must contain the SQL queries and database operations:

```text
findAllTickets()
findTicketById(id)
createTicket(ticketData)
updateTicket(id, ticketData)
escalateTicket(id)
closeTicket(id)
```

Do not put SQL queries directly in the route file.

### `server/database/db.js`

This file must create the MySQL connection pool using environment variables.

### `server/config/env.js`

This file may read and validate the required environment variables.

### `server/middleware/errorHandler.js`

Use a simple error-handling middleware. Do not show database passwords, SQL queries or internal error details to the browser.

### `server/server.js`

This file must:

- Create the Express application.
- Enable JSON request handling.
- Register `ticketRoutes.js`.
- Register the error handler.
- Start the Node.js server.
- Serve the built frontend if this is configured for production.

## Database

Create a MySQL database called:

```text
brukerstotte
```

Create a separate application user. Do not use the MySQL root user from the application.

Create a table named `tickets` with:

```text
id
subject
description
customer_name
customer_email
priority
status
created_at
updated_at
escalated_at
closed_at
```

Suggested values:

```text
Priority:
- Low
- Normal
- High

Status:
- Open
- Pending
- Escalated
- Closed
```

Use suitable data types and default values.

Use parameterized SQL queries:

```js
const [rows] = await pool.execute(
  'SELECT * FROM tickets WHERE id = ?',
  [ticketId]
);
```

Never concatenate user input into SQL queries.

## Environment variables

Use backend environment variables:

```text
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=brukerstotte
DB_USER=brukerstotte_app
DB_PASSWORD=change_this_password
PORT=3000
```

Never put MySQL credentials in frontend code or variables beginning with `VITE_`.

## Nginx and production

The production setup must support:

- Nginx serving the built Vite frontend.
- Nginx forwarding `/api` requests to the Node.js backend.
- Node.js and MySQL running on the same Ubuntu Server.
- Access from the client network through `192.168.20.10`.
- MySQL accepting local application connections only where possible.

Do not create a separate database server.

## Validation

Validate required fields in both the frontend and backend.

Required ticket fields:

- Subject
- Description
- Customer name
- Customer email

Show simple Norwegian error messages in the interface.

## Development process

Work in small steps and do not generate the whole system without explaining it.

Use this order:

1. Inspect the existing project.
2. Explain the proposed folder structure.
3. Create the database schema.
4. Create the database connection module.
5. Create the repository module.
6. Create the controller module.
7. Create the separate ticket route file.
8. Create the frontend API folder and `ticketApi.js`.
9. Create the frontend components.
10. Create the tickets page.
11. Add the simple CSS layout.
12. Add close and escalate actions.
13. Add Nginx configuration.
14. Add a README with installation and testing instructions.

After each major step, stop and explain:

- What changed.
- Which files changed.
- How to test the change.
- How I can explain the data flow during my exam.

The data flow should be easy to explain:

```text
Browser
  ↓
Frontend API module
  ↓
Express route
  ↓
Controller
  ↓
Repository
  ↓
MySQL on GB-P-WEB01
```

Keep the solution modular, but do not over-engineer it. The code must remain easy for a student to understand, modify and explain.

This rule is strict: Cursor must not over-engineer the application at all. Prefer straightforward code, direct data flow and the fewest files and dependencies that still keep the required modules clear. Do not build a production-scale architecture for this school project.
