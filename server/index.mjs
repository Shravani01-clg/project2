/**
 * Systemagic Printers — single-server entry point.
 *
 * Dev:  node server/index.mjs        → Express + Vite middleware (HMR) on 127.0.0.1:5173
 * Prod: node server/index.mjs --prod → Express serves the built dist/ folder on 127.0.0.1:4173
 *
 * Real backend routes:
 *   POST /api/quotes   (multipart/form-data: "payload" JSON + up to 5 artwork files)
 *                      → validates the request, stores uploaded artwork privately and writes the
 *                        quote request to server/data/quotes/<reference>.json. Returns the reference.
 *   POST /api/contact  (JSON) → validates and stores a message in server/data/messages/<reference>.json
 *   GET  /api/health   → simple health check
 */
import express from 'express';
import multer from 'multer';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

try {
  process.loadEnvFile(path.join(ROOT, '.env'));
} catch {
  /* .env is optional */
}
const isProd = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || (isProd ? 4173 : 5173);

const artworkDir = path.resolve(ROOT, process.env.ARTWORK_DIR || 'server/artwork');
const dataDir = path.resolve(ROOT, process.env.QUOTE_DATA_DIR || 'server/data');
const quotesDir = path.join(dataDir, 'quotes');
const messagesDir = path.join(dataDir, 'messages');
for (const dir of [artworkDir, quotesDir, messagesDir]) fs.mkdirSync(dir, { recursive: true });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

/* ---------- small in-memory rate limiter for API routes ---------- */
const rate = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const entry = rate.get(ip);
  if (!entry || now - entry.start > windowMs) {
    rate.set(ip, { start: now, count: 1 });
    return next();
  }
  entry.count += 1;
  if (entry.count > 40) {
    return res.status(429).json({ ok: false, error: 'Too many requests. Please try again in a few minutes.' });
  }
  return next();
}
app.use('/api', rateLimit);

/* ---------- artwork uploads ---------- */
const ALLOWED_EXT = new Set(['.ai', '.cdr', '.eps', '.pdf', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.zip']);
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 5;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, artworkDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '.bin';
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_BYTES, files: MAX_FILES, fields: 10 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      const error = new Error('File type not accepted. Use AI, CDR, EPS, PDF, SVG, PNG, JPG, WEBP or ZIP.');
      error.code = 'UNSUPPORTED_FILE_TYPE';
      return cb(error);
    }
    cb(null, true);
  },
});

/* ---------- helpers ---------- */
function makeReference(prefix, dir) {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const random = crypto.randomInt(1000, 9999);
    const reference = `${prefix}-${year}-${random}`;
    if (!fs.existsSync(path.join(dir, `${reference}.json`))) return reference;
  }
  return `${prefix}-${year}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

const isText = (value, min = 1) => typeof value === 'string' && value.trim().length >= min;
const isEmail = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
const isPhone = (value) => {
  const digits = typeof value === 'string' ? value.replace(/\D/g, '') : '';
  return digits.length >= 10 && digits.length <= 13;
};

function cleanupFiles(files) {
  for (const file of files || []) {
    fs.promises.unlink(file.path).catch(() => {});
  }
}

/* ---------- email delivery (Gmail SMTP or any SMTP provider) ---------- */
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const MAIL_TO = process.env.MAIL_TO || 'smpsales09@gmail.com';
const MAIL_FROM = process.env.MAIL_FROM || SMTP_USER;
const mailer =
  SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

if (!mailer) {
  console.warn('Email is not configured (set SMTP_USER and SMTP_PASS in .env). Leads will only be saved as files.');
}

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

async function sendLeadMail(mail) {
  if (!mailer) return false;
  try {
    await mailer.sendMail({ from: `"Systemagic Printers Website" <${MAIL_FROM}>`, to: MAIL_TO, ...mail });
    return true;
  } catch (caught) {
    console.error('Email send failed:', caught?.message || caught);
    return false;
  }
}

function quoteEmail(record) {
  const rows = [
    ['Reference', record.reference],
    ['Received', record.receivedAt],
    ['Company', record.company.name],
    ['Contact person', record.company.contactPerson],
    ['Email', record.company.email],
    ['Phone', record.company.phone],
    ['GSTIN', record.company.gstin || '—'],
    ['Delivery location', record.deliveryLocation],
    ['Required delivery date', record.requiredDeliveryDate || '—'],
    ['Printing method', record.printingMethod || '—'],
    ['Branding requirements', record.brandingRequirements],
    ['Additional instructions', record.additionalInstructions || '—'],
    ['Indicative subtotal', record.indicativeSubtotalINR != null ? `INR ${record.indicativeSubtotalINR}` : '—'],
  ];
  const items = record.items
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.name)}</strong> — qty ${escapeHtml(item.quantity)}${item.colour ? ` · colour: ${escapeHtml(item.colour)}` : ''}${item.size ? ` · size: ${escapeHtml(item.size)}` : ''}${item.method ? ` · method: ${escapeHtml(item.method)}` : ''}${item.indicativeUnitPriceINR != null ? ` · ₹${escapeHtml(item.indicativeUnitPriceINR)}/pc (indicative)` : ''}</li>`,
    )
    .join('');
  const html = `<h2>New quote request ${escapeHtml(record.reference)}</h2>
<table cellpadding="6" border="1" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>
<h3>Items</h3><ul>${items || '<li>No catalogue items listed</li>'}</ul>
<p>Artwork files attached: ${record.artwork.length}</p>`;
  return {
    subject: `Quote request ${record.reference} — ${record.company.name}`,
    replyTo: record.company.email,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n\nItems:\n' + record.items.map((i) => `- ${i.name} x ${i.quantity}`).join('\n'),
    html,
    attachments: record.artwork.map((a, index) => ({
      filename: a.originalName,
      path: record._artworkPaths[index],
    })),
  };
}

/* ---------- routes ---------- */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'systemagic-quote-desk', time: new Date().toISOString() });
});

app.post('/api/quotes', (req, res, next) => {
  upload.array('artwork', MAX_FILES)(req, res, async (error) => {
    if (error) return next(error);
    try {
      const files = req.files || [];
      let payload;
      try {
        payload = JSON.parse(req.body?.payload ?? '');
      } catch {
        cleanupFiles(files);
        return res.status(400).json({ ok: false, error: 'The request data is missing or malformed.' });
      }

      const errors = [];
      const company = payload?.company ?? {};
      const items = Array.isArray(payload?.items) ? payload.items : [];

      if (!isText(company.name, 2)) errors.push('company name');
      if (!isText(company.contactPerson, 2)) errors.push('contact person');
      if (!isEmail(company.email)) errors.push('valid business email');
      if (!isPhone(company.phone)) errors.push('valid phone number');
      if (!isText(payload?.brandingRequirements, 10)) errors.push('branding requirements');
      if (!isText(payload?.deliveryLocation, 2)) errors.push('delivery location');

      const note = typeof payload?.additionalInstructions === 'string' ? payload.additionalInstructions.trim() : '';
      if (items.length === 0 && note.length < 15) {
        errors.push('at least one product or a short requirement description');
      }

      const cleanItems = [];
      for (const item of items) {
        if (!item || typeof item.slug !== 'string' || !isText(item.name, 1)) {
          errors.push('valid product entries');
          break;
        }
        const quantity = Number(item.quantity);
        if (!Number.isFinite(quantity) || quantity < 1 || quantity > 1_000_000) {
          errors.push(`valid quantity for ${item.name}`);
          break;
        }
        cleanItems.push({
          slug: item.slug,
          name: String(item.name).slice(0, 160),
          quantity: Math.floor(quantity),
          colour: typeof item.colour === 'string' ? item.colour.slice(0, 120) : null,
          size: typeof item.size === 'string' ? item.size.slice(0, 60) : null,
          method: typeof item.method === 'string' ? item.method.slice(0, 120) : null,
          indicativeUnitPriceINR: typeof item.indicativeUnitPriceINR === 'number' ? item.indicativeUnitPriceINR : null,
          pricing: item.pricing === 'indicative' ? 'indicative' : 'on_request',
        });
      }

      if (typeof payload?.requiredDeliveryDate === 'string' && payload.requiredDeliveryDate) {
        const date = new Date(`${payload.requiredDeliveryDate}T00:00:00`);
        if (Number.isNaN(date.getTime())) errors.push('valid required delivery date');
      }

      if (errors.length > 0) {
        cleanupFiles(files);
        return res.status(400).json({
          ok: false,
          error: `Please check these fields and try again: ${[...new Set(errors)].join(', ')}.`,
        });
      }

      const receivedAt = new Date().toISOString();
      const reference = makeReference('SMP', quotesDir);
      const record = {
        reference,
        status: 'received',
        receivedAt,
        company: {
          name: String(company.name).trim().slice(0, 200),
          contactPerson: String(company.contactPerson).trim().slice(0, 160),
          email: String(company.email).trim().slice(0, 200),
          phone: String(company.phone).trim().slice(0, 40),
          gstin: typeof company.gstin === 'string' && company.gstin.trim() ? company.gstin.trim().slice(0, 30) : null,
        },
        items: cleanItems,
        brandingRequirements: String(payload.brandingRequirements).trim().slice(0, 5000),
        printingMethod: typeof payload.printingMethod === 'string' ? payload.printingMethod.slice(0, 120) : null,
        deliveryLocation: String(payload.deliveryLocation).trim().slice(0, 400),
        requiredDeliveryDate: payload.requiredDeliveryDate || null,
        additionalInstructions: note ? note.slice(0, 5000) : null,
        indicativeSubtotalINR: typeof payload.indicativeSubtotalINR === 'number' ? payload.indicativeSubtotalINR : null,
        currency: 'INR',
        pricingNote: 'Indicative prices only. Final quotation to be confirmed by the sales desk.',
        artwork: files.map((file) => ({
          storedName: file.filename,
          originalName: String(file.originalname).slice(0, 255),
          sizeBytes: file.size,
          mimeType: file.mimetype,
        })),
      };

      fs.writeFileSync(path.join(quotesDir, `${reference}.json`), JSON.stringify(record, null, 2), 'utf8');
      const mail = quoteEmail({ ...record, _artworkPaths: files.map((file) => file.path) });
      const emailSent = await sendLeadMail(mail);
      return res.status(201).json({ ok: true, reference, receivedAt, emailSent });
    } catch (caught) {
      cleanupFiles(req.files);
      console.error('Quote submission failed:', caught);
      return res.status(500).json({ ok: false, error: 'The quote desk could not store your request. Please try again.' });
    }
  });
});

app.post('/api/contact', async (req, res) => {
  try {
    const body = req.body ?? {};
    const errors = [];
    if (!isText(body.name, 2)) errors.push('name');
    if (!isEmail(body.email)) errors.push('valid email');
    if (typeof body.phone === 'string' && body.phone.trim() && !isPhone(body.phone)) errors.push('valid phone number');
    if (!isText(body.message, 10)) errors.push('message');
    if (errors.length > 0) {
      return res.status(400).json({ ok: false, error: `Please check these fields: ${errors.join(', ')}.` });
    }
    const receivedAt = new Date().toISOString();
    const reference = makeReference('SMP-MSG', messagesDir);
    const record = {
      reference,
      status: 'received',
      receivedAt,
      name: String(body.name).trim().slice(0, 160),
      company: typeof body.company === 'string' && body.company.trim() ? body.company.trim().slice(0, 200) : null,
      subject: typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim().slice(0, 200) : null,
      email: String(body.email).trim().slice(0, 200),
      phone: typeof body.phone === 'string' && body.phone.trim() ? body.phone.trim().slice(0, 40) : null,
      message: String(body.message).trim().slice(0, 5000),
    };
    fs.writeFileSync(path.join(messagesDir, `${reference}.json`), JSON.stringify(record, null, 2), 'utf8');
    const emailSent = await sendLeadMail({
      subject: `Website message ${reference}${record.subject ? ` — ${record.subject}` : ''}`,
      replyTo: record.email,
      text: [
        `Reference: ${record.reference}`,
        `Received: ${record.receivedAt}`,
        `Name: ${record.name}`,
        `Company: ${record.company || '—'}`,
        `Email: ${record.email}`,
        `Phone: ${record.phone || '—'}`,
        `Subject: ${record.subject || '—'}`,
        '',
        record.message,
      ].join('\n'),
      html: `<h2>New website message ${escapeHtml(record.reference)}</h2>
<table cellpadding="6" border="1" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
<tr><th align="left">Name</th><td>${escapeHtml(record.name)}</td></tr>
<tr><th align="left">Company</th><td>${escapeHtml(record.company || '—')}</td></tr>
<tr><th align="left">Email</th><td>${escapeHtml(record.email)}</td></tr>
<tr><th align="left">Phone</th><td>${escapeHtml(record.phone || '—')}</td></tr>
<tr><th align="left">Subject</th><td>${escapeHtml(record.subject || '—')}</td></tr>
</table>
<p style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:14px">${escapeHtml(record.message)}</p>`,
    });
    return res.status(201).json({ ok: true, reference, receivedAt, emailSent });
  } catch (caught) {
    console.error('Contact submission failed:', caught);
    return res.status(500).json({ ok: false, error: 'The message could not be stored. Please try again.' });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ ok: false, error: 'API route not found.' });
});

/* ---------- error handler (multer + unexpected errors) ---------- */
app.use((error, req, res, _next) => {
  cleanupFiles(req.files);
  if (error?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ ok: false, error: 'Each artwork file must be 15 MB or smaller.' });
  }
  if (error?.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({ ok: false, error: `You can attach up to ${MAX_FILES} artwork files.` });
  }
  if (error?.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ ok: false, error: 'Too many files or an unexpected upload field.' });
  }
  if (error?.code === 'UNSUPPORTED_FILE_TYPE') {
    return res.status(400).json({ ok: false, error: error.message });
  }
  console.error('Server error:', error);
  if (res.headersSent) return;
  return res.status(500).json({ ok: false, error: 'Something went wrong on the server. Please try again.' });
});

/* ---------- frontend: Vite middleware in dev, static dist in prod ---------- */
if (isProd) {
  const dist = path.join(ROOT, 'dist');
  if (!fs.existsSync(path.join(dist, 'index.html'))) {
    console.error('dist/index.html is missing. Run "npm run build" first.');
    process.exit(1);
  }
  app.use(express.static(dist, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(dist, 'index.html'));
  });
  const server = http.createServer(app);
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Systemagic Printers (production build) running at http://127.0.0.1:${PORT}`);
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const server = http.createServer(app);
  const vite = await createViteServer({
    root: ROOT,
    appType: 'spa',
    server: {
      middlewareMode: true,
      hmr: { server },
      allowedHosts: ['127.0.0.1', 'localhost'],
    },
  });
  app.use(vite.middlewares);
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Systemagic Printers (dev) running at http://127.0.0.1:${PORT}`);
  });
}
