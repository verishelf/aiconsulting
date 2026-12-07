import crypto from "node:crypto";
import Stripe from "stripe";

const UPFRONT_AMOUNT_CENTS = 800000;
const MONTHLY_AMOUNT_CENTS = 100000;
const TRIAL_SECONDS = 30 * 24 * 60 * 60;
const BILLING_DESCRIPTION = "Monitoring, maintenance, and optimization";
const INTAKE_FOCUS_AREAS = ["customer_support", "sales", "operations", "internal_knowledge", "other"];
const INTAKE_TEAM_SIZES = ["1-5", "6-10", "11-25", "26-50", "51+"];
const INTAKE_AI_STAGES = ["not_started", "exploring", "in_use"];
const CONSENT_VERSION = "billing-v1";

type Intake = {
  customerName: string;
  customerEmail: string;
  companyName: string;
  jobRole: string;
  focusArea: string;
  workflowSummary: string;
  teamSizeBand: string;
  currentAiStage: string;
  privacyNoticeAccepted: boolean;
  consentAccepted: boolean;
};

type Order = Record<string, any>;

let stripeClient: Stripe | undefined;
const ipAttempts = new Map<string, number[]>();

function supabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) throw new Error("Supabase server configuration is incomplete.");
  return { url, key };
}

function stripe() {
  if (stripeClient) return stripeClient;
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured.");
  stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
}

async function supabase<T = any>(table: string, query = "", init: RequestInit = {}): Promise<T> {
  const { url, key } = supabaseConfig();
  const response = await fetch(`${url}/rest/v1/${table}${query ? `?${query}` : ""}`, {
    ...init,
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${key}` }),
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (!response.ok) {
    console.error(`[supabase] ${table} request failed (${response.status}).`);
    throw new Error("Database request failed.");
  }
  if (response.status === 204) return [] as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : []) as T;
}

function query(values: Record<string, string>) {
  return new URLSearchParams(values).toString();
}

function update(table: string, filters: Record<string, string>, data: Record<string, unknown>) {
  return supabase(table, query(filters), {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ ...data, updated_at: new Date().toISOString() }),
  });
}

function safeErrorMetadata(error: unknown) {
  const value = error && typeof error === "object" ? error as Record<string, unknown> : {};
  const safe = (candidate: unknown) => typeof candidate === "string"
    ? candidate.replace(/[^A-Za-z0-9_.-]/g, "").slice(0, 80) || undefined
    : undefined;
  return {
    errorName: safe(value.name),
    stripeType: safe(value.type),
    stripeCode: safe(value.code),
    stripeStatus: typeof value.statusCode === "number" ? value.statusCode : undefined,
    stripeRequestId: safe(value.requestId),
  };
}

function limitedByIp(ip: string) {
  const now = Date.now();
  const cutoff = now - 60 * 60 * 1000;
  for (const [address, times] of ipAttempts) {
    const recent = times.filter((time) => time > cutoff);
    if (recent.length) ipAttempts.set(address, recent);
    else ipAttempts.delete(address);
  }
  const recent = (ipAttempts.get(ip || "unknown") || []).filter((time) => time > cutoff);
  if (recent.length >= 12) {
    ipAttempts.set(ip || "unknown", recent);
    return true;
  }
  recent.push(now);
  ipAttempts.set(ip || "unknown", recent);
  return false;
}

function validateIntake(raw: unknown): { intake?: Intake; error?: string } {
  const body = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  const name = typeof body.customerName === "string" ? body.customerName.trim() : "";
  const email = typeof body.customerEmail === "string" ? body.customerEmail.trim().toLowerCase() : "";
  const company = typeof body.companyName === "string" ? body.companyName.trim() : "";
  const role = typeof body.jobRole === "string" ? body.jobRole.trim() : "";
  const workflow = typeof body.workflowSummary === "string" ? body.workflowSummary.trim() : "";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    !name || name.length > 200 || !emailPattern.test(email) || email.length > 320 ||
    !company || company.length > 200 || role.length > 120 ||
    typeof body.focusArea !== "string" || !INTAKE_FOCUS_AREAS.includes(body.focusArea) ||
    workflow.length < 20 || workflow.length > 1200 ||
    typeof body.teamSizeBand !== "string" || !INTAKE_TEAM_SIZES.includes(body.teamSizeBand) ||
    typeof body.currentAiStage !== "string" || !INTAKE_AI_STAGES.includes(body.currentAiStage) ||
    body.privacyNoticeAccepted !== true || body.consentAccepted !== true
  ) return { error: "Complete each project question and accept the privacy notice and billing terms to continue." };
  return { intake: {
    customerName: name,
    customerEmail: email,
    companyName: company,
    jobRole: role,
    focusArea: body.focusArea,
    workflowSummary: workflow,
    teamSizeBand: body.teamSizeBand,
    currentAiStage: body.currentAiStage,
    privacyNoticeAccepted: true,
    consentAccepted: true,
  } };
}

export async function createCheckout(request: Request) {
  let body: unknown;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > 16 * 1024) return Response.json({ error: "Request is too large." }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const validated = validateIntake(body);
  if (!validated.intake) return Response.json({ error: validated.error }, { status: 400 });
  const intake = validated.intake;

  let origin: string;
  try {
    const parsed = new URL(request.headers.get("origin") || "");
    const requestHost = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").split(",")[0].trim();
    const localHttp = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(parsed.hostname);
    if (parsed.host !== requestHost || (parsed.protocol !== "https:" && !(localHttp && parsed.protocol === "http:"))) throw new Error();
    origin = parsed.origin;
  } catch {
    return Response.json({ error: "Checkout must start from the secure consulting website." }, { status: 400 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limitedByIp(ip)) return Response.json({ error: "Too many checkout attempts from this network. Please wait before trying again." }, { status: 429 });

  let orderId: string | undefined;
  let failureStage = "database_intake";
  try {
    const recentSince = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recent = await supabase<Order[]>("aiconsulting_payment_orders", query({
      select: "id",
      customer_email: `eq.${intake.customerEmail}`,
      created_at: `gte.${recentSince}`,
    }));
    if (recent.length >= 3) return Response.json({ error: "Too many checkout attempts for this email. Please wait before trying again." }, { status: 429 });

    orderId = crypto.randomUUID();
    const now = new Date().toISOString();
    await supabase("aiconsulting_payment_orders", "", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id: orderId, customer_name: intake.customerName, customer_email: intake.customerEmail,
        status: "pending_checkout", amount_paid_cents: UPFRONT_AMOUNT_CENTS,
        consent_accepted_at: now, consent_version: CONSENT_VERSION,
      }),
    });
    try {
      await supabase("aiconsulting_client_intakes", "", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          order_id: orderId, company_name: intake.companyName, job_role: intake.jobRole || null,
          focus_area: intake.focusArea, workflow_summary: intake.workflowSummary,
          team_size_band: intake.teamSizeBand, current_ai_stage: intake.currentAiStage,
          privacy_notice_accepted_at: now,
        }),
      });
    } catch (error) {
      await supabase("aiconsulting_payment_orders", query({ id: `eq.${orderId}` }), { method: "DELETE" }).catch(() => undefined);
      throw error;
    }

    failureStage = "stripe_checkout_session";
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_creation: "always",
      customer_email: intake.customerEmail,
      client_reference_id: orderId,
      allow_promotion_codes: false,
      metadata: { order_id: orderId, customer_email: intake.customerEmail, customer_name: intake.customerName },
      payment_intent_data: { setup_future_usage: "off_session", metadata: { order_id: orderId } },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: "usd", unit_amount: UPFRONT_AMOUNT_CENTS,
          product_data: {
            name: "AI business integration engagement",
            description: "Integration of three selected AI platforms across three to four agreed projects.",
          },
        },
      }],
      success_url: `${origin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled/`,
    });
    failureStage = "store_checkout_session";
    await update("aiconsulting_payment_orders", { id: `eq.${orderId}` }, { stripe_checkout_session_id: session.id });
    return Response.json({ url: session.url });
  } catch (error) {
    if (orderId) await update("aiconsulting_payment_orders", { id: `eq.${orderId}` }, { status: "checkout_creation_failed" }).catch(() => undefined);
    const reference = crypto.randomUUID().slice(0, 8);
    console.error("[checkout] Initialization failed.", JSON.stringify({ reference, stage: failureStage, ...safeErrorMetadata(error) }));
    return Response.json({
      error: "Secure checkout is temporarily unavailable. Please try again or contact us.",
      reference,
    }, { status: 502 });
  }
}

async function monthlyPriceId() {
  const catalog = await supabase<Order[]>("aiconsulting_billing_catalog", query({ select: "stripe_price_id", catalog_key: "eq.monthly-monitoring-v1", limit: "1" }));
  if (catalog[0]?.stripe_price_id) return String(catalog[0].stripe_price_id);
  const client = stripe();
  const product = await client.products.create({
    name: "AI integration monitoring, maintenance, and optimization",
    description: "Monthly support for the AI platforms and projects in the agreed engagement.",
    metadata: { catalog_key: "monthly-monitoring-v1" },
  }, { idempotencyKey: "aiconsulting-monthly-product-v1" });
  const price = await client.prices.create({
    product: product.id, currency: "usd", unit_amount: MONTHLY_AMOUNT_CENTS,
    recurring: { interval: "month" }, nickname: BILLING_DESCRIPTION,
    metadata: { catalog_key: "monthly-monitoring-v1" },
  }, { idempotencyKey: "aiconsulting-monthly-price-v1" });
  await supabase("aiconsulting_billing_catalog", "", {
    method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ catalog_key: "monthly-monitoring-v1", stripe_product_id: product.id, stripe_price_id: price.id }),
  });
  const stored = await supabase<Order[]>("aiconsulting_billing_catalog", query({ select: "stripe_price_id", catalog_key: "eq.monthly-monitoring-v1", limit: "1" }));
  return String(stored[0]?.stripe_price_id || price.id);
}

async function fulfillPaidOrder(orderId: string | null, paymentIntentId: string | null, customerId: string | null, eventCreated: number) {
  if (!orderId || !paymentIntentId) return;
  const found = await supabase<Order[]>("aiconsulting_payment_orders", query({ select: "*", id: `eq.${orderId}`, limit: "1" }));
  const order = found[0];
  if (!order) return;
  const client = stripe();
  const intent = await client.paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge"] });
  if (intent.status !== "succeeded") return;
  const intentCustomerId = typeof intent.customer === "string" ? intent.customer : intent.customer?.id;
  if (intent.amount_received !== UPFRONT_AMOUNT_CENTS || intent.currency !== "usd") {
    const latest = intent.latest_charge;
    const charge = typeof latest === "string" ? await client.charges.retrieve(latest) : latest;
    await update("aiconsulting_payment_orders", { id: `eq.${orderId}` }, {
      status: "payment_amount_mismatch", currency: intent.currency || "usd",
      amount_paid_cents: intent.amount_received || 0, stripe_customer_id: customerId || intentCustomerId || null,
      stripe_payment_intent_id: paymentIntentId,
      paid_at: new Date((charge?.created || eventCreated || Date.now() / 1000) * 1000).toISOString(),
    });
    return;
  }
  const stripeCustomerId = customerId || intentCustomerId;
  const paymentMethodId = typeof intent.payment_method === "string" ? intent.payment_method : intent.payment_method?.id;
  if (!stripeCustomerId || !paymentMethodId) throw new Error("Payment lacks a reusable customer payment method.");
  const latest = intent.latest_charge;
  const charge = typeof latest === "string" ? await client.charges.retrieve(latest) : latest;
  const paidAt = charge?.created ? new Date(charge.created * 1000) : new Date(eventCreated * 1000);
  const trialEndsAt = new Date(paidAt.getTime() + TRIAL_SECONDS * 1000);
  await client.customers.update(stripeCustomerId, { invoice_settings: { default_payment_method: paymentMethodId } });
  const priceId = await monthlyPriceId();
  const subscription = order.stripe_subscription_id
    ? await client.subscriptions.retrieve(order.stripe_subscription_id)
    : await client.subscriptions.create({
      customer: stripeCustomerId, items: [{ price: priceId }], default_payment_method: paymentMethodId,
      trial_end: Math.floor(trialEndsAt.getTime() / 1000),
      trial_settings: { end_behavior: { missing_payment_method: "cancel" } },
      metadata: { order_id: orderId, customer_email: order.customer_email }, description: BILLING_DESCRIPTION,
    }, { idempotencyKey: `aiconsulting-order-${orderId}-monthly-subscription-v1` });
  await update("aiconsulting_payment_orders", { id: `eq.${orderId}` }, {
    status: subscription.status === "trialing" ? "subscription_trialing" : "paid",
    currency: intent.currency || "usd", amount_paid_cents: intent.amount_received || UPFRONT_AMOUNT_CENTS,
    stripe_customer_id: stripeCustomerId, stripe_payment_intent_id: paymentIntentId,
    stripe_subscription_id: subscription.id, paid_at: paidAt.toISOString(),
    trial_ends_at: trialEndsAt.toISOString(), subscription_status: subscription.status,
  });
}

export async function receiveStripeWebhook(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return new Response("Invalid webhook request.", { status: 400 });
  let event: Stripe.Event;
  try {
    const body = Buffer.from(await request.arrayBuffer());
    event = stripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return new Response("Invalid webhook signature.", { status: 400 });
  }
  try {
    await processStripeEvent(event);
    return Response.json({ received: true });
  } catch {
    console.error("[stripe webhook] Processing failed; Stripe may retry the event.");
    return new Response("Webhook processing failed.", { status: 500 });
  }
}

async function processStripeEvent(event: Stripe.Event) {
  const alreadySeen = await supabase<Order[]>("aiconsulting_stripe_processed_events", query({ select: "event_id", event_id: `eq.${event.id}`, limit: "1" }));
  if (alreadySeen.length) return;
  const object = event.data.object as any;
  const orderId = object?.metadata?.order_id || object?.client_reference_id || null;
  if (event.type === "checkout.session.completed") {
    if (object?.payment_status === "paid") {
      const pi = typeof object.payment_intent === "string" ? object.payment_intent : object.payment_intent?.id;
      const customer = typeof object.customer === "string" ? object.customer : object.customer?.id;
      await fulfillPaidOrder(orderId, pi || null, customer || null, event.created);
    }
  } else if (event.type === "payment_intent.succeeded") {
    const customer = typeof object.customer === "string" ? object.customer : object.customer?.id;
    await fulfillPaidOrder(orderId, object.id || null, customer || null, event.created);
  } else if (event.type === "payment_intent.payment_failed") {
    if (orderId) await update("aiconsulting_payment_orders", { id: `eq.${orderId}`, stripe_subscription_id: "is.null" }, { status: "payment_failed" });
  } else if (["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) {
    if (orderId && object?.id) {
      const status = event.type === "customer.subscription.deleted" ? "canceled" : object.status;
      await update("aiconsulting_payment_orders", { id: `eq.${orderId}` }, {
        stripe_subscription_id: object.id, subscription_status: status,
        status: status === "trialing" ? "subscription_trialing" : `subscription_${status}`,
        trial_ends_at: object.trial_end ? new Date(object.trial_end * 1000).toISOString() : null,
      });
    }
  }
  await supabase("aiconsulting_stripe_processed_events", "", {
    method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
    body: JSON.stringify({ event_id: event.id, event_type: event.type }),
  });
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char as "&"]);
}
function formatDate(value: unknown) {
  const date = value ? new Date(String(value)) : null;
  return !date || Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}
function formatMoney(cents: unknown, currency = "usd") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: String(currency || "usd").toUpperCase() }).format(Number(cents || 0) / 100);
}
function authorized(request: Request) {
  const expected = process.env.ORDERS_ADMIN_PASSWORD;
  const header = request.headers.get("authorization") || "";
  if (!expected || !header.startsWith("Basic ")) return false;
  try {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator < 0 || decoded.slice(0, separator) !== "admin") return false;
    const a = Buffer.from(decoded.slice(separator + 1));
    const b = Buffer.from(expected);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch { return false; }
}

export async function ordersResponse(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache", Expires: "0", "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Content-Type": "text/html; charset=utf-8",
  };
  if (!process.env.ORDERS_ADMIN_PASSWORD) return new Response("<h1>Orders unavailable</h1><p>Administrator access has not been configured.</p>", { status: 503, headers });
  if (!authorized(request)) return new Response("<h1>Authentication required</h1>", { status: 401, headers: { ...headers, "WWW-Authenticate": 'Basic realm="AI Consulting orders", charset="UTF-8"' } });
  try {
    const [orders, intakes] = await Promise.all([
      supabase<Order[]>("aiconsulting_payment_orders", query({ select: "*", order: "created_at.desc", limit: "500" })),
      supabase<Order[]>("aiconsulting_client_intakes", query({ select: "*" })),
    ]);
    const intakeByOrder = new Map(intakes.map((intake) => [intake.order_id, intake]));
    const rows = orders.map((order) => {
      const intake = intakeByOrder.get(order.id) || {};
      return `<tr><td>${escapeHtml(formatDate(order.paid_at || order.created_at))}</td><td><strong>${escapeHtml(order.customer_name)}</strong><br><span>${escapeHtml(order.customer_email)}</span></td><td>${escapeHtml(formatMoney(order.amount_paid_cents, order.currency))}</td><td>${escapeHtml(String(order.status || "").replaceAll("_", " "))}<br><small>${escapeHtml(order.subscription_status || "")}</small></td><td>${escapeHtml(formatDate(order.trial_ends_at))}</td><td>${escapeHtml(order.stripe_subscription_id || "—")}</td><td><strong>${escapeHtml(intake.company_name || "—")}</strong>${intake.job_role ? `<br><small>${escapeHtml(intake.job_role)}</small>` : ""}<br><small>${escapeHtml(intake.focus_area || "No intake")} · ${escapeHtml(intake.team_size_band || "—")} people · AI ${escapeHtml(intake.current_ai_stage || "—")}</small>${intake.workflow_summary ? `<p>${escapeHtml(intake.workflow_summary)}</p>` : ""}</td></tr>`;
    }).join("");
    const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order history · AI Consulting</title><style>body{margin:0;background:#f2f1ec;color:#131719;font:14px/1.5 system-ui,sans-serif}main{max-width:1400px;margin:48px auto;padding:0 24px}h1{font-size:32px}.table-wrap{overflow:auto;background:#fff;border:1px solid #d7d8d1}table{width:100%;border-collapse:collapse;min-width:1100px}th,td{text-align:left;padding:14px 16px;border-bottom:1px solid #e2e3dc;vertical-align:top}th{font:11px ui-monospace,monospace;text-transform:uppercase}.intake{max-width:360px;white-space:pre-wrap;font-size:12px}</style><main><h1>Order history</h1><p>Completed $8,000 payments and their $1,000/month monitoring subscriptions. First monthly charge is scheduled 30 days after payment. Intake details are private and administrator-only.</p><div class="table-wrap">${rows ? `<table><thead><tr><th>Payment date</th><th>Customer</th><th>Paid</th><th>Status</th><th>First monthly charge</th><th>Subscription ID</th><th>Project intake</th></tr></thead><tbody>${rows}</tbody></table>` : "<p>No orders yet.</p>"}</div></main></html>`;
    return new Response(html, { status: 200, headers });
  } catch {
    return new Response("<h1>Unable to load orders</h1>", { status: 500, headers });
  }
}
