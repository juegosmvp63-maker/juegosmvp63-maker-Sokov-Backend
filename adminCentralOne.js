import express from "express";
import { centralOneApi } from "./centralOne.js";
import { verifyPaymentAndDispatchOrder } from "./orders.js";

function mapAdminOrderStatus(row) {
  if (row.status === "rejected" || row.payment_status === "rejected") {
    return "rejected";
  }
  if (
    row.co_order_id ||
    row.payment_status === "payment_verified" ||
    row.status === "completed" ||
    row.status === "confirmed" ||
    row.status === "partially_completed"
  ) {
    return "approved";
  }
  return "pending";
}

export function mountAdminCentralOneRoutes(app, pool) {
  const router = express.Router();

  router.use((req, res, next) => {
    const token = req.header("x-admin-token");
    if (!process.env.ADMIN_API_TOKEN || token !== process.env.ADMIN_API_TOKEN) {
      return res.status(401).json({ ok: false, error: "No autorizado" });
    }
    next();
  });

  router.get("/webhooks", async (_req, res) => {
    try {
      const data = await centralOneApi.getWebhookConfig();
      res.json({ ok: true, data });
    } catch (err) {
      res.status(err.status || 500).json({ ok: false, error: err.message });
    }
  });

  router.get("/webhooks/deliveries", async (req, res) => {
    try {
      const status = req.query.status || "exhausted";
      const limit = Number(req.query.limit) || 20;
      const data = await centralOneApi.listWebhookDeliveries(status, limit);
      res.json({ ok: true, data });
    } catch (err) {
      res.status(err.status || 500).json({ ok: false, error: err.message });
    }
  });

  router.post("/webhooks/test", async (_req, res) => {
    try {
      const data = await centralOneApi.testWebhook();
      res.json({ ok: true, data });
    } catch (err) {
      res.status(err.status || 500).json({ ok: false, error: err.message });
    }
  });

  router.post("/webhooks/deliveries/:deliveryId/replay", async (req, res) => {
    try {
      const { deliveryId } = req.params;
      const data = await centralOneApi.replayWebhookDelivery(deliveryId);
      res.json({ ok: true, data });
    } catch (err) {
      res.status(err.status || 500).json({ ok: false, error: err.message });
    }
  });

  router.get("/products", async (_req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT sku, product_id, name, currency, reseller_price,
                in_stock, available_stock, in_catalog, price_updated_at
         FROM central_one_products
         ORDER BY sku ASC`
      );
      res.json({ ok: true, products: rows });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.get("/orders", async (req, res) => {
    try {
      const paymentStatus = req.query.payment_status || "all";
      const { rows } = await pool.query(
        `SELECT id, local_order_ref, idempotency_key, co_order_id, co_reference_code,
                game, sku, player_id, server_id, quantity, final_price_bs, coupon_code,
                payment_reference, receipt_notes, payment_status, status, codes, verified_at, updated_at
         FROM central_one_orders
         WHERE ($1 = 'all' OR payment_status = $1)
         ORDER BY id DESC
         LIMIT 100`,
        [paymentStatus]
      );

      const enriched = rows.map((row) => ({
        ...row,
        admin_status: mapAdminOrderStatus(row),
      }));

      const counts = {
        total: enriched.length,
        pending: enriched.filter((r) => r.admin_status === "pending").length,
        approved: enriched.filter((r) => r.admin_status === "approved").length,
        rejected: enriched.filter((r) => r.admin_status === "rejected").length,
      };

      res.json({ ok: true, orders: enriched, counts });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.post("/orders/:idempotencyKey/verify-payment", async (req, res) => {
    try {
      const { idempotencyKey } = req.params;
      const { payment_reference = null, receipt_notes = null } = req.body || {};

      const result = await verifyPaymentAndDispatchOrder(pool, idempotencyKey, {
        paymentReference: payment_reference,
        receiptNotes: receipt_notes,
      });

      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(err.status || 400).json({ ok: false, error: err.message });
    }
  });

  router.post("/orders/:idempotencyKey/reject", async (req, res) => {
    try {
      const { idempotencyKey } = req.params;
      const reason = String(req.body?.reason || "Pago no verificado").trim();

      const { rows } = await pool.query(
        `UPDATE central_one_orders
         SET payment_status = 'rejected',
             status = 'rejected',
             receipt_notes = CASE
               WHEN receipt_notes IS NULL OR receipt_notes = '' THEN $2
               ELSE receipt_notes || ' | Rechazo: ' || $2
             END,
             updated_at = NOW()
         WHERE idempotency_key = $1
         RETURNING *`,
        [idempotencyKey, reason]
      );

      if (!rows.length) {
        return res.status(404).json({ ok: false, error: "Pedido no encontrado" });
      }

      res.json({ ok: true, order: { ...rows[0], admin_status: "rejected" } });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.use("/api/admin/central-one", router);
}
