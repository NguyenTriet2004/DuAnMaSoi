import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { Server } from 'socket.io';
import { AuthStore } from './server/authStore.ts';
import { GameManager } from './server/gameManager.ts';
import { synthesizeNarrationSpeech } from './server/narrator.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function extractBearer(req: express.Request): string | null {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

const ttsRateBuckets = new Map<string, number[]>();
function allowTtsRequest(key: string, maxPer30s = 18): boolean {
  const now = Date.now();
  const list = (ttsRateBuckets.get(key) ?? []).filter((ts) => now - ts < 30_000);
  if (list.length >= maxPer30s) {
    ttsRateBuckets.set(key, list);
    return false;
  }
  list.push(now);
  ttsRateBuckets.set(key, list);
  return true;
}

async function bootstrap() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  const authStore = new AuthStore();
  const gameManager = new GameManager(io, authStore);

  io.on('connection', (socket) => {
    gameManager.registerSocket(socket);
  });

  // Health & Room Discovery APIs
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/rooms', (_req, res) => {
    res.json({ rooms: gameManager.getPublicRooms() });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10);
    const summary = gameManager.getRoomSummary(code);
    if (!summary) {
      res.status(404).json({ error: 'Không tìm thấy phòng.' });
      return;
    }
    res.json(summary);
  });

  app.get('/api/history', (_req, res) => {
    res.json({ matches: gameManager.getHistory() });
  });

  app.post('/api/narrator/tts', async (req, res) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'anon')
      .split(',')[0]
      .trim()
      .slice(0, 64);
    if (!allowTtsRequest(ip)) {
      res.status(429).json({ error: 'Quá nhiều yêu cầu giọng đọc.' });
      return;
    }
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 260) : '';
    if (text.length < 3) {
      res.status(400).json({ error: 'Nội dung đọc không hợp lệ.' });
      return;
    }
    const audio = await synthesizeNarrationSpeech(text);
    if (!audio) {
      res.status(503).json({ error: 'Giọng đọc AI tạm thời không khả dụng.' });
      return;
    }
    res.json(audio);
  });

  // Auth APIs (scrypt hashed passwords + in-memory bearer tokens)
  app.post('/api/auth/register', (req, res) => {
    const { username, password, nickname, avatarId } = req.body ?? {};
    const out = authStore.register({ username, password, nickname, avatarId });
    if (!out.ok) {
      res.status(400).json({ error: out.error });
      return;
    }
    res.status(201).json({ token: out.token, user: out.user });
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body ?? {};
    const out = authStore.login({ username, password });
    if (!out.ok) {
      res.status(401).json({ error: out.error });
      return;
    }
    res.json({ token: out.token, user: out.user });
  });

  app.post('/api/auth/logout', (req, res) => {
    authStore.logout(extractBearer(req));
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const user = authStore.getByToken(extractBearer(req));
    if (!user) {
      res.status(401).json({ error: 'Chưa đăng nhập.' });
      return;
    }
    res.json({ user });
  });

  app.patch('/api/auth/profile', (req, res) => {
    const token = extractBearer(req);
    if (!token) {
      res.status(401).json({ error: 'Chưa đăng nhập.' });
      return;
    }
    const { nickname, avatarId } = req.body ?? {};
    const user = authStore.updateProfile(token, { nickname, avatarId });
    if (!user) {
      res.status(401).json({ error: 'Phiên đăng nhập hết hạn.' });
      return;
    }
    res.json({ user });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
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

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`THE LAST NIGHT server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
