# ShareCircle

A community item-sharing and lending app. People in the same trusted community (a university, hostel or housing society) list things they own and borrow things from each other, free or for a small daily fee. It is not a shop. The goal is fewer unnecessary purchases and more use out of things that already exist nearby.

This repository holds the 15-day MVP built for our course project (1 Dec to 15 Dec 2026).

## Status

- [x] Repository, client and server scaffold, `GET /api/health`
- [x] PostgreSQL schema and initial migration
- [x] Seeded demo communities
- [x] Register, login, current user (`feat/auth`)
- [x] Items: create, browse, search, detail, edit, deactivate
- [ ] Borrow requests: create, approve, decline, collect, return
- [ ] Request dashboards (borrower and owner)
- [ ] Deployment, demo data, final report

Update this list in the same PR that finishes a feature.

## MVP features

- Register and log in (hashed passwords, JWT)
- Join a community with a join code; all data is isolated per community on the server
- List items with description, category, condition, optional image and optional daily fee
- Browse, search and filter items in your community
- Request an item for a date range; the owner approves or declines
- Owner marks an approved request as collected (Active) and then returned
- Borrower and owner dashboards, with overdue shown for Active requests past their end date

Out of scope: payments, chat, push notifications, maps, real identity verification, mobile app. Reviews, ratings and email reminders only if the core flow is finished early.

## Tech stack

| Area       | Choice                                                                      |
| ---------- | --------------------------------------------------------------------------- |
| Client     | React, Vite, React Router, plain CSS                                        |
| Server     | Node.js (ESM), Express                                                      |
| Database   | PostgreSQL with Prisma 6                                                    |
| Auth       | JWT sent as `Authorization: Bearer <token>`, passwords hashed with bcryptjs |
| Validation | Zod                                                                         |
| Images     | Multer and Cloudinary (planned, optional fallback is an image URL)          |
| Hosting    | Vercel (client), Render (API), Neon (database). Planned, not yet confirmed  |

## Repository layout

```text
sharecircle/
  client/
    src/
      pages/
      components/
      api/
      context/
  server/
    prisma/
      schema.prisma
      migrations/
      seed.js
    src/
      config/
      middleware/
      validators/
      services/
      controllers/
      routes/
      app.js
      index.js
    .env.example
  docs/
    API.md
    DATABASE.md
    WORKFLOW.md
  README.md
```

The plan listed `prisma/` at the repo root. We moved it to `server/prisma/` so Prisma finds it by default.

## Getting started

Requirements: Node.js 20 or newer, Git, and a PostgreSQL database that only you use (a free Neon project or a local Postgres).

```bash
git clone <repo-url>
cd sharecircle
```

Server:

```bash
cd server
npm install
cp .env.example .env        # on Windows cmd: copy .env.example .env
# edit .env: set DATABASE_URL and JWT_SECRET
npx prisma migrate dev      # creates tables in your database
npx prisma db seed          # adds the demo communities
npm run dev                 # http://localhost:4000
```

Check `http://localhost:4000/api/health`. You should see `{"data":{"status":"ok","db":"connected"}}`.

Client (second terminal):

```bash
cd client
npm install
npm run dev                 # http://localhost:5173
```

In development Vite proxies `/api` to `http://localhost:4000`, so the client calls `/api/...` with no CORS setup.

After pulling changes that touch `server/prisma/`, run `npx prisma migrate dev` again.

## Environment variables (server)

| Name             | Required | Description                                                      |
| ---------------- | -------- | ---------------------------------------------------------------- |
| `DATABASE_URL`   | yes      | PostgreSQL connection string for your own database               |
| `JWT_SECRET`     | yes      | Long random string used to sign tokens                           |
| `JWT_EXPIRES_IN` | no       | Token lifetime, default `7d`                                     |
| `PORT`           | no       | API port, default `4000`                                         |
| `CLIENT_URL`     | no       | Allowed browser origin for CORS, default `http://localhost:5173` |
| `NODE_ENV`       | no       | `development` or `production`                                    |

Never commit `.env`. Keep `server/.env.example` in sync with this table.

## Useful commands (run in `server/`)

| Command                    | What it does                                                               |
| -------------------------- | -------------------------------------------------------------------------- |
| `npm run dev`              | Start the API with auto-restart                                            |
| `npx prisma migrate dev`   | Apply migrations to your database                                          |
| `npx prisma db seed`       | Insert demo communities (safe to re-run)                                   |
| `npx prisma studio`        | Browse your database in the browser                                        |
| `npx prisma migrate reset` | Wipe your database, re-apply migrations, re-seed. Destroys your local data |

## Demo communities

| Name                 | Join code      |
| -------------------- | -------------- |
| Demo University      | `DEMO-UNI`     |
| Green Valley Society | `GREEN-VALLEY` |

Join codes are case-insensitive when typing them in the register form.

## Documentation

- [docs/API.md](docs/API.md): endpoints, request and response shapes, errors
- [docs/DATABASE.md](docs/DATABASE.md): schema, enums, status lifecycle, business rules
- [docs/WORKFLOW.md](docs/WORKFLOW.md): branches, PRs, conventions, who owns which files

## Team

| Member       | Area                                                                            |
| ------------ | ------------------------------------------------------------------------------- |
| Atif         | Foundation, database and schema, auth and community, integration and deployment |
| Abdullah     | Items and discovery (API and UI)                                                |
| Abdur Rehman | Borrowing workflow (API and UI)                                                 |
| Shaigan      | Navbar, layout, shared styles, test checklist, report support                   |

## Limitations

- The join code is a lightweight gate, not identity verification.
- No payments. A fee is only a displayed daily amount between members.
- No chat or notifications. Members arrange the exchange themselves.
- Overdue is calculated from the end date; there are no reminders yet.
