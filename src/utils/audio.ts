// Audio Manager for Mahjong Solitaire
// Clean MP3 Sound Effects + Background Music (./assets/music.mp3)
// Prevents System Media Player (Rule 1.6.1.6 & 1.6.2.5) & implements ad auto-pause.

class AudioManager {
  private isSoundMuted: boolean = false;
  private isMusicMuted: boolean = false;
  private isAdMuted: boolean = false;
  private audioCtx: AudioContext | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private fadeInterval: any = null;
  private targetVolume: number = 0.35;
  private isMusicPlaying: boolean = true;
  private hasUserInteracted: boolean = false;

  constructor() {
    // Yandex Games Requirement 1.6.1.6 & 1.6.2.5: Prevent browser System Media Player (mediaSession)
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.setActionHandler('play', null);
        navigator.mediaSession.setActionHandler('pause', null);
        navigator.mediaSession.setActionHandler('seekbackward', null);
        navigator.mediaSession.setActionHandler('seekforward', null);
        navigator.mediaSession.setActionHandler('previoustrack', null);
        navigator.mediaSession.setActionHandler('nexttrack', null);
      } catch (e) {}
    }

    // Yandex Games Requirement 1.3: Mute/pause audio smoothly when window/tab is blurred or hidden
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const handleVisibilityChange = () => {
        if (document.hidden) {
          this.fadeOutAndPause(0.5);
        } else {
          if (!this.isMusicMuted && this.isMusicPlaying && this.hasUserInteracted && !this.isAdMuted) {
            this.fadeInAndPlay(1.5);
          }
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('blur', () => {
        this.fadeOutAndPause(0.5);
      });
      window.addEventListener('focus', () => {
        if (!document.hidden && !this.isMusicMuted && this.isMusicPlaying && this.hasUserInteracted && !this.isAdMuted) {
          this.fadeInAndPlay(1.5);
        }
      });

      // BROWSER REQUIREMENT & USER DIRECTIVE:
      // Music starts strictly on the VERY FIRST CLICK / TOUCH anywhere in the game
      const onFirstUserClick = () => {
        this.hasUserInteracted = true;
        if (!this.isMusicMuted && this.isMusicPlaying && !this.isAdMuted) {
          this.fadeInAndPlay(2.5);
        }
        document.removeEventListener('pointerdown', onFirstUserClick);
        document.removeEventListener('click', onFirstUserClick);
        document.removeEventListener('touchstart', onFirstUserClick);
      };

      document.addEventListener('pointerdown', onFirstUserClick, { capture: true });
      document.addEventListener('click', onFirstUserClick, { capture: true });
      document.addEventListener('touchstart', onFirstUserClick, { capture: true });
    }
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private initBgAudio() {
    if (this.bgAudio) return;

    this.bgAudio = new Audio('./assets/music.mp3');
    this.bgAudio.loop = true;
    this.bgAudio.volume = 0;

    // Automatic track-end smooth fade-out & track-start smooth fade-in
    this.bgAudio.ontimeupdate = () => {
      if (!this.bgAudio || this.isMusicMuted || !this.isMusicPlaying || this.bgAudio.paused || this.isAdMuted) return;

      const duration = this.bgAudio.duration;
      const currentTime = this.bgAudio.currentTime;

      // When approaching end of song (last 3 seconds): smooth fade-out to 0
      if (duration > 0 && duration - currentTime <= 3.0) {
        const remaining = duration - currentTime;
        const fadeRatio = Math.max(0, remaining / 3.0);
        this.bgAudio.volume = this.targetVolume * fadeRatio;
      } 
      // At the start of song (first 2.5 seconds): smooth fade-in from 0 to target volume
      else if (currentTime <= 2.5 && !this.fadeInterval) {
        const fadeRatio = Math.min(1, currentTime / 2.5);
        this.bgAudio.volume = this.targetVolume * fadeRatio;
      } 
      // Mid-song: maintain target volume if no active manual fade interval
      else if (!this.fadeInterval) {
        this.bgAudio.volume = this.targetVolume;
      }
    };
  }

  // Smooth Volume Fade-In from 0.0 to target volume
  private fadeInAndPlay(fadeTimeSec: number = 2.5) {
    if (this.isMusicMuted || this.isAdMuted) return;

    this.initBgAudio();
    if (!this.bgAudio) return;

    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }

    if (this.bgAudio.paused) {
      this.bgAudio.volume = 0;
      const playPromise = this.bgAudio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }

    const stepMs = 40;
    const steps = (fadeTimeSec * 1000) / stepMs;
    const volStep = this.targetVolume / steps;
    let currentVol = this.bgAudio.volume;

    this.fadeInterval = setInterval(() => {
      if (!this.bgAudio) {
        clearInterval(this.fadeInterval);
        return;
      }

      currentVol = Math.min(this.targetVolume, currentVol + volStep);
      this.bgAudio.volume = currentVol;

      if (currentVol >= this.targetVolume) {
        this.bgAudio.volume = this.targetVolume;
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
      }
    }, stepMs);
  }

  // Smooth Volume Fade-Out from current volume to 0.0 before pause/stop
  private fadeOutAndPause(fadeTimeSec: number = 1.5) {
    if (!this.bgAudio || this.bgAudio.paused) return;

    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }

    const stepMs = 40;
    const steps = (fadeTimeSec * 1000) / stepMs;
    const startVol = this.bgAudio.volume > 0 ? this.bgAudio.volume : this.targetVolume;
    const volStep = startVol / steps;
    let currentVol = startVol;

    this.fadeInterval = setInterval(() => {
      if (!this.bgAudio) {
        clearInterval(this.fadeInterval);
        return;
      }

      currentVol = Math.max(0, currentVol - volStep);
      this.bgAudio.volume = currentVol;

      if (currentVol <= 0.01) {
        this.bgAudio.volume = 0;
        this.bgAudio.pause();
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
      }
    }, stepMs);
  }

  // Yandex Games Requirement 1.3 / Rule 2: Mute ALL audio during Ad display
  public muteForAd() {
    this.isAdMuted = true;
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
  }

  public unmuteAfterAd() {
    this.isAdMuted = false;
    if (this.isMusicPlaying && !this.isMusicMuted && this.hasUserInteracted) {
      this.fadeInAndPlay(1.5);
    }
  }

  // Synthesize note using Web Audio API for Victory & Defeat signals
  private async playSynthNote(freq: number, duration: number = 2.5, volume: number = 0.15) {
    if (this.isAdMuted) return;
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  // Sound FX Toggle (Clicks, clear sounds, fanfare)
  public toggleSound(): boolean {
    this.isSoundMuted = !this.isSoundMuted;
    return this.isSoundMuted;
  }

  public getSoundMuteState(): boolean {
    return this.isSoundMuted;
  }

  // Music Toggle with Smooth Fade-In and Fade-Out
  public toggleMusic(): boolean {
    this.isMusicMuted = !this.isMusicMuted;
    if (this.isMusicMuted) {
      this.isMusicPlaying = false;
      this.fadeOutAndPause(1.2);
    } else {
      this.isMusicPlaying = true;
      this.hasUserInteracted = true;
      this.fadeInAndPlay(2.0);
    }
    return this.isMusicMuted;
  }

  public getMusicMuteState(): boolean {
    return this.isMusicMuted;
  }

  public startMusic() {
    this.isMusicPlaying = true;
    if (!this.isMusicMuted && this.hasUserInteracted && !this.isAdMuted) {
      this.fadeInAndPlay(2.5);
    }
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    this.fadeOutAndPause(1.5);
  }

  // SFX Sounds - Crisp External MP3 Audio for Tile Actions
  public playTileTap() {
    if (this.isSoundMuted || this.isAdMuted) return;
    try {
      const audioEl = new Audio('./assets/sound_stone.mp3');
      audioEl.volume = 0.85;
      audioEl.play().catch(() => {});
    } catch (e) {}
  }

  public playTileClear(index: number = 0) {
    if (this.isSoundMuted || this.isAdMuted) return;
    try {
      const audioEl = new Audio('./assets/slab_collapsed.mp3');
      audioEl.volume = 0.95;
      audioEl.play().catch(() => {});
    } catch (e) {}
  }

  public async playBooster() {
    this.playTileTap();
  }

  public async playTempleBell() {}

  // SYNTHESIZED VICTORY FANFARE (Ascending Harmonic Arpeggio)
  public playVictoryFanfare() {
    if (this.isSoundMuted || this.isAdMuted) return;
    const fanfareNotes = [
      { freq: 392.00, delay: 0,    dur: 2.5, vol: 0.18 }, // G4
      { freq: 493.88, delay: 200,  dur: 2.2, vol: 0.18 }, // B4
      { freq: 587.33, delay: 400,  dur: 2.0, vol: 0.20 }, // D5
      { freq: 783.99, delay: 600,  dur: 2.5, vol: 0.22 }, // G5
      { freq: 880.00, delay: 850,  dur: 3.0, vol: 0.20 }, // A5 - sustained
      { freq: 1046.50, delay: 1100, dur: 3.5, vol: 0.15 }, // C6 - high sparkle
    ];
    fanfareNotes.forEach(({ freq, delay, dur, vol }) => {
      setTimeout(() => {
        this.playSynthNote(freq, dur, vol);
      }, delay);
    });
    setTimeout(() => this.playSynthNote(196.00, 4.0, 0.10), 200); // G3
    setTimeout(() => this.playSynthNote(293.66, 5.0, 0.18), 1300);
  }

  // SYNTHESIZED DEFEAT SOUND (Descending Somber Minor Tones)
  public playDefeatSound() {
    if (this.isSoundMuted || this.isAdMuted) return;
    const defeatNotes = [
      { freq: 440.00, delay: 0,    dur: 2.0, vol: 0.18 }, // A4
      { freq: 392.00, delay: 300,  dur: 2.0, vol: 0.16 }, // G4
      { freq: 329.63, delay: 600,  dur: 2.5, vol: 0.15 }, // E4
      { freq: 293.66, delay: 900,  dur: 3.5, vol: 0.18 }, // D4 - low sustained
    ];
    defeatNotes.forEach(({ freq, delay, dur, vol }) => {
      setTimeout(() => {
        this.playSynthNote(freq, dur, vol);
      }, delay);
    });
    setTimeout(() => this.playSynthNote(196.00, 4.0, 0.08), 500); // G3
  }
}

export const audio = new AudioManager();
