# AI Consulting

A responsive Next.js site for a focused business AI integration engagement: **$8,000 upfront**, followed by **$1,000 per month starting 30 days after payment** for monitoring, maintenance, and optimization. The scoped engagement covers three selected AI platforms and three to four agreed projects; the ten-client figure is a business target, not a public availability limit.

## Development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

The development front door runs Express on port 3000 for API, webhook, admin history, and health routes; public pages proxy to Next.js dev on port 3001. Check types with `pnpm typecheck` and create a static export with `pnpm build`.

## Payments

The server creates a one-time Stripe Checkout session for the fixed $8,000 fee and collects a payment method for future off-session charges. After a signed Stripe event confirms payment, the webhook creates a $1,000/month subscription with its first invoice scheduled 30 days after the recorded payment time. Event IDs and order/subscription records are persisted in the managed MySQL database. The protected `/orders` page uses HTTP Basic authentication with the `ORDERS_ADMIN_PASSWORD` project secret.

## Before launch

- Claim the Stripe sandbox in the project’s Integrations settings, test the flow there, and configure live Stripe keys using that settings page before publishing.
- Replace the placeholder contact address `hello@aiconsulting.com` in `app/page.tsx` with the business’s verified email.
- Review the billing consent and cancellation language with the business’s legal and billing requirements.
- Add the final public site origin before configuring a canonical URL.
