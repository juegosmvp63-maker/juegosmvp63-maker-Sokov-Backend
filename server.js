const express = require("express");
const path = require("path");
const multer = require("multer");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }document.getElementById("verifyIdBtn").addEventListener("click", async () => {
  const playerId = document.getElementById("playerIdInput").value.trim();
  const serverId = document.getElementById("serverIdInput").value.trim();
  const statusEl = document.getElementById("verifiedStatus");
  const btn = document.getElementById("verifyIdBtn");

  statusEl.className = "status-msg";
  if (!playerId || playerId.length < 3) {
    statusEl.classList.add("status-err");
    statusEl.textContent = "Ingresa un ID válido antes de verificar.";
    return;
  }

  const samplePack = state.selectedItem || getGameItems(state.selectedGame)[0];
  if (!samplePack || !samplePack.catalogItemId) {
    statusEl.classList.add("status-err");
    statusEl.textContent = "Selecciona primero un paquete del juego para validar el ID.";
    return;
  }

  btn.disabled = true;
  btn.textContent = "Verificando...";
  try {
    const res = await fetch("/api/verify-id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: samplePack.catalogItemId,
        playerId,
        serverId
      })
    });
    const data = await res.json();
    if (data.ok) {
      statusEl.classList.add("status-ok");
      statusEl.textContent = data.nickname
        ? `ID verificado: ${data.nickname} (${playerId})`
        : `ID verificado correctamente (${playerId}).`;
    } else {
      statusEl.classList.add("status-err");
      statusEl.textContent = data.error || "No se pudo verificar el nombre. Revisa tu ID.";
    }
  } catch {
    statusEl.classList.add("status-err");
    statusEl.textContent = "Error al conectar con el verificador.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Verificar ID";
  }
});
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));app.post("/api/verify-id", async (req, res) => {
  try {
    const { product_id, playerId, serverId } = req.body;
    if (!product_id || !playerId) {
      return res.status(400).json({ ok: false, error: "Faltan datos para verificar el ID." });
    }

    const target_payload = { player_id: String(playerId).trim() };
    if (serverId) target_payload.server = String(serverId).trim();

    const response = await fetch("https://portal.centraloneglobal.com/api/v1/player/validate", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.CENTRAL_ONE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ product_id, target_payload })
    });

    const data = await response.json();

    if (data.status === "valid") {
      return res.json({ ok: true, status: "valid", nickname: data.player?.name || null });
    }
    if (data.status === "invalid") {
      return res.json({ ok: false, status: "invalid", error: "Ese ID no existe para este juego." });
    }
    return res.json({
      ok: false,
      status: "unverified",
      error: "No se pudo verificar el nombre automáticamente. Revisa bien tu ID."
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Error conectando con el verificador." });
  }
});

const DEFAULT_MARGIN = Number(process.env.PROFIT_MARGIN || 0.25);
const VES_RATE = Number(process.env.VES_RATE || 1000);

// Configura tus paquetes y catalogItemId reales.
// hidden: true oculta el paquete de la pagina web y bloquea pedidos para ese item.
const allowedPacks = [
  {
    id: "ff-110-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "110 Diamantes (100 + 10% bono)",
    costUsd: 0.7088,
    fixedSaleUsd: 0.89,
    fixedSaleVes: 890.0,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_110",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-pase-1",
    game: "Free Fire",
    category: "Pases",
    label: "Pase Free Fire",
    costUsd: 1.5,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_PASE",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-tarjeta-1",
    game: "Free Fire",
    category: "Tarjetas",
    label: "Tarjeta Free Fire",
    costUsd: 2.0,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_TARJETA",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-subida-nivel-1",
    game: "Free Fire",
    category: "Subida de nivel",
    label: "Subida de nivel Free Fire",
    costUsd: 1.2,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_NIVEL",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-50-oro",
    game: "Blood Strike",
    category: "Oro",
    label: "50 de oro",
    costUsd: 0.3971,
    margin: 0.25,
    hidden: true,
    catalogItemId: "REEMPLAZAR_UUID_BS_50_ORO",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-pack-2",
    game: "Blood Strike",
    category: "Oro",
    label: "Paquete Blood Strike 2",
    costUsd: 0.8,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_2",
    targetFieldKey: "player_id"
  },
  {
    id: "ml-pack-1",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "Paquete Mobile Legends 1",
    costUsd: 0.0819,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_ML_1",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "ab-pack-1",
    game: "Arena Breakout",
    category: "Bonos",
    label: "Paquete Arena Breakout 1",
    costUsd: 0.7237,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_1",
    targetFieldKey: "player_id"
  },
  {
    id: "pubg-pack-1",
    game: "PUBG Mobile",
    category: "UC",
    label: "Paquete PUBG Mobile 1",
    costUsd: 0.3333,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_PUBG_1",
    targetFieldKey: "player_id"
  }
];

function getPackWithPrices(packId) {
  const pack = allowedPacks.find((p) => p.id === packId && !p.hidden);
  if (!pack) return null;

  const activeMargin = typeof pack.margin === "number" ? pack.margin : DEFAULT_MARGIN;
  const salePriceUsd =
    typeof pack.fixedSaleUsd === "number"
      ? Number(pack.fixedSaleUsd.toFixed(2))
      : Number((pack.costUsd * (1 + activeMargin)).toFixed(2));

  const salePriceVes =
    typeof pack.fixedSaleVes === "number"
      ? Number(pack.fixedSaleVes.toFixed(2))
      : Number((salePriceUsd * VES_RATE).toFixed(2));

  const profitUsd = Number((salePriceUsd - pack.costUsd).toFixed(4));

  return {
    ...pack,
    salePriceUsd,
    salePriceVes,
    profitUsd
  };
}

function buildPublicCatalog() {
  const games = [
    "Free Fire",
    "Blood Strike",
    "Mobile Legends",
    "Arena Breakout",
    "PUBG Mobile"
  ];

  const items = allowedPacks
    .filter((p) => games.includes(p.game) && !p.hidden)
    .map((p) => {
      const full = getPackWithPrices(p.id);
      return {
        id: full.id,
        game: full.game,
        category: full.category,
        label: full.label,
        salePriceUsd: full.salePriceUsd,
        salePriceVes: full.salePriceVes
      };
    });

  return { games, items, vesRate: VES_RATE };
}

function buildTargetPayload(order, pack) {
  const payload = {};
  const primaryKey = pack.targetFieldKey || "player_id";
  payload[primaryKey] = order.playerId;

  if (order.serverId && pack.serverFieldKey) {
    payload[pack.serverFieldKey] = order.serverId;
  } else if (order.serverId) {
    payload.server_id = order.serverId;
  }

  return payload;
}

async function createCentralOneOrder(order, pack) {
  const baseUrl =
    process.env.CENTRAL_ONE_API_URL || "https://portal.centraloneglobal.com/api/v1";
  const apiKey = process.env.CENTRAL_ONE_API_KEY;

  if (!apiKey) {
    throw new Error("Falta CENTRAL_ONE_API_KEY en las variables de entorno.");
  }

  if (!pack.catalogItemId || pack.catalogItemId.startsWith("REEMPLAZAR_")) {
    throw new Error(`Configura un catalogItemId valido para ${pack.game} (${pack.label}).`);
  }

  const response = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "Idempotency-Key": order.idempotencyKey
    },
    body: JSON.stringify({
      items: [
        {
          catalog_item_id: pack.catalogItemId,
          quantity: 1,
          target_payload: buildTargetPayload(order, pack),
          expected_unit_price: Number(pack.costUsd.toFixed(4))
        }
      ],
      note: `Pedido ${order.orderId} (${order.paymentMethod}: ${order.paymentReference})`.slice(0, 500)
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data?.error?.message || `Error de Central One (${response.status})`);
    err.statusCode = response.status;
    err.code = data?.error?.code || `HTTP_${response.status}`;
    err.details = data?.error || data;
    throw err;
  }

  return data;
}

const orders = new Map();

app.get("/api/catalog", (req, res) => {
  const { games, items, vesRate } = buildPublicCatalog();
  res.json({ ok: true, games, items, vesRate });
});

app.post("/api/orders", upload.single("receipt"), async (req, res) => {
  try {
    const { game, itemId, playerId, serverId, paymentMethod, paymentReference } = req.body;
    const pack = getPackWithPrices(itemId);

    if (!pack || pack.game !== game || !playerId || String(playerId).trim().length < 3) {
      return res.status(400).json({
        ok: false,
        error: "Selecciona uno de los 5 juegos, un paquete valido y el ID del jugador."
      });
    }

    if (!["pago_movil", "binance"].includes(paymentMethod)) {
      return res.status(400).json({
        ok: false,
        error: "El metodo de pago debe ser pago_movil o binance."
      });
    }

    if (!paymentReference || String(paymentReference).trim().length < 4) {
      return res.status(400).json({
        ok: false,
        error: "Ingresa el numero de referencia o ID de transaccion."
      });
    }

    const orderId = "SKV-" + crypto.randomBytes(3).toString("hex").toUpperCase();
    const idempotencyKey = `sokovmc_${orderId}_${crypto.randomUUID().replace(/-/g, "")}`;

    const order = {
      orderId,
      idempotencyKey,
      packId: pack.id,
      game: pack.game,
      category: pack.category,
      pack: pack.label,
      salePriceUsd: pack.salePriceUsd,
      salePriceVes: pack.salePriceVes,
      costUsd: pack.costUsd,
      profitUsd: pack.profitUsd,
      playerId: String(playerId).trim(),
      serverId: serverId ? String(serverId).trim() : null,
      paymentMethod,
      paymentReference: String(paymentReference).trim(),
      hasReceipt: Boolean(req.file),
      status: "PENDING_PAYMENT_REVIEW",
      providerOrder: null,
      createdAt: new Date().toISOString()
    };

    orders.set(orderId, order);

    return res.json({
      ok: true,
      orderId,
      status: order.status,
      summary: {
        game: order.game,
        pack: order.pack,
        playerId: order.playerId,
        paymentMethod: order.paymentMethod,
        priceUsd: order.salePriceUsd,
        priceVes: order.salePriceVes
      },
      message: "Pedido creado en espera de verificacion de pago."
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.get("/api/admin/orders", (req, res) => {
  if (!process.env.ADMIN_TOKEN || req.headers["x-admin-token"] !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "No autorizado." });
  }

  const list = Array.from(orders.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return res.json({ ok: true, orders: list });
});

app.post("/api/admin/orders/:orderId/approve", async (req, res) => {
  if (!process.env.ADMIN_TOKEN || req.headers["x-admin-token"] !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "No autorizado." });
  }

  const order = orders.get(req.params.orderId);
  if (!order) {
    return res.status(404).json({ ok: false, error: "Pedido no encontrado." });
  }

  if (order.providerOrder?.id) {
    return res.json({
      ok: true,
      message: "La orden ya fue enviada a Central One anteriormente.",
      order
    });
  }

  const pack = getPackWithPrices(order.packId);
  if (!pack) {
    return res.status(400).json({ ok: false, error: "Paquete no encontrado en configuracion." });
  }

  try {
    order.status = "SENDING_TO_PROVIDER";
    orders.set(order.orderId, order);

    const providerResponse = await createCentralOneOrder(order, pack);
    const createdOrder = providerResponse.order || providerResponse;

    order.status = createdOrder.status || "PROCESSING";
    order.providerOrder = createdOrder;
    order.priceChanges = providerResponse.price_changes || null;
    order.approvedAt = new Date().toISOString();
    delete order.lastError;
    orders.set(order.orderId, order);

    return res.json({
      ok: true,
      message: "Pago aprobado y pedido enviado a Central One.",
      order
    });
  } catch (err) {
    order.status = "PROVIDER_ERROR";
    order.lastError = {
      code: err.code || "UNKNOWN",
      message: err.message,
      details: err.details || null
    };
    orders.set(order.orderId, order);

    return res.status(502).json({
      ok: false,
      error: `Error al enviar a Central One: ${err.message}`,
      order
    });
  }
});

app.listen(PORT, () => {
  console.log(`SokovMC Digital corriendo en puerto ${PORT}`);
});
