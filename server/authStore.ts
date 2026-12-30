import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { sanitizeAvatar } from '../shared/avatar.ts';
import type { Faction, UserProfile } from '../shared/types.ts';

interface StoredUser extends UserProfile {
  passwordHash: string; // salt:scryptHex
}

const DEFAULT_DATA_DIR = path.resolve(process.cwd(), 'data');
const STORAGE_DIR = path.resolve(process.env.DATA_DIR || DEFAULT_DATA_DIR);
const USERS_FILE = path.join(STORAGE_DIR, 'users.json');
const DEFAULT_USERS_FILE = path.join(DEFAULT_DATA_DIR, 'users.json');

function hashPassword(password: string, salt?: string): string {
  const realSalt = salt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, realSalt, 64).toString('hex');
  return `${realSalt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function toPublicProfile(u: StoredUser): UserProfile {
  return {
    userId: u.userId,
    username: u.username,
    nickname: u.nickname,
    avatarId: u.avatarId,
    createdAt: u.createdAt,
    stats: {
      played: u.stats.played,
      wins: u.stats.wins,
      losses: u.stats.losses,
      winsByFaction: { ...u.stats.winsByFaction },
    },
  };
}

export class AuthStore {
  private users = new Map<string, StoredUser>(); // key: lowercase username
  private usersById = new Map<string, StoredUser>();
  private tokens = new Map<string, string>(); // token -> userId

  constructor() {
    this.load();
  }

  private load() {
    try {
      const sourceFile = fs.existsSync(USERS_FILE) ? USERS_FILE : DEFAULT_USERS_FILE;
      if (fs.existsSync(sourceFile)) {
        const raw = fs.readFileSync(sourceFile, 'utf8');
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          for (const item of list as StoredUser[]) {
            if (item && item.userId && item.username && item.passwordHash) {
              this.users.set(item.username.toLowerCase(), item);
              this.usersById.set(item.userId, item);
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  }

  private persist() {
    try {
      fs.mkdirSync(STORAGE_DIR, { recursive: true });
      fs.writeFileSync(USERS_FILE, JSON.stringify(Array.from(this.users.values()), null, 2), 'utf8');
    } catch (error) {
      console.error('Failed to persist user data:', error);
    }
  }

  register(input: { username: string; password: string; nickname: string; avatarId: string }): {
    ok: boolean;
    error?: string;
    token?: string;
    user?: UserProfile;
  } {
    const username = String(input.username || '').trim();
    const password = String(input.password || '');
    const nickname = String(input.nickname || '').trim().slice(0, 22);
    const avatarId = sanitizeAvatar(input.avatarId, 'crow');

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      return { ok: false, error: 'Tên đăng nhập gồm 3–20 ký tự chữ, số hoặc dấu gạch dưới.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' };
    }
    if (nickname.length < 2) {
      return { ok: false, error: 'Tên hiển thị cần tối thiểu 2 ký tự.' };
    }
    if (this.users.has(username.toLowerCase())) {
      return { ok: false, error: 'Tên đăng nhập này đã được sử dụng.' };
    }

    const user: StoredUser = {
      userId: `u_${crypto.randomBytes(8).toString('hex')}`,
      username,
      nickname,
      avatarId,
      createdAt: Date.now(),
      passwordHash: hashPassword(password),
      stats: {
        played: 0,
        wins: 0,
        losses: 0,
        winsByFaction: { VILLAGE: 0, WOLF: 0, SOLO: 0, LOVERS: 0 },
      },
    };
    this.users.set(username.toLowerCase(), user);
    this.usersById.set(user.userId, user);
    this.persist();

    const token = crypto.randomBytes(28).toString('hex');
    this.tokens.set(token, user.userId);
    return { ok: true, token, user: toPublicProfile(user) };
  }

  login(input: { username: string; password: string }): {
    ok: boolean;
    error?: string;
    token?: string;
    user?: UserProfile;
  } {
    const username = String(input.username || '').trim().toLowerCase();
    const password = String(input.password || '');
    const user = this.users.get(username);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' };
    }
    const token = crypto.randomBytes(28).toString('hex');
    this.tokens.set(token, user.userId);
    return { ok: true, token, user: toPublicProfile(user) };
  }

  logout(token: string | null | undefined) {
    if (token) this.tokens.delete(token);
  }

  getByToken(token: string | null | undefined): UserProfile | null {
    if (!token) return null;
    const uid = this.tokens.get(token);
    if (!uid) return null;
    const user = this.usersById.get(uid);
    return user ? toPublicProfile(user) : null;
  }

  updateProfile(token: string, patch: { nickname?: string; avatarId?: string }): UserProfile | null {
    const uid = this.tokens.get(token);
    if (!uid) return null;
    const user = this.usersById.get(uid);
    if (!user) return null;
    if (patch.nickname && patch.nickname.trim().length >= 2) {
      user.nickname = patch.nickname.trim().slice(0, 22);
    }
    if (typeof patch.avatarId === 'string' && patch.avatarId.trim()) {
      user.avatarId = sanitizeAvatar(patch.avatarId, user.avatarId);
    }
    this.persist();
    return toPublicProfile(user);
  }

  recordMatchOutcome(userId: string, won: boolean, winnerFaction: Faction) {
    const user = this.usersById.get(userId);
    if (!user) return;
    user.stats.played += 1;
    if (won) {
      user.stats.wins += 1;
      user.stats.winsByFaction[winnerFaction] = (user.stats.winsByFaction[winnerFaction] || 0) + 1;
    } else {
      user.stats.losses += 1;
    }
    this.persist();
  }
}
