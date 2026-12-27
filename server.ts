import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createComplaintRecord,
  createObservationRecord,
  getComplaintsForFirebaseUid,
  getObservationsForFirebaseUid,
  getOrCreateUser,
} from './src/db/users.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env['PORT']) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' ? req.user!.name : undefined;
      const userRecord = await getOrCreateUser(uid, email, displayName);
      res.json({ user: userRecord });
    } catch (error: unknown) {
      console.error('Failed to sync user profile:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to sync user profile';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/sql/observations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await getOrCreateUser(uid, email);
      const rows = await getObservationsForFirebaseUid(uid);
      res.json({ observations: rows });
    } catch (error: unknown) {
      console.error('Failed to fetch SQL observations:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to fetch observations';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/sql/observations', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const dbUser = await getOrCreateUser(uid, email);
      const body = req.body as Record<string, unknown>;

      const observationKey = String(body.observationKey || '').trim().slice(0, 128);
      const localityId = String(body.localityId || '').trim().slice(0, 64);
      const localityName = String(body.localityName || '').trim().slice(0, 80);
      const observerName = String(body.observerName || '').trim().slice(0, 80);
      const waterSource = String(body.waterSource || '').trim().slice(0, 64);
      const ph = Number(body.ph);
      const tds = Number(body.tds);
      const turbidity = Number(body.turbidity);
      const residualChlorine = Number(body.residualChlorine);
      const notes =
        typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : undefined;

      if (
        !observationKey ||
        !localityId ||
        !localityName ||
        !observerName ||
        !waterSource ||
        Number.isNaN(ph) ||
        Number.isNaN(tds) ||
        Number.isNaN(turbidity) ||
        Number.isNaN(residualChlorine)
      ) {
        res.status(400).json({ error: 'Invalid water observation payload' });
        return;
      }

      const created = await createObservationRecord(dbUser.id, {
        observationKey,
        localityId,
        localityName,
        observerName,
        waterSource,
        ph: Math.max(0, Math.min(14, ph)),
        tds: Math.max(0, Math.min(5000, tds)),
        turbidity: Math.max(0, Math.min(100, turbidity)),
        residualChlorine: Math.max(0, Math.min(5, residualChlorine)),
        notes,
      });
      res.status(201).json({ observation: created });
    } catch (error: unknown) {
      console.error('Failed to store SQL observation:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to save observation';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/sql/complaints', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      await getOrCreateUser(uid, email);
      const rows = await getComplaintsForFirebaseUid(uid);
      res.json({ complaints: rows });
    } catch (error: unknown) {
      console.error('Failed to fetch SQL complaints:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to fetch complaints';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/sql/complaints', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const dbUser = await getOrCreateUser(uid, email);
      const body = req.body as Record<string, unknown>;

      const referenceCode = String(body.referenceCode || '').trim().slice(0, 48);
      const reporterName = String(body.reporterName || '').trim().slice(0, 80);
      const address =
        typeof body.address === 'string' && body.address.trim().length > 0
          ? body.address.trim().slice(0, 300)
          : undefined;
      const localityId = String(body.localityId || '').trim().slice(0, 64);
      const localityName = String(body.localityName || '').trim().slice(0, 80);
      const category = String(body.category || '').trim().slice(0, 80);
      const waterSource = String(body.waterSource || '').trim().slice(0, 64);
      const description = String(body.description || '').trim().slice(0, 1200);
      const urgency = String(body.urgency || 'medium').trim().slice(0, 16);
      const affectedHouseholds = Number(body.affectedHouseholds ?? 1);

      if (
        !referenceCode ||
        !reporterName ||
        !localityId ||
        !localityName ||
        !category ||
        !waterSource ||
        !description
      ) {
        res.status(400).json({ error: 'Invalid complaint payload' });
        return;
      }

      const created = await createComplaintRecord(dbUser.id, {
        referenceCode,
        reporterName,
        address,
        localityId,
        localityName,
        taluk: typeof body.taluk === 'string' ? body.taluk.trim().slice(0, 64) : undefined,
        district:
          typeof body.district === 'string' ? body.district.trim().slice(0, 64) : undefined,
        category,
        assignedDepartment:
          typeof body.assignedDepartment === 'string'
            ? body.assignedDepartment.trim().slice(0, 120)
            : undefined,
        urgency,
        waterSource,
        affectedHouseholds: Number.isNaN(affectedHouseholds) ? 1 : affectedHouseholds,
        description,
      });
      res.status(201).json({ complaint: created });
    } catch (error: unknown) {
      console.error('Failed to store SQL complaint:', error);
      const message =
        error instanceof Error ? error.message : 'Failed to save complaint';
      res.status(500).json({ error: message });
    }
  });

  if (process.env['NODE_ENV'] !== 'production') {
    process.env['DISABLE_HMR'] = 'true';
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
let lastInsertedStyle;
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'mpa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
