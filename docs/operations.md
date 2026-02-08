# Operations

## Deployment

- Frontend/API: Vercel
- Database/Auth/Storage: Supabase

## Environment variables

Use `.env.example` as baseline for local and Vercel project settings.

## Database rollout

1. Run migration `supabase/migrations/0001_initial_schema.sql`
2. Optionally run seed `supabase/seeds/001_seed.sql`
3. Create first admin user in Supabase Auth
4. Promote first user role in `profiles` to `admin`

## Security checklist

- Rotate API keys regularly
- Keep `MOLLIE_WEBHOOK_SECRET` random and private
- Enforce 2FA for admin/trainer accounts
- Review `audit_logs` and `api_access_logs`

## UI release checklist

- Validate branding against `docs/brand-guidelines.md`
- Verify CTA hierarchy (primary actions in orange)
- Verify dark-blue sections and white text contrast
- Reject releases with non-approved brand colors
- Run `npm run brand:check` before creating a release
- Ensure CI workflow `.github/workflows/quality-gate.yml` passes
