-- AI Consulting payment storage. Run once in the Supabase SQL Editor for the existing project.
-- The service-role key is used only by server-side Vercel functions. No anon/authenticated
-- policies are created, so browser clients cannot read or write these records.

create table if not exists public.aiconsulting_payment_orders (
  id uuid primary key,
  customer_name text not null,
  customer_email text not null,
  status text not null,
  currency char(3) not null default 'usd',
  amount_paid_cents integer not null default 800000 check (amount_paid_cents >= 0),
  consent_accepted_at timestamptz not null,
  consent_version text not null,
  stripe_checkout_session_id text unique,
  stripe_customer_id text,
  stripe_payment_intent_id text,
  stripe_subscription_id text unique,
  paid_at timestamptz,
  trial_ends_at timestamptz,
  subscription_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists aiconsulting_payment_orders_created_at_idx on public.aiconsulting_payment_orders (created_at desc);
create index if not exists aiconsulting_payment_orders_customer_email_created_idx on public.aiconsulting_payment_orders (customer_email, created_at desc);

create table if not exists public.aiconsulting_client_intakes (
  order_id uuid primary key references public.aiconsulting_payment_orders(id) on delete cascade,
  company_name text not null,
  job_role text,
  focus_area text not null,
  workflow_summary text not null,
  team_size_band text not null,
  current_ai_stage text not null,
  privacy_notice_accepted_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists aiconsulting_client_intakes_created_at_idx on public.aiconsulting_client_intakes (created_at desc);

create table if not exists public.aiconsulting_stripe_processed_events (
  event_id text primary key,
  event_type text not null,
  processed_at timestamptz not null default now()
);

create table if not exists public.aiconsulting_billing_catalog (
  catalog_key text primary key,
  stripe_product_id text not null,
  stripe_price_id text not null,
  created_at timestamptz not null default now()
);

alter table public.aiconsulting_payment_orders enable row level security;
alter table public.aiconsulting_client_intakes enable row level security;
alter table public.aiconsulting_stripe_processed_events enable row level security;
alter table public.aiconsulting_billing_catalog enable row level security;
revoke all on public.aiconsulting_payment_orders, public.aiconsulting_client_intakes, public.aiconsulting_stripe_processed_events, public.aiconsulting_billing_catalog from anon, authenticated;
grant all on public.aiconsulting_payment_orders, public.aiconsulting_client_intakes, public.aiconsulting_stripe_processed_events, public.aiconsulting_billing_catalog to service_role;
