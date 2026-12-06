import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout return | AI Consulting",
  description: "Return from the secure checkout for AI Consulting.",
  robots: { index: false, follow: false },
};

export default function CheckoutSuccessPage() {
  return (
    <main className="checkout-result dark-section">
      <p className="eyebrow"><span className="eyebrow-dot" /> CHECKOUT RETURN</p>
      <h1>Thanks for your time.</h1>
      <p>This page is not a payment receipt. Stripe will confirm the $8,000 payment securely; only then will the monthly service subscription be created. The first $1,000 monthly charge is scheduled 30 days after the confirmed payment.</p>
      <a className="button button-lime" href="/">Return to AI Consulting <span aria-hidden="true">↗</span></a>
    </main>
  );
}
