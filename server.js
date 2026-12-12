const express = require("express");
const path = require("path");
const { Pool } = require("pg");
const SUPPLIER_CONFIG = require("./config/supplier-central-one");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "sokovmcdigital2026";
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || SUPPLIER_CONFIG.whatsappSupport;

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    })
  : null;

const memoryOrders = [];
const usedPaymentRefs = new Set();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function initDb() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      order_code VARCHAR(40) UNIQUE NOT NULL,
      game VARCHAR(80) NOT NULL,
      package_name VARCHAR(120) NOT NULL,
      player_id VARCHAR(80) NOT NULL,
      region VARCHAR(80) NOT NULL,
      whatsapp VARCHAR(40) NOT NULL,
      price_bs NUMERIC(12, 2) NOT NULL,
      coupon_code VARCHAR(40),
      payment_ref VARCHAR(80) NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'pendiente',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}

function checkAdmin(req, res, next) {
  const provided =
    req.headers["x-admin-key"] ||
    req.query.admin_key ||
    (req.body && req.body.admin_key) ||
    "";
  if (provided !== ADMIN_KEY) {
    return res.status(401).json({ ok: false, error: "Clave de administrador incorrecta" });
  }
  next();
}

app.get("/api/health", async (_req, res) => {
  let dbStatus = "memory";
  if (pool) {
    try {
      await pool.query("SELECT 1");
      dbStatus = "postgres";
    } catch (_e) {
      dbStatus = "postgres_error";
    }
  }
  res.json({
    ok: true,
    service: "sokovmcdigital",
    provider: SUPPLIER_CONFIG.provider,
    db: dbStatus,
  });
});

app.get("/api/config", (_req, res) => {
  res.json({
    ok: true,
    storeName: "sokovmcdigital",
    whatsapp: WHATSAPP_NUMBER,
    provider: SUPPLIER_CONFIG.provider,
    couponCode: SUPPLIER_CONFIG.couponCode,
  });
});

app.get("/api/supplier-catalog", (_req, res) => {
  res.json({
    ok: true,
    supplier: SUPPLIER_CONFIG,
  });
});

app.post("/api/orders", async (req, res) => {
  try {
    const {
      game,
      package_name,
      player_id,
      region,
      whatsapp,
      price_bs,
      coupon_code,
      payment_ref,
    } = req.body || {};

    if (!game || !package_name || !player_id || !region || !payment_ref) {
      return res.status(400).json({
        ok: false,
        error: "Completa juego, paquete, ID, región y referencia de pago",
      });
    }

    const cleanRef = String(payment_ref).trim();
    if (usedPaymentRefs.has(cleanRef)) {
      return res.status(409).json({
        ok: false,
        error: "Esa referencia de Pago Móvil ya fue registrada",
      });
    }

    const cleanPrice = Number(price_bs);
    if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) {
      return res.status(400).json({ ok: false, error: "Monto inválido" });
    }

    const orderCode = `SKV-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const cleanWa = String(whatsapp || WHATSAPP_NUMBER).trim();
    const cleanCoupon = coupon_code ? String(coupon_code).trim() : null;

    if (pool) {
      const dup = await pool.query(
        "SELECT id FROM orders WHERE payment_ref = $1 LIMIT 1",
        [cleanRef]
      );
      if (dup.rows.length > 0) {
        return res.status(409).json({
          ok: false,
          error: "Esa referencia de Pago Móvil ya fue registrada",
        });
      }

      const { rows } = await pool.query(
        `INSERT INTO orders
          (order_code, game, package_name, player_id, region, whatsapp, price_bs, coupon_code, payment_ref, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pendiente')
         RETURNING *`,
        [
          orderCode,
          String(game).trim(),
          String(package_name).trim(),
          String(player_id).trim(),
          String(region).trim(),
          cleanWa,
          cleanPrice.toFixed(2),
          cleanCoupon,
          cleanRef,
        ]
      );
      usedPaymentRefs.add(cleanRef);
      return res.status(201).json({ ok: true, order: rows[0] });
    }

    const order = {
      id: memoryOrders.length + 1,
      order_code: orderCode,
      game: String(game).trim(),
      package_name: String(package_name).trim(),
      player_id: String(player_id).trim(),
      region: String(region).trim(),
      whatsapp: cleanWa,
      price_bs: cleanPrice.toFixed(2),
      coupon_code: cleanCoupon,
      payment_ref: cleanRef,
      status: "pendiente",
      created_at: new Date().toISOString(),
    };
    usedPaymentRefs.add(cleanRef);
    memoryOrders.unshift(order);
    return res.status(201).json({ ok: true, order });
  } catch (err) {
    console.error("Error creando pedido:", err);
    return res.status(500).json({ ok: false, error: "Error al guardar el pedido" });
  }
});

app.get("/api/orders", checkAdmin, async (_req, res) => {
  try {
    if (pool) {
      const { rows } = await pool.query("SELECT * FROM orders ORDER BY id DESC LIMIT 200");
      return res.json({ ok: true, orders: rows });
    }
    return res.json({ ok: true, orders: memoryOrders });
  } catch (err) {
    console.error("Error consultando pedidos:", err);
    return res.status(500).json({ ok: false, error: "Error al leer pedidos" });
  }
});

app.patch("/api/orders/:id", checkAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    const allowed = ["pendiente", "entregado", "rechazado"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ ok: false, error: "Estado no válido" });
    }

    if (pool) {
      const { rows } = await pool.query(
        "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
      );
      if (!rows.length) {
        return res.status(404).json({ ok: false, error: "Pedido no encontrado" });
      }
      return res.json({ ok: true, order: rows[0] });
    }

    const found = memoryOrders.find((o) => o.id === id);
    if (!found) {
      return res.status(404).json({ ok: false, error: "Pedido no encontrado" });
    }
    found.status = status;
    return res.json({ ok: true, order: found });
  } catch (err) {
    console.error("Error actualizando pedido:", err);
    return res.status(500).json({ ok: false, error: "Error al actualizar pedido" });
  }
});

app.get("/admin", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`sokovmcdigital corriendo en puerto ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error iniciando BD:", err);
    app.listen(PORT, () => {
      console.log(`sokovmcdigital corriendo en puerto ${PORT} (sin BD)`);
    });
  });
