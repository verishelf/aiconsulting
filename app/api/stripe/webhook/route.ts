import { receiveStripeWebhook } from "../../../../lib/server/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return receiveStripeWebhook(request);
}
