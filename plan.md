# Vercel Stripe checkout repair plan

## Approach

Keep the existing Next.js pages and client-side intake form, but stop building a static export so Vercel can deploy Node.js route handlers. Add Next route handlers for checkout, Stripe webhooks, the health check, and protected `/orders`. Keep the existing Express server code as a legacy adapter, while the new shared payment module implements the same $8,000 one-time Checkout flow and creates the $1,000 monthly subscription only after a Stripe-verified payment; the first recurring invoice is scheduled 30 days after the confirmed payment.

Use the previously selected Supabase project for durable server-side storage. Keep project answers out of Stripe; create separate private order/intake/event/catalog tables, deny anon/authenticated access, and use only a server-side Supabase service-role key in Vercel. Preserve the existing user consent and authenticated order-history behavior. Store the one-time SQL schema in `supabase/schema.sql` for controlled setup.

## Project structure

- `app/api/checkout/route.ts` — validated serverless Checkout creation.
- `app/api/stripe/webhook/route.ts` — exact-byte signature verification and event processing.
- `app/orders/route.ts` — administrator-only payment and intake history.
- `app/_app/health/route.ts` — deployment health endpoint.
- `lib/server/payments.ts` — Stripe, Supabase REST, validation, billing, idempotency, and HTML escaping.
- `supabase/schema.sql` — isolated database tables and access controls.
- `server/index.mjs` — retained for compatibility with the existing Express runtime.

## Configuration constraints

Vercel currently has only `STRIPE_SECRET_KEY`. Production also needs `SUPABASE_URL` (or `NEXT_PUBLIC_SUPABASE_URL`), `SUPABASE_SERVICE_ROLE_KEY`, and an endpoint-specific `STRIPE_WEBHOOK_SECRET`; protected order history additionally needs `ORDERS_ADMIN_PASSWORD`. The SQL schema must be applied to the intended Supabase project. Never put service-role keys in client bundles, logs, code, or chat. No live payment should be tested with a real card as part of validation.
