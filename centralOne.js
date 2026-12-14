const crypto = require("crypto");

function generateIdempotencyKey(prefix = "sokov") {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
}

function verifyWebhookSignature(rawBody, timestamp, signature, secret) {
  if (!secret || !signature) return false;
  const payloadStr = Buffer.isBuffer(rawBody) ? rawBody.toString("utf8") : String(rawBody || "");
  const cleanSig = String(signature).trim().replace(/^sha256=/i, "");
  const sigBuffer = Buffer.from(cleanSig, "utf8");

  const candidates = [];
  if (timestamp) {
    candidates.push(`${timestamp}.${payloadStr}`);
    candidates.push(`${timestamp}:${payloadStr}`);
  }
  candidates.push(payloadStr);

  for (const candidate of candidates) {
    const expectedHex = crypto
      .createHmac("sha256", secret)
      .update(candidate)
      .digest("hex");
    const expHexBuf = Buffer.from(expectedHex, "utf8");
    if (sigBuffer.length === expHexBuf.length && crypto.timingSafeEqual(sigBuffer, expHexBuf)) {
      return true;
    }

    const expectedBase64 = crypto
      .createHmac("sha256", secret)
      .update(candidate)
      .digest("base64");
    const expB64Buf = Buffer.from(expectedBase64, "utf8");
    if (sigBuffer.length === expB64Buf.length && crypto.timingSafeEqual(sigBuffer, expB64Buf)) {
      return true;
    }
  }

  return false;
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

async function verifyPlayerAccount({ apiBaseUrl, apiKey, game, playerId, zoneId, productKey, sku, productId }) {
  const baseUrl = (apiBaseUrl || process.env.CO_API_BASE_URL || "https://api.centralone.global").replace(/\/$/, "");

  if (!apiKey) {
    return {
      ok: true,
      simulated: true,
      verified: true,
      playerId: String(playerId || "").trim(),
      zoneId: zoneId ? String(zoneId).trim() : null,
      nickname: `UID ${String(playerId || "").trim()} (sin API configurada)`
    };
  }

  const endpoints = [
    `${baseUrl}/players/verify`,
    `${baseUrl}/account/check`
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          game,
          playerId: String(playerId || "").trim(),
          zoneId: zoneId ? String(zoneId).trim() : undefined,
          productKey: productKey || undefined,
          sku: sku || undefined,
          productId: productId || undefined
        })
      });
      if (response.status === 404) continue;
      const data = await response.json().catch(() => ({}));
      const nickname =
        data?.nickname ||
        data?.playerName ||
        data?.accountName ||
        data?.data?.nickname ||
        data?.data?.playerName ||
        null;
      return {
        ok: response.ok,
        httpStatus: response.status,
        verified: Boolean(response.ok && (data?.valid !== false)),
        nickname,
        raw: data
      };
    } catch (_err) {
      // probar siguiente endpoint si existe
    }
  }

  return {
    ok: false,
    verified: false,
    error: "verify_endpoint_unavailable",
    message: "No se pudo verificar el ID con el proveedor en este momento."
  };
}

module.exports = {
  generateIdempotencyKey,
  verifyWebhookSignature,
  normalizeCentralOneEvent,
  createCentralOneOrder,
  verifyPlayerAccount
};
