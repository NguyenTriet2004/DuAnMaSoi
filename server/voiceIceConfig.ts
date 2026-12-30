import { createHmac, randomBytes } from 'node:crypto';

const STUN_SERVER = { urls: 'stun:stun.l.google.com:19302' };
const TURN_CREDENTIAL_TTL_SECONDS = 12 * 60 * 60;

export interface VoiceIceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export interface VoiceIceConfig {
  iceServers: VoiceIceServer[];
  turnConfigured: boolean;
}

export function createVoiceIceConfig(
  env: NodeJS.ProcessEnv = process.env,
  now = Date.now()
): VoiceIceConfig {
  const turnUrls = (env.TURN_URLS ?? '')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);
  const sharedSecret = env.TURN_SHARED_SECRET?.trim();

  if (turnUrls.length === 0 && !sharedSecret) {
    return { iceServers: [STUN_SERVER], turnConfigured: false };
  }
  if (turnUrls.length === 0 || !sharedSecret) {
    throw new Error('TURN_URLS and TURN_SHARED_SECRET must both be configured.');
  }
  if (turnUrls.some((url) => !/^turns?:/i.test(url))) {
    throw new Error('TURN_URLS may only contain turn: or turns: URLs.');
  }

  const expiresAt = Math.floor(now / 1000) + TURN_CREDENTIAL_TTL_SECONDS;
  const username = `${expiresAt}:${randomBytes(8).toString('hex')}`;
  const credential = createHmac('sha1', sharedSecret).update(username).digest('base64');

  return {
    iceServers: [
      STUN_SERVER,
      {
        urls: turnUrls,
        username,
        credential,
      },
    ],
    turnConfigured: true,
  };
}
