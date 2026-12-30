const MAX_RAW_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const TARGET_SIZE = 160;
const MAX_OUTPUT_LEN = 75_000;

/**
 * Validates, center-crops to a square, and compresses an uploaded image file
 * into a safe WebP/JPEG data URL suitable for syncing over Socket.IO and user profiles.
 */
export async function processAvatarFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Ảnh quá lớn (tối đa 8MB).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
      el.src = objectUrl;
    });

    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    if (!sw || !sh) {
      throw new Error('Kích thước ảnh không hợp lệ.');
    }

    const cropSide = Math.min(sw, sh);
    const sx = Math.floor((sw - cropSide) / 2);
    const sy = Math.floor((sh - cropSide) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = TARGET_SIZE;
    canvas.height = TARGET_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
    }
    ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, TARGET_SIZE, TARGET_SIZE);

    const formats: Array<{ mime: string; quality: number }> = [
      { mime: 'image/webp', quality: 0.82 },
      { mime: 'image/webp', quality: 0.68 },
      { mime: 'image/jpeg', quality: 0.82 },
      { mime: 'image/jpeg', quality: 0.65 },
      { mime: 'image/jpeg', quality: 0.5 },
    ];

    for (const fmt of formats) {
      const url = canvas.toDataURL(fmt.mime, fmt.quality);
      if (url.startsWith(`data:image/`) && url.length <= MAX_OUTPUT_LEN) {
        return url;
      }
    }

    throw new Error('Không thể nén ảnh xuống kích thước phù hợp.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
