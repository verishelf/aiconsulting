import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import mysql from "mysql2/promise";
import Stripe from "stripe";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "out");
const PORT = Number(process.env.PORT || 3000);
const IS_DEV_PROXY = process.env.DEV_PROXY === "1";
const NEXT_DEV_PORT = Number(process.env.NEXT_DEV_PORT || 3001);
const MONTHLY_AMOUNT_CENTS = 100000;
const UPFRONT_AMOUNT_CENTS = 800000;
const TRIAL_SECONDS = 30 * 24 * 60 * 60;
const BILLING_DESCRIPTION = "Monitoring, maintenance, and optimization";
const INTAKE_FOCUS_AREAS = ["customer_support", "sales", "operations", "internal_knowledge", "other"];
const INTAKE_TEAM_SIZES = ["1-5", "6-10", "11-25", "26-50", "51+"];
const INTAKE_AI_STAGES = ["not_started", "exploring", "in_use"];

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

let pool;
let stripe;
let schemaReady = false;
const checkoutIpAttempts = new Map();
let nextCheckoutIpCleanup = 0;

function getPool() {
  if (pool) return pool;
  if (!process.env.DATABASE_URL) throw new Error("Managed database is not configured.");
  pool = mysql.createPool({
    uri: process.env.DATABASE_URL,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: 240_000,
    timezone: "Z",
    waitForConnections: true,
  });
  return pool;
}

function getStripe() {
  if (stripe) return stripe;
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured.");
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripe;
}

async function migrate() {
  const db = getPool();
  await db.query(`CREATE TABLE IF NOT EXISTS payment_orders (
    id CHAR(36) NOT NULL PRIMARY KEY,
    customer_name VARCHAR(200) NOT NULL,
    customer_email VARCHAR(320) NOT NULL,
    status VARCHAR(40) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'usd',
    amount_paid_cents INT UNSIGNED NOT NULL DEFAULT 800000,
    consent_accepted_at DATETIME NOT NULL,
    consent_version VARCHAR(40) NOT NULL,
    stripe_checkout_session_id VARCHAR(255) NULL UNIQUE,
    stripe_customer_id VARCHAR(255) NULL,
    stripe_payment_intent_id VARCHAR(255) NULL,
    stripe_subscription_id VARCHAR(255) NULL UNIQUE,
    paid_at DATETIME NULL,
    trial_ends_at DATETIME NULL,
    subscription_status VARCHAR(40) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX payment_orders_created_at (created_at),
    INDEX payment_orders_email (customer_email)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS stripe_processed_events (
    event_id VARCHAR(255) NOT NULL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS billing_catalog (
    catalog_key VARCHAR(80) NOT NULL PRIMARY KEY,
    stripe_product_id VARCHAR(255) NOT NULL,
    stripe_price_id VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  await db.query(`CREATE TABLE IF NOT EXISTS client_intakes (
    order_id CHAR(36) NOT NULL PRIMARY KEY,
    company_name VARCHAR(200) NOT NULL,
    job_role VARCHAR(120) NULL,
    focus_area VARCHAR(40) NOT NULL,
    workflow_summary VARCHAR(1200) NOT NULL,
    team_size_band VARCHAR(20) NOT NULL,
    current_ai_stage VARCHAR(24) NOT NULL,
    privacy_notice_accepted_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX client_intakes_created_at (created_at),
    CONSTRAINT fk_client_intakes_order FOREIGN KEY (order_id) REFERENCES payment_orders(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  const [[intakeForeignKey]] = await db.query(
    `SELECT CONSTRAINT_NAME FROM information_schema.REFERENTIAL_CONSTRAINTS
     WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ?`,
    ["client_intakes", "fk_client_intakes_order"],
  );
  if (!intakeForeignKey) {
    await db.query(
      "ALTER TABLE client_intakes ADD CONSTRAINT fk_client_intakes_order FOREIGN KEY (order_id) REFERENCES payment_orders(id) ON DELETE CASCADE",
    );
  }
  schemaReady = true;
}

function isCheckoutIpRateLimited(ip) {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const cutoff = now - windowMs;
  if (now >= nextCheckoutIpCleanup) {
    for (const [address, timestamps] of checkoutIpAttempts) {
      const recent = timestamps.filter((timestamp) => timestamp > cutoff);
      if (recent.length) checkoutIpAttempts.set(address, recent);
      else checkoutIpAttempts.delete(address);
    }
    nextCheckoutIpCleanup = now + 5 * 60 * 1000;
  }
  const key = typeof ip === "string" && ip ? ip : "unknown";
  const attempts = (checkoutIpAttempts.get(key) || []).filter((timestamp) => timestamp > cutoff);
  if (attempts.length >= 12) {
    checkoutIpAttempts.set(key, attempts);
    return true;
  }
  attempts.push(now);
  checkoutIpAttempts.set(key, attempts);
  return false;
}

function dateToSql(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
}

async function getMonthlyPriceId() {
  const db = getPool();
  const [[existing]] = await db.query(
    "SELECT stripe_price_id FROM billing_catalog WHERE catalog_key = ? LIMIT 1",
    ["monthly-monitoring-v1"],
  );
  if (existing?.stripe_price_id) return existing.stripe_price_id;

  const connection = await db.getConnection();
  const lockName = "aiconsulting-monthly-price-v1";
  try {
    const [lockRows] = await connection.query("SELECT GET_LOCK(?, 20) AS acquired", [lockName]);
    if (Number(lockRows[0]?.acquired) !== 1) throw new Error("Could not acquire billing catalog lock.");
    const [rows] = await connection.query(
      "SELECT stripe_price_id FROM billing_catalog WHERE catalog_key = ? LIMIT 1",
      ["monthly-monitoring-v1"],
    );
    if (rows[0]?.stripe_price_id) return rows[0].stripe_price_id;

    const client = getStripe();
    const product = await client.products.create(
      {
        name: "AI integration monitoring, maintenance, and optimization",
        description: "Monthly support for the AI platforms and projects in the agreed engagement.",
        metadata: { catalog_key: "monthly-monitoring-v1" },
      },
      { idempotencyKey: "aiconsulting-monthly-product-v1" },
    );
    const price = await client.prices.create(
      {
        product: product.id,
        currency: "usd",
        unit_amount: MONTHLY_AMOUNT_CENTS,
        recurring: { interval: "month" },
        nickname: "Monthly monitoring, maintenance, and optimization",
        metadata: { catalog_key: "monthly-monitoring-v1" },
      },
      { idempotencyKey: "aiconsulting-monthly-price-v1" },
    );
    await connection.execute(
      "INSERT INTO billing_catalog (catalog_key, stripe_product_id, stripe_price_id) VALUES (?, ?, ?)",
      ["monthly-monitoring-v1", product.id, price.id],
    );
    return price.id;
  } finally {
    try {
      await connection.query("SELECT RELEASE_LOCK(?)", [lockName]);
    } catch {}
    connection.release();
  }
}

async function fulfillPaidOrder({ orderId, paymentIntentId, customerId, eventCreated }) {
  if (!orderId || !paymentIntentId) return;
  const db = getPool();
  const [rows] = await db.execute("SELECT * FROM payment_orders WHERE id = ? LIMIT 1", [orderId]);
  const order = rows[0];
  if (!order) return;

  const client = getStripe();
  const intent = await client.paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge"] });
  if (intent.status !== "succeeded") return;
  if (intent.amount_received !== UPFRONT_AMOUNT_CENTS || intent.currency !== "usd") {
    const mismatchedCharge = intent.latest_charge;
    const charge = typeof mismatchedCharge === "string"
      ? await client.charges.retrieve(mismatchedCharge)
      : mismatchedCharge;
    const actualCustomerId = customerId || (typeof intent.customer === "string" ? intent.customer : intent.customer?.id);
    await db.execute(
      `UPDATE payment_orders SET status = 'payment_amount_mismatch', currency = ?,
       amount_paid_cents = ?, stripe_customer_id = ?, stripe_payment_intent_id = ?, paid_at = ?
       WHERE id = ?`,
      [intent.currency || "usd", intent.amount_received || 0, actualCustomerId || null,
        paymentIntentId, dateToSql(new Date((charge?.created || eventCreated || Date.now() / 1000) * 1000)), orderId],
    );
    return;
  }
  const stripeCustomerId =
    customerId || (typeof intent.customer === "string" ? intent.customer : intent.customer?.id);
  const paymentMethodId =
    typeof intent.payment_method === "string" ? intent.payment_method : intent.payment_method?.id;
  if (!stripeCustomerId || !paymentMethodId) {
    throw new Error("Completed payment is missing a reusable customer payment method.");
  }

  const latestCharge = intent.latest_charge;
  const charge =
    typeof latestCharge === "string"
      ? await client.charges.retrieve(latestCharge)
      : latestCharge;
  const paidAt = charge?.created
    ? new Date(charge.created * 1000)
    : new Date(Number(eventCreated || Math.floor(Date.now() / 1000)) * 1000);
  const trialEndsAt = new Date(paidAt.getTime() + TRIAL_SECONDS * 1000);

  await client.customers.update(stripeCustomerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });
  const priceId = await getMonthlyPriceId();
  const subscription = order.stripe_subscription_id
    ? await client.subscriptions.retrieve(order.stripe_subscription_id)
    : await client.subscriptions.create({
      customer: stripeCustomerId,
      items: [{ price: priceId }],
      default_payment_method: paymentMethodId,
      trial_end: Math.floor(trialEndsAt.getTime() / 1000),
      trial_settings: { end_behavior: { missing_payment_method: "cancel" } },
      metadata: { order_id: orderId, customer_email: order.customer_email },
      description: BILLING_DESCRIPTION,
    }, { idempotencyKey: `aiconsulting-order-${orderId}-monthly-subscription-v1` });

  await db.execute(
    `UPDATE payment_orders
     SET status = ?, currency = ?, amount_paid_cents = ?, stripe_customer_id = ?,
         stripe_payment_intent_id = ?, stripe_subscription_id = ?, paid_at = ?,
         trial_ends_at = ?, subscription_status = ?
     WHERE id = ?`,
    [
      subscription.status === "trialing" ? "subscription_trialing" : "paid",
      intent.currency || "usd",
      intent.amount_received || UPFRONT_AMOUNT_CENTS,
      stripeCustomerId,
      paymentIntentId,
      subscription.id,
      dateToSql(paidAt),
      dateToSql(trialEndsAt),
      subscription.status,
      orderId,
    ],
  );
}

function orderIdFromEvent(event) {
  const object = event.data?.object;
  return (
    object?.metadata?.order_id ||
    object?.client_reference_id ||
    null
  );
}

async function processStripeEvent(event) {
  const db = getPool();
  const [[seen]] = await db.query(
    "SELECT event_id FROM stripe_processed_events WHERE event_id = ? LIMIT 1",
    [event.id],
  );
  if (seen) return;

  const object = event.data?.object;
  const orderId = orderIdFromEvent(event);
  if (event.type === "checkout.session.completed") {
    if (object?.payment_status === "paid") {
      const paymentIntentId =
        typeof object.payment_intent === "string" ? object.payment_intent : object.payment_intent?.id;
      const customerId = typeof object.customer === "string" ? object.customer : object.customer?.id;
      await fulfillPaidOrder({ orderId, paymentIntentId, customerId, eventCreated: event.created });
    }
  } else if (event.type === "payment_intent.succeeded") {
    const paymentIntentId = object?.id;
    const customerId = typeof object?.customer === "string" ? object.customer : object?.customer?.id;
    await fulfillPaidOrder({ orderId, paymentIntentId, customerId, eventCreated: event.created });
  } else if (event.type === "payment_intent.payment_failed") {
    if (orderId) {
      await db.execute(
        "UPDATE payment_orders SET status = 'payment_failed' WHERE id = ? AND stripe_subscription_id IS NULL",
        [orderId],
      );
    }
  } else if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    if (orderId && object?.id) {
      const status = event.type === "customer.subscription.deleted" ? "canceled" : object.status;
      const nextStatus = status === "trialing" ? "subscription_trialing" : `subscription_${status}`;
      await db.execute(
        `UPDATE payment_orders
         SET stripe_subscription_id = COALESCE(stripe_subscription_id, ?),
             subscription_status = ?, status = ?, trial_ends_at = ?
         WHERE id = ?`,
        [object.id, status, nextStatus, object.trial_end ? new Date(object.trial_end * 1000) : null, orderId],
      );
    }
  }

  await db.execute(
    "INSERT IGNORE INTO stripe_processed_events (event_id, event_type) VALUES (?, ?)",
    [event.id, event.type],
  );
}

function htmlEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function formatDate(value) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium", timeZone: "UTC",
  }).format(date);
}

function formatMoney(cents, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: String(currency || "usd").toUpperCase(),
  }).format(Number(cents || 0) / 100);
}

function matchesAdminPassword(req) {
  const expected = process.env.ORDERS_ADMIN_PASSWORD;
  const header = req.get("authorization") || "";
  if (!expected || !header.startsWith("Basic ")) return false;
  let decoded;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }
  const separator = decoded.indexOf(":");
  if (separator < 0 || decoded.slice(0, separator) !== "admin") return false;
  const supplied = Buffer.from(decoded.slice(separator + 1), "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return supplied.length === expectedBuffer.length && crypto.timingSafeEqual(supplied, expectedBuffer);
}

async function ordersPage(req, res) {
  res.set({
    "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache",
    Expires: "0",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
  });
  if (!process.env.ORDERS_ADMIN_PASSWORD) {
    return res.status(503).send("<h1>Orders unavailable</h1><p>Administrator access has not been configured.</p>");
  }
  if (!matchesAdminPassword(req)) {
    res.set("WWW-Authenticate", 'Basic realm="AI Consulting orders", charset="UTF-8"');
    return res.status(401).send("<h1>Authentication required</h1>");
  }
  try {
    const [orders] = await getPool().query(
      `SELECT o.id, o.customer_name, o.customer_email, o.status, o.currency, o.amount_paid_cents,
              o.paid_at, o.trial_ends_at, o.subscription_status, o.stripe_subscription_id, o.created_at,
              i.company_name, i.job_role, i.focus_area, i.workflow_summary, i.team_size_band, i.current_ai_stage
       FROM payment_orders AS o
       LEFT JOIN client_intakes AS i ON i.order_id = o.id
       ORDER BY o.created_at DESC LIMIT 500`,
    );
    const rows = orders.map((order) => `<tr>
      <td>${htmlEscape(formatDate(order.paid_at || order.created_at))}</td>
      <td><strong>${htmlEscape(order.customer_name)}</strong><br><span>${htmlEscape(order.customer_email)}</span></td>
      <td>${htmlEscape(formatMoney(order.amount_paid_cents, order.currency))}</td>
      <td><span class="status">${htmlEscape(order.status.replaceAll("_", " "))}</span><br><small>${htmlEscape(order.subscription_status || "")}</small></td>
      <td>${htmlEscape(formatDate(order.trial_ends_at))}</td>
      <td>${htmlEscape(order.stripe_subscription_id || "—")}</td>
      <td><strong>${htmlEscape(order.company_name || "—")}</strong>${order.job_role ? `<br><small>${htmlEscape(order.job_role)}</small>` : ""}<br><small>${htmlEscape(order.focus_area || "No intake")} · ${htmlEscape(order.team_size_band || "—")} people · AI ${htmlEscape(order.current_ai_stage || "—")}</small>${order.workflow_summary ? `<p class="intake-summary">${htmlEscape(order.workflow_summary)}</p>` : ""}</td>
    </tr>`).join("");
    const body = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Order history · AI Consulting</title>
<style>body{margin:0;background:#f2f1ec;color:#131719;font:14px/1.5 system-ui,sans-serif}main{max-width:1400px;margin:48px auto;padding:0 24px}h1{font-size:32px;letter-spacing:-.04em}p,small,td span{color:#626a64}.table-wrap{overflow:auto;background:#fff;border:1px solid #d7d8d1}table{width:100%;border-collapse:collapse;min-width:1100px}th,td{text-align:left;padding:14px 16px;border-bottom:1px solid #e2e3dc;vertical-align:top}th{font:11px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}.status{display:inline-block;padding:3px 8px;background:#e8f3c7;color:#304112;font-size:12px;text-transform:capitalize}.empty{padding:28px}.intake-summary{max-width:360px;margin:8px 0 0;white-space:pre-wrap;font-size:12px}</style>
<main><h1>Order history</h1><p>Completed $8,000 payments and their monthly monitoring subscriptions. First renewal is scheduled 30 days after the payment date. Project intake details are private and visible only to administrators.</p><div class="table-wrap">${rows ? `<table><thead><tr><th>Payment date</th><th>Customer</th><th>Paid</th><th>Payment / subscription</th><th>First monthly charge</th><th>Subscription ID</th><th>Project intake</th></tr></thead><tbody>${rows}</tbody></table>` : `<p class="empty">No orders yet.</p>`}</div></main></html>`;
    return res.type("html").send(body);
  } catch {
    return res.status(500).send("<h1>Unable to load orders</h1>");
  }
}

app.get("/_app/health", (_req, res) => {
  if (!schemaReady) return res.status(503).json({ status: "starting" });
  return res.status(200).json({ status: "ok" });
});

app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json", limit: "1mb" }),
  async (req, res) => {
    const signature = req.get("stripe-signature");
    if (!signature || !Buffer.isBuffer(req.body) || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(400).send("Invalid webhook request.");
    }
    let event;
    try {
      event = getStripe().webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
    } catch {
      return res.status(400).send("Invalid webhook signature.");
    }
    try {
      await processStripeEvent(event);
      return res.status(200).json({ received: true });
    } catch {
      console.error("[stripe webhook] Processing failed; Stripe may retry the event.");
      return res.status(500).send("Webhook processing failed.");
    }
  },
);

app.use("/api", express.json({ limit: "16kb" }));
app.post("/api/checkout", async (req, res) => {
  const {
    customerName, customerEmail, companyName, jobRole, focusArea, workflowSummary,
    teamSizeBand, currentAiStage, privacyNoticeAccepted, consentAccepted,
  } = req.body || {};
  const name = typeof customerName === "string" ? customerName.trim() : "";
  const email = typeof customerEmail === "string" ? customerEmail.trim().toLowerCase() : "";
  const company = typeof companyName === "string" ? companyName.trim() : "";
  const role = typeof jobRole === "string" ? jobRole.trim() : "";
  const workflow = typeof workflowSummary === "string" ? workflowSummary.trim() : "";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    !name || name.length > 200 || !emailPattern.test(email) || email.length > 320 ||
    !company || company.length > 200 || role.length > 120 ||
    !INTAKE_FOCUS_AREAS.includes(focusArea) || workflow.length < 20 || workflow.length > 1200 ||
    !INTAKE_TEAM_SIZES.includes(teamSizeBand) || !INTAKE_AI_STAGES.includes(currentAiStage) ||
    privacyNoticeAccepted !== true || consentAccepted !== true
  ) {
    return res.status(400).json({ error: "Complete each project question and accept the privacy notice and billing terms to continue." });
  }
  const originHeader = req.get("origin");
  let origin;
  try {
    const parsed = new URL(originHeader || "");
    const requestHost = (req.get("x-forwarded-host") || req.get("host") || "").split(",")[0].trim();
    const localHttp = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(parsed.hostname);
    if (!parsed.origin || parsed.host !== requestHost || (parsed.protocol !== "https:" && !(localHttp && parsed.protocol === "http:"))) throw new Error();
    origin = parsed.origin;
  } catch {
    return res.status(400).json({ error: "Checkout must start from the secure consulting website." });
  }

  if (isCheckoutIpRateLimited(req.ip)) {
    return res.status(429).json({ error: "Too many checkout attempts from this network. Please wait before trying again." });
  }

  let orderId = null;
  try {
    const db = getPool();
    const [[recent]] = await db.query(
      "SELECT COUNT(*) AS attempts FROM payment_orders WHERE customer_email = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)",
      [email],
    );
    if (Number(recent?.attempts || 0) >= 3) {
      return res.status(429).json({ error: "Too many checkout attempts for this email. Please wait before trying again." });
    }
    orderId = crypto.randomUUID();
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      await connection.execute(
        `INSERT INTO payment_orders
          (id, customer_name, customer_email, status, amount_paid_cents, consent_accepted_at, consent_version)
         VALUES (?, ?, ?, 'pending_checkout', ?, ?, ?)`,
        [orderId, name, email, UPFRONT_AMOUNT_CENTS, dateToSql(new Date()), "billing-v1"],
      );
      await connection.execute(
        `INSERT INTO client_intakes
          (order_id, company_name, job_role, focus_area, workflow_summary, team_size_band,
           current_ai_stage, privacy_notice_accepted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, company, role || null, focusArea, workflow, teamSizeBand, currentAiStage, dateToSql(new Date())],
      );
      await connection.commit();
    } catch (error) {
      try { await connection.rollback(); } catch {}
      throw error;
    } finally {
      connection.release();
    }
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      customer_creation: "always",
      customer_email: email,
      client_reference_id: orderId,
      allow_promotion_codes: false,
      allowed_payment_method_types: ["card"],
      metadata: { order_id: orderId, customer_email: email, customer_name: name },
      payment_intent_data: {
        setup_future_usage: "off_session",
        metadata: { order_id: orderId },
      },
      line_items: [{
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: UPFRONT_AMOUNT_CENTS,
          product_data: {
            name: "AI business integration engagement",
            description: "Integration of three selected AI platforms across three to four agreed projects.",
          },
        },
      }],
      success_url: `${origin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled/`,
    });
    await db.execute(
      "UPDATE payment_orders SET stripe_checkout_session_id = ? WHERE id = ?",
      [session.id, orderId],
    );
    return res.status(200).json({ url: session.url });
  } catch {
    if (orderId) {
      try {
        await getPool().execute("UPDATE payment_orders SET status = 'checkout_creation_failed' WHERE id = ?", [orderId]);
      } catch {}
    }
    console.error("[checkout] Unable to create a Stripe Checkout session.");
    return res.status(502).json({ error: "Secure checkout is temporarily unavailable. Please try again or contact us." });
  }
});

app.all("/orders", ordersPage);
app.all("/orders/*path", (_req, res) => res.status(404).send("Not found"));

if (IS_DEV_PROXY) {
  app.use((req, res) => {
    const proxy = http.request({
      hostname: "127.0.0.1",
      port: NEXT_DEV_PORT,
      method: req.method,
      path: req.originalUrl,
      headers: { ...req.headers, host: `127.0.0.1:${NEXT_DEV_PORT}` },
    }, (upstream) => {
      res.writeHead(upstream.statusCode || 502, upstream.headers);
      upstream.pipe(res);
    });
    proxy.on("error", () => {
      if (!res.headersSent) res.status(502).send("Preview server is starting.");
    });
    req.pipe(proxy);
  });
} else {
  app.use(express.static(OUT_DIR, { extensions: ["html"], index: "index.html", redirect: false }));
  app.use((req, res) => {
    const notFound = path.join(OUT_DIR, "404.html");
    if (fs.existsSync(notFound)) return res.status(404).sendFile(notFound);
    return res.status(404).send("Not found");
  });
}

async function start() {
  try {
    await migrate();
  } catch (error) {
    console.error("[startup] Managed database schema could not be prepared.", error?.code || "database_error");
    process.exitCode = 1;
    return;
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[server] Listening on port ${PORT}; database schema is ready.`);
  });
}

start();
