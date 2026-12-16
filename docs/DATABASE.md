# Database

PostgreSQL, accessed through Prisma 6. The schema lives in `server/prisma/schema.prisma`.

Schema owner: Atif. Nobody else edits `schema.prisma` or creates migrations. If you need a change, see "Requesting a schema change" below.

## Entity overview

```mermaid
erDiagram
  Community ||--o{ User : has
  Community ||--o{ Item : scopes
  Community ||--o{ BorrowRequest : scopes
  User ||--o{ Item : owns
  User ||--o{ BorrowRequest : borrows
  User ||--o{ BorrowRequest : "receives as owner"
  Item ||--o{ BorrowRequest : "is requested in"
```

## Models

### Community

| Field | Type | Notes |
|---|---|---|
| id | Int | Primary key, autoincrement |
| name | String | |
| type | CommunityType | Default `OTHER` |
| joinCode | String | Unique. Stored uppercase |
| createdAt | DateTime | |

### User

| Field | Type | Notes |
|---|---|---|
| id | Int | Primary key |
| name | String | |
| email | String | Unique. Stored lowercase |
| passwordHash | String | bcrypt hash. Never returned by any endpoint |
| communityId | Int | Foreign key to Community. Fixed at registration |
| createdAt | DateTime | |

### Item

| Field | Type | Notes |
|---|---|---|
| id | Int | Primary key |
| ownerId | Int | Foreign key to User |
| communityId | Int | Copied from the owner at creation |
| title | String | |
| description | String | |
| category | ItemCategory | |
| condition | ItemCondition | Default `GOOD` |
| imageUrl | String? | Optional single image URL |
| feeType | FeeType | Default `FREE` |
| feePerDay | Int | Whole PKR. `0` when free |
| isActive | Boolean | Default `true`. Deleting an item sets this to `false` |
| createdAt, updatedAt | DateTime | |

### BorrowRequest

| Field | Type | Notes |
|---|---|---|
| id | Int | Primary key |
| itemId | Int | Foreign key to Item |
| borrowerId | Int | The requester. Set from the auth token, never from the request body |
| ownerId | Int | Copied from the item's owner at creation |
| communityId | Int | Copied from the item at creation |
| startDate, endDate | Date | Calendar dates, inclusive on both ends |
| message | String? | Optional note from the borrower |
| status | RequestStatus | Default `PENDING` |
| collectedAt | DateTime? | Set when status becomes `ACTIVE` |
| returnedAt | DateTime? | Set when status becomes `RETURNED` |
| createdAt, updatedAt | DateTime | |

## Enums

| Enum | Values |
|---|---|
| CommunityType | `UNIVERSITY`, `HOSTEL`, `SOCIETY`, `OTHER` |
| ItemCategory | `TOOLS`, `ELECTRONICS`, `BOOKS`, `SPORTS_OUTDOORS`, `KITCHEN`, `HOME`, `OTHER` |
| ItemCondition | `NEW`, `LIKE_NEW`, `GOOD`, `FAIR` |
| FeeType | `FREE`, `PAID` |
| RequestStatus | `PENDING`, `APPROVED`, `DECLINED`, `ACTIVE`, `RETURNED`, `CANCELLED` |

Use these exact spellings in code, API payloads and UI mapping.

## Request lifecycle

| From | To | Action | Who can do it |
|---|---|---|---|
| PENDING | APPROVED | approve | Item owner |
| PENDING | DECLINED | decline | Item owner |
| PENDING | CANCELLED | cancel | Borrower |
| APPROVED | CANCELLED | cancel | Borrower |
| APPROVED | ACTIVE | collect | Item owner |
| ACTIVE | RETURNED | return | Item owner |

`DECLINED`, `RETURNED` and `CANCELLED` are final. Any other transition is rejected with 409.

Overdue is not a status. A request is overdue when its status is `ACTIVE` and `endDate` is before today. The API returns this as the computed field `isOverdue`.

## Business rules

1. Community scoping. Every query on Item and BorrowRequest filters by the authenticated user's `communityId`. The community never comes from the client. A record from another community behaves as if it does not exist (404).
2. A user cannot request their own item.
3. Only the item owner can approve, decline, collect or return. Only the borrower can cancel.
4. Dates are calendar dates in Pakistan time (Asia/Karachi). `startDate` must not be in the past and `endDate` must be on or after `startDate`. A one-day borrow has the same start and end date.
5. Overlap check. Two requests for the same item overlap when `startA <= endB` and `startB <= endA`. Approving a request fails with 409 if another `APPROVED` or `ACTIVE` request for the same item overlaps it. `PENDING` requests do not block each other.
6. Deleting an item is a soft delete (`isActive = false`). It is refused with 409 while the item has `PENDING`, `APPROVED` or `ACTIVE` requests.
7. Prisma cannot express "end date on or after start date" as a column check, so Zod and the service layer enforce it.
8. Free items have `feePerDay = 0`. Paid items need `feePerDay > 0`.

## Seed data

`server/prisma/seed.js` is idempotent (it upserts by join code).

| Community | Type | Join code |
|---|---|---|
| Demo University | UNIVERSITY | `DEMO-UNI` |
| Green Valley Society | SOCIETY | `GREEN-VALLEY` |

Demo users, items and requests are added near the end of the sprint.

## Migrations

- Migrations live in `server/prisma/migrations/` and are committed.
- Every developer uses their own database. After pulling, run `npx prisma migrate dev`.
- Never edit a migration that is already on `main`. Create a new one.
- `npx prisma migrate reset` deletes all data in your own database. Never run it against a shared or deployed database.
- Production and staging use `npx prisma migrate deploy`, never `migrate dev`.

## Requesting a schema change

1. Message Atif with the exact change (model, field, type, reason).
2. Atif creates a branch `schema/<topic>`, edits `schema.prisma`, runs `npx prisma migrate dev --name <topic>`, updates this file and merges quickly.
3. Everyone pulls `main` and runs `npx prisma migrate dev`.

Do not edit `schema.prisma` locally "just to test". It creates migrations nobody else has.

## Changelog

| Date | Change |
|---|---|
| 2026-12-03 | Initial schema and `init` migration: Community, User, Item, BorrowRequest and all enums. Added `collectedAt` and `returnedAt` to BorrowRequest |
| 2026-12-16 | Added `PasswordResetToken` model and `20261216073000_add_password_reset_tokens` migration for SHA-256 hashed single-use password recovery tokens |
