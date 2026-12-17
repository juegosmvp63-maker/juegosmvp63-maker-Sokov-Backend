const express = require("express");
const path = require("path");
const multer = require("multer");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getCentralOneApiKey() {
  return process.env.CO_API_KEY || process.env.CENTRAL_ONE_API_KEY;
}

app.post("/api/verify-id", async (req, res) => {
  try {
    const { product_id, playerId, serverId } = req.body;
    if (!product_id || !playerId) {
      return res.status(400).json({ ok: false, error: "Faltan datos para verificar el ID." });
    }

    const apiKey = getCentralOneApiKey();
    if (!apiKey) {
      return res.status(500).json({ ok: false, error: "Falta CO_API_KEY en las variables de entorno." });
    }

    const target_payload = { player_id: String(playerId).trim() };
    if (serverId) target_payload.server = String(serverId).trim();

    const response = await fetch("https://portal.centraloneglobal.com/api/v1/player/validate", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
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
  // --- FREE FIRE (Diamantes, Pases, Tarjetas y Nivel) ---
  {
    id: "ff-110-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "110 Diamantes",
    costUsd: 0.70,
    fixedSaleUsd: 0.86,
    fixedSaleVes: 860,
    hidden: false,
    catalogItemId: "TU-UUID-REAL-AQUI", // <-- Pon aquí el UUID real
    targetFieldKey: "player_id"
  },
  {
    id: "ff-341-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "341 Diamantes",
    costUsd: 2.05,
    fixedSaleUsd: 2.58,
    fixedSaleVes: 2580,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_341",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-572-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "572 Diamantes",
    costUsd: 3.38,
    fixedSaleUsd: 4.23,
    fixedSaleVes: 4230,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_572",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-1166-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "1.166 Diamantes",
    costUsd: 6.48,
    fixedSaleUsd: 8.11,
    fixedSaleVes: 8105,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_1166",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-2398-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "2.398 Diamantes",
    costUsd: 12.82,
    fixedSaleUsd: 16.03,
    fixedSaleVes: 16030,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_2398",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-6160-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "6.160 Diamantes",
    costUsd: 32.65,
    fixedSaleUsd: 40.82,
    fixedSaleVes: 40820,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_6160",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-pase-booyah",
    game: "Free Fire",
    category: "Pases",
    label: "Pase Booyah",
    costUsd: 2.30,
    fixedSaleUsd: 2.88,
    fixedSaleVes: 2880,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_PASE_BOOYAH",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-tarjeta-semanal-basica",
    game: "Free Fire",
    category: "Tarjetas",
    label: "Tarjeta Semanal Básica",
    costUsd: 0.38,
    fixedSaleUsd: 0.48,
    fixedSaleVes: 475,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_SEMANAL_BASICA",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-tarjeta-semanal",
    game: "Free Fire",
    category: "Tarjetas",
    label: "Tarjeta Semanal",
    costUsd: 1.46,
    fixedSaleUsd: 1.83,
    fixedSaleVes: 1830,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_SEMANAL",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-tarjeta-mensual",
    game: "Free Fire",
    category: "Tarjetas",
    label: "Tarjeta Mensual",
    costUsd: 6.83,
    fixedSaleUsd: 8.54,
    fixedSaleVes: 8540,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_MENSUAL",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-nivel-6",
    game: "Free Fire",
    category: "Subida de nivel",
    label: "Paquete de Nivel Nv. 6",
    costUsd: 0.25,
    fixedSaleUsd: 0.31,
    fixedSaleVes: 310,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_NV6",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-nivel-10-25",
    game: "Free Fire",
    category: "Subida de nivel",
    label: "Paquete de Nivel Nv. 10–25",
    costUsd: 0.40,
    fixedSaleUsd: 0.50,
    fixedSaleVes: 495,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_NV10_25",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-nivel-30",
    game: "Free Fire",
    category: "Subida de nivel",
    label: "Paquete de Nivel Nv. 30",
    costUsd: 0.65,
    fixedSaleUsd: 0.82,
    fixedSaleVes: 820,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_NV30",
    targetFieldKey: "player_id"
  },

  // --- BLOOD STRIKE (BC y Pases) ---
  {
    id: "bs-105-bc",
    game: "Blood Strike",
    category: "BC",
    label: "105 BC",
    costUsd: 0.70,
    fixedSaleUsd: 0.88,
    fixedSaleVes: 880,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_105",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-320-bc",
    game: "Blood Strike",
    category: "BC",
    label: "320 BC",
    costUsd: 2.11,
    fixedSaleUsd: 2.64,
    fixedSaleVes: 2640,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_320",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-540-bc",
    game: "Blood Strike",
    category: "BC",
    label: "540 BC",
    costUsd: 3.52,
    fixedSaleUsd: 4.40,
    fixedSaleVes: 4400,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_540",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-645-bc",
    game: "Blood Strike",
    category: "BC",
    label: "645 BC",
    costUsd: 4.26,
    fixedSaleUsd: 5.32,
    fixedSaleVes: 5315,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_645",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-860-bc",
    game: "Blood Strike",
    category: "BC",
    label: "860 BC",
    costUsd: 5.67,
    fixedSaleUsd: 7.09,
    fixedSaleVes: 7090,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_860",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-1100-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.100 BC",
    costUsd: 7.04,
    fixedSaleUsd: 8.80,
    fixedSaleVes: 8800,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_1100",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-1310-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.310 BC",
    costUsd: 8.53,
    fixedSaleUsd: 10.66,
    fixedSaleVes: 10655,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_1310",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-1640-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.640 BC",
    costUsd: 10.66,
    fixedSaleUsd: 13.32,
    fixedSaleVes: 13315,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_1640",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-2260-bc",
    game: "Blood Strike",
    category: "BC",
    label: "2.260 BC",
    costUsd: 14.07,
    fixedSaleUsd: 17.59,
    fixedSaleVes: 17590,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_2260",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-2800-bc",
    game: "Blood Strike",
    category: "BC",
    label: "2.800 BC",
    costUsd: 17.76,
    fixedSaleUsd: 22.20,
    fixedSaleVes: 22195,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_2800",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-3360-bc",
    game: "Blood Strike",
    category: "BC",
    label: "3.360 BC",
    costUsd: 21.32,
    fixedSaleUsd: 26.65,
    fixedSaleVes: 26650,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_3360",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-5800-bc",
    game: "Blood Strike",
    category: "BC",
    label: "5.800 BC",
    costUsd: 35.18,
    fixedSaleUsd: 43.97,
    fixedSaleVes: 43970,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_5800",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-9160-bc",
    game: "Blood Strike",
    category: "BC",
    label: "9.160 BC",
    costUsd: 56.86,
    fixedSaleUsd: 71.07,
    fixedSaleVes: 71065,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_9160",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-10260-bc",
    game: "Blood Strike",
    category: "BC",
    label: "10.260 BC",
    costUsd: 63.96,
    fixedSaleUsd: 79.95,
    fixedSaleVes: 79945,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_10260",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-17400-bc",
    game: "Blood Strike",
    category: "BC",
    label: "17.400 BC",
    costUsd: 106.59,
    fixedSaleUsd: 133.24,
    fixedSaleVes: 133240,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_17400",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-23200-bc",
    game: "Blood Strike",
    category: "BC",
    label: "23.200 BC",
    costUsd: 142.13,
    fixedSaleUsd: 177.66,
    fixedSaleVes: 177655,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_23200",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-29000-bc",
    game: "Blood Strike",
    category: "BC",
    label: "29.000 BC",
    costUsd: 177.66,
    fixedSaleUsd: 222.07,
    fixedSaleVes: 222070,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_29000",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-58000-bc",
    game: "Blood Strike",
    category: "BC",
    label: "58.000 BC",
    costUsd: 355.31,
    fixedSaleUsd: 444.14,
    fixedSaleVes: 444140,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_58000",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-lucky-bag-week",
    game: "Blood Strike",
    category: "Pases",
    label: "Lucky Bag Week",
    costUsd: 0.77,
    fixedSaleUsd: 0.96,
    fixedSaleVes: 955,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_LUCKY_BAG",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-season-pass",
    game: "Blood Strike",
    category: "Pases",
    label: "Season Pass",
    costUsd: 0.83,
    fixedSaleUsd: 1.04,
    fixedSaleVes: 1040,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_SEASON_PASS",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-level-up-pass",
    game: "Blood Strike",
    category: "Pases",
    label: "Level Up Pass",
    costUsd: 1.55,
    fixedSaleUsd: 1.94,
    fixedSaleVes: 1940,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_LEVEL_UP",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-strike-pass-elite",
    game: "Blood Strike",
    category: "Pases",
    label: "Strike Pass Elite",
    costUsd: 3.02,
    fixedSaleUsd: 3.77,
    fixedSaleVes: 3765,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_ELITE",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-strike-pass-premium",
    game: "Blood Strike",
    category: "Pases",
    label: "Strike Pass Premium",
    costUsd: 6.89,
    fixedSaleUsd: 8.61,
    fixedSaleVes: 8610,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_PREMIUM",
    targetFieldKey: "player_id"
  },

  // --- ARENA BREAKOUT GLOBAL (Bonos y Pases) ---
  {
    id: "ab-66-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "66 Bonds",
    costUsd: 0.7237,
    fixedSaleUsd: 0.95,
    fixedSaleVes: 1060,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_66",
    targetFieldKey: "player_id"
  },
  {
    id: "ab-335-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "335 Bonds",
    costUsd: 3.72,
    fixedSaleUsd: 4.65,
    fixedSaleVes: 5000,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_335",
    targetFieldKey: "player_id"
  },
  {
    id: "ab-675-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "675 Bonds",
    costUsd: 7.32,
    fixedSaleUsd: 9.15,
    fixedSaleVes: 10000,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_675",
    targetFieldKey: "player_id"
  },
  {
    id: "ab-monthly-advanced",
    game: "Arena Breakout",
    category: "Pases",
    label: "Monthly Advanced",
    costUsd: 0.84,
    fixedSaleUsd: 1.05,
    fixedSaleVes: 1170,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_MONTHLY_ADV",
    targetFieldKey: "player_id"
  },
  {
    id: "ab-monthly-premium",
    game: "Arena Breakout",
    category: "Pases",
    label: "Monthly Premium",
    costUsd: 3.28,
    fixedSaleUsd: 4.10,
    fixedSaleVes: 4270,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_MONTHLY_PREM",
    targetFieldKey: "player_id"
  },

  // --- HONOR OF KINGS GLOBAL (Tokens y Tarjetas) ---
  {
    id: "hok-16-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "16 Tokens",
    costUsd: 0.18,
    fixedSaleUsd: 0.22,
    fixedSaleVes: 245,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_16",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-80-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "80 Tokens",
    costUsd: 0.82,
    fixedSaleUsd: 1.02,
    fixedSaleVes: 1140,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_80",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-240-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "240 Tokens",
    costUsd: 2.40,
    fixedSaleUsd: 3.00,
    fixedSaleVes: 3150,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_240",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-400-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "400 Tokens",
    costUsd: 3.96,
    fixedSaleUsd: 4.95,
    fixedSaleVes: 5300,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_400",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-560-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "560 Tokens",
    costUsd: 5.52,
    fixedSaleUsd: 6.90,
    fixedSaleVes: 7325,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_560",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-830-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "830 Tokens",
    costUsd: 7.80,
    fixedSaleUsd: 9.75,
    fixedSaleVes: 10170,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_830",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-weekly-card",
    game: "Honor of Kings",
    category: "Tarjetas",
    label: "Weekly Card",
    costUsd: 0.90,
    fixedSaleUsd: 1.12,
    fixedSaleVes: 1250,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_WEEKLY",
    targetFieldKey: "player_id"
  },
  {
    id: "hok-weekly-card-plus",
    game: "Honor of Kings",
    category: "Tarjetas",
    label: "Weekly Card Plus",
    costUsd: 2.64,
    fixedSaleUsd: 3.30,
    fixedSaleVes: 3400,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_HOK_WEEKLY_PLUS",
    targetFieldKey: "player_id"
  },

  // --- MOBILE LEGENDS GLOBAL (Diamantes y Pases) ---
  {
    id: "mlbb-86-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "86 Diamantes",
    costUsd: 1.20,
    fixedSaleUsd: 1.50,
    fixedSaleVes: 1675,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_86",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-172-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "172 Diamantes",
    costUsd: 2.36,
    fixedSaleUsd: 2.95,
    fixedSaleVes: 3190,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_172",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-257-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "257 Diamantes",
    costUsd: 3.28,
    fixedSaleUsd: 4.10,
    fixedSaleVes: 4270,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_257",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-343-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "343 Diamantes",
    costUsd: 4.36,
    fixedSaleUsd: 5.45,
    fixedSaleVes: 6075,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_343",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-514-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "514 Diamantes",
    costUsd: 6.48,
    fixedSaleUsd: 8.10,
    fixedSaleVes: 9020,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_514",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-elite-semanal",
    game: "Mobile Legends",
    category: "Pases",
    label: "Paquete Élite Semanal",
    costUsd: 0.76,
    fixedSaleUsd: 0.95,
    fixedSaleVes: 1060,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_ELITE_SEM",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-pase-semanal",
    game: "Mobile Legends",
    category: "Pases",
    label: "Pase Semanal",
    costUsd: 1.44,
    fixedSaleUsd: 1.80,
    fixedSaleVes: 2010,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_PASE_SEM",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-elite-mensual",
    game: "Mobile Legends",
    category: "Pases",
    label: "Paquete Élite Mensual",
    costUsd: 3.60,
    fixedSaleUsd: 4.50,
    fixedSaleVes: 4080,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_ELITE_MEN",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "mlbb-twilight-pass",
    game: "Mobile Legends",
    category: "Pases",
    label: "Twilight Pass",
    costUsd: 7.32,
    fixedSaleUsd: 9.15,
    fixedSaleVes: 10100,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_TWILIGHT",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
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
    "Honor of Kings"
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
        salePriceVes: full.salePriceVes,
        catalogItemId: full.catalogItemId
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
  const apiKey = getCentralOneApiKey();

  if (!apiKey) {
    throw new Error("Falta CO_API_KEY en las variables de entorno.");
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
        error: "Selecciona uno de los juegos, un paquete valido y el ID del jugador."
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
