"use client";

import { useRef, useState, type FormEvent } from "react";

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

const teamSizeBands = ["1-5", "6-10", "11-25", "26-50", "51+"];
const steps = ["Your business", "The workflow", "Team & checkout"];

const initialIntake: Intake = {
  customerName: "",
  customerEmail: "",
  companyName: "",
  jobRole: "",
  focusArea: "customer_support",
  workflowSummary: "",
  teamSizeBand: "1-5",
  currentAiStage: "not_started",
  privacyNoticeAccepted: false,
  consentAccepted: false,
};

export default function CheckoutForm() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [intake, setIntake] = useState<Intake>(initialIntake);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");

  function update<K extends keyof Intake>(key: K, value: Intake[K]) {
    setIntake((current) => ({ ...current, [key]: value }));
  }

  function openIntake() {
    setError("");
    setMessage("");
    setCheckoutUrl("");
    setIntake(initialIntake);
    setStep(0);
    dialogRef.current?.showModal();
  }

  function closeIntake() {
    if (!busy) dialogRef.current?.close();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    setCheckoutUrl("");
    setBusy(true);
    setMessage("Preparing your secure checkout…");
    let popup: Window | null = null;

    try {
      // Open synchronously from the submit gesture for browsers that block delayed popups.
      try {
        popup = window.open("about:blank", "_blank");
        if (popup) popup.opener = null;
      } catch {
        popup = null;
      }

      const response = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(intake),
      });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Checkout could not be started.");

      const secureUrl = new URL(result.url);
      if (secureUrl.protocol !== "https:" || secureUrl.hostname !== "checkout.stripe.com") {
        throw new Error("The secure Checkout link could not be validated. Please try again.");
      }

      setCheckoutUrl(secureUrl.href);
      dialogRef.current?.close();
      if (popup) {
        try {
          popup.location.replace(secureUrl.href);
          setMessage("Checkout opened in a new tab. If you do not see it, use the secure link below.");
          return;
        } catch {
          try { popup.close(); } catch {}
          popup = null;
        }
      }
      window.location.assign(secureUrl.href);
    } catch (caught) {
      if (popup && !popup.closed) popup.close();
      setError(caught instanceof Error ? caught.message : "Checkout could not be started. Please try again.");
      setMessage("");
    } finally {
      setBusy(false);
    }
  }

  const teamSizeIndex = Math.max(0, teamSizeBands.indexOf(intake.teamSizeBand));

  return (
    <div className="checkout-form">
      <button className="button button-dark checkout-submit" type="button" onClick={openIntake}>
        Answer a few project questions
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      <p className="checkout-disclaimer">A short intake helps scope the work. Review the $8,000 upfront and $1,000/month terms before continuing to Stripe Checkout.</p>
      <p className="checkout-status" role="status" aria-live="polite">{message}</p>
      {checkoutUrl && <p className="checkout-status">If Checkout did not open, <a href={checkoutUrl} target="_blank" rel="noreferrer">tap here to continue securely</a>.</p>}

      <dialog
        className="intake-dialog"
        ref={dialogRef}
        aria-labelledby="intake-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) closeIntake();
        }}
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <div className="intake-dialog-panel">
          <div className="intake-topline">
            <span>PROJECT INTAKE / {String(step + 1).padStart(2, "0")} OF {String(steps.length).padStart(2, "0")}</span>
            <button className="intake-close" type="button" aria-label="Close project intake" onClick={closeIntake} disabled={busy}>×</button>
          </div>
          <div className="intake-progress" role="progressbar" aria-label="Intake progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
            {steps.map((label, index) => <span className={index <= step ? "is-current" : ""} key={label} />)}
          </div>
          <p className="intake-step-label">STEP {String(step + 1).padStart(2, "0")} / {steps[step].toUpperCase()}</p>
          <form className="intake-form" onSubmit={handleSubmit}>
            {step === 0 && (
              <section className="intake-step" aria-labelledby="intake-title">
                <h2 id="intake-title">First, who are we helping?</h2>
                <p>Share business contact details so we can associate your project brief with the engagement.</p>
                <div className="intake-fields">
                  <label><span>Your name</span><input name="customerName" autoComplete="name" maxLength={200} required value={intake.customerName} onChange={(event) => update("customerName", event.target.value)} /></label>
                  <label><span>Business email</span><input name="customerEmail" type="email" autoComplete="email" maxLength={320} required value={intake.customerEmail} onChange={(event) => update("customerEmail", event.target.value)} /></label>
                  <label><span>Business / organization</span><input name="companyName" autoComplete="organization" maxLength={200} required value={intake.companyName} onChange={(event) => update("companyName", event.target.value)} /></label>
                  <label><span>Your role <small>(optional)</small></span><input name="jobRole" autoComplete="organization-title" maxLength={120} value={intake.jobRole} onChange={(event) => update("jobRole", event.target.value)} /></label>
                </div>
              </section>
            )}

            {step === 1 && (
              <section className="intake-step" aria-labelledby="intake-title">
                <h2 id="intake-title">Which workflow should improve first?</h2>
                <p>Choose the closest area, then describe one recurring task in plain language.</p>
                <div className="intake-fields">
                  <label><span>Business area</span>
                    <select name="focusArea" required value={intake.focusArea} onChange={(event) => update("focusArea", event.target.value)}>
                      <option value="customer_support">Customer support</option>
                      <option value="sales">Sales and follow-up</option>
                      <option value="operations">Operations and admin</option>
                      <option value="internal_knowledge">Internal knowledge</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                  <label className="intake-wide"><span>What task or handoff is slowing the team down?</span>
                    <textarea name="workflowSummary" minLength={20} maxLength={1200} rows={4} required value={intake.workflowSummary} onChange={(event) => update("workflowSummary", event.target.value)} placeholder="For example: staff search several documents before answering a common customer question." />
                  </label>
                </div>
                <p className="intake-warning">Please do not include customer personal data, credentials, health details, or confidential records.</p>
              </section>
            )}

            {step === 2 && (
              <section className="intake-step" aria-labelledby="intake-title">
                <h2 id="intake-title">A little context for the plan.</h2>
                <p>This helps size the first workflow. It does not change the advertised fee.</p>
                <fieldset className="team-slider">
                  <legend>How many people touch this workflow today?</legend>
                  <output htmlFor="team-size-range">{teamSizeBands[teamSizeIndex]} people</output>
                  <input id="team-size-range" name="teamSizeBand" type="range" min="0" max="4" step="1" value={teamSizeIndex} aria-valuetext={`${teamSizeBands[teamSizeIndex]} people`} onChange={(event) => update("teamSizeBand", teamSizeBands[Number(event.target.value)])} />
                  <div className="slider-labels"><span>1–5</span><span>51+</span></div>
                </fieldset>
                <label className="intake-select-label"><span>Where are you with AI today?</span>
                  <select name="currentAiStage" value={intake.currentAiStage} onChange={(event) => update("currentAiStage", event.target.value)}>
                    <option value="not_started">We have not started</option>
                    <option value="exploring">We are exploring or piloting</option>
                    <option value="in_use">We already use AI tools</option>
                  </select>
                </label>
                <label className="intake-consent">
                  <input type="checkbox" required checked={intake.privacyNoticeAccepted} onChange={(event) => update("privacyNoticeAccepted", event.target.checked)} />
                  <span>I understand my project answers are stored privately with this inquiry, are not included in Stripe Checkout, and will not be published. My name and email are sent to Stripe to prepare payment. I will not submit confidential or sensitive information.</span>
                </label>
                <label className="intake-consent billing-consent">
                  <input type="checkbox" required checked={intake.consentAccepted} onChange={(event) => update("consentAccepted", event.target.checked)} />
                  <span>I authorize a one-time <strong>$8,000</strong> charge today, followed by <strong>$1,000/month</strong> for monitoring, maintenance, and optimization beginning 30 days after payment; it renews monthly until canceled. I understand Stripe Checkout will show the payment details before I pay.</span>
                </label>
              </section>
            )}

            {error && <p className="checkout-error intake-error" role="alert">{error}</p>}
            <div className="intake-actions">
              {step > 0 && <button className="intake-back" type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={busy}>Back</button>}
              <button className="button button-dark intake-next" type="submit" disabled={busy}>
                {busy ? "Preparing secure checkout…" : step === steps.length - 1 ? "Continue to Stripe Checkout" : "Next question"}
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M2.5 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" /></svg>
              </button>
            </div>
          </form>
          <p className="intake-privacy-note">Project details stay in the site's protected database for scoping and are visible only to the administrator through Order History.</p>
        </div>
      </dialog>
    </div>
  );
}
