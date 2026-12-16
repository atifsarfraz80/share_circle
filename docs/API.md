# API

Base URL in development: `http://localhost:4000/api`. The client reaches it through the Vite proxy at `/api`.

This file is the contract between backend and frontend. Frontend code uses only the paths and fields written here. Change it before the code change is merged, and add a line to the changelog at the bottom.

## Endpoint status

| Method | Path                        | Auth | Owner    | Status      |
| ------ | --------------------------- | ---- | -------- | ----------- |
| GET    | `/api/health`               | no   | Atif     | Implemented |
| POST   | `/api/auth/register`        | no   | Atif     | Implemented |
| POST   | `/api/auth/login`           | no   | Atif     | Implemented |
| POST   | `/api/auth/forgot-password` | no   | Team     | Implemented |
| POST   | `/api/auth/reset-password`  | no   | Team     | Implemented |
| GET    | `/api/users/me`             | yes  | Atif     | Implemented |
| GET    | `/api/items`                | yes  | Abdullah | Implemented |
| GET    | `/api/items/mine`           | yes  | Abdullah | Implemented |
| GET    | `/api/items/:id`            | yes  | Abdullah | Implemented |
| POST   | `/api/items`                | yes  | Abdullah | Implemented |
| PUT    | `/api/items/:id`            | yes  | Abdullah | Implemented |
| DELETE | `/api/items/:id`            | yes  | Abdullah | Implemented |
| POST   | `/api/uploads`              | yes  | Abdullah | Planned     |
| POST   | `/api/requests`             | yes  | Abdur    | Implemented |
| GET    | `/api/requests/mine`        | yes  | Abdur    | Implemented |
| GET    | `/api/requests/incoming`    | yes  | Abdur    | Implemented |
| PATCH  | `/api/requests/:id/approve` | yes  | Abdur    | Implemented |
| PATCH  | `/api/requests/:id/decline` | yes  | Abdur    | Implemented |
| PATCH  | `/api/requests/:id/collect` | yes  | Abdur    | Implemented |
| PATCH  | `/api/requests/:id/return`  | yes  | Abdur    | Implemented |
| PATCH  | `/api/requests/:id/cancel`  | yes  | Abdur    | Implemented |

Core MVP endpoints (auth, users, items, requests) are implemented. Image upload (`/api/uploads`) remains planned.

Change "Planned" to "Implemented" in the PR that merges the endpoint.

## Conventions

- JSON in, JSON out. Send `Content-Type: application/json` (except uploads).
- Success: `{ "data": ... }`. The value is the resource, a list of resources, or a small object.
- Error: `{ "message": "Readable text" }`. Validation errors also include `errors`:

```json
{
  "message": "Validation failed",
  "errors": [
    { "field": "password", "message": "Password must be at least 8 characters" }
  ]
}
```

- Authentication: send `Authorization: Bearer <token>` on every endpoint marked Auth yes. The token comes from login or register.
- Calendar dates (`startDate`, `endDate`) are `YYYY-MM-DD` strings in Pakistan time (Asia/Karachi). Timestamps (`createdAt` and similar) are ISO 8601 UTC strings.
- Enum values use the exact spellings in `docs/DATABASE.md`.
- IDs are integers.
- No pagination in the MVP. List endpoints return everything, newest first.

### Status codes

| Code     | Meaning                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------- |
| 200, 201 | Success, created                                                                                |
| 400      | Invalid input or validation failure                                                             |
| 401      | Missing, invalid or expired token, or wrong login                                               |
| 403      | Authenticated but not allowed (not the owner, not the borrower)                                 |
| 404      | Not found, or belongs to another community                                                      |
| 409      | Conflict: duplicate email, invalid status transition, overlapping dates, duplicate pending request, item has open requests |
| 429      | Too many authentication attempts (rate limit on `/api/auth/*`)                                  |
| 500      | Server error. Message is generic                                                                |

Another community's data always returns 404, never 403, so its existence is not revealed.

## Shared objects

### User (safe version)

```json
{
  "id": 1,
  "name": "Ali Khan",
  "email": "ali@example.com",
  "createdAt": "2026-12-03T09:00:00.000Z",
  "community": { "id": 1, "name": "Demo University", "type": "UNIVERSITY" }
}
```

Other people appear only as `{ "id": 3, "name": "Ali Khan" }`. Emails and contact details of other users are never returned.

### Item

```json
{
  "id": 12,
  "title": "Cordless drill",
  "description": "18V drill with two batteries and a bit set.",
  "category": "TOOLS",
  "condition": "GOOD",
  "imageUrl": "https://res.cloudinary.com/example/drill.jpg",
  "feeType": "PAID",
  "feePerDay": 200,
  "isActive": true,
  "isMine": false,
  "communityId": 1,
  "owner": { "id": 3, "name": "Ali Khan" },
  "createdAt": "2026-12-04T09:30:00.000Z"
}
```

`imageUrl` can be `null`. `isMine` is true when the current user owns the item. The client shows the Request button only when `isMine` is false.

### BorrowRequest

```json
{
  "id": 7,
  "status": "PENDING",
  "startDate": "2026-12-10",
  "endDate": "2026-12-12",
  "message": "Need it for a shelf project.",
  "isOverdue": false,
  "collectedAt": null,
  "returnedAt": null,
  "createdAt": "2026-12-08T11:00:00.000Z",
  "item": { "id": 12, "title": "Cordless drill", "imageUrl": null },
  "borrower": { "id": 4, "name": "Ahmed Raza" },
  "owner": { "id": 3, "name": "Ali Khan" }
}
```

`isOverdue` is computed by the server: status `ACTIVE` and `endDate` before today.

## Health

### GET /api/health

200:

```json
{ "data": { "status": "ok", "db": "connected" } }
```

## Auth and users (Atif)

### POST /api/auth/register

Body:

```json
{
  "name": "Ali Khan",
  "email": "ali@example.com",
  "password": "password123",
  "joinCode": "DEMO-UNI"
}
```

Rules: name 2 to 60 characters, valid email (stored lowercase), password 8 to 72 characters, join code is case-insensitive.

201:

```json
{ "data": { "token": "<jwt>", "user": { "...User object..." } } }
```

Errors: 400 validation failed, 400 `Invalid join code`, 409 `An account with this email already exists`.

### POST /api/auth/login

Body: `{ "email": "ali@example.com", "password": "password123" }`

200: same shape as register. Error: 401 `Invalid email or password` (same message for unknown email and wrong password).

### POST /api/auth/forgot-password

Body: `{ "email": "ali@example.com" }`

Generates a cryptographically random, single-use reset token (stored as a SHA-256 hash in `PasswordResetToken` with a 30-minute TTL) and invalidates any previous unused tokens for that user. If `RESEND_API_KEY` is set, sends the reset link by email; otherwise logs the link and returns `resetUrl` when `ALLOW_DIRECT_RESET_LINK` is enabled.

200: `{ "data": { "message": "If an account exists for that email, password reset instructions have been sent.", "emailSent": false, "expiresInMinutes": 30 } }`.

### POST /api/auth/reset-password

Body: `{ "token": "<raw-reset-token>", "password": "newpassword123" }`

Verifies the SHA-256 hash against an unused, unexpired `PasswordResetToken`, updates the user's `passwordHash` with bcrypt, and marks all unused reset tokens for the user as used in a single transaction.

200: `{ "data": { "message": "Your password has been updated. You can now log in with your new password." } }`. Error: 400 invalid/expired token or validation failure.

### GET /api/users/me

Auth required. 200: `{ "data": { "...User object..." } }`. Use it on app load to restore the session. 401 means clear the stored token and go to login.

Token notes: the JWT payload holds the user id (`sub`). It expires after `JWT_EXPIRES_IN` (default 7 days). The server reads the user and community from the database on every request.

## Items (Abdullah)

All item endpoints are scoped to the current user's community.

### GET /api/items

Query: `search` (matches title and description, case-insensitive), `category` (an ItemCategory). Both optional.

Returns active items of the community, excluding the current user's own items, newest first. 200: `{ "data": [Item, ...] }`.

### GET /api/items/mine

The current user's items, including inactive ones. 200: `{ "data": [Item, ...] }`.

### GET /api/items/:id

200: `{ "data": Item }`. 404 if missing or in another community. Own items are allowed (`isMine: true`).

### POST /api/items

Body:

```json
{
  "title": "Cordless drill",
  "description": "18V drill with two batteries.",
  "category": "TOOLS",
  "condition": "GOOD",
  "imageUrl": "https://...",
  "feeType": "PAID",
  "feePerDay": 200
}
```

Required: `title` (3 to 100 characters), `description` (10 to 1000), `category`. Optional: `condition` (default `GOOD`), `imageUrl` (valid https URL), `feeType` (default `FREE`), `feePerDay` (integer 0 to 100000). `feePerDay` must be above 0 for `PAID` and is stored as 0 for `FREE`. Owner and community come from the token.

201: `{ "data": Item }`.

### PUT /api/items/:id

Owner only. Same fields as create, all optional. 200: `{ "data": Item }`. 403 if not the owner. 409 `Cannot change fee while item has open requests` if changing `feeType` or `feePerDay` while any `PENDING`, `APPROVED` or `ACTIVE` request exists.

### DELETE /api/items/:id

Owner only. Soft delete: sets `isActive` to false. 409 `Item has open requests` while any `PENDING`, `APPROVED` or `ACTIVE` request exists. 200: `{ "data": { "id": 12, "isActive": false } }`.

### POST /api/uploads

Auth required. `multipart/form-data` with one file field named `image` (JPEG, PNG or WebP, up to 5 MB). 201: `{ "data": { "url": "https://res.cloudinary.com/..." } }`.

Flow: upload first, then send the returned URL as `imageUrl` in create or update. Uploads never block item creation; `imageUrl` stays optional.

## Requests (Abdur)

All request endpoints are scoped to the current user's community.

### POST /api/requests

Body: `{ "itemId": 12, "startDate": "2026-12-10", "endDate": "2026-12-12", "message": "Optional note" }`

Rules: the item must exist in the community and be active; it cannot be your own item (403); `startDate` is today or later; `endDate` is on or after `startDate`; `message` up to 300 characters; duplicate `PENDING` requests for the exact same item and date range return 409. Borrower, owner and community are set by the server.

201: `{ "data": BorrowRequest }` with status `PENDING`.

### GET /api/requests/mine

Requests the current user made, newest first. 200: `{ "data": [BorrowRequest, ...] }`.

### GET /api/requests/incoming

Requests for the current user's items, newest first. 200: `{ "data": [BorrowRequest, ...] }`.

### State changes

All are `PATCH` with no body and return `{ "data": BorrowRequest }` with the updated request.

| Path                        | Who      | Allowed from      | Result                       |
| --------------------------- | -------- | ----------------- | ---------------------------- |
| `/api/requests/:id/approve` | Owner    | PENDING           | APPROVED                     |
| `/api/requests/:id/decline` | Owner    | PENDING           | DECLINED                     |
| `/api/requests/:id/cancel`  | Borrower | PENDING, APPROVED | CANCELLED                    |
| `/api/requests/:id/collect` | Owner    | APPROVED          | ACTIVE (sets `collectedAt`)  |
| `/api/requests/:id/return`  | Owner    | ACTIVE            | RETURNED (sets `returnedAt`) |

Errors: 403 wrong user, 404 not found or other community, 409 invalid transition (`Request cannot be approved from status ACTIVE`), `Cannot approve request for an inactive item`, `Cannot collect an approved request after its end date has passed`, or, on approve, `Dates overlap with another approved or active request`.

## Changelog

| Date       | Change                                                                |
| ---------- | --------------------------------------------------------------------- |
| 2026-12-03 | Initial contract for all MVP endpoints. `GET /api/health` implemented |
| 2026-12-10 | Items endpoints (list, mine, detail, create, update, delete) implemented. Upload still planned |
| 2026-12-16 | Requests endpoints marked Implemented; added YYYY-MM-DD formatting, fee-lock, duplicate-pending, inactive-approve, past-collect, and auth rate-limit behaviors |
