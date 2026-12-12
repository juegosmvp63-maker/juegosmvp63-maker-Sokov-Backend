import { createHmac, timingSafeEqual } from "node:crypto";

const BASE_URL = "https://portal.centraloneglobal.com/api/v1";

export function verifyCentralOneSignature(secret, timestamp, rawBody, signature) {
  if (!secret || !timestamp || !rawBody || !signature) return false;
  const expected =
    "sha256=" +
    createHmac("sha256", secret)
      .update(`${timestamp}.${rawBody}`)
      .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

async function coRequest(path, { method = "GET", body, idempotencyKey } = {}) {
  const apiKey = process.env.CO_API_KEY;
  if (!apiKey) {
    throw new Error("Falta CO_API_KEY en las variables de entorno");
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Central One HTTP ${response.status}`);
    err.status = response.status;
    err.payload = data;
    throw err;
  }
  return data;
}

export const centralOneApi = {
  createOrder: (payload, idempotencyKey) =>
    coRequest("/orders", { method: "POST", body: payload, idempotencyKey }),
  getOrder: (orderId) => coRequest(`/orders/${orderId}`),
  getOrderCodes: (orderId) => coRequest(`/orders/${orderId}/codes`),
  getWebhookConfig: () => coRequest("/webhooks"),
  listWebhookDeliveries: (status = "exhausted", limit = 20) =>
    coRequest(`/webhooks/deliveries?status=${encodeURIComponent(status)}&limit=${limit}`),
  testWebhook: () => coRequest("/webhooks/test", { method: "POST" }),
  replayWebhookDelivery: (deliveryId) =>
    coRequest(`/webhooks/deliveries/${deliveryId}/replay`, { method: "POST" }),
};
