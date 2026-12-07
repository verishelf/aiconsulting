import { ordersResponse } from "../../lib/server/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return ordersResponse(request);
}
