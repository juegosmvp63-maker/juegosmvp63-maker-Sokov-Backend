import crypto from "node:crypto";
import { centralOneApi } from "./centralOne.js";

const ALLOWED_GAMES = new Set([
  "Free Fire",
  "Blood Strike",
  "PUBG Mobile",
  "Arena Breakout",
  "Mobile Legends",
]);

export async function registerPendingPaymentOrder(
  pool,
  {
    game,
    sku,
    playerId,
    serverId = null,
    quantity = 1,
    idempotencyKey,
    finalPriceBs = null,
    couponCode = null,
    paymentReference = null,
    receiptNotes = null,
  }
) {
  if (!ALLOWED_GAMES.has(game)) {
    throw new Error(`Juego no habilitado en catalogo: ${game}`);
  }

  const key = idempotencyKey || `sokov-${crypto.randomUUID()}`;

  const prodRes = await pool.query(
    `SELECT sku, name, reseller_price, in_stock, available_stock, in_catalog
     FROM central_one_products
     WHERE sku = $1`,
    [sku]
  );
  const product = prodRes.rows[0];

  if (!product || !product.in_catalog || !product.in_stock) {
    throw new Error(`Producto ${sku} no disponible o fuera de catalogo`);
  }
  if (product.available_stock !== null && product.available_stock < quantity) {
    throw new Error(`Stock insuficiente para ${sku}: disponible ${product.available_stock}`);
  }

  const insertRes = await pool.query(
    `INSERT INTO central_one_orders (
       local_order_ref, idempotency_key, game, sku, player_id, server_id,
       quantity, final_price_bs, coupon_code, payment_reference, receipt_notes,
       payment_status, status, currency, updated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'awaiting_payment', 'pending_payment_verification', 'USD', NOW())
     ON CONFLICT (idempotency_key) DO UPDATE SET
       payment_reference = COALESCE(EXCLUDED.payment_reference, central_one_orders.payment_reference),
       receipt_notes = COALESCE(EXCLUDED.receipt_notes, central_one_orders.receipt_notes),
       updated_at = NOW()
     RETURNING *`,
    [
      key,
      key,
      game,
      sku,
      playerId,
      serverId,
      quantity,
      finalPriceBs,
      couponCode,
      paymentReference,
      receiptNotes,
    ]
  );

  return insertRes.rows[0];
}

export async function verifyPaymentAndDispatchOrder(
  pool,
  idempotencyKey,
  { paymentReference = null, receiptNotes = null } = {}
) {
  const client = await pool.connect();
  let orderRow;

  try {
    await client.query("BEGIN");

    const res = await client.query(
      `SELECT *
       FROM central_one_orders
       WHERE idempotency_key = $1
       FOR UPDATE`,
      [idempotencyKey]
    );
    orderRow = res.rows[0];

    if (!orderRow) {
      throw new Error(`Pedido no encontrado para Idempotency-Key: ${idempotencyKey}`);
    }

    if (orderRow.co_order_id || orderRow.status === "completed") {
      await client.query("COMMIT");
      return { alreadyDispatched: true, order: orderRow };
    }

    const updated = await client.query(
      `UPDATE central_one_orders
       SET payment_status = 'payment_verified',
           payment_reference = COALESCE($2, payment_reference),
           receipt_notes = COALESCE($3, receipt_notes),
           verified_at = COALESCE(verified_at, NOW()),
           status = 'dispatching',
           updated_at = NOW()
       WHERE idempotency_key = $1
       RETURNING *`,
      [idempotencyKey, paymentReference, receiptNotes]
    );

    orderRow = updated.rows[0];
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const coOrder = await centralOneApi.createOrder(
    {
      sku: orderRow.sku,
      quantity: orderRow.quantity || 1,
      player_id: orderRow.player_id,
      server_id: orderRow.server_id || null,
      metadata: {
        store: "sokovmcdigital.com",
        game: orderRow.game,
        final_price_bs: orderRow.final_price_bs,
        coupon_code: orderRow.coupon_code,
        payment_reference: orderRow.payment_reference,
        whatsapp_support: "04128043503",
      },
    },
    orderRow.idempotency_key
  );

  const coOrderId = coOrder.id || coOrder.order?.id || null;
  const coRefCode = coOrder.reference_code || coOrder.order?.reference_code || null;
  const status = coOrder.status || coOrder.order?.status || "confirmed";

  let codes = [];
  if (coOrderId) {
    try {
      const codesResp = await centralOneApi.getOrderCodes(coOrderId);
      codes = codesResp.codes || codesResp.data || [];
    } catch {
      codes = [];
    }
  }

  const finalRes = await pool.query(
    `UPDATE central_one_orders
     SET co_order_id = COALESCE($2, co_order_id),
         co_reference_code = COALESCE($3, co_reference_code),
         status = $4,
         codes = CASE WHEN $5::jsonb <> '[]'::jsonb THEN $5::jsonb ELSE codes END,
         updated_at = NOW()
     WHERE idempotency_key = $1
     RETURNING *`,
    [orderRow.idempotency_key, coOrderId, coRefCode, status, JSON.stringify(codes)]
  );

  return {
    alreadyDispatched: false,
    order: finalRes.rows[0],
  };
}
