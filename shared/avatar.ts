export const MAX_AVATAR_DATA_URL_LEN = 80_000;

const DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const PRESET_ID_RE = /^[a-z0-9_-]{1,24}$/i;

export function isUploadedAvatar(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= MAX_AVATAR_DATA_URL_LEN &&
    DATA_URL_RE.test(value)
  );
}

/**
 * Allows either a safe preset icon ID or a strictly validated raster image data URL (JPEG/PNG/WebP).
 * SVG is intentionally disallowed to prevent embedded script execution.
 */
export function sanitizeAvatar(input: unknown, fallback = 'crow'): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (!trimmed) return fallback;
  if (trimmed.length <= MAX_AVATAR_DATA_URL_LEN && DATA_URL_RE.test(trimmed)) {
    return trimmed;
  }
  if (PRESET_ID_RE.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  return fallback;
}
