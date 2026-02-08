# MaasISO E-learning

Production-oriented LMS foundation built with Next.js, Supabase, Mollie and shadcn/ui.

## Stack

- Next.js (App Router, TypeScript)
- Tailwind + shadcn/ui
- Supabase (Auth, Postgres, RLS)
- Mollie payments
- Vercel deploy target

## Design and branding

- Mandatory branding rules are documented in `docs/brand-guidelines.md`.
- Brand tokens are defined centrally in `src/app/globals.css`.
- New UI changes must pass the brand checklist before merge.
- Run `npm run brand:check` to validate brand compliance automatically.
- Slide-based course authoring is documented in `docs/course-authoring.md`.

## Quick start

1. Install dependencies.

```bash
npm install
```

2. Configure environment variables.

```bash
cp .env.example .env.local
```

3. Create a Supabase project and run migrations.

- Execute `supabase/migrations/0001_initial_schema.sql` in Supabase SQL editor.
- Execute `supabase/migrations/0002_lesson_assignments.sql` in Supabase SQL editor.
- Optionally execute `supabase/seeds/001_seed.sql`.

4. Start development server.

```bash
npm run dev
```

## Implemented API routes

- `POST /api/payments/mollie/create`
- `POST /api/payments/mollie/webhook`
- `POST /api/access-codes/redeem`
- `GET /api/courses`
- `GET /api/courses/:id`
- `POST /api/lessons/:id/progress`
- `GET|PUT|DELETE /api/lessons/:id/notes`
- `GET|PUT /api/lessons/:id/assignment`
- `POST /api/orgs`
- `POST /api/orgs/:id/teams`
- `POST /api/orgs/:id/seats/assign`
- `GET|POST /api/discussions/threads`
- `GET /api/discussions/threads/:id`
- `GET|POST /api/discussions/posts`
- `GET /api/reports/courses.csv`
- `GET /api/reports/progress.csv`
- `GET /api/integration/v1/courses`
- `GET /api/integration/v1/enrollments`
- `POST /api/support/tickets`
- `GET /api/certificates/:id` (verification by token value)
- `GET /api/certificates/:id/download`

## Notes

- Admin and trainer API actions enforce 2FA checks (via `profiles.two_factor_enabled`).
- API key endpoints require `x-api-key` header with matching hash in `api_keys` table.
- Payment webhook validates `?secret=` against `MOLLIE_WEBHOOK_SECRET`.
