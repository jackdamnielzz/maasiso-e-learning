# Architecture

## Project shape

- `src/app`: UI routes and API handlers.
- `src/lib`: auth, db clients, validation schemas, security utilities, business services.
- `supabase/migrations`: SQL schema and RLS policies.
- `supabase/seeds`: sample content seed for first training.
- `docs/brand-guidelines.md`: mandatory visual branding rules.

## Main domains

- Identity and roles (`profiles`, `organization_members`, `teams`)
- Commerce (`purchases`, `coupons`, `seat_licenses`, `access_codes`)
- Learning (`courses`, `modules`, `lessons`, `lesson_progress`, `notes`, `lesson_assignments`)
- Community (`discussion_threads`, `discussion_posts`)
- Certification (`quizzes`, `quiz_attempts`, `certificates`, `recert_rules`)
- Operations (`api_keys`, `api_access_logs`, `audit_logs`, `support_tickets`)

## Security model

- Supabase Auth for identity.
- Role checks in API handlers (`admin`/`trainer`/`student`).
- 2FA enforcement for admin and trainer mutations.
- Postgres RLS enabled on user/tenant sensitive tables.
- API key hashing for read-only integrations.

## Frontend governance

- Branding is locked to MaasISO tokens defined in `src/app/globals.css`.
- UI implementation must follow `docs/brand-guidelines.md`.
- Primary CTA behavior and color hierarchy are enforced by design review.
