const crypto = require("crypto");

function generateIdempotencyKey(prefix = "sokov") {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
}

function verifyWebhookSignature(rawBody, timestamp, signature, secret) {
  if (!secret || !signature) return false;
  const payloadStr = Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : String(rawBody || "");
  const signedPayload = timestamp ? `${timestamp}.${payloadStr}` : payloadStr;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");

  const sigBuffer = Buffer.from(String(signature).replace(/^sha256=/i, ""), "utf8");
  const expBuffer = Buffer.from(expected, "utf8");
  if (sigBuffer.length !== expBuffer.length) return false;
  return crypto.timingSafeEqual(sigBuffer, expBuffer);
}

function normalizeCentralOneEvent(body = {}) {
  return {
    eventId: body.event_id || body.eventId || body.id || null,
    sequence: body.sequence !== undefined ? Number(body.sequence) : null,
    type: body.type || body.event || "unknown",
    data: body.data || body
  };
}

async function createCentralOneOrder({ apiBaseUrl, apiKey, orderPayload, idempotencyKey }) {
  const baseUrl = (apiBaseUrl || process.env.CO_API_BASE_URL || "https://api.centralone.global").replace(/\/$/, "");
  const key = idempotencyKey || generateIdempotencyKey("order");

  if (!apiKey) {
    return {
      simulated: true,
      idempotencyKey: key,
      status: "submitted_without_api_key",
      payload: orderPayload
    };
  }

  const response = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
      "Idempotency-Key": key
    },
    body: JSON.stringify(orderPayload)
  });

  const data = await response.json().catch(() => ({}));
  return {
    ok: response.ok,
    httpStatus: response.status,
    idempotencyKey: key,
    data
  };
}

module.exports = {
  generateIdempotencyKey,
  verifyWebhookSignature,
  normalizeCentralOneEvent,
  createCentralOneOrder
};
