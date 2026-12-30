import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;
const validApiKey = apiKey && apiKey !== 'MY_GEMINI_API_KEY' ? apiKey : null;

const ai = validApiKey
  ? new GoogleGenAI({
      apiKey: validApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// Audio TTS requires v1beta (@google/genai >= 3.0 defaults to v1).
const audioAi = validApiKey
  ? new GoogleGenAI({
      apiKey: validApiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const TTS_CACHE_MAX = 45;
const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();

export interface NarrationContext {
  event: 'GAME_START' | 'NIGHT_START' | 'DAWN_DEATH' | 'DAWN_PEACE' | 'VOTE_LYNCH' | 'VOTE_TIE' | 'GAME_OVER';
  dayNumber: number;
  names?: string[];
  winnerTitle?: string;
}

function fallbackLine(ctx: NarrationContext): string {
  switch (ctx.event) {
    case 'GAME_START':
      return 'Chào mừng cả nhà đến với Ma Sói nha! Xem kỹ lá bài bí mật của mình rồi chuẩn bị bước vào ván đấu thật vui nhé!';
    case 'NIGHT_START':
      return 'Mọi người nhắm mắt nghỉ ngơi một chút nào, màn đêm vừa bắt đầu rồi nhé!';
    case 'DAWN_DEATH':
      return `Trời sáng rồi cả nhà ơi! Tiếc quá, đêm qua ${ctx.names?.join(', ') ?? 'một người bạn'} đã phải tạm biệt ngôi làng rồi.`;
    case 'DAWN_PEACE':
      return 'Chào buổi sáng tuyệt vời! Hôm nay thật bình yên, không ai bị loại hết nha!';
    case 'VOTE_LYNCH':
      return `Cả làng đã chốt phiếu rồi! Tạm biệt ${ctx.names?.[0] ?? 'bạn ấy'} nhé, hẹn gặp lại ở ván sau nha!`;
    case 'VOTE_TIE':
      return 'Ôi hòa phiếu rồi nè! Hôm nay chưa ai phải rời khỏi làng đâu nha!';
    case 'GAME_OVER':
      return `Ván đấu khép lại rồi! Chúc mừng ${ctx.winnerTitle ?? 'người chiến thắng'} nhé, quá xuất sắc luôn!`;
  }
}

/**
 * Generates short atmospheric Vietnamese narration via Gemini API (server-side only).
 * Falls back immediately if no API key is configured or if the call exceeds 3.5s so game flow never stalls.
 */
export async function generateNarration(ctx: NarrationContext, enabled: boolean): Promise<string> {
  if (!enabled || !ai) {
    return fallbackLine(ctx);
  }

  const prompt = `Sự kiện Ma Sói: ${ctx.event}, ngày ${ctx.dayNumber}. Tên liên quan: ${
    ctx.names?.join(', ') || 'không có'
  }. Kết quả: ${ctx.winnerTitle || ''}. Hãy viết 1–2 câu lời dẫn tiếng Việt tự nhiên, vui tươi, hào hứng như quản trò chơi cùng bạn bè (dưới 35 từ), không dùng markdown hay emoji.`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const interaction = await Promise.race([
      ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'Bạn là nữ quản trò vui tính, thân thiện, duyên dáng của game Ma Sói. Nói chuyện tự nhiên, gần gũi, tươi vui như host chơi party game cùng bạn bè, tuyệt đối không sến hay cứng nhắc kiểu AI.',
        generation_config: { thinking_level: 'minimal' },
        store: false,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('narration_timeout')), 3500)
      ),
    ]);
    clearTimeout(timer);
    const text = interaction.output_text?.trim();
    if (text && text.length > 8) {
      return text.replace(/["*#`]/g, '');
    }
  } catch {
    // Graceful fallback keeps the authoritative multiplayer loop smooth
  }
  return fallbackLine(ctx);
}

/**
 * Synthesizes atmospheric Vietnamese female narrator speech via Gemini TTS (v1beta, server-side only).
 * Returns complete WAV audio (audio/wav, 24kHz mono 16-bit) base64-encoded, or null on timeout/error.
 */
export async function synthesizeNarrationSpeech(
  rawText: string
): Promise<{ audioBase64: string; mimeType: string } | null> {
  if (!audioAi) return null;
  const text = String(rawText || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 260);
  if (text.length < 3) return null;

  const cached = ttsCache.get(text);
  if (cached) {
    // Refresh LRU order
    ttsCache.delete(text);
    ttsCache.set(text, cached);
    return cached;
  }

  try {
    const interaction = await Promise.race([
      audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  'Cheerful, lively, warm young Vietnamese female party game host talking to friends, smiling bright energy, natural expressive conversational intonation, playful and fun, not robotic, normal brisk speaking pace',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'vi-VN',
              voice: 'Zephyr',
            },
          ],
        },
        store: false,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('tts_timeout')), 9000)
      ),
    ]);

    const audio = interaction.output_audio;
    if (audio?.data) {
      const result = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };
      if (ttsCache.size >= TTS_CACHE_MAX) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey !== undefined) ttsCache.delete(oldestKey);
      }
      ttsCache.set(text, result);
      return result;
    }
  } catch {
    // Client falls back to Web Speech API Vietnamese female voice seamlessly
  }
  return null;
}
