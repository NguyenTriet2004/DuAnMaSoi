import type { Socket } from 'socket.io-client';

export interface VoicePeerState {
  micOn: boolean;
  speaking: boolean;
}

const ICE_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

class VoiceChatManager {
  private socket: Socket | null = null;
  private myPlayerId: string | null = null;
  private roomCode: string | null = null;
  private localStream: MediaStream | null = null;
  private micOn = false;
  private speaking = false;
  private muted = false;
  private volume = 0.85;
  private peers = new Map<string, RTCPeerConnection>();
  private remoteAudios = new Map<string, HTMLAudioElement>();
  private analyserCtx: AudioContext | null = null;
  private analyserTimer: number | null = null;
  private onMicChange?: (micOn: boolean) => void;
  private onError?: (msg: string) => void;

  configure(socket: Socket, handlers: { onMicChange: (on: boolean) => void; onError: (msg: string) => void }) {
    if (this.socket === socket) {
      this.onMicChange = handlers.onMicChange;
      this.onError = handlers.onError;
      return;
    }
    this.detachSocketListeners();
    this.socket = socket;
    this.onMicChange = handlers.onMicChange;
    this.onError = handlers.onError;

    socket.on('voice:peer_joined', this.handlePeerJoined);
    socket.on('voice:peer_left', this.handlePeerLeft);
    socket.on('voice:signal', this.handleSignal);
  }

  private detachSocketListeners() {
    if (!this.socket) return;
    this.socket.off('voice:peer_joined', this.handlePeerJoined);
    this.socket.off('voice:peer_left', this.handlePeerLeft);
    this.socket.off('voice:signal', this.handleSignal);
  }

  syncRoom(roomCode: string | null, myPlayerId: string | null) {
    if (roomCode === this.roomCode && myPlayerId === this.myPlayerId) return;
    this.leaveRoom();
    this.roomCode = roomCode;
    this.myPlayerId = myPlayerId;
    if (roomCode && myPlayerId && this.socket) {
      this.socket.emit('voice:join');
    }
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyRemoteVolume();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyRemoteVolume();
  }

  private applyRemoteVolume() {
    const level = this.muted ? 0 : this.volume;
    for (const audio of this.remoteAudios.values()) {
      audio.volume = level;
      audio.muted = this.muted;
    }
  }

  isMicOn(): boolean {
    return this.micOn;
  }

  private emitVoiceState() {
    if (!this.socket || !this.roomCode) return;
    this.socket.emit('voice:state', { micOn: this.micOn, speaking: this.speaking });
  }

  async toggleMic(canSpeak = true): Promise<boolean> {
    if (!canSpeak) {
      this.forceMute();
      this.onError?.('Bạn không thể bật micro khi đã rời cuộc chơi.');
      return false;
    }
    if (this.micOn) {
      this.micOn = false;
      this.speaking = false;
      this.localStream?.getAudioTracks().forEach((t) => {
        t.enabled = false;
      });
      this.onMicChange?.(false);
      this.emitVoiceState();
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      this.onError?.('Trình duyệt này không hỗ trợ micro trực tuyến.');
      return false;
    }

    try {
      if (!this.localStream) {
        this.localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
        this.attachLocalTracksToPeers();
        this.startSpeakingDetector();
      }
      this.localStream.getAudioTracks().forEach((t) => {
        t.enabled = true;
      });
      this.micOn = true;
      this.onMicChange?.(true);
      this.socket?.emit('voice:join');
      this.emitVoiceState();
      return true;
    } catch {
      this.onError?.('Không thể truy cập micro. Hãy cấp quyền mic trên trình duyệt rồi thử lại.');
      this.micOn = false;
      this.onMicChange?.(false);
      return false;
    }
  }

  forceMute() {
    if (!this.micOn && !this.speaking) return;
    this.micOn = false;
    this.speaking = false;
    this.localStream?.getAudioTracks().forEach((t) => {
      t.enabled = false;
    });
    this.onMicChange?.(false);
    this.emitVoiceState();
  }

  private attachLocalTracksToPeers() {
    if (!this.localStream) return;
    for (const [peerId, pc] of this.peers.entries()) {
      const senders = pc.getSenders();
      let added = false;
      for (const track of this.localStream.getAudioTracks()) {
        if (!senders.some((s) => s.track && s.track.id === track.id)) {
          pc.addTrack(track, this.localStream);
          added = true;
        }
      }
      if (added) {
        void this.createAndSendOffer(peerId, pc);
      }
    }
  }

  private startSpeakingDetector() {
    if (!this.localStream || typeof window === 'undefined') return;
    this.stopSpeakingDetector();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(this.localStream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      this.analyserCtx = ctx;

      this.analyserTimer = window.setInterval(() => {
        if (!this.micOn) {
          if (this.speaking) {
            this.speaking = false;
            this.emitVoiceState();
          }
          return;
        }
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) sum += data[i];
        const avg = sum / data.length;
        const nowSpeaking = avg > 16;
        if (nowSpeaking !== this.speaking) {
          this.speaking = nowSpeaking;
          this.emitVoiceState();
        }
      }, 150);
    } catch {
      // Speaking ring is optional enhancement
    }
  }

  private stopSpeakingDetector() {
    if (this.analyserTimer !== null) {
      window.clearInterval(this.analyserTimer);
      this.analyserTimer = null;
    }
    if (this.analyserCtx) {
      void this.analyserCtx.close().catch(() => {});
      this.analyserCtx = null;
    }
  }

  private getOrCreatePeer(peerId: string): RTCPeerConnection {
    const existing = this.peers.get(peerId);
    if (existing) return existing;

    const pc = new RTCPeerConnection(ICE_CONFIG);
    this.peers.set(peerId, pc);

    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate && this.socket) {
        this.socket.emit('voice:signal', {
          toPlayerId: peerId,
          signal: { type: 'candidate', candidate: ev.candidate },
        });
      }
    };

    pc.ontrack = (ev) => {
      const [stream] = ev.streams;
      if (!stream) return;
      let audio = this.remoteAudios.get(peerId);
      if (!audio) {
        audio = new Audio();
        audio.autoplay = true;
        this.remoteAudios.set(peerId, audio);
      }
      audio.srcObject = stream;
      audio.volume = this.muted ? 0 : this.volume;
      audio.muted = this.muted;
      void audio.play().catch(() => {});
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.closePeer(peerId);
      }
    };

    return pc;
  }

  private async createAndSendOffer(peerId: string, pc: RTCPeerConnection) {
    try {
      const offer = await pc.createOffer({ offerToReceiveAudio: true });
      await pc.setLocalDescription(offer);
      this.socket?.emit('voice:signal', {
        toPlayerId: peerId,
        signal: { type: 'offer', sdp: offer.sdp },
      });
    } catch {
      // Ignore transient negotiation errors
    }
  }

  private handlePeerJoined = ({ playerId }: { playerId: string }) => {
    if (!playerId || !this.myPlayerId || playerId === this.myPlayerId) return;
    if (typeof RTCPeerConnection === 'undefined') return;
    const pc = this.getOrCreatePeer(playerId);
    // Deterministic tie-breaker to avoid WebRTC glare
    if (this.myPlayerId > playerId) {
      void this.createAndSendOffer(playerId, pc);
    }
  };

  private handlePeerLeft = ({ playerId }: { playerId: string }) => {
    this.closePeer(playerId);
  };

  private handleSignal = async ({
    fromPlayerId,
    signal,
  }: {
    fromPlayerId: string;
    signal: { type?: string; sdp?: string; candidate?: RTCIceCandidateInit };
  }) => {
    if (!fromPlayerId || !signal || typeof RTCPeerConnection === 'undefined') return;
    const pc = this.getOrCreatePeer(fromPlayerId);
    try {
      if (signal.type === 'offer' && signal.sdp) {
        await pc.setRemoteDescription({ type: 'offer', sdp: signal.sdp });
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        this.socket?.emit('voice:signal', {
          toPlayerId: fromPlayerId,
          signal: { type: 'answer', sdp: answer.sdp },
        });
      } else if (signal.type === 'answer' && signal.sdp) {
        await pc.setRemoteDescription({ type: 'answer', sdp: signal.sdp });
      } else if (signal.type === 'candidate' && signal.candidate) {
        await pc.addIceCandidate(signal.candidate);
      }
    } catch {
      // Ignore stale ICE / SDP errors
    }
  };

  private closePeer(peerId: string) {
    const pc = this.peers.get(peerId);
    if (pc) {
      pc.close();
      this.peers.delete(peerId);
    }
    const audio = this.remoteAudios.get(peerId);
    if (audio) {
      audio.pause();
      audio.srcObject = null;
      this.remoteAudios.delete(peerId);
    }
  }

  leaveRoom() {
    this.stopSpeakingDetector();
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    for (const peerId of Array.from(this.peers.keys())) {
      this.closePeer(peerId);
    }
    this.micOn = false;
    this.speaking = false;
    this.roomCode = null;
    this.myPlayerId = null;
    this.onMicChange?.(false);
  }
}

export const voiceChat = new VoiceChatManager();
