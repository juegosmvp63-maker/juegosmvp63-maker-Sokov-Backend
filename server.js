require("dotenv").config();
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const { Pool } = require("pg");
const {
  generateIdempotencyKey,
  verifyWebhookSignature,
  normalizeCentralOneEvent,
  createCentralOneOrder,
  verifyPlayerAccount
} = require("./centralOne");

const app = express();
const PORT = Number(process.env.PORT || 3000);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

function resolvePublicDir() {
  const candidates = [
    path.join(__dirname, "public"),
    path.join(__dirname, "..", "public"),
    path.join(process.cwd(), "public"),
    path.join(process.cwd(), "sok77", "public")
  ];
  for (const p of candidates) {
    if (fs.existsSync(path.join(p, "index.html"))) return p;
  }
  return candidates[0];
}

function resolvePublicFile(filename) {
  return path.join(resolvePublicDir(), filename);
}

const uploadsDir = path.join(resolvePublicDir(), "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase().replace(/[^a-z0-9.]/g, "") || ".jpg";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".pdf"].includes(ext) ? ext : ".jpg";
    cb(null, `comp_${Date.now()}_${crypto.randomBytes(4).toString("hex")}${safeExt}`);
  }
});

const uploadReceipt = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("invalid_receipt_type"));
    }
    return cb(null, true);
  }
});

function getWebhookSecret() {
  return process.env.CO_WEBHOOK_SECRET || process.env.CENTRAL_ONE_WEBHOOK_SECRET || "";
}

// Descuento SOKOV77: resta 20 Bs. en backend sin mostrar aviso en el frontend
const PROMO_CODES = {
  SOKOV77: {
    code: "SOKOV77",
    discountBs: 20,
    active: true
  }
};

function aplicarCuponBs(priceBs, rawCouponCode) {
  const base = Number(priceBs ?? 0);
  const cleanCode = String(rawCouponCode || "").trim().toUpperCase();

  if (!cleanCode) {
    return {
      appliedCoupon: null,
      discountBs: 0,
      finalAmountBs: Number(base.toFixed(2))
    };
  }

  const promo = PROMO_CODES[cleanCode];
  if (!promo || !promo.active) {
    return {
      error: "invalid_coupon",
      finalAmountBs: Number(base.toFixed(2))
    };
  }

  const discountBs = Math.min(base, Number(promo.discountBs));
  const finalAmountBs = Number(Math.max(0, base - discountBs).toFixed(2));

  return {
    appliedCoupon: promo.code,
    discountBs,
    finalAmountBs
  };
}

// Precios de lista (sin los +30 Bs. adicionales)
const FREE_FIRE_SEED = [
  { productKey: "ff-110-dias", name: "110 Diamantes", priceBs: 890 },
  { productKey: "ff-341-dias", name: "341 Diamantes", priceBs: 2610 },
  { productKey: "ff-572-dias", name: "572 Diamantes", priceBs: 4260 },
  { productKey: "ff-1166-dias", name: "1.166 Diamantes", price_bs: 8135 },
  { productKey: "ff-2398-dias", name: "2.398 Diamantes", priceBs: 16060 },
  { productKey: "ff-6160-dias", name: "6.160 Diamantes", priceBs: 40850 },
  { productKey: "ff-pase-booyah", name: "Pase Booyah", priceBs: 2910 },
  { productKey: "ff-semanal-basica", name: "Tarjeta Semanal Basica", priceBs: 500 },
  { productKey: "ff-semanal", name: "Tarjeta Semanal", priceBs: 1860 },
  { productKey: "ff-mensual", name: "Tarjeta Mensual", priceBs: 8570 },
  { productKey: "ff-nivel-6", name: "Paquete de Nivel - Nv. 6", priceBs: 340 },
  { productKey: "ff-nivel-10-25", name: "Paquete de Nivel - Nv. 10-25", priceBs: 515 },
  { productKey: "ff-nivel-30", name: "Paquete de Nivel - Nv. 30", priceBs: 850 }
].map((x) => ({ ...x, priceBs: x.priceBs ?? x.price_bs }));

const BLOOD_STRIKE_SEED = [
  { productKey: "bs-105-bc", name: "105 BC", priceBs: 880 },
  { productKey: "bs-320-bc", name: "320 BC", priceBs: 2640 },
  { productKey: "bs-540-bc", name: "540 BC", priceBs: 4400 },
  { productKey: "bs-645-bc", name: "645 BC", priceBs: 5315 },
  { productKey: "bs-860-bc", name: "860 BC", priceBs: 7090 },
  { productKey: "bs-1100-bc", name: "1.100 BC", priceBs: 8800 },
  { productKey: "bs-1310-bc", name: "1.310 BC", priceBs: 10655 },
  { productKey: "bs-1640-bc", name: "1.640 BC", priceBs: 13315 },
  { productKey: "bs-2260-bc", name: "2.260 BC", priceBs: 17590 },
  { productKey: "bs-2800-bc", name: "2.800 BC", priceBs: 22195 },
  { productKey: "bs-3360-bc", name: "3.360 BC", priceBs: 26650 },
  { productKey: "bs-5800-bc", name: "5.800 BC", priceBs: 43970 },
  { productKey: "bs-9160-bc", name: "9.160 BC", priceBs: 71065 },
  { productKey: "bs-10260-bc", name: "10.260 BC", priceBs: 79945 },
  { productKey: "bs-17400-bc", name: "17.400 BC", priceBs: 133240 },
  { productKey: "bs-23200-bc", name: "23.200 BC", priceBs: 177655 },
  { productKey: "bs-29000-bc", name: "29.000 BC", priceBs: 222070 },
  { productKey: "bs-58000-bc", name: "58.000 BC", priceBs: 444140 },
  { productKey: "bs-lucky-bag-week", name: "Lucky Bag Week", priceBs: 955 },
  { productKey: "bs-season-pass", name: "Season Pass", priceBs: 1040 },
  { productKey: "bs-level-up-pass", name: "Level Up Pass", priceBs: 1940 },
  { productKey: "bs-strike-pass-elite", name: "Strike Pass Elite", priceBs: 3765 },
  { productKey: "bs-strike-pass-premium", name: "Strike Pass Premium", priceBs: 8610 }
];

const ARENA_BREAKOUT_SEED = [
  { productKey: "abg-66-bonds", name: "66 Bonds", priceBs: 1060, costUsdt: 0.95 },
  { productKey: "abg-335-bonds", name: "335 Bonds", priceBs: 5000, costUsdt: 4.65 },
  { productKey: "abg-675-bonds", name: "675 Bonds", priceBs: 10000, costUsdt: 9.15 },
  { productKey: "abg-monthly-advanced", name: "Monthly Advanced", priceBs: 1170, costUsdt: 1.05 },
  { productKey: "abg-monthly-premium", name: "Monthly Premium", priceBs: 4270, costUsdt: 4.10 }
];

const HONOR_OF_KINGS_SEED = [
  { productKey: "hok-16-tokens", name: "16 Tokens", priceBs: 245, costUsdt: 0.22 },
  { productKey: "hok-80-tokens", name: "80 Tokens", priceBs: 1140, costUsdt: 1.02 },
  { productKey: "hok-240-tokens", name: "240 Tokens", priceBs: 3150, costUsdt: 3.00 },
  { productKey: "hok-400-tokens", name: "400 Tokens", priceBs: 5300, costUsdt: 4.95 },
  { productKey: "hok-560-tokens", name: "560 Tokens", priceBs: 7325, costUsdt: 6.90 },
  { productKey: "hok-830-tokens", name: "830 Tokens", priceBs: 10170, costUsdt: 9.75 },
  { productKey: "hok-weekly-card", name: "Weekly Card", priceBs: 1250, costUsdt: 1.12 },
  { productKey: "hok-weekly-card-plus", name: "Weekly Card Plus", priceBs: 3400, costUsdt: 3.30 }
];

const MOBILE_LEGENDS_SEED = [
  { productKey: "mlbb-86-dias", name: "86 Diamantes", priceBs: 1675, costUsdt: 1.50 },
  { productKey: "mlbb-172-dias", name: "172 Diamantes", priceBs: 3190, costUsdt: 2.95 },
  { productKey: "mlbb-257-dias", name: "257 Diamantes", priceBs: 4270, costUsdt: 4.10 },
  { productKey: "mlbb-343-dias", name: "343 Diamantes", priceBs: 6075, costUsdt: 5.45 },
  { productKey: "mlbb-514-dias", name: "514 Diamantes", priceBs: 9020, costUsdt: 8.10 },
  { productKey: "mlbb-elite-semanal", name: "Paquete Elite Semanal", priceBs: 1060, costUsdt: 0.95 },
  { productKey: "mlbb-pase-semanal", name: "Pase Semanal", priceBs: 2010, costUsdt: 1.80 },
  { productKey: "mlbb-elite-mensual", name: "Paquete Elite Mensual", priceBs: 4080, costUsdt: 4.50 },
  { productKey: "mlbb-twilight-pass", name: "Twilight Pass", priceBs: 10100, costUsdt: 9.15 }
];

const PUBG_MOBILE_SEED = [
  { productKey: "pubgm-60-uc", name: "60 UC", priceBs: 1070, costUsdt: 1.05 },
  { productKey: "pubgm-325-uc", name: "325 UC", priceBs: 5350, costUsdt: 5.25 },
  { productKey: "pubgm-1800-uc", name: "1800 UC", priceBs: 28765, costUsdt: 25.80 },
  { productKey: "pubgm-elite-pass-50", name: "Elite Pass (LV1-50)", priceBs: 6200, costUsdt: 5.90 },
  { productKey: "pubgm-elite-pass-100", name: "Elite Pass (LV1-100)", priceBs: 12045, costUsdt: 11.70 },
  { productKey: "pubgm-prime-1m", name: "Prime (1 Mes)", priceBs: 1120, costUsdt: 1.05 },
  { productKey: "pubgm-prime-plus-1m", name: "Prime Plus (1 Mes)", priceBs: 10200, costUsdt: 9.75 }
];

const ALL_SEEDS = [
  ...FREE_FIRE_SEED.map((x) => ({ ...x, game: "Free Fire" })),
  ...BLOOD_STRIKE_SEED.map((x) => ({ ...x, game: "Blood Strike" })),
  ...ARENA_BREAKOUT_SEED.map((x) => ({ ...x, game: "Arena Breakout Global" })),
  ...HONOR_OF_KINGS_SEED.map((x) => ({ ...x, game: "Honor of Kings Global" })),
  ...MOBILE_LEGENDS_SEED.map((x) => ({ ...x, game: "Mobile Legends Global" })),
  ...PUBG_MOBILE_SEED.map((x) => ({ ...x, game: "PUBG Mobile Global" }))
];

async function ensureDefaultCatalog(client) {
  for (const item of ALL_SEEDS) {
    await client.query(
      `
      INSERT INTO catalog_products (
        product_key, game, name, price_bs, reseller_price,
        currency, in_stock, in_catalog, available_for_sale, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, 'USD', TRUE, TRUE, TRUE, NOW())
      ON CONFLICT (product_key) DO NOTHING
      `,
      [item.productKey, item.game, item.name, item.priceBs, item.costUsdt || null]
    );
  }
}

async function ensureOrdersSchema(client) {
  await client.query(`ALTER TABLE orders ADD COLUMN IF NOT EXISTS receipt_url VARCHAR(255)`);
}

app.post("/webhooks/central-one", express.raw({ type: "*/*" }), async (req, res) => {
  const signature =
    req.header("X-CentralOne-Signature") ||
    req.header("x-centralone-signature") ||
    req.header("X-Signature") ||
    req.header("x-signature");
  const timestamp =
    req.header("X-CentralOne-Timestamp") ||
    req.header("x-centralone-timestamp") ||
    req.header("X-Timestamp") ||
    req.header("x-timestamp");
  const secret = getWebhookSecret();

  if (secret && !verifyWebhookSignature(req.body, timestamp, signature, secret)) {
    return res.status(401).json({ ok: false, error: "invalid_signature" });
  }

  let parsed = {};
  try {
    parsed = JSON.parse(Buffer.isBuffer(req.body) ? req.body.toString("utf8") : String(req.body || "{}"));
  } catch (_err) {
    return res.status(400).json({ ok: false, error: "invalid_json" });
  }

  const normalized = normalizeCentralOneEvent(parsed);
  if (!normalized.eventId) {
    return res.status(400).json({ ok: false, error: "missing_event_id" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const inserted = await client.query(
      `
      INSERT INTO webhook_events (event_id, sequence_num, event_type, payload)
      VALUES ($1, $2, $3, $4::jsonb)
      ON CONFLICT (event_id) DO NOTHING
      RETURNING id
      `,
      [normalized.eventId, normalized.sequence, normalized.type, JSON.stringify(parsed)]
    );

    if (inserted.rowCount === 0) {
      await client.query("COMMIT");
      return res.status(200).json({ ok: true, duplicate: true });
    }

    await client.query("COMMIT");
    return res.status(200).json({ ok: true, eventId: normalized.eventId });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error en webhook Central One:", err);
    return res.status(500).json({ ok: false, error: "webhook_error" });
  } finally {
    client.release();
  }
});

app.use(express.json());
app.use(express.static(resolvePublicDir()));

app.get("/api/config/pago-movil", (_req, res) => {
  return res.status(200).json({
    ok: true,
    pagoMovil: {
      bankCode: process.env.PAGO_MOVIL_BANK_CODE || "0102",
      bankName: process.env.PAGO_MOVIL_BANK_NAME || "Banco de Venezuela",
      idNumber: process.env.PAGO_MOVIL_ID || "27796384",
      phone: process.env.PAGO_MOVIL_PHONE || "04128043503",
      whatsapp: process.env.SUPPORT_WHATSAPP || "04128043503"
    }
  });
});

app.post("/api/verify-player", async (req, res) => {
  const { game, playerId, zoneId, productKey } = req.body || {};
  const cleanId = String(playerId || "").trim();
  if (!cleanId) {
    return res.status(400).json({ ok: false, error: "missing_player_id", message: "Ingresa un ID de Jugador / UID." });
  }

  let prod = null;
  if (productKey && process.env.DATABASE_URL) {
    try {
      const r = await pool.query(`SELECT sku, product_id FROM catalog_products WHERE product_key = $1`, [String(productKey).trim()]);
      if (r.rowCount > 0) prod = r.rows[0];
    } catch (_e) {}
  }

  const result = await verifyPlayerAccount({
    apiBaseUrl: process.env.CO_API_BASE_URL,
    apiKey: process.env.CO_API_KEY,
    game: game || "Juego",
    playerId: cleanId,
    zoneId: zoneId || null,
    productKey: productKey || null,
    sku: prod?.sku || null,
    productId: prod?.product_id || null
  });

  if (!result.ok || result.verified === false) {
    return res.status(400).json({
      ok: false,
      verified: false,
      message: result.message || "No se pudo verificar el ID ingresado."
    });
  }

  return res.status(200).json({
    ok: true,
    verified: true,
    simulated: Boolean(result.simulated),
    nickname: result.nickname || `UID ${cleanId}`
  });
});

app.get("/api/catalog", async (_req, res) => {
  try {
    if (!process.env.DATABASE_URL) {
      return res.status(200).json({
        ok: true,
        products: ALL_SEEDS.map((x) => ({
          product_key: x.productKey,
          product_id: null,
          sku: null,
          game: x.game,
          name: x.name,
          price_bs: x.priceBs,
          in_stock: true,
          available_for_sale: true
        }))
      });
    }
    const client = await pool.connect();
    try {
      await ensureDefaultCatalog(client);
      const result = await client.query(
        `
        SELECT product_key, product_id, sku, game, name, price_bs, in_stock, available_for_sale
        FROM catalog_products
        WHERE available_for_sale = TRUE AND in_catalog = TRUE
        ORDER BY game ASC, price_bs ASC
        `
      );
      return res.status(200).json({ ok: true, products: result.rows });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error("Error obteniendo catalogo:", err);
    return res.status(500).json({ ok: false, error: "catalog_error" });
  }
});

function handleOrderUpload(req, res, next) {
  uploadReceipt.single("receiptFile")(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ ok: false, error: "receipt_too_large", message: "El comprobante supera el limite de 5 MB." });
    }
    return res.status(400).json({ ok: false, error: "invalid_receipt", message: "Formato de comprobante no valido (usa JPG, PNG, WEBP o PDF)." });
  });
}

app.post("/api/orders", handleOrderUpload, async (req, res) => {
  const { productKey, playerId, zoneId, paymentRef, reportedAmountBs, couponCode } = req.body || {};

  if (!productKey || !playerId || !paymentRef) {
    return res.status(400).json({ ok: false, error: "missing_required_fields" });
  }

  const cleanRef = String(paymentRef).trim();
  const numericAmount = Number(reportedAmountBs);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ ok: false, error: "invalid_reported_amount" });
  }

  const receiptUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await ensureDefaultCatalog(client);
    await ensureOrdersSchema(client);

    const dupRef = await client.query(`SELECT id FROM orders WHERE payment_ref = $1`, [cleanRef]);
    if (dupRef.rowCount > 0) {
      await client.query(
        `INSERT INTO security_logs (event_type, payment_ref, details) VALUES ('duplicate_payment_ref', $1, $2::jsonb)`,
        [cleanRef, JSON.stringify({ productKey, playerId, reportedAmountBs: numericAmount })]
      );
      await client.query("COMMIT");
      return res.status(409).json({
        ok: false,
        error: "duplicate_payment_ref",
        message: "Esta referencia de Pago Movil ya fue registrada."
      });
    }

    const prodRes = await client.query(
      `SELECT * FROM catalog_products WHERE product_key = $1 AND available_for_sale = TRUE`,
      [String(productKey).trim()]
    );
    if (prodRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ ok: false, error: "product_not_found" });
    }

    const product = prodRes.rows[0];
    const basePriceBs = Number(product.price_bs);
    const couponInfo = aplicarCuponBs(basePriceBs, couponCode);
    const expectedAmountBs = couponInfo.finalAmountBs;
    const amountMismatch = Math.abs(numericAmount - expectedAmountBs) > 0.01;
    const orderCode = `SKV-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const insertOrder = await client.query(
      `
      INSERT INTO orders (
        order_code, product_key, game, package_name, player_id, zone_id,
        payment_ref, receipt_url, reported_amount_bs, base_price_bs, coupon_code,
        discount_bs, expected_amount_bs, amount_mismatch, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'pending_review')
      RETURNING *
      `,
      [
        orderCode,
        product.product_key,
        product.game,
        product.name,
        String(playerId).trim(),
        zoneId ? String(zoneId).trim() : null,
        cleanRef,
        receiptUrl,
        numericAmount,
        basePriceBs,
        couponInfo.appliedCoupon || null,
        couponInfo.discountBs || 0,
        expectedAmountBs,
        amountMismatch
      ]
    );

    if (amountMismatch) {
      await client.query(
        `INSERT INTO security_logs (event_type, payment_ref, details) VALUES ('amount_mismatch', $1, $2::jsonb)`,
        [cleanRef, JSON.stringify({ orderCode, reportedAmountBs: numericAmount, expectedAmountBs })]
      );
    }

    await client.query("COMMIT");
    const created = insertOrder.rows[0];
    return res.status(201).json({
      ok: true,
      order: {
        orderCode: created.order_code,
        game: created.game,
        packageName: created.package_name,
        playerId: created.player_id,
        zoneId: created.zone_id,
        paymentRef: created.payment_ref,
        receiptUrl: created.receipt_url,
        reportedAmountBs: Number(created.reported_amount_bs),
        expectedAmountBs: Number(created.expected_amount_bs),
        amountMismatch: created.amount_mismatch,
        status: created.status
      }
    });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23505") {
      return res.status(409).json({ ok: false, error: "duplicate_payment_ref" });
    }
    console.error("Error creando pedido:", err);
    return res.status(500).json({ ok: false, error: "order_create_error" });
  } finally {
    client.release();
  }
});

function requireAdmin(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return next();
  const provided = req.header("x-admin-token") || req.query.token;
  if (provided !== token) {
    return res.status(401).json({ ok: false, error: "unauthorized_admin" });
  }
  return next();
}

app.get("/api/admin/orders", requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`);
    return res.status(200).json({ ok: true, orders: result.rows });
  } catch (err) {
    console.error("Error listando pedidos admin:", err);
    return res.status(500).json({ ok: false, error: "admin_orders_error" });
  }
});

app.get("/api/admin/catalog", requireAdmin, async (_req, res) => {
  const client = await pool.connect();
  try {
    await ensureDefaultCatalog(client);
    const result = await client.query(`SELECT * FROM catalog_products ORDER BY game ASC, price_bs ASC`);
    return res.status(200).json({ ok: true, products: result.rows });
  } catch (err) {
    console.error("Error listando catalogo admin:", err);
    return res.status(500).json({ ok: false, error: "admin_catalog_error" });
  } finally {
    client.release();
  }
});

app.patch("/api/admin/catalog/:productKey", requireAdmin, async (req, res) => {
  const { priceBs, sku, productId, availableForSale } = req.body || {};
  try {
    const result = await pool.query(
      `
      UPDATE catalog_products
      SET
        price_bs = COALESCE($2, price_bs),
        sku = COALESCE($3, sku),
        product_id = COALESCE($4, product_id),
        available_for_sale = COALESCE($5, available_for_sale),
        updated_at = NOW()
      WHERE product_key = $1
      RETURNING *
      `,
      [
        req.params.productKey,
        priceBs !== undefined ? Number(priceBs) : null,
        sku !== undefined ? String(sku).trim() : null,
        productId !== undefined ? String(productId).trim() : null,
        availableForSale !== undefined ? Boolean(availableForSale) : null
      ]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ ok: false, error: "product_not_found" });
    }
    return res.status(200).json({ ok: true, product: result.rows[0] });
  } catch (err) {
    console.error("Error actualizando producto:", err);
    return res.status(500).json({ ok: false, error: "catalog_update_error" });
  }
});

app.post("/api/admin/orders/:id/approve", requireAdmin, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const orderRes = await client.query(
      `SELECT o.*, c.sku, c.product_id
       FROM orders o
       LEFT JOIN catalog_products c ON c.product_key = o.product_key
       WHERE o.id = $1 FOR UPDATE OF o`,
      [Number(req.params.id)]
    );

    if (orderRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ ok: false, error: "order_not_found" });
    }

    const order = orderRes.rows[0];
    if (order.status === "approved" || order.status === "completed") {
      await client.query("COMMIT");
      return res.status(200).json({ ok: true, alreadyApproved: true, order });
    }

    const coResult = await createCentralOneOrder({
      apiBaseUrl: process.env.CO_API_BASE_URL,
      apiKey: process.env.CO_API_KEY,
      idempotencyKey: generateIdempotencyKey(`approve_${order.order_code}`),
      orderPayload: {
        externalOrderId: order.order_code,
        productKey: order.product_key,
        sku: order.sku || undefined,
        productId: order.product_id || undefined,
        playerId: order.player_id,
        zoneId: order.zone_id || undefined
      }
    });

    const updated = await client.query(
      `
      UPDATE orders
      SET
        status = 'approved',
        central_one_order_id = COALESCE($2, central_one_order_id),
        central_one_response = $3::jsonb,
        reviewed_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [
        order.id,
        coResult?.data?.orderId || coResult?.data?.id || null,
        JSON.stringify(coResult)
      ]
    );

    await client.query("COMMIT");
    return res.status(200).json({ ok: true, order: updated.rows[0], centralOne: coResult });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error aprobando pedido:", err);
    return res.status(500).json({ ok: false, error: "approve_error" });
  } finally {
    client.release();
  }
});

app.post("/api/admin/orders/:id/reject", requireAdmin, async (req, res) => {
  try {
    const updated = await pool.query(
      `
      UPDATE orders
      SET status = 'rejected', reviewed_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [Number(req.params.id)]
    );
    if (updated.rowCount === 0) {
      return res.status(404).json({ ok: false, error: "order_not_found" });
    }
    return res.status(200).json({ ok: true, order: updated.rows[0] });
  } catch (err) {
    console.error("Error rechazando pedido:", err);
    return res.status(500).json({ ok: false, error: "reject_error" });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(resolvePublicFile("index.html"));
});

app.listen(PORT, () => {
  console.log(`sokovmcdigital.com corriendo en puerto ${PORT}`);
});
