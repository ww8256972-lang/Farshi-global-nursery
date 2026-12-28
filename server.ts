import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { INITIAL_SEED_DATA } from './src/data/seedData.ts';
import type {
  AvailabilityStatus,
  MediaAsset,
  PlantProduct,
  PublicStoreData,
  ServerStoreData,
} from './src/types/nursery.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

// Ephemeral fallback signing secret if SESSION_SECRET is unset (never hardcoded)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function cloneSeed(): ServerStoreData {
  return JSON.parse(JSON.stringify(INITIAL_SEED_DATA)) as ServerStoreData;
}

function loadStore(): ServerStoreData {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      const seeded = cloneSeed();
      saveStore(seeded);
      return seeded;
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<ServerStoreData>;
    const fallback = cloneSeed();
    const mergedProducts = Array.isArray(parsed.products) ? [...parsed.products] : [...fallback.products];
    const mergedMedia = Array.isArray(parsed.media) ? [...parsed.media] : [...fallback.media];
    const existingProdIds = new Set(mergedProducts.map((p) => p.id));
    const existingMediaIds = new Set(mergedMedia.map((m) => m.id));
    let dirty = false;

    for (const p of fallback.products) {
      if (!existingProdIds.has(p.id) && p.photoSource === 'reference') {
        mergedProducts.push(p);
        dirty = true;
      }
    }
    for (const m of fallback.media) {
      if (!existingMediaIds.has(m.id) && m.kind === 'reference') {
        if (m.id === 'ref-sacred-lotus') {
          const oldIdx = mergedMedia.findIndex((item) => item.id === 'media-wa0018');
          if (oldIdx !== -1) {
            mergedMedia[oldIdx] = m;
            dirty = true;
            continue;
          }
        }
        mergedMedia.push(m);
        dirty = true;
      }
    }
    const filteredMedia = mergedMedia.filter((item) => item.id !== 'media-wa0018');
    if (filteredMedia.length !== mergedMedia.length) dirty = true;

    const mergedSiteContent = parsed.siteContent
      ? { ...fallback.siteContent, ...parsed.siteContent }
      : fallback.siteContent;
    if (
      !parsed.siteContent?.instagramUrl ||
      !parsed.siteContent?.instagramHandle ||
      !parsed.siteContent?.address
    ) {
      mergedSiteContent.instagramHandle =
        parsed.siteContent?.instagramHandle || fallback.siteContent.instagramHandle;
      mergedSiteContent.instagramUrl =
        parsed.siteContent?.instagramUrl || fallback.siteContent.instagramUrl;
      mergedSiteContent.address = parsed.siteContent?.address || fallback.siteContent.address;
      dirty = true;
    }

    const result: ServerStoreData = {
      ...fallback,
      ...parsed,
      products: mergedProducts,
      categories: Array.isArray(parsed.categories) ? parsed.categories : fallback.categories,
      media: filteredMedia,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : fallback.testimonials,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      siteContent: mergedSiteContent,
      policies: parsed.policies ? { ...fallback.policies, ...parsed.policies } : fallback.policies,
      adminAuth: parsed.adminAuth ?? null,
      storageMode: 'local-server',
    };
    if (dirty) saveStore(result);
    return result;
  } catch (err) {
    console.error('Failed to read store file, initializing clean seed:', err);
    const seeded = cloneSeed();
    saveStore(seeded);
    return seeded;
  }
}

function saveStore(data: ServerStoreData): void {
  const tmpPath = `${STORE_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_FILE);
}

let store: ServerStoreData = loadStore();

function toPublicStore(data: ServerStoreData): PublicStoreData {
  return {
    products: data.products,
    categories: data.categories,
    media: data.media,
    testimonials: data.testimonials,
    siteContent: data.siteContent,
    policies: data.policies,
    storageMode: 'local-server',
  };
}

// --- Password Hashing (scrypt + random salt + timingSafeEqual) ---
function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasswordHash(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function verifyEnvPassword(candidate: string, envPass: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(envPass).digest();
  return crypto.timingSafeEqual(a, b);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function isAdminConfigured(): boolean {
  return getEnvAdminPassword().length > 0 || store.adminAuth !== null;
}

// --- Stateless HMAC-signed Bearer tokens (held in client React memory) ---
function issueAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: expiresAt, jti: crypto.randomUUID() })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

// --- Simple In-Memory Rate Limiter ---
interface RateBucket {
  count: number;
  resetAt: number;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateBucket>();
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      if (buckets.size > 5000) {
        for (const [k, v] of buckets.entries()) {
          if (v.resetAt <= now) buckets.delete(k);
        }
      }
      next();
      return;
    }
    if (existing.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    existing.count += 1;
    next();
  };
}

// --- Safe URL & Slug Helpers ---
function isAllowedImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (
    (trimmed.startsWith('/assets/') || trimmed.startsWith('/api/uploads/')) &&
    !trimmed.includes('..')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 72) || `plant-${Date.now()}`
  );
}

// --- Validation Schemas (zod) ---
const availabilityEnum = z.enum([
  'Check availability',
  'In Stock',
  'Seasonal',
  'Limited',
  'Pre-Order',
  'Out of Stock',
]);

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  botanicalName: z.string().trim().max(120).default(''),
  categories: z.array(z.string().trim().min(1).max(60)).min(1).max(8),
  price: z.number().finite().positive().max(10000000).nullable(),
  priceUnit: z.string().trim().min(1).max(40).default('per plant'),
  availability: availabilityEnum,
  featured: z.boolean().default(false),
  bestSeller: z.boolean().default(false),
  newArrival: z.boolean().default(false),
  seasonal: z.boolean().default(false),
  isWholesale: z.boolean().optional(),
  cultivars: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  imageUrl: z.string().trim().min(1).max(500).refine(isAllowedImageUrl, 'Invalid image URL'),
  galleryImages: z
    .array(z.string().trim().min(1).max(500).refine(isAllowedImageUrl, 'Invalid gallery URL'))
    .max(12)
    .optional(),
  imageAlt: z.string().trim().min(2).max(240),
  shortDescription: z.string().trim().min(2).max(320),
  description: z.string().trim().min(2).max(2500),
  careInstructions: z.string().trim().max(1500).default(''),
  watering: z.string().trim().max(400).default(''),
  sunlight: z.string().trim().max(400).default(''),
  soil: z.string().trim().max(400).default(''),
  sizeInfo: z.string().trim().max(240).default('Confirm on WhatsApp'),
});

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[0-9+\-\s()]+$/, 'Enter a valid phone or WhatsApp number'),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(5).max(1500),
  productId: z.string().trim().max(100).optional(),
  productName: z.string().trim().max(140).optional(),
  website: z.string().max(200).optional(), // honeypot spam field
});

const testimonialSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  location: z.string().trim().max(100).default(''),
  quote: z.string().trim().min(10).max(800),
  plantPurchased: z.string().trim().max(120).default(''),
});

const siteContentSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  taglinePrimary: z.string().trim().max(140),
  taglineSecondary: z.string().trim().max(140),
  whatsappDisplay: z.string().trim().min(7).max(24),
  whatsappNumber: z.string().trim().regex(/^[0-9]{10,15}$/),
  instagramHandle: z.string().trim().max(80).optional(),
  instagramUrl: z
    .string()
    .trim()
    .max(300)
    .refine((val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' && u.hostname.endsWith('instagram.com');
      } catch {
        return false;
      }
    }, 'Enter a valid https://www.instagram.com/... URL')
    .optional(),
  address: z.string().trim().max(320).optional(),
  heroHeadline: z.string().trim().min(4).max(120),
  heroSubheadline: z.string().trim().min(4).max(400),
  announcementText: z.string().trim().max(200),
  aboutHeading: z.string().trim().min(4).max(120),
  aboutBody: z.string().trim().min(10).max(1600),
  specialOffersNote: z.string().trim().max(600),
  careCenterNote: z.string().trim().max(600),
});

const policiesSchema = z.object({
  delivery: z.string().trim().min(4).max(2500),
  returns: z.string().trim().min(4).max(2500),
  privacy: z.string().trim().min(4).max(2500),
  terms: z.string().trim().min(4).max(2500),
});

const mediaUpdateSchema = z.object({
  title: z.string().trim().min(2).max(140).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  kind: z.enum(['plant', 'care', 'flyer', 'brand', 'uncategorized', 'reference']).optional(),
  notes: z.string().trim().max(500).optional(),
});

const uploadSchema = z.object({
  dataUrl: z.string().min(20).max(8 * 1024 * 1024),
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(1).max(60),
  kind: z.enum(['plant', 'care', 'flyer', 'brand', 'uncategorized', 'reference']).default('plant'),
  alt: z.string().trim().min(2).max(220).optional(),
});

function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: '10mb' }));

// Global baseline security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const authLimiter = createRateLimiter(20, 15 * 60 * 1000);
const enquiryLimiter = createRateLimiter(10, 10 * 60 * 1000);
const uploadLimiter = createRateLimiter(20, 15 * 60 * 1000);

// --- Public API Routes ---
app.get('/api/store', (_req: Request, res: Response) => {
  res.json(toPublicStore(store));
});

app.post('/api/enquiries', enquiryLimiter, (req: Request, res: Response) => {
  const parsed = enquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required enquiry fields correctly.' });
    return;
  }
  // Silent honeypot discard for automated bots
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ ok: true, id: 'submitted' });
    return;
  }

  const record = {
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    name: parsed.data.name,
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message,
    productId: parsed.data.productId,
    productName: parsed.data.productName,
    createdAt: new Date().toISOString(),
    status: 'new' as const,
  };

  store.enquiries = [record, ...store.enquiries].slice(0, 500);
  saveStore(store);
  res.status(201).json({ ok: true, id: record.id });
});

// Safe image delivery from data/uploads
app.get('/api/uploads/:filename', (req: Request, res: Response) => {
  const requested = String(req.params.filename || '');
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(requested)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, path.basename(requested));
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolved);
});

// --- Auth API Routes ---
app.get('/api/auth/status', (_req: Request, res: Response) => {
  const envSet = getEnvAdminPassword().length > 0;
  res.json({
    configured: isAdminConfigured(),
    mode: envSet ? 'env-secret' : store.adminAuth ? 'claimed' : 'setup-required',
  });
});

app.post('/api/auth/setup', authLimiter, (req: Request, res: Response) => {
  if (isAdminConfigured()) {
    res.status(409).json({ error: 'Admin password is already configured.' });
    return;
  }
  const parsed = z.object({ password: z.string().min(8).max(128) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Choose an admin password with at least 8 characters.' });
    return;
  }
  store.adminAuth = hashPassword(parsed.data.password);
  saveStore(store);
  const { token, expiresAt } = issueAdminToken();
  res.status(201).json({ token, expiresAt });
});

app.post('/api/auth/login', authLimiter, (req: Request, res: Response) => {
  const parsed = z.object({ password: z.string().min(1).max(128) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const envPass = getEnvAdminPassword();
  let ok = false;
  if (envPass.length > 0) {
    // Environment secret always takes precedence over any claimed hash
    ok = verifyEnvPassword(parsed.data.password, envPass);
  } else if (store.adminAuth) {
    ok = verifyPasswordHash(parsed.data.password, store.adminAuth.salt, store.adminAuth.hash);
  } else {
    res.status(409).json({ error: 'Admin access has not been initialized yet.' });
    return;
  }

  if (!ok) {
    res.status(401).json({ error: 'Incorrect admin password.' });
    return;
  }

  const { token, expiresAt } = issueAdminToken();
  res.json({ token, expiresAt });
});

app.get('/api/auth/me', requireAdmin, (_req: Request, res: Response) => {
  res.json({ authenticated: true, role: 'admin' });
});

// --- Protected Admin Routes ---
app.get('/api/admin/enquiries', requireAdmin, (_req: Request, res: Response) => {
  res.json({ enquiries: store.enquiries });
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id);
  const parsed = z.object({ status: z.enum(['new', 'reviewed', 'replied']) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status value.' });
    return;
  }
  const idx = store.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  store.enquiries[idx] = { ...store.enquiries[idx], status: parsed.data.status };
  saveStore(store);
  res.json({ enquiry: store.enquiries[idx] });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id);
  store.enquiries = store.enquiries.filter((e) => e.id !== id);
  saveStore(store);
  res.json({ ok: true });
});

app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product details.', details: parsed.error.flatten() });
    return;
  }
  const now = new Date().toISOString();
  const id = `${slugify(parsed.data.name)}-${crypto.randomUUID().slice(0, 6)}`;
  const product: PlantProduct = {
    id,
    slug: slugify(parsed.data.name),
    name: parsed.data.name,
    botanicalName: parsed.data.botanicalName,
    categories: parsed.data.categories,
    price: parsed.data.price,
    priceUnit: parsed.data.priceUnit,
    currency: 'INR',
    availability: parsed.data.availability as AvailabilityStatus,
    featured: parsed.data.featured,
    bestSeller: parsed.data.bestSeller,
    newArrival: parsed.data.newArrival,
    seasonal: parsed.data.seasonal,
    isWholesale: parsed.data.isWholesale,
    cultivars: parsed.data.cultivars,
    imageUrl: parsed.data.imageUrl,
    galleryImages:
      parsed.data.galleryImages && parsed.data.galleryImages.length > 0
        ? parsed.data.galleryImages
        : [parsed.data.imageUrl],
    imageAlt: parsed.data.imageAlt,
    shortDescription: parsed.data.shortDescription,
    description: parsed.data.description,
    careInstructions: parsed.data.careInstructions,
    watering: parsed.data.watering,
    sunlight: parsed.data.sunlight,
    soil: parsed.data.soil,
    sizeInfo: parsed.data.sizeInfo,
    createdAt: now,
    updatedAt: now,
  };
  store.products = [product, ...store.products];
  saveStore(store);
  res.status(201).json({ product });
});

app.put('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id);
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid product details.', details: parsed.error.flatten() });
    return;
  }
  const existing = store.products[idx];
  const updated: PlantProduct = {
    ...existing,
    ...parsed.data,
    availability: parsed.data.availability as AvailabilityStatus,
    galleryImages:
      parsed.data.galleryImages && parsed.data.galleryImages.length > 0
        ? parsed.data.galleryImages
        : [parsed.data.imageUrl],
    updatedAt: new Date().toISOString(),
  };
  store.products[idx] = updated;
  saveStore(store);
  res.json({ product: updated });
});

app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id);
  store.products = store.products.filter((p) => p.id !== id);
  saveStore(store);
  res.json({ ok: true });
});

app.put('/api/admin/categories', requireAdmin, (req: Request, res: Response) => {
  const parsed = z
    .object({ categories: z.array(z.string().trim().min(2).max(50)).min(1).max(30) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide between 1 and 30 valid category names.' });
    return;
  }
  store.categories = Array.from(new Set(parsed.data.categories));
  saveStore(store);
  res.json({ categories: store.categories });
});

app.put('/api/admin/site-content', requireAdmin, (req: Request, res: Response) => {
  const parsed = siteContentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid site content fields.' });
    return;
  }
  store.siteContent = parsed.data;
  saveStore(store);
  res.json({ siteContent: store.siteContent });
});

app.put('/api/admin/policies', requireAdmin, (req: Request, res: Response) => {
  const parsed = policiesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid policy content fields.' });
    return;
  }
  store.policies = parsed.data;
  saveStore(store);
  res.json({ policies: store.policies });
});

app.post('/api/admin/testimonials', requireAdmin, (req: Request, res: Response) => {
  const parsed = testimonialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete the customer name and review quote.' });
    return;
  }
  const item = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };
  store.testimonials = [item, ...store.testimonials];
  saveStore(store);
  res.status(201).json({ testimonial: item });
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id);
  store.testimonials = store.testimonials.filter((t) => t.id !== id);
  saveStore(store);
  res.json({ ok: true });
});

app.patch('/api/admin/media/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id);
  const idx = store.media.findIndex((m) => m.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  const parsed = mediaUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid media update fields.' });
    return;
  }
  store.media[idx] = { ...store.media[idx], ...parsed.data };
  saveStore(store);
  res.json({ media: store.media[idx] });
});

app.post('/api/admin/upload', requireAdmin, uploadLimiter, (req: Request, res: Response) => {
  const parsed = uploadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid image upload payload.' });
    return;
  }

  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
    parsed.data.dataUrl.trim()
  );
  if (!match) {
    res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
    return;
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
    return;
  }

  const detected = detectImageExtension(buffer);
  if (!detected) {
    res.status(400).json({ error: 'Uploaded file does not match a valid image signature.' });
    return;
  }

  const safeName = `${crypto.randomUUID()}${detected.ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, safeName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);

  const asset: MediaAsset = {
    id: `media-${crypto.randomUUID().slice(0, 8)}`,
    filename: safeName,
    url: `/api/uploads/${safeName}`,
    title: parsed.data.title,
    category: parsed.data.category,
    kind: parsed.data.kind,
    alt: parsed.data.alt || parsed.data.title,
    notes: 'Uploaded by nursery administrator.',
  };

  store.media = [asset, ...store.media];
  saveStore(store);
  res.status(201).json({ media: asset });
});

// Unknown API routes return clean JSON 404
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Serve Google verification HTML, sitemap.xml, and robots.txt directly without SPA fallback
const PUBLIC_SEO_FILES: Array<{ route: string; file: string; contentType: string }> = [
  {
    route: '/google71ad7c154f37b8c3.html',
    file: 'google71ad7c154f37b8c3.html',
    contentType: 'text/html; charset=utf-8',
  },
  {
    route: '/sitemap.xml',
    file: 'sitemap.xml',
    contentType: 'application/xml; charset=utf-8',
  },
  {
    route: '/robots.txt',
    file: 'robots.txt',
    contentType: 'text/plain; charset=utf-8',
  },
];

for (const entry of PUBLIC_SEO_FILES) {
  app.get(entry.route, (_req: Request, res: Response) => {
    const prodPath = path.resolve(process.cwd(), 'dist', entry.file);
    const pubPath = path.resolve(process.cwd(), 'public', entry.file);
    const target = fs.existsSync(prodPath) ? prodPath : pubPath;
    if (!fs.existsSync(target)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('Content-Type', entry.contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(target);
  });
}

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Farsi Global Nursery server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
