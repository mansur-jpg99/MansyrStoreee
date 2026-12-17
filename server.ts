import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_SETTINGS, INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './src/data/initialCatalog.ts';
import type {
  CategoryItem,
  OrderItem,
  OrderRecord,
  OrderStatus,
  Product,
  ProductBadge,
  ProductPackage,
  ProductStatus,
  StoreSettings,
} from './src/types/store.ts';

dotenv.config();

interface AdminCredential {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface StoreDatabase {
  products: Product[];
  categories: CategoryItem[];
  orders: OrderRecord[];
  settings: StoreSettings;
  adminCredential: AdminCredential | null;
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

function ensureStoreLoaded(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial: StoreDatabase = {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      orders: [],
      settings: DEFAULT_SETTINGS,
      adminCredential: null,
    };
    writeStoreSync(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_PRODUCTS,
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : INITIAL_CATEGORIES,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: parsed.settings
        ? {
            storeName: parsed.settings.storeName || DEFAULT_SETTINGS.storeName,
            tagline: parsed.settings.tagline || DEFAULT_SETTINGS.tagline,
            adminWhatsapp:
              typeof parsed.settings.adminWhatsapp === 'string' &&
              parsed.settings.adminWhatsapp.trim().length > 0
                ? parsed.settings.adminWhatsapp
                : DEFAULT_SETTINGS.adminWhatsapp,
          }
        : DEFAULT_SETTINGS,
      adminCredential:
        parsed.adminCredential &&
        typeof parsed.adminCredential.salt === 'string' &&
        typeof parsed.adminCredential.hash === 'string'
          ? parsed.adminCredential
          : null,
    };
  } catch {
    const fallback: StoreDatabase = {
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      orders: [],
      settings: DEFAULT_SETTINGS,
      adminCredential: null,
    };
    writeStoreSync(fallback);
    return fallback;
  }
}

function writeStoreSync(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

let storeDb: StoreDatabase = ensureStoreLoaded();

function getEnvPasscode(): string {
  return typeof process.env.ADMIN_PASSCODE === 'string' ? process.env.ADMIN_PASSCODE.trim() : '';
}

function hashPassword(password: string, salt?: string): AdminCredential {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return {
    salt: actualSalt,
    hash: derived,
    updatedAt: new Date().toISOString(),
  };
}

function verifyPasswordHash(password: string, credential: AdminCredential): boolean {
  const derived = crypto.scryptSync(password, credential.salt, 64);
  const expected = Buffer.from(credential.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function signAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf-8');
  const expectedBuf = Buffer.from(expectedSig, 'utf-8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau sudah berakhir. Silakan login kembali.' });
    return;
  }
  next();
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function normalizeWhatsappNumber(input: string): string {
  const digits = input.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

function slugifyId(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'item'}-${crypto.randomBytes(3).toString('hex')}`;
}

function validateAndSanitizePackages(rawPackages: unknown): ProductPackage[] | null {
  if (!Array.isArray(rawPackages) || rawPackages.length === 0 || rawPackages.length > 20) {
    return null;
  }
  const result: ProductPackage[] = [];
  for (const pkg of rawPackages) {
    if (!pkg || typeof pkg !== 'object') return null;
    const candidate = pkg as Record<string, unknown>;
    const name = sanitizeText(candidate.name, 80);
    const packageType = sanitizeText(candidate.packageType, 60) || name;
    const duration = sanitizeText(candidate.duration, 40) || '1 Bulan';
    const price = Number(candidate.price);
    const note = sanitizeText(candidate.note, 220);

    if (!name || !Number.isFinite(price) || price < 0 || price > 100_000_000) {
      return null;
    }
    const id = sanitizeText(candidate.id, 64) || slugifyId(name);
    result.push({
      id,
      name,
      packageType,
      duration,
      price: Math.round(price),
      ...(note ? { note } : {}),
    });
  }
  return result;
}

const VALID_ORDER_STATUSES: readonly OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Selesai',
  'Dibatalkan',
];

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public Storefront API
  app.get('/api/storefront', (_req, res) => {
    res.json({
      products: storeDb.products,
      categories: storeDb.categories,
      settings: storeDb.settings,
    });
  });

  // Public Order Creation API (authoritative pricing from server catalog)
  app.post('/api/orders', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const customerName = sanitizeText(body.customerName, 80);
    const customerWhatsappRaw = sanitizeText(body.customerWhatsapp, 24);
    const customerWhatsappDigits = customerWhatsappRaw.replace(/[^\d+]/g, '');
    const paymentMethod = sanitizeText(body.paymentMethod, 60) || 'Transfer Bank / E-Wallet';

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Nama pembeli minimal 2 karakter.' });
      return;
    }
    if (customerWhatsappDigits.replace(/\D/g, '').length < 8) {
      res.status(400).json({ error: 'Nomor WhatsApp pembeli tidak valid.' });
      return;
    }
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
      res.status(400).json({ error: 'Keranjang pesanan kosong atau melebihi batas item.' });
      return;
    }

    const orderItems: OrderItem[] = [];
    let total = 0;

    for (const rawItem of body.items) {
      if (!rawItem || typeof rawItem !== 'object') {
        res.status(400).json({ error: 'Format item pesanan tidak valid.' });
        return;
      }
      const itemObj = rawItem as Record<string, unknown>;
      const productId = sanitizeText(itemObj.productId, 80);
      const packageId = sanitizeText(itemObj.packageId, 80);
      const quantity = Number(itemObj.quantity);

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        res.status(400).json({ error: 'Jumlah pembelian setiap item harus antara 1 sampai 99.' });
        return;
      }

      const product = storeDb.products.find((p) => p.id === productId);
      if (!product) {
        res.status(404).json({ error: `Produk tidak ditemukan: ${productId}` });
        return;
      }
      if (product.status !== 'available') {
        res.status(400).json({ error: `Produk ${product.name} sedang habis.` });
        return;
      }
      const pkg = product.packages.find((pk) => pk.id === packageId);
      if (!pkg) {
        res.status(404).json({ error: `Paket untuk ${product.name} tidak ditemukan.` });
        return;
      }

      const subtotal = pkg.price * quantity;
      total += subtotal;
      orderItems.push({
        productId: product.id,
        productName: product.name,
        packageId: pkg.id,
        packageName: pkg.name,
        duration: pkg.duration,
        unitPrice: pkg.price,
        quantity,
        subtotal,
      });
    }

    const orderNumber = `MS-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const newOrder: OrderRecord = {
      id: slugifyId('order'),
      orderNumber,
      customerName,
      customerWhatsapp: customerWhatsappDigits,
      paymentMethod,
      items: orderItems,
      total,
      status: 'Menunggu Konfirmasi',
      createdAt: new Date().toISOString(),
    };

    storeDb.orders = [newOrder, ...storeDb.orders].slice(0, 500);
    writeStoreSync(storeDb);

    res.status(201).json({
      order: newOrder,
      adminWhatsapp: storeDb.settings.adminWhatsapp,
    });
  });

  // Admin Auth Status
  app.get('/api/admin/auth/status', (req, res) => {
    const envPasscode = getEnvPasscode();
    const token = extractBearerToken(req);
    const authenticated = verifyAdminToken(token);
    const setupRequired = !envPasscode && storeDb.adminCredential === null;
    res.json({
      authenticated,
      setupRequired,
      envConfigured: Boolean(envPasscode),
    });
  });

  // First-Run Admin Bootstrap (locked once claimed or when ADMIN_PASSCODE env is set)
  app.post('/api/admin/auth/setup', (req, res) => {
    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      res.status(409).json({
        error: 'Passcode admin telah dikonfigurasi melalui environment variable server.',
      });
      return;
    }
    if (storeDb.adminCredential !== null) {
      res.status(409).json({
        error: 'Akun admin sudah diklaim sebelumnya. Silakan login menggunakan password admin.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password admin harus 8 sampai 128 karakter.' });
      return;
    }

    storeDb.adminCredential = hashPassword(password);
    writeStoreSync(storeDb);

    const token = signAdminToken();
    res.status(201).json({ token });
  });

  // Admin Login
  app.post('/api/admin/auth/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Masukkan password admin.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let valid = false;

    if (envPasscode) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else if (storeDb.adminCredential) {
      valid = verifyPasswordHash(password, storeDb.adminCredential);
    } else {
      res.status(400).json({ error: 'Password admin belum diatur. Lakukan setup awal terlebih dahulu.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Password admin salah.' });
      return;
    }

    const token = signAdminToken();
    res.json({ token });
  });

  // Protected Admin Dashboard Data
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    res.json({
      products: storeDb.products,
      categories: storeDb.categories,
      orders: storeDb.orders,
      settings: storeDb.settings,
    });
  });

  // Protected Admin: Add Product
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body.name, 90);
    const category = sanitizeText(body.category, 60);
    const iconKey = sanitizeText(body.iconKey, 40) || 'package';
    const description = sanitizeText(body.description, 500);
    const accountInfo = sanitizeText(body.accountInfo, 160);
    const warranty = sanitizeText(body.warranty, 200);
    const specialNotes = sanitizeText(body.specialNotes, 500);
    const badgeRaw = body.badge;
    const badge: ProductBadge =
      badgeRaw === 'BEST SELLER' || badgeRaw === 'POPULAR' ? badgeRaw : null;
    const status: ProductStatus = body.status === 'out_of_stock' ? 'out_of_stock' : 'available';
    const packages = validateAndSanitizePackages(body.packages);

    if (!name || !category || !description || !accountInfo || !warranty || !packages) {
      res.status(400).json({
        error: 'Lengkapi nama produk, kategori, deskripsi, info akun, garansi, dan minimal 1 paket valid.',
      });
      return;
    }

    const newProduct: Product = {
      id: slugifyId(name),
      name,
      category,
      iconKey,
      description,
      accountInfo,
      warranty,
      specialNotes,
      badge,
      status,
      packages,
      createdAt: Date.now(),
    };

    storeDb.products = [newProduct, ...storeDb.products];
    writeStoreSync(storeDb);
    res.status(201).json({ product: newProduct });
  });

  // Protected Admin: Update Product
  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const productId = sanitizeText(req.params.id, 80);
    const index = storeDb.products.findIndex((p) => p.id === productId);
    if (index === -1) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }

    const existing = storeDb.products[index];
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body.name, 90) || existing.name;
    const category = sanitizeText(body.category, 60) || existing.category;
    const iconKey = sanitizeText(body.iconKey, 40) || existing.iconKey;
    const description = sanitizeText(body.description, 500) || existing.description;
    const accountInfo = sanitizeText(body.accountInfo, 160) || existing.accountInfo;
    const warranty = sanitizeText(body.warranty, 200) || existing.warranty;
    const specialNotes =
      typeof body.specialNotes === 'string'
        ? sanitizeText(body.specialNotes, 500)
        : existing.specialNotes;
    const badge: ProductBadge =
      body.badge === 'BEST SELLER' || body.badge === 'POPULAR'
        ? body.badge
        : body.badge === null || body.badge === ''
          ? null
          : existing.badge;
    const status: ProductStatus =
      body.status === 'out_of_stock' || body.status === 'available' ? body.status : existing.status;

    const packages = body.packages !== undefined ? validateAndSanitizePackages(body.packages) : existing.packages;
    if (!packages) {
      res.status(400).json({ error: 'Data paket produk tidak valid.' });
      return;
    }

    const updated: Product = {
      ...existing,
      name,
      category,
      iconKey,
      description,
      accountInfo,
      warranty,
      specialNotes,
      badge,
      status,
      packages,
    };

    storeDb.products[index] = updated;
    writeStoreSync(storeDb);
    res.json({ product: updated });
  });

  // Protected Admin: Delete Product
  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const productId = sanitizeText(req.params.id, 80);
    const exists = storeDb.products.some((p) => p.id === productId);
    if (!exists) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    storeDb.products = storeDb.products.filter((p) => p.id !== productId);
    writeStoreSync(storeDb);
    res.json({ ok: true });
  });

  // Protected Admin: Categories Management
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = sanitizeText(body.name, 60);
    const description = sanitizeText(body.description, 240);
    if (!name) {
      res.status(400).json({ error: 'Nama kategori wajib diisi.' });
      return;
    }
    if (storeDb.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      res.status(409).json({ error: 'Kategori dengan nama tersebut sudah ada.' });
      return;
    }
    const newCat: CategoryItem = {
      id: slugifyId(name),
      name,
      description: description || `Kumpulan layanan digital untuk kategori ${name}.`,
    };
    storeDb.categories = [...storeDb.categories, newCat];
    writeStoreSync(storeDb);
    res.status(201).json({ category: newCat });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const catId = sanitizeText(req.params.id, 80);
    const idx = storeDb.categories.findIndex((c) => c.id === catId);
    if (idx === -1) {
      res.status(404).json({ error: 'Kategori tidak ditemukan.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const newName = sanitizeText(body.name, 60);
    const newDesc = sanitizeText(body.description, 240);
    if (!newName) {
      res.status(400).json({ error: 'Nama kategori wajib diisi.' });
      return;
    }
    const oldName = storeDb.categories[idx].name;
    storeDb.categories[idx] = {
      ...storeDb.categories[idx],
      name: newName,
      description: newDesc || storeDb.categories[idx].description,
    };
    if (oldName !== newName) {
      storeDb.products = storeDb.products.map((p) =>
        p.category === oldName ? { ...p, category: newName } : p
      );
    }
    writeStoreSync(storeDb);
    res.json({ category: storeDb.categories[idx] });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const catId = sanitizeText(req.params.id, 80);
    const cat = storeDb.categories.find((c) => c.id === catId);
    if (!cat) {
      res.status(404).json({ error: 'Kategori tidak ditemukan.' });
      return;
    }
    const usedByCount = storeDb.products.filter((p) => p.category === cat.name).length;
    if (usedByCount > 0) {
      res.status(400).json({
        error: `Kategori "${cat.name}" masih digunakan oleh ${usedByCount} produk. Pindahkan produk terlebih dahulu.`,
      });
      return;
    }
    storeDb.categories = storeDb.categories.filter((c) => c.id !== catId);
    writeStoreSync(storeDb);
    res.json({ ok: true });
  });

  // Protected Admin: Update Order Status
  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const orderId = sanitizeText(req.params.id, 80);
    const idx = storeDb.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) {
      res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const status = body.status as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Status pesanan tidak valid.' });
      return;
    }
    storeDb.orders[idx] = { ...storeDb.orders[idx], status };
    writeStoreSync(storeDb);
    res.json({ order: storeDb.orders[idx] });
  });

  // Protected Admin: Store Settings (WhatsApp number, store tagline)
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const rawWa = typeof body.adminWhatsapp === 'string' ? body.adminWhatsapp.trim() : '';
    const normalizedWa = rawWa ? normalizeWhatsappNumber(rawWa) : '';

    if (normalizedWa && (normalizedWa.length < 9 || normalizedWa.length > 16)) {
      res.status(400).json({
        error: 'Nomor WhatsApp admin harus terdiri dari 9 hingga 16 digit (contoh: 6281234567890).',
      });
      return;
    }

    const tagline = sanitizeText(body.tagline, 100) || DEFAULT_SETTINGS.tagline;
    storeDb.settings = {
      storeName: 'MansyrStoree',
      tagline,
      adminWhatsapp: normalizedWa,
    };
    writeStoreSync(storeDb);
    res.json({ settings: storeDb.settings });
  });

  // Vite / Static Asset Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MansyrStoree server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MansyrStoree server:', err);
  process.exit(1);
});
