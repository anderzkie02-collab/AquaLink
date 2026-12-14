# AquaLink production setup

## Stack conversion
The hosted version is Next.js 14 + Supabase Auth, PostgreSQL, Storage, and Vercel. PHP pages and MySQL queries are not run on Vercel. The original MySQL schema is represented by PostgreSQL tables in `database/supabase_schema.sql`; additional security and workflow migrations are applied to the linked Supabase project.

## Create the first administrator safely
1. Open the deployed AquaLink site and create an account using the email address that should own the administrator account.
2. Confirm the email and sign in once.
3. In Supabase Dashboard → SQL Editor, run the following statement after replacing the email with the exact administrator email:

```sql
update public.account_profiles p
set role = 'admin'
from auth.users u
where p.user_id = u.id
  and lower(u.email) = lower('YOUR_ADMIN_EMAIL');
```

4. Sign out and sign back in so the dashboard loads the new role.
5. Do not put an administrator password or Supabase service-role key in source code. Never allow public sign-up to set its own role.

The app's public registration always creates a customer profile. A vendor application is pending until an administrator approves the station. Approval changes the applicant's role to vendor.

## Existing MySQL data migration
The hosted database has been converted to PostgreSQL, but records in a MySQL database running only on a local XAMPP computer cannot be copied by Vercel automatically. To move real records:
1. Back up the local `aqualink` MySQL database in phpMyAdmin.
2. Export `customers`, `stations`, `orders`, `inquiries`, and other required tables as CSV (UTF-8). Do not import MySQL password hashes as Supabase Auth passwords; users should reset/set a Supabase Auth password.
3. Create/import Supabase Auth users first, then map each legacy customer/vendor to its new Auth UUID. Populate `customers.user_id` and `stations.user_id`; populate `orders.customer_user_id` and `orders.vendor_user_id` from those mappings.
4. Import parent rows before child rows: customers and stations, then station_documents, orders, inquiries, messages, and notifications. Use CSV import or a trusted one-off migration script. Preserve the legacy IDs only if they do not collide with generated IDs, then reset identity sequences.
5. Re-upload vendor verification files to the private `station-verification` Storage bucket and update `station_documents.storage_path` to the new object paths.
6. Verify row counts and relationships before switching users to the hosted app.

No legacy customer, vendor, or order data is copied by the source-code deployment itself. This step requires an export from the actual local MySQL database, which is not available to Vercel.

## Current hosted features
- Customer registration and sign-in through Supabase Auth.
- Customer dashboard, Bacolod-only approved station directory, Google Maps location links, delivery order placement, order tracking, pending-order cancellation, and customer support inquiries.
- Vendor station application with business permit, sanitary permit, and government ID uploads (PDF/JPG/PNG, maximum 10 MB each); private Storage; approval status; station opening toggle; price settings; vendor order status updates; admin messaging.
- Admin dashboard with station review/approval/rejection/suspension, document viewing, customer list, order view, inquiry status/replies, private seller messaging, and pricing policy settings.
- Notifications and a 24-hour price compliance workflow. A scheduled Supabase pg_cron job checks expired pending pricing notices every 15 minutes and suspends non-compliant approved stations.
- RLS policies restrict customer, vendor, and admin data access. Admin authorization is read from the protected `account_profiles` table, never from editable user metadata.

## Important operating notes
- All station registrations and public listings are restricted to Bacolod City.
- The default map coordinates in the station application are central Bacolod; vendors must replace them with their actual coordinates.
- Real-world water quality, permits, business status, and delivery availability still require human verification.
- Test the customer, vendor, and administrator workflows with separate accounts before accepting real orders.
