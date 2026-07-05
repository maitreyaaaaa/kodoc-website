# Kodoc Deployment Checklist

## Preflight

- Commit or checkpoint all local changes before deploy.
- Confirm preview uses staging Supabase and production uses production Supabase.
- Run `npm ci`.
- Run `npm run ci`.
- Confirm `.env.local` and Supabase function env values are not committed.

## Supabase

- Apply migrations in order from `supabase/migrations`.
- Deploy Edge Functions:
  - `admin-users`
  - `public-booking`
  - `documents`
  - `generate-document`
- Set function secrets:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- Verify `public-booking` is deployed with JWT verification disabled.
- Verify private functions require a bearer token.

## CRM on Vercel

- Set production env:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Deploy the Vite CRM from the repo root.
- Smoke test:
  - auth screen
  - pending approval screen
  - admin dashboard
  - Settings user assignment
  - Patients document panel

## Clinic Website on Vercel

- Deploy `apps/clinic-web`.
- Set env:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_CLINIC_ID`
- Smoke test:
  - homepage
  - doctors
  - services
  - booking slot lookup
  - booking creation

## Rollback

- CRM rollback: redeploy the previous Vercel deployment.
- Clinic website rollback: redeploy the previous clinic website deployment.
- Supabase rollback: stop new deploys, restore backup if migration caused data corruption, otherwise ship a forward migration.
- Edge Function rollback: redeploy the previous function bundle.

