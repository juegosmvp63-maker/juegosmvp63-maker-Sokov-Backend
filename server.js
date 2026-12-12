import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import pg from 'pg';

dotenv.config();

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const uploadsDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const DB_FILE = path.join(__dirname, 'orders-db.json');

function loadLocalDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return {
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        bankRefs: Array.isArray(parsed.bankRefs) ? parsed.bankRefs : []
      };
    }
  } catch (err) {
    console.error('Error leyendo orders-db.json:', err.message);
  }
  return { orders: [], bankRefs: [] };
}

function saveLocalDatabase() {
  try {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify({ orders: localOrders, bankRefs: Array.from(bankReferences) }, null, 2)
    );
  } catch (err) {
    console.error('Error guardando orders-db.json:', err.message);
  }
}

const initialDb = loadLocalDatabase();
let localOrders = initialDb.orders;
let bankReferences = new Set(initialDb.bankRefs);

const usePostgres = Boolean(process.env.DATABASE_URL);
const pool = usePostgres
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false }
    })
  : null;

async function initDatabase() {
  if (!usePostgres || !pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sokov_orders (
        id TEXT PRIMARY KEY,
        game TEXT NOT NULL,
        package_name TEXT NOT NULL,
        player_id TEXT NOT NULL,
        server TEXT,
        phone TEXT,
        payment_method TEXT,
        reference TEXT NOT NULL,
        reference_norm TEXT NOT NULL,
        receipt TEXT,
        receipt_hash TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        provider_error JSONB,
        provider_response JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sokov_bank_refs (
        ref_number TEXT PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const ordersRes = await pool.query('SELECT * FROM sokov_orders ORDER BY created_at DESC');
    if (ordersRes.rows.length > 0) {
      localOrders = ordersRes.rows;
    }

    const bankRes = await pool.query('SELECT ref_number FROM sokov_bank_refs');
    bankReferences = new Set(bankRes.rows.map((r) => r.ref_number));

    console.log('Base de datos PostgreSQL conectada y sincronizada.');
  } catch (err) {
    console.error('Error inicializando PostgreSQL:', err.message);
  }
}

async function upsertOrder(order) {
  saveLocalDatabase();
  if (!usePostgres || !pool) return;
  try {
    await pool.query(
      `
      INSERT INTO sokov_orders (
        id, game, package_name, player_id, server, phone, payment_method,
        reference, reference_norm, receipt, receipt_hash, status,
        provider_error, provider_response, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        provider_error = EXCLUDED.provider_error,
        provider_response = EXCLUDED.provider_response
      `,
      [
        order.id,
        order.game,
        order.package_name,
        order.player_id,
        order.server || 'LATAM',
        order.phone || '',
        order.payment_method || '',
        order.reference,
        order.reference_norm,
        order.receipt || null,
        order.receipt_hash || null,
        order.status || 'pending',
        order.provider_error ? JSON.stringify(order.provider_error) : null,
        order.provider_response ? JSON.stringify(order.provider_response) : null,
        order.created_at || new Date().toISOString()
      ]
    );
  } catch (err) {
    console.error('Error guardando pedido en PostgreSQL:', err.message);
  }
}

async function addBankReference(refNumber) {
  bankReferences.add(refNumber);
  saveLocalDatabase();
  if (!usePostgres || !pool) return;
  try {
    await pool.query(
      `INSERT INTO sokov_bank_refs (ref_number) VALUES ($1) ON CONFLICT (ref_number) DO NOTHING`,
      [refNumber]
    );
  } catch (err) {
    console.error('Error guardando referencia bancaria en PostgreSQL:', err.message);
  }
}

async function findDuplicateOrder(cleanRef, normRef, receiptHash) {
  if (usePostgres && pool) {
    try {
      const res = await pool.query(
        `
        SELECT id FROM sokov_orders
        WHERE status <> 'rejected'
          AND (
            LOWER(reference) = $1
            OR ($2 <> '' AND reference_norm = $2)
            OR ($3::text IS NOT NULL AND receipt_hash = $3)
          )
        LIMIT 1
        `,
        [cleanRef, normRef || '', receiptHash || null]
      );
      if (res.rows.length > 0) return res.rows[0];
    } catch (err) {
      console.error('Error consultando duplicados en PostgreSQL:', err.message);
    }
  }

  return localOrders.find((o) => {
    if (o.status === 'rejected') return false;
    const existingRaw = (o.reference || '').toLowerCase();
    const existingNorm = normalizeRefDigits(o.reference);
    const sameRef = existingRaw === cleanRef || (normRef && existingNorm && existingNorm === normRef);
    const sameImage = receiptHash && o.receipt_hash === receiptHash;
    return sameRef || sameImage;
  });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    ok: true,
    service: 'sokovmcdigital',
    db: usePostgres ? 'postgres' : 'local-json',
    uptime: Math.floor(process.uptime())
  });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }
});

const PORT = process.env.PORT || 3000;
const CO_API_KEY = process.env.CO_API_KEY;
const BASE_URL = 'https://portal.centraloneglobal.com/api/v1';

function normalizeRefDigits(ref) {
  const digits = String(ref || '').replace(/\D/g, '');
  return digits.replace(/^0+/, '') || digits;
}

async function callCentralOne(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    Authorization: `Bearer ${CO_API_KEY}`,
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  try {
    const response = await fetch(url, { ...options, headers });
    const textData = await response.text();
    let data;
    try {
      data = JSON.parse(textData);
    } catch (e) {
      data = { raw: textData };
    }
    if (!response.ok) return { success: false, status: response.status, error: data };
    return data;
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function fulfillOrderWithCentralOne(order) {
  try {
    const catalogRes = await callCentralOne('/catalog');
    let catalogUuid = null;
    if (catalogRes) {
      const itemsList = Array.isArray(catalogRes) ? catalogRes : catalogRes.items || catalogRes.data || [];
      if (Array.isArray(itemsList) && itemsList.length > 0) {
        const searchKey = (order.package_name || '').split('->')[0].trim().toLowerCase();
        const searchNumeric = searchKey.replace(/\./g, '').match(/\d+/);
        const matched =
          itemsList.find((item) => {
            const sku = (item.sku || '').toString().toLowerCase();
            const name = (item.name || '').toString().toLowerCase();
            const gameMatch =
              !item.game || String(item.game).toLowerCase().includes(order.game.toLowerCase().split(' ')[0]);
            if (!gameMatch) return false;
            if (searchKey.includes(sku) || searchKey.includes(name) || name.includes(searchKey)) return true;
            if (searchNumeric && name.replace(/\./g, '').includes(searchNumeric[0])) return true;
            return false;
          }) || itemsList[0];
        catalogUuid = matched.product_id || matched.id;
      }
    }
    if (!catalogUuid) {
      order.status = 'error_provider';
      order.provider_error = 'No se encontró product_id en el catálogo';
      await upsertOrder(order);
      return { success: false, error: order.provider_error };
    }

    const coOrderPayload = {
      game: order.game,
      player_id: (order.player_id || '').toString().trim(),
      items: [
        {
          catalog_item_id: catalogUuid,
          quantity: 1,
          target_payload: { player_id: order.player_id, server: order.server }
        }
      ]
    };

    const apiResponse = await callCentralOne('/orders', {
      method: 'POST',
      headers: { 'Idempotency-Key': `sokov-${order.id}-${Date.now()}` },
      body: JSON.stringify(coOrderPayload)
    });

    if (apiResponse.success === false || (apiResponse.error && apiResponse.status >= 400)) {
      order.status = 'error_provider';
      order.provider_error = apiResponse.error || apiResponse;
      await upsertOrder(order);
      return { success: false, error: 'Error en Central One', details: order.provider_error };
    }

    order.status = 'approved';
    order.provider_response = apiResponse;
    await upsertOrder(order);
    return { success: true, order, apiResponse };
  } catch (err) {
    order.status = 'error_provider';
    order.provider_error = err.message;
    await upsertOrder(order);
    return { success: false, error: err.message };
  }
}

app.post('/api/bank/auto-approve', async (req, res) => {
  const rawText = JSON.stringify(req.body);
  const match = rawText.match(/\b\d{6,14}\b/);
  if (!match) return res.status(400).json({ success: false, message: 'Referencia no encontrada' });

  const refNumber = match[0];
  const normBankRef = normalizeRefDigits(refNumber);
  await addBankReference(refNumber);

  const order = localOrders.find((o) => {
    const orderDigits = (o.reference || '').replace(/\D/g, '');
    const normOrder = normalizeRefDigits(orderDigits);
    return (
      o.status === 'pending' &&
      orderDigits &&
      (normOrder === normBankRef || orderDigits.endsWith(refNumber) || refNumber.endsWith(orderDigits))
    );
  });

  if (order) {
    const result = await fulfillOrderWithCentralOne(order);
    return res.json({ success: true, reference: refNumber, matchedOrder: order.id, autoFulfilled: result.success });
  }

  return res.json({ success: true, reference: refNumber, matchedOrder: null });
});

app.post('/api/orders/submit', upload.single('receipt'), async (req, res) => {
  const { game, package_name, player_id, server, zone, phone, payment_method, reference } = req.body;
  const cleanRef = (reference || '').toString().trim().toLowerCase();
  const refDigits = (reference || '').toString().replace(/\D/g, '');
  const normRef = normalizeRefDigits(refDigits);

  const removeUploadedFile = () => {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  };

  if (!cleanRef || refDigits.length < 6) {
    removeUploadedFile();
    return res.status(400).json({ success: false, error: '⚠️ Número de referencia inválido (mínimo 6 dígitos).' });
  }

  if (!req.file || !fs.existsSync(req.file.path)) {
    return res.status(400).json({ success: false, error: '⚠️ Debes adjuntar la imagen del comprobante de pago.' });
  }

  if (!req.file.mimetype || !req.file.mimetype.startsWith('image/')) {
    removeUploadedFile();
    return res.status(400).json({ success: false, error: '⚠️ El comprobante debe ser un archivo de imagen válido.' });
  }

  const fileBuffer = fs.readFileSync(req.file.path);
  if (fileBuffer.length < 1024) {
    removeUploadedFile();
    return res.status(400).json({ success: false, error: '⚠️ La imagen del comprobante parece vacía o dañada.' });
  }

  const receiptHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

  const duplicate = await findDuplicateOrder(cleanRef, normRef, receiptHash);
  if (duplicate) {
    removeUploadedFile();
    return res.status(409).json({
      success: false,
      error: '⚠️ Este comprobante o número de referencia ya fue registrado anteriormente y no puede duplicarse.'
    });
  }

  const newOrder = {
    id: 'ORD-' + Date.now(),
    game,
    package_name,
    player_id,
    server: server || zone || 'LATAM',
    phone,
    payment_method,
    reference: reference.trim(),
    reference_norm: normRef,
    receipt: `/uploads/${req.file.filename}`,
    receipt_hash: receiptHash,
    status: 'pending',
    created_at: new Date().toISOString()
  };

  localOrders.unshift(newOrder);
  await upsertOrder(newOrder);

  const alreadyConfirmed =
    refDigits &&
    Array.from(bankReferences).some((b) => {
      const normB = normalizeRefDigits(b);
      return normB === normRef || b.endsWith(refDigits) || refDigits.endsWith(b);
    });

  if (alreadyConfirmed) {
    await fulfillOrderWithCentralOne(newOrder);
    return res.json({ success: true, autoApproved: true, order: newOrder });
  }

  res.json({ success: true, autoApproved: false, order: newOrder });
});

app.get('/api/admin/orders', (req, res) => res.json({ success: true, orders: localOrders }));

app.post('/api/admin/orders/:id/action', async (req, res) => {
  const order = localOrders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ success: false, error: 'No encontrado' });

  if (req.body.action === 'approve') {
    const result = await fulfillOrderWithCentralOne(order);
    if (!result.success) return res.status(400).json(result);
    return res.json(result);
  } else {
    order.status = 'rejected';
    await upsertOrder(order);
    return res.json({ success: true, order });
  }
});

app.post('/api/player/validate', async (req, res) => {
  let { game, player_id } = req.body;
  if (game?.toLowerCase().includes('free')) game = 'free-fire';
  if (game?.toLowerCase().includes('blood')) game = 'blood-strike';
  if (game?.toLowerCase().includes('mobile')) game = 'mobile-legends';
  if (game?.toLowerCase().includes('pubg')) game = 'pubg-mobile';
  if (game?.toLowerCase().includes('arena')) game = 'arena-breakout';

  const apiRes = await callCentralOne('/player/validate', {
    method: 'POST',
    body: JSON.stringify({
      game,
      player_id: (player_id || '').toString().trim(),
      server: req.body.zone || req.body.server
    })
  });

  const dataNode = apiRes?.data || apiRes?.result || apiRes?.user || apiRes || {};
  const resolvedName =
    dataNode.nickname ||
    dataNode.name ||
    dataNode.player_name ||
    dataNode.username ||
    dataNode.account_name ||
    dataNode.playerName ||
    null;

  const finalName = resolvedName ? resolvedName : `Jugador #${player_id}`;
  const region = dataNode.region || dataNode.server || req.body.zone || 'LATAM';

  res.json({
    success: true,
    nickname: finalName,
    name: finalName,
    region: region
  });
});

initDatabase().finally(() => {
  app.listen(PORT, () => console.log(`Servidor SokovmcDigital activo en puerto ${PORT}`));
});
