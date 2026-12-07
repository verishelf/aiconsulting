# AI Consulting

A responsive Next.js site for a focused business AI integration engagement: **$8,000 upfront**, followed by **$1,000 per month starting 30 days after payment** for monitoring, maintenance, and optimization. The scoped engagement covers three selected AI platforms and three to four agreed projects; the ten-client figure is a business target, not a public availability limit.

## Development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

The development front door runs Express on port 3000 for the legacy API routes and proxies public pages to Next.js dev on port 3001. `pnpm build` creates the server-capable Next.js production build; `pnpm start` runs it.

## Payments

Vercel runs Next.js route handlers for checkout, Stripe webhooks, health, and protected order history; it does not run the Express custom server. Checkout creates a one-time Stripe session for $8,000 and collects a payment method for future off-session charges. Only a signed Stripe event confirming payment creates the $1,000/month subscription, with its first invoice scheduled 30 days after payment. Vercel stores private order/intake records, the billing catalog, and processed event IDs in Supabase, using the dedicated schema in `supabase/schema.sql`. The SQL must be applied once in the intended Supabase project. Anonymous and authenticated browser roles receive no access; only the server-side Supabase secret/service-role key is used.

For Vercel Production, configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (the signing secret for `https://aiconsulting-lac.vercel.app/api/stripe/webhook/`), `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`, and either the new `SUPABASE_SECRET_KEY` (`sb_secret_...`, sent only in the `apikey` header) or the legacy `SUPABASE_SERVICE_ROLE_KEY` JWT (sent in both `apikey` and `Authorization`). Also configure `ORDERS_ADMIN_PASSWORD`. A Stripe restricted key (`rk_live_...`) is supported, but it must have **Checkout Sessions: Write** (`checkout_session_write`) for `POST /v1/checkout/sessions`; later payment fulfillment also requires the relevant Customer, PaymentIntent, Charge, and Subscription permissions, plus Product and Price write permissions if the monthly billing catalog has not been seeded. See Stripe's [restricted-key documentation](https://docs.stripe.com/keys/restricted-api-keys) and [permission reference](https://docs.stripe.com/keys/permissions-reference). Keep sensitive values in Vercel environment variables, never in source code. Redeploy after changing environment variables. The protected `/orders` page uses HTTP Basic authentication with username `admin` and the configured administrator password.

## Before launch

- Claim the Stripe sandbox in the project’s Integrations settings, test the flow there, and configure live Stripe keys using that settings page before publishing.
- Replace the placeholder contact address `hello@aiconsulting.com` in `app/page.tsx` with the business’s verified email.
- Review the billing consent and cancellation language with the business’s legal and billing requirements.
- Add the final public site origin before configuring a canonical URL.
