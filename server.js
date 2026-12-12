import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import pg from "pg";
import { verifyCentralOneSignature } from "./centralOne.js";
import { registerPendingPaymentOrder } from "./orders.js";
import { calculateCatalogPriceBs } from "./pricing.js";
import { mountAdminCentralOneRoutes } from "./adminCentralOne.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "Public");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const startedAt = Date.now();

const GAMES = [
  "Free Fire",
  "Blood Strike",
  "Mobile Legends",
  "PUBG Mobile",
  "Arena Breakout",
];

function detectGameFromProduct(row) {
  const hay = `${row.name || ""} ${row.sku || ""}`.toLowerCase();
  return (
    GAMES.find((g) => hay.includes(g.toLowerCase())) ||
    (hay.includes("pubg") ? "PUBG Mobile" : null) ||
    (hay.includes("mlbb") || hay.includes("mobile legends") ? "Mobile Legends" : null) ||
    "Free Fire"
  );
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_SSL === "false"
      ? false
      : { rejectUnauthorized: false },
});

pool.on("error", (err) => {
  console.error("[PG_POOL_ERROR]", err);
});

async function initDatabase() {
  const schemaPath = path.join(__dirname, "schema.sql");
  if (fs.existsSync(schemaPath)) {
    const sql = fs.readFileSync(schemaPath, "utf8");
    await pool.query(sql);
  }
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({
      ok: true,
      service: "sokovmcdigital",
      uptime_seconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[HEALTHCHECK_ERROR]", err);
    res.status(503).json({ ok: false, error: "Database unavailable" });
  }
});

// Webhook de Central One ANTES de express.json() para preservar el rawBody
app.post(
  "/api/webhooks/central-one",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const rawBody = req.body.toString("utf8");
    const timestamp = req.header("X-CentralOne-Timestamp");
    const signature = req.header("X-CentralOne-Signature");
    const secret = process.env.CO_WEBHOOK_SECRET;

    if (!verifyCentralOneSignature(secret, timestamp, rawBody, signature)) {
      return res.status(401).json({ ok: false, error: "Firma invalida" });
    }

    let eventData;
    try {
      eventData = JSON.parse(rawBody);
    } catch {
      return res.status(400).json({ ok: false, error: "JSON invalido" });
    }

    const { event_id, event, sequence, occurred_at } = eventData;
    if (!event_id || !event) {
      return res.status(400).json({ ok: false, error: "Evento incompleto" });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const insertResult = await client.query(
        `INSERT INTO central_one_webhook_events (event_id, event_name, sequence, occurred_at, payload)
         VALUES ($1, $2, $3, $4, $5::jsonb)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`,
        [event_id, event, sequence ?? null, occurred_at ?? null, rawBody]
      );

      if (insertResult.rowCount === 0) {
        await client.query("COMMIT");
        return res.status(200).json({ ok: true, duplicate: true });
      }

      if (event === "order.partially_delivered" || event === "order.delivered") {
        const ord = eventData.order || {};
        await client.query(
          `UPDATE central_one_orders
           SET co_reference_code = COALESCE($1, co_reference_code),
               status = COALESCE($2, status),
               total_sale_amount = COALESCE($3, total_sale_amount),
               currency = COALESCE($4, currency),
               codes = COALESCE($5::jsonb, codes),
               updated_at = NOW()
           WHERE idempotency_key = $6 OR co_reference_code = $1`,
          [
            ord.reference_code ?? null,
            ord.status ?? (event === "order.delivered" ? "completed" : "partially_completed"),
            ord.total_sale_amount ?? null,
            ord.currency ?? "USD",
            ord.codes ? JSON.stringify(ord.codes) : null,
            ord.idempotency_key ?? null,
          ]
        );
      }

      if (event === "product.price_changed" || event === "product.stock_changed") {
        const products = Array.isArray(eventData.products) ? eventData.products : [];
        for (const p of products) {
          await client.query(
            `INSERT INTO central_one_products (
               sku, product_id, name, currency, reseller_price,
               in_stock, available_stock, in_catalog, price_updated_at, updated_at
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
             ON CONFLICT (sku) DO UPDATE SET
               product_id = COALESCE(EXCLUDED.product_id, central_one_products.product_id),
               name = COALESCE(EXCLUDED.name, central_one_products.name),
               currency = COALESCE(EXCLUDED.currency, central_one_products.currency),
               reseller_price = EXCLUDED.reseller_price,
               in_stock = EXCLUDED.in_stock,
               available_stock = EXCLUDED.available_stock,
               in_catalog = EXCLUDED.in_catalog,
               price_updated_at = EXCLUDED.price_updated_at,
               updated_at = NOW()`,
            [
              p.sku,
              p.product_id ?? null,
              p.name ?? null,
              p.currency ?? "USD",
              p.reseller_price ?? null,
              Boolean(p.in_stock),
              p.available_stock ?? null,
              Boolean(p.in_catalog),
              p.price_updated_at ?? null,
            ]
          );
        }
      }

      if (event === "balance.low") {
        console.warn("[CENTRAL_ONE] Saldo bajo:", eventData.balance);
      }

      await client.query("COMMIT");
      return res.status(200).json({ ok: true });
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("[CENTRAL_ONE_WEBHOOK_ERROR]", err);
      return res.status(500).json({ ok: false });
    } finally {
      client.release();
    }
  }
);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(publicDir));

app.get(["/admin", "/admin.html"], (_req, res) => {
  res.sendFile(path.join(publicDir, "admin.html"));
});

app.get("/api/catalog", async (req, res) => {
  try {
    const rateBs = Number(req.query.rate_bs || process.env.BINANCE_P2P_RATE_BS);
    const marginBufferPercent = Number(
      req.query.margin_percent ?? process.env.PRICING_MARGIN_PERCENT ?? 8
    );
    const couponCode = String(req.query.coupon || "");

    const { rows } = await pool.query(
      `SELECT sku, product_id, name, currency, reseller_price,
              in_stock, available_stock, in_catalog, price_updated_at
       FROM central_one_products
       WHERE in_catalog = TRUE
       ORDER BY name ASC`
    );

    const items = rows.map((row) => {
      const pricing =
        row.reseller_price !== null && rateBs > 0
          ? calculateCatalogPriceBs({
              resellerPriceUsd: row.reseller_price,
              binanceP2pRateBs: rateBs,
              marginBufferPercent,
              couponCode,
            })
          : null;

      return {
        ...row,
        game: detectGameFromProduct(row),
        pricing,
      };
    });

    res.json({
      ok: true,
      rate_bs: rateBs || null,
      margin_buffer_percent: marginBufferPercent,
      coupon_applied: couponCode.trim().toUpperCase() === "SOKOV77" ? "Sokov77" : null,
      items,
    });
  } catch (err) {
    console.error("[CATALOG_ERROR]", err);
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/quote", (req, res) => {
  try {
    const {
      reseller_price_usd,
      binance_p2p_rate_bs,
      margin_buffer_percent = Number(process.env.PRICING_MARGIN_PERCENT ?? 8),
      coupon_code = "",
    } = req.body || {};

    const quote = calculateCatalogPriceBs({
      resellerPriceUsd: reseller_price_usd,
      binanceP2pRateBs: binance_p2p_rate_bs ?? process.env.BINANCE_P2P_RATE_BS,
      marginBufferPercent: margin_buffer_percent,
      couponCode: coupon_code,
    });

    res.json({ ok: true, quote });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const idempotencyKey =
      req.header("Idempotency-Key") || req.body?.idempotency_key || null;

    const {
      game,
      sku,
      player_id,
      server_id = null,
      quantity = 1,
      final_price_bs = null,
      coupon_code = null,
      payment_reference = null,
      receipt_notes = null,
    } = req.body || {};

    if (!game || !sku || !player_id) {
      return res.status(400).json({
        ok: false,
        error: "Faltan campos obligatorios: game, sku, player_id",
      });
    }

    const order = await registerPendingPaymentOrder(pool, {
      game,
      sku,
      playerId: String(player_id),
      serverId: server_id ? String(server_id) : null,
      quantity: Number(quantity) || 1,
      idempotencyKey,
      finalPriceBs: final_price_bs,
      couponCode: coupon_code,
      paymentReference: payment_reference,
      receiptNotes: receipt_notes,
    });

    return res.status(201).json({
      ok: true,
      order: {
        idempotencyKey: order.idempotency_key,
        status: order.status,
        paymentStatus: order.payment_status,
        game: order.game,
        sku: order.sku,
        player_id: order.player_id,
        final_price_bs: order.final_price_bs,
        coupon_code: order.coupon_code,
        payment_reference: order.payment_reference,
        codes: order.codes || [],
      },
      support_whatsapp: "04128043503",
    });
  } catch (err) {
    console.error("[CREATE_ORDER_ERROR]", err);
    return res.status(err.status || 400).json({
      ok: false,
      error: err.message,
    });
  }
});

mountAdminCentralOneRoutes(app, pool);

initDatabase()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[SOKOVMCDIGITAL] Servidor activo en puerto ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[STARTUP_DB_ERROR]", err);
    process.exit(1);
  });
