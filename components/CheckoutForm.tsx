"use client";

import { FormEvent, useState } from "react";

export default function CheckoutForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");

  async function beginCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCheckoutUrl("");
    setBusy(true);
    setMessage("Opening secure Stripe Checkout…");
    let popup: Window | null = null;

    try {
      const form = new FormData(event.currentTarget);
      try {
        popup = window.open("about:blank", "_blank");
        if (popup) popup.opener = null;
      } catch {
        popup = null;
      }
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.get("customerName"),
          customerEmail: form.get("customerEmail"),
          consentAccepted: form.get("consentAccepted") === "on",
        }),
      });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Checkout could not be started.");
      const secureUrl = new URL(result.url);
      if (secureUrl.protocol !== "https:" || secureUrl.hostname !== "checkout.stripe.com") {
        throw new Error("The secure Checkout link could not be validated. Please try again.");
      }
      setCheckoutUrl(secureUrl.href);
      if (popup) {
        try {
          popup.location.replace(secureUrl.href);
          return;
        } catch {
          try { popup.close(); } catch {}
          popup = null;
        }
      }
      try {
        window.location.assign(secureUrl.href);
      } catch {
        setMessage("");
        setError("Secure Checkout is ready, but this browser could not open it automatically.");
      }
    } catch (caught) {
      if (popup && !popup.closed) popup.close();
      setError(caught instanceof Error ? caught.message : "Checkout could not be started. Please try again.");
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="checkout-form" onSubmit={beginCheckout}>
      <div className="checkout-fields">
        <label>
          <span>Your name</span>
          <input name="customerName" type="text" autoComplete="name" maxLength={200} required />
        </label>
        <label>
          <span>Business email</span>
          <input name="customerEmail" type="email" autoComplete="email" maxLength={320} required />
        </label>
      </div>
      <label className="consent-label">
        <input name="consentAccepted" type="checkbox" required />
        <span>
          I authorize a one-time <strong>$8,000</strong> charge today for the AI integration engagement, followed by a
          recurring <strong>$1,000 monthly</strong> subscription for monitoring, maintenance, and optimization. The first
          monthly charge is scheduled 30 days after the $8,000 payment; it then renews monthly until canceled. I understand
          the card I provide in Stripe Checkout will be used for those future charges.
        </span>
      </label>
      <button className="button button-dark checkout-submit" type="submit" disabled={busy}>
        {busy ? "Opening secure checkout…" : "Continue to secure checkout"}
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      <p className="checkout-disclaimer">You’ll review the order in Stripe Checkout before paying. A return to this website is not proof of payment; Stripe confirms completed payments securely.</p>
      <p className="checkout-status" role="status" aria-live="polite">{message}</p>
      {error && <p className="checkout-error" role="alert">{error}</p>}
      {checkoutUrl && <p className="checkout-status">If Checkout did not open, <a href={checkoutUrl} target="_blank" rel="noreferrer">tap here to continue securely</a>.</p>}
    </form>
  );
}
