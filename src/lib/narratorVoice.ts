const STORAGE_KEY = 'tln_narrator_voice_enabled';

type SpeakingListener = (speaking: boolean) => void;

class NarratorVoiceEngine {
  private enabled = true;
  private muted = false;
  private volume = 0.8;
  private unlocked = false;
  private speaking = false;
  private currentAudio: HTMLAudioElement | null = null;
  private activeAbort: AbortController | null = null;
  private lastSpokenText = '';
  private clientCache = new Map<string, string>(); // text -> data URL
  private listeners = new Set<SpeakingListener>();

  constructor() {
    try {
      if (typeof window !== 'undefined') {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === '0') this.enabled = false;
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private setSpeaking(val: boolean) {
    if (this.speaking === val) return;
    this.speaking = val;
    for (const fn of this.listeners) fn(val);
  }

  subscribe(fn: SpeakingListener): () => void {
    this.listeners.add(fn);
    fn(this.speaking);
    return () => {
      this.listeners.delete(fn);
    };
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
    } catch {
      // Non-fatal
    }
    if (!enabled) {
      this.stop();
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.currentAudio) {
      this.currentAudio.volume = this.muted ? 0 : Math.min(1, this.volume * 0.95);
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.currentAudio) {
      this.currentAudio.volume = muted ? 0 : Math.min(1, this.volume * 0.95);
    }
    if (muted) {
      this.stop();
    }
  }

  unlock() {
    this.unlocked = true;
  }

  stop() {
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.setSpeaking(false);
  }

  private pickVietnameseFemaleVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const viVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('vi'));
    if (viVoices.length === 0) return null;

    const preferredFemaleKeywords = ['hoaimy', 'linh', 'female', 'nu', 'mai', 'an', 'google tiếng việt', 'vietnamese'];
    for (const kw of preferredFemaleKeywords) {
      const hit = viVoices.find((v) => v.name.toLowerCase().includes(kw));
      if (hit) return hit;
    }
    return viVoices[0];
  }

  private speakFallback(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setSpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      const voice = this.pickVietnameseFemaleVoice();
      if (voice) utter.voice = voice;
      utter.pitch = 1.12;
      utter.rate = 1.02;
      utter.volume = this.muted ? 0 : Math.min(1, this.volume);
      utter.onstart = () => this.setSpeaking(true);
      utter.onend = () => this.setSpeaking(false);
      utter.onerror = () => this.setSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      this.setSpeaking(false);
    }
  }

  private async playDataUrl(dataUrl: string): Promise<boolean> {
    if (this.muted || !this.enabled || this.volume <= 0.01) return false;
    try {
      const audio = new Audio(dataUrl);
      audio.volume = Math.min(1, this.volume * 0.95);
      this.currentAudio = audio;
      audio.onended = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
          this.setSpeaking(false);
        }
      };
      audio.onerror = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
          this.setSpeaking(false);
        }
      };
      this.setSpeaking(true);
      await audio.play();
      return true;
    } catch {
      this.currentAudio = null;
      this.setSpeaking(false);
      return false;
    }
  }

  async speak(rawText: string, force = false) {
    const text = String(rawText || '').trim().slice(0, 260);
    if (!text) return;
    if (force) this.unlocked = true;
    if (!this.enabled || this.muted || this.volume <= 0.01 || !this.unlocked) return;
    if (!force && text === this.lastSpokenText) return;
    this.lastSpokenText = text;

    this.stop();

    const cached = this.clientCache.get(text);
    if (cached) {
      const ok = await this.playDataUrl(cached);
      if (!ok) this.speakFallback(text);
      return;
    }

    const controller = new AbortController();
    this.activeAbort = controller;

    try {
      const res = await fetch('/api/narrator/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });
      if (this.activeAbort !== controller) return;
      this.activeAbort = null;

      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data?.audioBase64) {
          const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          if (this.clientCache.size >= 30) {
            const firstKey = this.clientCache.keys().next().value;
            if (firstKey !== undefined) this.clientCache.delete(firstKey);
          }
          this.clientCache.set(text, dataUrl);
          const ok = await this.playDataUrl(dataUrl);
          if (ok) return;
        }
      }
    } catch {
      if (controller.signal.aborted) return;
      if (this.activeAbort === controller) this.activeAbort = null;
    }

    this.speakFallback(text);
  }

  preview() {
    this.unlock();
    void this.speak(
      'Chào cả nhà nha! Đến lượt mọi người cười nói vui vẻ và đoán xem ai đang giấu đuôi sói rồi nè!',
      true
    );
  }
}

export const narratorVoice = new NarratorVoiceEngine();
