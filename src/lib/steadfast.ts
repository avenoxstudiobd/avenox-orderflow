export interface SteadfastOrderPayload {
  invoice: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  cod_amount: number;
  note?: string;
}

export interface SteadfastBookingResult {
  consignment_id: string;
  tracking_code: string;
  courier_status: string;
  demo: boolean;
}

/**
 * Books a single parcel on Steadfast Packzy API.
 * NEVER auto-retries on timeout because Steadfast create_order has no idempotency key.
 */
export async function bookSteadfastParcel(
  payload: SteadfastOrderPayload,
  creds: { apiKey: string; secretKey: string }
): Promise<SteadfastBookingResult> {
  if (process.env.STEADFAST_DEMO_MODE === "true") {
    const mockId = String(Math.floor(84900000 + Math.random() * 99999));
    return {
      consignment_id: mockId,
      tracking_code: `SF-DEMO-${mockId.slice(-6)}`,
      courier_status: "in_review",
      demo: true,
    };
  }

  if (!creds.apiKey || !creds.secretKey) {
    throw new Error("Steadfast API Key and Secret Key are not configured in /admin/settings.");
  }

  const baseUrl = (process.env.STEADFAST_BASE_URL || "https://portal.packzy.com/api/v1").replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/create_order`, {
    method: "POST",
    headers: {
      "Api-Key": creds.apiKey,
      "Secret-Key": creds.secretKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      invoice: payload.invoice,
      recipient_name: payload.recipient_name,
      recipient_phone: payload.recipient_phone,
      recipient_address: payload.recipient_address.slice(0, 250),
      cod_amount: Math.round(payload.cod_amount),
      note: payload.note || "",
    }),
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data || data.status !== 200 || !data.consignment) {
    throw new Error(data?.message || `Steadfast API failed (HTTP ${response.status})`);
  }

  return {
    consignment_id: String(data.consignment.consignment_id),
    tracking_code: String(data.consignment.tracking_code || ""),
    courier_status: String(data.consignment.status || "in_review"),
    demo: false,
  };
}
