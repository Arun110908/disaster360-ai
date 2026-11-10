# Emergency Response & Disaster Management Platform
CODE CLASH 2026 – Round 1

Full-stack app: **React + Tailwind CSS** (Vite) frontend, **Node.js + Express** backend, **SQLite** database
(uses Node's built-in `node:sqlite`, so there is nothing native to compile). Requires **Node 22.5+**.

## Run it

```bash
npm run setup     # installs backend + frontend dependencies and builds the UI (one time)
npm start         # http://localhost:5000
```

The database file (`server/incidents.db`) is created on first launch and seeded with 12 realistic sample incidents.
To reset the demo data, stop the server and delete that file.

Development with hot reload: `npm run dev` (API, port 5000) and `npm run dev:client` (UI, port 5173) in two terminals.

## Workflow

1. **Report** – anyone fills the form (title, description, category, location, people affected, optional contact).
   Inputs are validated in the browser and again on the server. A live *auto severity assessment* previews the rating.
2. **Classify** – the server scores each report: category base risk + people affected + keywords in the text
   (e.g. "trapped", "gas leak" raise it; "minor", "under control" lower it) → Low / Medium / High / Critical.
   The reasoning is stored and shown on the incident.
3. **Monitor** – the Dashboard shows Total / Critical / Pending / Resolved cards, incidents-by-category chart,
   severity breakdown, status pipeline and a "Needs Attention Now" list. All numbers come from SQL queries on the live data.
   Cards and chart bars are clickable and jump to a pre-filtered incident list.
4. **Manage** – Incidents page: search, filter by category / severity / status, open details, change severity
   (admin override) and status (Reported → Pending → In Progress → Resolved), delete with a confirmation dialog.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/incidents?q=&category=&severity=&status=` | list / search / filter |
| GET | `/api/incidents/:id` | one incident |
| POST | `/api/incidents` | create (validated, auto-classified) |
| PATCH | `/api/incidents/:id` | update severity and/or status |
| DELETE | `/api/incidents/:id` | delete |
| GET | `/api/stats` | dashboard statistics |
| POST | `/api/classify` | severity preview for the form |

## Structure

```
server/   index.js (routes) · db.js (schema + seed data) · severity.js (classifier)
client/   src/App.jsx · components/{Dashboard,ReportForm,Incidents,IncidentModal,Badges}.jsx
```
