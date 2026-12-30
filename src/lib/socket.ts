import { io, type Socket } from 'socket.io-client';

const SESSION_KEY = 'tln_active_session';

export interface SavedSession {
  roomCode: string;
  playerId: string;
  sessionToken: string;
}

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    socketInstance = io({
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
  }
  return socketInstance;
}

export function saveSession(session: SavedSession | null) {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage issues in restricted contexts
  }
}

export function loadSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    if (parsed.roomCode && parsed.playerId && parsed.sessionToken) {
      return parsed as SavedSession;
    }
  } catch {
    // Ignore
  }
  return null;
}

export function getSavedProfile(): { name: string; avatarId: string } {
  try {
    const name = localStorage.getItem('tln_player_name') || '';
    const avatarId = localStorage.getItem('tln_player_avatar') || 'crow';
    return { name, avatarId };
  } catch {
    return { name: '', avatarId: 'crow' };
  }
}

export function saveProfile(name: string, avatarId: string) {
  try {
    localStorage.setItem('tln_player_name', name);
    localStorage.setItem('tln_player_avatar', avatarId);
  } catch {
    // Ignore
  }
}
