// src/utils/audioManager.js
// Singleton audio manager — plays pre-generated ElevenLabs MP3s, respects mute

class AudioManager {
  constructor() {
    this._audio = null;
    this._muted = false;
    this._currentSrc = null;
  }

  play(src) {
    // Stop any existing audio
    if (this._audio) {
      this._audio.pause();
      this._audio.src = '';
      this._audio = null;
    }
    this._currentSrc = src;
    if (this._muted) return;
    this._startAudio(src);
  }

  _startAudio(src) {
    const a = new Audio(src);
    a.volume = 1;
    this._audio = a;
    a.play().catch(() => {
      // Autoplay blocked — silent fail (user must interact first)
    });
    a.addEventListener('ended', () => {
      this._audio = null;
    });
  }

  stop() {
    if (this._audio) {
      this._audio.pause();
      this._audio.src = '';
      this._audio = null;
    }
  }

  /** Toggle mute. Returns new muted state. */
  toggleMute() {
    this._muted = !this._muted;
    if (this._muted) {
      this.stop();
    } else if (this._currentSrc) {
      // Replay current page audio from start
      this._startAudio(this._currentSrc);
    }
    return this._muted;
  }

  get muted() { return this._muted; }
}

export const audioManager = new AudioManager();

/** Play an audio file (respects mute). */
export function playAudio(src) {
  audioManager.play(src);
}

/** Stop current audio. */
export function stopAudio() {
  audioManager.stop();
}
