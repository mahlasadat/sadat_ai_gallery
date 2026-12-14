import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const OVERRIDES_FILE = path.resolve(DATA_DIR, 'exhibits-overrides.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const HTML_UPLOADS_DIR = path.resolve(UPLOADS_DIR, 'html');
const MEDIA_UPLOADS_DIR = path.resolve(UPLOADS_DIR, 'media');

for (const dir of [DATA_DIR, UPLOADS_DIR, HTML_UPLOADS_DIR, MEDIA_UPLOADS_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export interface ExhibitOverrideRecord {
  id: string;
  sourceMode: 'builtin' | 'uploaded_html' | 'uploaded_media' | 'drive_preview';
  customHtmlContent?: string;
  uploadedHtmlPath?: string;
  uploadedMediaPath?: string;
  uploadedMediaMime?: string;
  uploadedFileName?: string;
  drivePreviewUrl?: string;
  updatedAt: string;
}

export interface CustomExhibitRecord {
  id: string;
  category: 'games' | 'booklets' | 'videos' | 'posters';
  numberLabel: string;
  title: string;
  subtitle: string;
  formatLabel: string;
  author: string;
  grade: string;
  description: string;
  highlights: string[];
  createdAt: string;
}

interface OverridesStore {
  overrides: Record<string, ExhibitOverrideRecord>;
  customExhibits: CustomExhibitRecord[];
}

function readStore(): OverridesStore {
  if (!fs.existsSync(OVERRIDES_FILE)) {
    return { overrides: {}, customExhibits: [] };
  }
  try {
    const raw = fs.readFileSync(OVERRIDES_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<OverridesStore>;
    return {
      overrides: parsed.overrides ?? {},
      customExhibits: Array.isArray(parsed.customExhibits) ? parsed.customExhibits : [],
    };
  } catch {
    return { overrides: {}, customExhibits: [] };
  }
}

function writeStore(store: OverridesStore): void {
  fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(store, null, 2), 'utf-8');
}

function extractDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match /file/d/<ID>/...
  const fileDMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch?.[1]) return fileDMatch[1];

  // Match ?id=<ID> or &id=<ID>
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryIdMatch?.[1]) return queryIdMatch[1];

  // Match /d/<ID> (e.g. docs/presentation/spreadsheets)
  const genericDMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (genericDMatch?.[1]) return genericDMatch[1];

  // Raw Drive ID fallback (20+ chars)
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;

  return null;
}

function normalizeDrivePreviewUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Support Google Docs/Slides/Sheets /view or /edit -> /preview
  if (trimmed.includes('docs.google.com/')) {
    const cleaned = trimmed
      .replace(/\/(edit|view|copy|present)(\?.*)?$/i, '/preview')
      .replace(/\/+$/, '');
    return cleaned.endsWith('/preview') ? cleaned : `${cleaned}/preview`;
  }

  const fileId = extractDriveFileId(trimmed);
  if (fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }

  // Generic /view -> /preview fallback
  if (trimmed.includes('/view')) {
    return trimmed.replace(/\/view(\?.*)?$/i, '/preview');
  }

  return null;
}

function sanitizeSlug(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '35mb' }));

  // Serve uploaded HTML and media files directly from the project
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/exhibits/state', (_req, res) => {
    const store = readStore();
    res.json(store);
  });

  app.post('/api/exhibits/:id/upload-html', (req, res) => {
    const { id } = req.params;
    const { fileName, htmlContent } = req.body as { fileName?: string; htmlContent?: string };

    if (!htmlContent || typeof htmlContent !== 'string' || !htmlContent.trim()) {
      res.status(400).json({ error: 'محتوای فایل HTML نامعتبر یا خالی است.' });
      return;
    }

    const safeId = sanitizeSlug(id);
    const safeName = sanitizeSlug(fileName || `${safeId}.html`);
    const finalName = safeName.endsWith('.html') || safeName.endsWith('.htm') ? `${safeId}-${safeName}` : `${safeId}-${safeName}.html`;
    const diskPath = path.join(HTML_UPLOADS_DIR, finalName);

    fs.writeFileSync(diskPath, htmlContent, 'utf-8');

    const store = readStore();
    const record: ExhibitOverrideRecord = {
      id,
      sourceMode: 'uploaded_html',
      customHtmlContent: htmlContent,
      uploadedHtmlPath: `/uploads/html/${finalName}`,
      uploadedFileName: fileName || finalName,
      updatedAt: new Date().toISOString(),
    };
    store.overrides[id] = record;
    writeStore(store);

    res.json({ ok: true, override: record });
  });

  app.post('/api/exhibits/:id/upload-media', (req, res) => {
    const { id } = req.params;
    const { fileName, mimeType, dataBase64 } = req.body as {
      fileName?: string;
      mimeType?: string;
      dataBase64?: string;
    };

    if (!dataBase64 || typeof dataBase64 !== 'string') {
      res.status(400).json({ error: 'داده فایل رسانه‌ای دریافت نشد.' });
      return;
    }

    const base64Clean = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(base64Clean, 'base64');

    const safeId = sanitizeSlug(id);
    const safeName = sanitizeSlug(fileName || `${safeId}.bin`);
    const finalName = `${safeId}-${Date.now()}-${safeName}`;
    const diskPath = path.join(MEDIA_UPLOADS_DIR, finalName);

    fs.writeFileSync(diskPath, buffer);

    const store = readStore();
    const record: ExhibitOverrideRecord = {
      id,
      sourceMode: 'uploaded_media',
      uploadedMediaPath: `/uploads/media/${finalName}`,
      uploadedMediaMime: mimeType || 'application/octet-stream',
      uploadedFileName: fileName || finalName,
      updatedAt: new Date().toISOString(),
    };
    store.overrides[id] = record;
    writeStore(store);

    res.json({ ok: true, override: record });
  });

  app.post('/api/exhibits/:id/drive-link', (req, res) => {
    const { id } = req.params;
    const { driveUrl } = req.body as { driveUrl?: string };

    if (!driveUrl || typeof driveUrl !== 'string') {
      res.status(400).json({ error: 'آدرس فایل گوگل درایو وارد نشده است.' });
      return;
    }

    const previewUrl = normalizeDrivePreviewUrl(driveUrl);
    if (!previewUrl) {
      res.status(400).json({ error: 'فرمت لینک گوگل درایو معتبر نیست. لطفاً لینک اشتراک‌گذاری درایو (/view) را وارد کنید.' });
      return;
    }

    const store = readStore();
    const record: ExhibitOverrideRecord = {
      id,
      sourceMode: 'drive_preview',
      drivePreviewUrl: previewUrl,
      updatedAt: new Date().toISOString(),
    };
    store.overrides[id] = record;
    writeStore(store);

    res.json({ ok: true, override: record });
  });

  app.post('/api/exhibits/:id/reset', (req, res) => {
    const { id } = req.params;
    const store = readStore();
    delete store.overrides[id];
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/exhibits', (req, res) => {
    const body = req.body as Partial<CustomExhibitRecord>;
    if (!body.title || !body.category) {
      res.status(400).json({ error: 'عنوان و دسته‌بندی اثر الزامی است.' });
      return;
    }

    const store = readStore();
    const id = `custom-${Date.now()}`;
    const newItem: CustomExhibitRecord = {
      id,
      category: body.category,
      numberLabel: body.numberLabel || 'جدید',
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || 'اثر بارگذاری‌شده توسط مدیریت نمایشگاه',
      formatLabel: body.formatLabel?.trim() || (body.category === 'games' || body.category === 'booklets' ? 'HTML5' : body.category === 'videos' ? 'MP4' : 'PDF / JPG'),
      author: body.author?.trim() || 'دانش‌آموز دبیرستان سادات',
      grade: body.grade?.trim() || 'دوره اول متوسطه',
      description: body.description?.trim() || 'اثر منتخب درس نسل نو — دبیرستان دوره اول دخترانه سادات.',
      highlights: Array.isArray(body.highlights) && body.highlights.length > 0 ? body.highlights : ['اثر ثبت‌شده در نمایشگاه'],
      createdAt: new Date().toISOString(),
    };

    store.customExhibits.push(newItem);
    writeStore(store);
    res.json({ ok: true, exhibit: newItem });
  });

  app.delete('/api/exhibits/:id', (req, res) => {
    const { id } = req.params;
    const store = readStore();
    store.customExhibits = store.customExhibits.filter((item) => item.id !== id);
    delete store.overrides[id];
    writeStore(store);
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sadat Nasl-e-No Exhibition server listening on port ${PORT}`);
  });
}

startServer();
