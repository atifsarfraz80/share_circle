# Workflow

How we work in this repo. Short on purpose. If something here blocks you, tell Atif and we change it.

## Branches and pull requests

- `main` always runs. Nobody pushes to it directly after the initial scaffold.
- One task, one short-lived branch, named `<type>/<topic>`: `feat/auth`, `feat/items-api`, `feat/items-ui`, `feat/requests-api`, `feat/requests-ui`, `feat/layout`, `fix/<topic>`, `docs/<topic>`, `schema/<topic>`.
- Start every branch from fresh `main`:

```bash
git checkout main
git pull origin main
git checkout -b feat/items-api
```

- Commit small and often. Message format: `type: short description`, for example `feat: add item create endpoint`. Types: `feat`, `fix`, `docs`, `chore`, `refactor`.
- Push and open a PR early, keep it small, and ask one teammate to review. The reviewer pulls the branch and runs it, not just reads it.
- Merge with "Squash and merge", then delete the branch. Pull `main` again.
- Merge `main` into your branch if it fell behind (`git pull origin main` while on your branch) and fix conflicts before asking for review.

PR description must say: what changed, how you tested it, and which docs you updated.

## Documentation rule

Docs are part of the feature. A PR is not done until its docs are updated.

| You changed | Update |
|---|---|
| An endpoint, field, status code or response | `docs/API.md` (and its changelog) |
| `schema.prisma` (Atif only) | `docs/DATABASE.md` (and its changelog) |
| An environment variable | `server/.env.example` and the table in `README.md` |
| Setup steps, scripts or folder layout | `README.md` |
| A team convention | this file |
| A finished feature | tick it in the Status list in `README.md` |

API changes go into `docs/API.md` before the code is merged. Frontend work uses only what `API.md` says.

## Who owns which files

| Owner | Files |
|---|---|
| Atif | `server/src/config/*`, `server/src/middleware/*`, `server/src/app.js`, `server/src/index.js`, auth and user routes, controllers, services and validators, `server/prisma/*`, `client/src/context/AuthContext*`, Login, Register, protected route, `docs/*`, `README.md` |
| Abdullah | Item routes, controllers, services, validators and upload; `client/src/api/items*`; Browse, ItemDetail, AddItem, EditItem, MyItems, ItemCard |
| Abdur Rehman | Request routes, controllers, services and validators; `client/src/api/requests*`; request dashboards and components |
| Shaigan | `client/src/components/Navbar*`, shared layout and footer, `client/src/styles/*` |

Need a change in someone else's file? Ask them, or make a small PR they review.

`server/src/routes/index.js` is shared. Each owner adds exactly one line for their router and nothing else. Merge conflicts there are one-line fixes.

## Backend conventions

These become available once `feat/auth` is merged.

Layers:

- routes: URL, method, middleware chain. No logic.
- controllers: read the request, call a service, send the response. Wrap in try/catch and call `next(err)`.
- services: business rules and all Prisma calls.
- validators: Zod schemas, used through `validate(schema)`.

Rules:

1. Protected routes use `requireAuth`. It sets `req.user = { id, communityId }`. Always take the user and community from `req.user`, never from the body or query.
2. Every query on items and requests includes `communityId: req.user.communityId`.
3. Throw errors with `new HttpError(status, message)` from `middleware/error.js`. Do not build error responses by hand.
4. Success responses are `{ data: ... }`, errors are `{ message: ... }` (plus `errors` for validation). See `docs/API.md`.
5. Never return `passwordHash`. Use `select` or explicit mapping instead of returning whole user rows.
6. Define static routes before parameter routes: `GET /mine` before `GET /:id`.
7. Dates cross the API as `YYYY-MM-DD` strings. "Today" is the date in Asia/Karachi.
8. Read configuration from `config/env.js`, not `process.env` scattered across files.
9. Test every endpoint with Thunder Client, Postman or curl (success and failure) before opening the PR.

## Frontend conventions

- API calls live in `client/src/api/`, one file per resource. Components do not call `fetch` directly.
- The token is stored in localStorage and sent as `Authorization: Bearer <token>`. `AuthContext` owns it.
- Every page that loads data handles loading, empty and error states.
- Build against the contract in `docs/API.md` using mock data first. Swap in real calls when the endpoint is merged.
- Plain CSS. Shared colors, spacing and radius come from `client/src/styles/`.

## Daily rhythm

- Start: say what you merged yesterday, what you do today, and any blocker.
- During: post blockers in the group chat straight away.
- End: merge or review open PRs, pull `main`, run the app.
- After merging, show your feature to at least one teammate and explain the flow.

## Checkpoints

| Checkpoint | Day | What must work on `main` |
|---|---|---|
| A | 1 | Repo, apps run, health endpoint, DB connected, docs |
| B | 3 | Register, login, current user, auth middleware |
| C | 5 | Items API |
| D | 7 | Requests API |
| E | 9 | Full borrow flow through the UI |
| F | 11 | Feature freeze |
| G | 12 | Deployed smoke test |
| H | 15 | Submission ready |

## Using AI assistants

- Give one scoped task at a time with the current structure, `docs/DATABASE.md`, `docs/API.md` and the relevant files.
- Ask it to list the files it will change before it writes code.
- Do not accept new packages, schema edits, renamed endpoints or large refactors without the team agreeing.
- Run the code and test failure cases. You must be able to explain every line in the viva.

## Secrets

Never commit `.env`, database URLs, JWT secrets or Cloudinary keys. If one leaks, rotate it immediately and tell the team.

---

## Project Implementation Status

**Last updated:** December 14, 2026

This checklist tracks implementation and integration progress. Update it as tasks are completed and verified. A feature is considered merged when it is available on `main`.

Status legend:
- [x] Completed and verified
- [ ] Pending or awaiting verification

### 1. Atif — Authentication, Community & Foundation

- [ ] Verify registration and login.
- [ ] Verify authentication middleware and protected routes.
- [ ] Verify community membership and community isolation.
- [ ] Verify database setup and migrations.
- [ ] Verify environment configuration and deployment.
- [ ] Complete final integration checks.

### 2. Abdullah — Items & Discovery

- [ ] Verify item creation and editing.
- [ ] Verify item browsing and listing.
- [ ] Verify item detail pages.
- [ ] Verify My Items functionality.
- [ ] Verify item ownership restrictions.
- [ ] Verify community-based item visibility.
- [ ] Verify image upload or image fallback.
- [ ] Complete item-related regression testing.

### 3. Abdur Rehman — Borrowing Workflow

**Status: Implemented, tested and merged into main (PR #7).**

- [x] Implement request validation, services, controllers and routes.
- [x] Implement request creation.
- [x] Implement My Requests API.
- [x] Implement Incoming Requests API.
- [x] Implement approve and decline actions.
- [x] Implement cancellation.
- [x] Implement collection and return actions.
- [x] Enforce borrower and owner permissions.
- [x] Enforce valid request status transitions.
- [x] Validate dates and reject invalid date ranges.
- [x] Prevent overlapping approved/active requests.
- [x] Implement My Requests dashboard.
- [x] Implement Incoming Requests dashboard.
- [x] Implement Request to Borrow form on Item Details.
- [x] Handle loading, empty, success and error states.
- [x] Test backend success cases and failure/authorization cases.
- [x] Verify frontend build and lint.
- [x] Manually test request creation, approval, collection, return and cancellation.
- [x] Merge borrowing workflow into main through PR #7.

**Remaining optional verification:**

- [ ] Test the Decline action through the frontend with a fresh pending request.
- [ ] Perform a final integrated smoke test from the updated main branch.

### 4. Shaigan — Shared UI & Project Support

**Status: Pending / Work starting.**

- [ ] Implement or finalize shared Navbar.
- [ ] Implement or finalize shared layout and footer.
- [ ] Add navigation links for Browse and My Items.
- [ ] Add navigation links for My Requests (`/requests/mine`) and Incoming Requests (`/requests/incoming`).
- [ ] Ensure shared layout works with all existing pages and routes.
- [ ] Check responsive behavior on mobile and desktop.
- [ ] Coordinate shared CSS changes with page owners.
- [ ] Prepare a manual testing checklist.
- [ ] Assist with report, slides and demo preparation.

### 5. Shared Integration & Final Testing

- [ ] Verify all required features are merged into main.
- [ ] Test registration and login.
- [ ] Test item creation, browsing and item management.
- [ ] Test borrowing request creation.
- [ ] Test the complete lifecycle: Pending → Approved → Active → Returned.
- [ ] Test Declined and Cancelled states.
- [ ] Verify ownership and authorization restrictions.
- [ ] Verify community isolation using users from different communities.
- [ ] Verify loading, empty and error states.
- [ ] Verify navigation and direct page access.
- [ ] Test the application on mobile and desktop screen sizes.
- [ ] Verify deployment and database migrations.
- [ ] Prepare demo accounts and sample data.
- [ ] Finalize README, report and presentation slides.
- [ ] Prepare a backup demo/video if required.
- [ ] Rehearse the complete project demonstration.

**Team reminder:** Do not mark another member's task complete without confirming that it has been implemented and tested. Keep this checklist updated as work is merged into main.

