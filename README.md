# Manyam Opticals & Watch Centre

Full-stack Next.js App Router MVP for one integrated retail, optical clinic and repair-management platform.

## Features

- Mobile-first storefront for gadgets, watches, clocks, sunglasses and optical products.
- Product variants for storage, colour and other attributes.
- Optical prescription collection by manual entry, private upload path, provide-later or eye-test appointment.
- LocalStorage cart with server-side checkout revalidation.
- Checkout methods: pay in store, cash on delivery and order enquiry/request.
- Public repair tracking with tracking code plus phone verification.
- Eye-test appointment booking with database-level overbooking protection.
- Protected admin area for products, orders, repairs and appointments.
- Light/dark mode, accessible controls, loading/error/empty states and SEO routes.

## Stack

- Next.js `16.2.9` App Router
- React `19.2.7`
- TypeScript strict mode
- Tailwind CSS `4.3.1`
- Supabase PostgreSQL, Auth and Storage
- `@supabase/supabase-js`, `@supabase/ssr`
- Zod, Lucide React, next-themes, Vitest

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Fill `.env.local` with Supabase credentials before starting the app. The runtime repositories read and write Supabase data directly.

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_BUSINESS_ADDRESS=
NEXT_PUBLIC_BUSINESS_PHONE=
NEXT_PUBLIC_BUSINESS_EMAIL=
NEXT_PUBLIC_BUSINESS_WHATSAPP=
NEXT_PUBLIC_BUSINESS_OPENING_HOURS=
```

Do not expose `SUPABASE_SERVICE_ROLE_KEY` to browser code. It is only used from server-only repository paths.

## Supabase Setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill the public URL, anon key and service-role key.
3. Apply migrations in order:

```bash
supabase db push
```

Or run each SQL file from `supabase/migrations/` in order.

4. Seed local data:

```bash
supabase db reset
```

Or run `supabase/seed.sql` after migrations.

5. Storage buckets are created/documented in `supabase/migrations/0007_storage.sql`:

- `product-images`: public read, staff/admin write.
- `prescriptions`: private, staff/admin read, signed URLs for temporary access.

## Admin Users

Users start as `customer` through the auth trigger. Promote staff/admin only from trusted SQL or service-role code:

```sql
update public.profiles
set role = 'admin'
where id = '<auth-user-uuid>';
```

RLS policies prevent public clients from assigning staff/admin roles.

Repository functions live in `lib/repositories/*`. Pages and components call domain functions such as `getProducts`, `createOrder`, `trackRepair` and `bookAppointment`; raw Supabase queries stay out of UI components.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

## Security Notes

- Product prices are PostgreSQL `numeric` and TypeScript decimal strings.
- Checkout recalculates totals server-side and preserves order item price/name snapshots.
- Repair public tracking never exposes internal IDs, phone numbers, serial numbers or internal notes.
- Appointment records are not publicly readable.
- Prescription records and files are private.
- Guest order and appointment creation should go through validated server code/RPCs.
- The service-role client is isolated in `lib/supabase/admin.ts` with `server-only`.

## Deferred Features

- Online payment gateway integration such as Razorpay.
- Real production product photography and confirmed business contact details.
- Fully wired live admin create/edit/upload mutations in the UI.
- Production email/SMS notifications.
- Full Supabase Storage upload flow for prescription images from guests.
