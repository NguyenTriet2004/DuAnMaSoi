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
  const staticUsername = env.TURN_USERNAME?.trim();
  const staticCredential = env.TURN_CREDENTIAL?.trim();
  const expiresAtSetting = env.TURN_CREDENTIAL_EXPIRES_AT?.trim();
  const hasStaticCredentials = Boolean(staticUsername || staticCredential || expiresAtSetting);

  if (turnUrls.length === 0 && !sharedSecret && !hasStaticCredentials) {
    return { iceServers: [STUN_SERVER], turnConfigured: false };
  }
  if (turnUrls.some((url) => !/^turns?:/i.test(url))) {
    throw new Error('TURN_URLS may only contain turn: or turns: URLs.');
  }

  if (hasStaticCredentials) {
    if (sharedSecret || turnUrls.length === 0 || !staticUsername || !staticCredential) {
      throw new Error('Static TURN credentials require TURN_URLS, TURN_USERNAME, and TURN_CREDENTIAL only.');
    }

    const usernameExpiry = staticUsername.match(/^v\d+:(\d+):/)?.[1];
    const expiresAt = expiresAtSetting ? Number(expiresAtSetting) : Number(usernameExpiry);
    if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(now / 1000)) {
      throw new Error('Static TURN credentials are expired or missing a Unix expiry timestamp.');
    }

    return {
      iceServers: [
        STUN_SERVER,
        {
          urls: turnUrls,
          username: staticUsername,
          credential: staticCredential,
        },
      ],
      turnConfigured: true,
    };
  }

  if (turnUrls.length === 0 || !sharedSecret) {
    throw new Error('TURN_URLS and TURN_SHARED_SECRET must both be configured.');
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
