import express from "express";
import { centralOneApi } from "../services/centralOne.js";
import { verifyPaymentAndDispatchOrder } from "../services/orders.js";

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
      const paymentStatus = req.query.payment_status || "awaiting_payment";
      const { rows } = await pool.query(
        `SELECT id, local_order_ref, idempotency_key, co_order_id, co_reference_code,
                game, sku, player_id, server_id, quantity, final_price_bs, coupon_code,
                payment_reference, receipt_notes, payment_status, status, codes, verified_at, updated_at
         FROM central_one_orders
         WHERE ($1 = 'all' OR payment_status = $1)
         ORDER BY id DESC
         LIMIT 50`,
        [paymentStatus]
      );
      res.json({ ok: true, orders: rows });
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

  app.use("/api/admin/central-one", router);
}
