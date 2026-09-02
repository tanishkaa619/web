/**
 * Romantic Audio System
 * Unified continuous soundtrack for the entire website.
 * Keeps playing uninterrupted as users navigate across pages and chapters.
 * Supports custom user-uploaded songs (MP3/M4A/WAV/OGG/AAC/FLAC), direct links,
 * and graceful fallback to a romantic synthesized Web Audio music-box melody.
 */

export interface AudioState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTitle: string;
  sourceType: 'custom-global' | 'synth' | 'none';
  hasCustomTrack: boolean;
}

type AudioListener = (state: AudioState) => void;

class RomanticAudioSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private noteIndex = 0;
  private gainNode: GainNode | null = null;

  // Romantic music-box melody in F Major / D Minor
  private readonly melody: Array<{ note: number; dur: number; vel: number }> = [
    { note: 349.23, dur: 0.6, vel: 0.5 }, // F4
    { note: 440.0, dur: 0.6, vel: 0.6 }, // A4
    { note: 523.25, dur: 0.8, vel: 0.7 }, // C5
    { note: 659.25, dur: 1.0, vel: 0.8 }, // E5
    { note: 523.25, dur: 0.5, vel: 0.5 }, // C5
    { note: 440.0, dur: 0.7, vel: 0.6 }, // A4

    { note: 392.0, dur: 0.6, vel: 0.6 }, // G4
    { note: 493.88, dur: 0.6, vel: 0.6 }, // B4
    { note: 587.33, dur: 0.8, vel: 0.7 }, // D5
    { note: 698.46, dur: 1.2, vel: 0.75 }, // F5
    { note: 587.33, dur: 0.5, vel: 0.5 }, // D5

    { note: 293.66, dur: 0.6, vel: 0.5 }, // D4
    { note: 349.23, dur: 0.6, vel: 0.6 }, // F4
    { note: 440.0, dur: 0.8, vel: 0.7 }, // A4
    { note: 523.25, dur: 1.2, vel: 0.8 }, // C5
    { note: 440.0, dur: 0.5, vel: 0.5 }, // A4

    { note: 466.16, dur: 0.6, vel: 0.6 }, // Bb4
    { note: 523.25, dur: 0.6, vel: 0.65 }, // C5
    { note: 587.33, dur: 0.9, vel: 0.7 }, // D5
    { note: 523.25, dur: 1.4, vel: 0.8 }, // C5
    { note: 349.23, dur: 1.6, vel: 0.6 } // F4
  ];

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, velocity: number) {
    if (!this.isPlaying) return;
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + duration * 1.5);

    const peakGain = 0.18 * velocity;
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(peakGain, now + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.6);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(noteGain);
    if (this.gainNode) {
      noteGain.connect(this.gainNode);
    } else {
      noteGain.connect(ctx.destination);
    }

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration * 1.8);
    osc2.stop(now + duration * 1.8);
  }

  private step = () => {
    if (!this.isPlaying) return;
    const current = this.melody[this.noteIndex];
    this.playTone(current.note, current.dur, current.vel);

    this.noteIndex = (this.noteIndex + 1) % this.melody.length;
    const nextInterval = current.dur * 700 + (Math.random() * 40 - 20);
    this.timerId = window.setTimeout(this.step, nextInterval);
  };

  public play() {
    if (this.isPlaying) return;
    this.getContext();
    this.isPlaying = true;
    this.noteIndex = 0;
    this.step();
  }

  public pause() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

class RomanticAudioManager {
  private globalAudioUrl: string = '';
  private globalAudioTitle: string = '';
  private globalEnabled: boolean = true;

  private isPlaying: boolean = false;
  private isMuted: boolean = false;
  private volume: number = 0.65;

  private audioElement: HTMLAudioElement | null = null;
  private synth: RomanticAudioSynthesizer = new RomanticAudioSynthesizer();
  private listeners: Set<AudioListener> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioElement = new Audio();
      this.audioElement.loop = true;
      this.audioElement.volume = this.volume;
      this.audioElement.preload = 'auto';

      this.audioElement.addEventListener('error', (e) => {
        console.warn('Custom audio playback issue, fallback to romantic chime', e);
        if (this.isPlaying) {
          this.synth.play();
          this.notify();
        }
      });
    }
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach(l => {
      try {
        l(state);
      } catch (err) {
        console.error('Audio listener error', err);
      }
    });
  }

  public getState(): AudioState {
    const hasCustom = Boolean(this.globalAudioUrl && this.globalAudioUrl.trim() !== '');
    const sourceType: AudioState['sourceType'] = hasCustom ? 'custom-global' : 'synth';
    const title = this.globalAudioTitle || (hasCustom ? 'Our Song 🎵' : 'Romantic Music Box 🎵');

    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      volume: this.volume,
      currentTitle: title,
      sourceType,
      hasCustomTrack: hasCustom
    };
  }

  /**
   * Set or update whole site global background music
   */
  public setGlobalAudio(url?: string, title?: string, enabled: boolean = true) {
    const newUrl = url?.trim() || '';
    const newTitle = title?.trim() || '';
    const urlChanged = this.globalAudioUrl !== newUrl;

    this.globalAudioUrl = newUrl;
    this.globalAudioTitle = newTitle;
    this.globalEnabled = enabled;

    if (urlChanged) {
      if (this.isPlaying) {
        this.applyTrackAndPlay();
      } else if (this.audioElement && newUrl) {
        this.audioElement.src = newUrl;
      }
    }
    this.notify();
  }

  /**
   * Called when entering a chapter - does NOT interrupt continuous music
   */
  public enterChapter(_chapterId?: string, _url?: string, _title?: string, _autoPlay?: boolean) {
    // Single continuous music keeps playing smoothly across all chapters!
  }

  /**
   * Called when returning from a chapter - keeps continuous music intact
   */
  public exitChapter() {
    // Single continuous music keeps playing smoothly!
  }

  private applyTrackAndPlay() {
    if (this.globalAudioUrl && this.audioElement) {
      this.synth.pause();
      this.audioElement.src = this.globalAudioUrl;
      this.audioElement.muted = this.isMuted;
      this.audioElement.volume = this.volume;
      this.audioElement.play().catch(err => {
        console.warn('Custom audio playback failed, fallback to music box', err);
        this.synth.play();
      });
    } else {
      if (this.audioElement) {
        this.audioElement.pause();
      }
      this.synth.play();
    }
  }

  public play() {
    this.isPlaying = true;
    if (this.globalAudioUrl && this.audioElement) {
      this.synth.pause();
      if (this.audioElement.src !== this.globalAudioUrl && !this.audioElement.src.endsWith(this.globalAudioUrl)) {
        this.audioElement.src = this.globalAudioUrl;
      }
      this.audioElement.muted = this.isMuted;
      this.audioElement.volume = this.volume;
      this.audioElement.play().catch(() => {
        this.synth.play();
      });
    } else {
      if (this.audioElement) {
        this.audioElement.pause();
      }
      this.synth.play();
    }
    this.notify();
  }

  public pause() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    this.synth.pause();
    this.notify();
  }

  public stop() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
    }
    this.synth.pause();
    this.notify();
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.audioElement) {
      this.audioElement.muted = muted;
    }
    this.notify();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
    this.notify();
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const romanticAudio = new RomanticAudioManager();
