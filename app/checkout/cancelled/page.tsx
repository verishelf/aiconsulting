import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout not completed | AI Consulting",
  description: "Checkout was not completed for the AI Consulting engagement.",
  robots: { index: false, follow: false },
};

export default function CheckoutCancelledPage() {
  return (
    <main className="checkout-result dark-section">
      <p className="eyebrow"><span className="eyebrow-dot" /> CHECKOUT RETURN</p>
      <h1>Checkout wasn’t completed.</h1>
      <p>This page alone does not determine payment status. If you submitted payment details or completed an authentication step, allow Stripe’s confirmation to arrive before trying again.</p>
      <a className="button button-lime" href="/#checkout">Return to the checkout details <span aria-hidden="true">↗</span></a>
    </main>
  );
}
