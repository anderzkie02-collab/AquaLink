# AquaLink (Next.js + Supabase)

Vercel-compatible conversion foundation for the AquaLink Bacolod City water station platform.

## Stack
- Next.js 14 / React / TypeScript
- Supabase Auth and PostgreSQL
- Vercel hosting

## Local setup
1. Install Node.js 20 or 22.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set the Supabase URL and publishable key.
4. Run `npm run dev`.

## Current converted functionality
- Bacolod City public station directory (approved and active stations only)
- Supabase Auth customer registration and login
- Station map-location links
- PostgreSQL-backed data access with row-level security

## Remaining conversion work
Vendor onboarding/management, full admin dashboard, order lifecycle, complaint threads, file storage, and legacy MySQL data import still need to be ported and tested. The legacy PHP files are retained in the repository history/source archive and are not executed by Vercel.


## Production conversion
The full hosted conversion uses Next.js + Supabase + Vercel. See [Production setup and migration guide](docs/PRODUCTION_SETUP.md) for administrator bootstrap, data migration from the local MySQL database, storage, and deployment notes. Public registration creates customer accounts only; station applications require administrator approval.
