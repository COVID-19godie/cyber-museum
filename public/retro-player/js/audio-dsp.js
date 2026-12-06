/**
 * RetroPlayer H5 Web Audio Engine & Hardware-Modeled DSP Chain.
 * Models Vinyl, Cassette, CD (Discman), and iPod Classic acoustic signatures
 * with click-free gain ramping and synthetic mechanical feedback sounds.
 */

export class RetroWebAudioEngine {
  constructor() {
    this.ctx = null;
    this.audioEl = new Audio();
    this.audioEl.crossOrigin = 'anonymous';
    this.audioEl.preload = 'metadata';

    this.sourceNode = null;
    this.masterGain = null;
    this.rampGain = null;
    this.dryGain = null;
    this.wetGain = null;

    // Filter / saturation nodes
    this.lowShelf = null;
    this.midPeak = null;
    this.highShelf = null;
    this.lowPass = null;
    this.shaper = null;
    this.noiseGain = null;
    this.noiseFilter = null;
    this.noiseSource = null;
    this.humGain = null;
    this.humOsc = null;

    this.mode = 'vinyl';
    this.volume = 0.88;
    this.sfxEnabled = true;
    this.devicePresets = {
      vinyl: { crackle: 0.65, hum: 0.35, warmth: 0.60, mechClick: true },
      cassette: { hiss: 0.55, saturation: 0.65, toneCut: 0.50, mechClick: true },
      cd: { clarity: 0.70, bassBoost: 0.25, mechClick: true },
      ipod: { wolfsonWarmth: 0.55, wheelClick: true }
    };
    this.isPlaying = false;
    this.currentObjectUrl = null;
    this.liveAbortController = null;
    this.isLiveStream = false;

    this.onTimeUpdate = null;
    this.onEnded = null;
    this.onError = null;
    this.onStateChange = null;

    this._bindAudioEvents();
  }

  _bindAudioEvents() {
    this.audioEl.addEventListener('timeupdate', () => {
      if (this.onTimeUpdate) {
        this.onTimeUpdate(this.audioEl.currentTime || 0, this.audioEl.duration || 0);
      }
    });
    this.audioEl.addEventListener('ended', () => {
      this.isPlaying = false;
      if (this.onStateChange) this.onStateChange(false);
      if (this.onEnded) this.onEnded();
    });
    this.audioEl.addEventListener('play', () => {
      this.isPlaying = true;
      if (this.onStateChange) this.onStateChange(true);
    });
    this.audioEl.addEventListener('pause', () => {
      this.isPlaying = false;
      if (this.onStateChange) this.onStateChange(false);
    });
    this.audioEl.addEventListener('error', (e) => {
      if (this.onError) this.onError(e);
    });
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this._buildGraph();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _buildGraph() {
    const ctx = this.ctx;
    this.sourceNode = ctx.createMediaElementSource(this.audioEl);

    this.rampGain = ctx.createGain();
    this.rampGain.gain.value = 1.0;

    this.lowShelf = ctx.createBiquadFilter();
    this.lowShelf.type = 'lowshelf';
    this.lowShelf.frequency.value = 140;

    this.midPeak = ctx.createBiquadFilter();
    this.midPeak.type = 'peaking';
    this.midPeak.frequency.value = 1100;
    this.midPeak.Q.value = 0.8;

    this.highShelf = ctx.createBiquadFilter();
    this.highShelf.type = 'highshelf';
    this.highShelf.frequency.value = 5500;

    this.lowPass = ctx.createBiquadFilter();
    this.lowPass.type = 'lowpass';
    this.lowPass.frequency.value = 19500;
    this.lowPass.Q.value = 0.7;

    this.shaper = ctx.createWaveShaper();
    this.shaper.oversample = '2x';

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.volume;

    // Ambient analog noise bed (vinyl crackle / tape hiss)
    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.value = 2200;
    this.noiseFilter.Q.value = 0.6;

    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.0;

    this._startNoiseBed();

    // Signal chain: source -> ramp -> lowShelf -> midPeak -> highShelf -> lowPass -> shaper -> master -> destination
    this.sourceNode.connect(this.rampGain);
    this.rampGain.connect(this.lowShelf);
    this.lowShelf.connect(this.midPeak);
    this.midPeak.connect(this.highShelf);
    this.highShelf.connect(this.lowPass);
    this.lowPass.connect(this.shaper);
    this.shaper.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    this.noiseGain.connect(this.noiseFilter);
    this.noiseFilter.connect(this.masterGain);

    // Subtle 50Hz analog phono power hum
    this.humOsc = ctx.createOscillator();
    this.humOsc.type = 'sine';
    this.humOsc.frequency.value = 50;
    this.humGain = ctx.createGain();
    this.humGain.gain.value = 0.0;
    this.humOsc.connect(this.humGain);
    this.humGain.connect(this.masterGain);
    this.humOsc.start();

    this.applyModeDSP(this.mode);
  }

  _startNoiseBed() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      // Procedural vinyl hiss + pops + ticks (inspired by thebuggeddev/vinyl & rauchg/vinyl)
      let sample = (Math.random() * 2 - 1) * 0.028;
      if (Math.random() < 0.0007) sample += (Math.random() * 2 - 1) * 0.85;
      if (Math.random() < 0.004) sample += (Math.random() * 2 - 1) * 0.22;
      data[i] = sample;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(this.noiseGain);
    src.start();
    this.noiseSource = src;
  }

  _makeSaturationCurve(amount = 0) {
    const n = 1024;
    const curve = new Float32Array(n);
    if (amount <= 0.001) {
      for (let i = 0; i < n; i++) {
        curve[i] = (i * 2) / n - 1;
      }
      return curve;
    }
    const k = amount * 28;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
    }
    return curve;
  }

  applyModeDSP(mode) {
    this.mode = mode;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const tau = 0.06;

    const sfxOn = this.sfxEnabled && this.isPlaying;
    if (mode === 'vinyl') {
      const p = this.devicePresets.vinyl;
      this.lowShelf.gain.setTargetAtTime(1.0 + p.warmth * 3.8, now, tau);
      this.midPeak.gain.setTargetAtTime(0.5 + p.warmth * 1.5, now, tau);
      this.highShelf.gain.setTargetAtTime(-0.5 - p.warmth * 2.2, now, tau);
      this.lowPass.frequency.setTargetAtTime(18000 - p.warmth * 4000, now, tau);
      this.shaper.curve = this._makeSaturationCurve(0.08 + p.warmth * 0.25);
      this.noiseFilter.frequency.setTargetAtTime(3200, now, tau);
      this.noiseGain.gain.setTargetAtTime(sfxOn ? 0.065 * p.crackle : 0.0, now, tau);
      if (this.humGain) this.humGain.gain.setTargetAtTime(sfxOn ? 0.018 * p.hum : 0.0, now, tau);
    } else if (mode === 'cassette') {
      const p = this.devicePresets.cassette;
      this.lowShelf.gain.setTargetAtTime(1.2 + p.saturation * 1.6, now, tau);
      this.midPeak.gain.setTargetAtTime(1.0 + p.saturation * 2.2, now, tau);
      this.highShelf.gain.setTargetAtTime(-1.5 - p.toneCut * 5.0, now, tau);
      this.lowPass.frequency.setTargetAtTime(16000 - p.toneCut * 7500, now, tau);
      this.shaper.curve = this._makeSaturationCurve(0.12 + p.saturation * 0.40);
      this.noiseFilter.frequency.setTargetAtTime(4200, now, tau);
      this.noiseGain.gain.setTargetAtTime(sfxOn ? 0.045 * p.hiss : 0.0, now, tau);
      if (this.humGain) this.humGain.gain.setTargetAtTime(0.0, now, tau);
    } else if (mode === 'cd') {
      const p = this.devicePresets.cd;
      this.lowShelf.gain.setTargetAtTime(p.bassBoost * 2.2, now, tau);
      this.midPeak.gain.setTargetAtTime(0.0, now, tau);
      this.highShelf.gain.setTargetAtTime(p.clarity * 2.0, now, tau);
      this.lowPass.frequency.setTargetAtTime(18500 + p.clarity * 2000, now, tau);
      this.shaper.curve = this._makeSaturationCurve(0.02);
      this.noiseGain.gain.setTargetAtTime(0.0, now, tau);
      if (this.humGain) this.humGain.gain.setTargetAtTime(0.0, now, tau);
    } else {
      const p = this.devicePresets.ipod;
      this.lowShelf.gain.setTargetAtTime(0.8 + p.wolfsonWarmth * 2.4, now, tau);
      this.midPeak.gain.setTargetAtTime(0.4 + p.wolfsonWarmth * 1.1, now, tau);
      this.highShelf.gain.setTargetAtTime(-p.wolfsonWarmth * 1.2, now, tau);
      this.lowPass.frequency.setTargetAtTime(18500 - p.wolfsonWarmth * 2000, now, tau);
      this.shaper.curve = this._makeSaturationCurve(0.05 + p.wolfsonWarmth * 0.12);
      this.noiseGain.gain.setTargetAtTime(0.0, now, tau);
      if (this.humGain) this.humGain.gain.setTargetAtTime(0.0, now, tau);
    }
  }

  setDevicePreset(mode, patch) {
    if (!this.devicePresets[mode]) return;
    this.devicePresets[mode] = { ...this.devicePresets[mode], ...patch };
    if (this.mode === mode) this.applyModeDSP(mode);
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this.applyModeDSP(this.mode);
  }

  /** Used when system Apple Music outputs audio directly; Web Audio only renders hardware ambient noise/SFX */
  setExternalPlaying(playing) {
    this.ensureContext();
    if (!this.audioEl.paused) {
      this.audioEl.pause();
    }
    this.isPlaying = Boolean(playing);
    this.applyModeDSP(this.mode);
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  async loadAndPlay(track) {
    this.ensureContext();
    const now = this.ctx.currentTime;

    // Smooth fade-out to prevent click/pop on track change
    if (this.rampGain) {
      this.rampGain.gain.cancelScheduledValues(now);
      this.rampGain.gain.setValueAtTime(this.rampGain.gain.value, now);
      this.rampGain.gain.linearRampToValueAtTime(0.0, now + 0.035);
      await new Promise((r) => setTimeout(r, 40));
    }

    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }

    if (track.blob instanceof Blob) {
      this.currentObjectUrl = URL.createObjectURL(track.blob);
      this.audioEl.src = this.currentObjectUrl;
    } else if (track.streamUrl) {
      this.audioEl.src = track.streamUrl;
    } else {
      return false;
    }

    try {
      await this.audioEl.play();
      if (this.rampGain && this.ctx) {
        const t = this.ctx.currentTime;
        this.rampGain.gain.cancelScheduledValues(t);
        this.rampGain.gain.setValueAtTime(0.0, t);
        this.rampGain.gain.linearRampToValueAtTime(1.0, t + 0.055);
      }
      this.applyModeDSP(this.mode);
      return true;
    } catch {
      // Fallback to offline synthesized WAV if external CC/PD stream is unreachable
      if (track.fallbackBlob instanceof Blob) {
        this.currentObjectUrl = URL.createObjectURL(track.fallbackBlob);
        this.audioEl.src = this.currentObjectUrl;
        try {
          await this.audioEl.play();
          if (this.rampGain && this.ctx) {
            const t = this.ctx.currentTime;
            this.rampGain.gain.cancelScheduledValues(t);
            this.rampGain.gain.setValueAtTime(0.0, t);
            this.rampGain.gain.linearRampToValueAtTime(1.0, t + 0.055);
          }
          this.applyModeDSP(this.mode);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    }
  }

  async togglePlayPause() {
    this.ensureContext();
    if (!this.audioEl.src) return false;

    if (this.audioEl.paused) {
      try {
        await this.audioEl.play();
        this.applyModeDSP(this.mode);
        return true;
      } catch {
        return false;
      }
    } else {
      this.audioEl.pause();
      if (this.noiseGain && this.ctx) {
        this.noiseGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.04);
      }
      return false;
    }
  }

  seek(seconds) {
    if (!this.audioEl.src || !Number.isFinite(seconds)) return;
    this.audioEl.currentTime = Math.max(0, Math.min(seconds, this.audioEl.duration || seconds));
  }

  playClickSound() {
    if (!this.sfxEnabled || !this.devicePresets.ipod.wheelClick) return;
    this.ensureContext();
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.018);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.022);
  }

  /** Mechanical tonearm micro-switch click when lifting/moving/parking */
  playTonearmClickSound() {
    if (!this.sfxEnabled || !this.devicePresets[this.mode]?.mechClick) return;
    this.ensureContext();
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(g);
    g.connect(this.masterGain || ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  /** Soft stylus thump + groove friction when needle drops onto vinyl */
  playNeedleDropSound() {
    if (!this.sfxEnabled || !this.devicePresets.vinyl.mechClick) return;
    this.ensureContext();
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Low damped thump
    const thump = ctx.createOscillator();
    const tg = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(115, now);
    thump.frequency.exponentialRampToValueAtTime(38, now + 0.09);
    tg.gain.setValueAtTime(0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    thump.connect(tg);
    tg.connect(this.masterGain || ctx.destination);
    thump.start(now);
    thump.stop(now + 0.12);

    // Short lead-in groove friction hiss
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 1.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.07, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(this.masterGain || ctx.destination);
    noise.start(now);
  }

  stopLiveStream() {
    if (this.liveAbortController) {
      this.liveAbortController.abort();
      this.liveAbortController = null;
    }
    this.isLiveStream = false;
  }

  async startLivePCMStream(streamUrl) {
    this.ensureContext();
    this.stopLiveStream();
    this.audioEl.pause();

    this.liveAbortController = new AbortController();
    this.isLiveStream = true;
    this.isPlaying = true;
    this.applyModeDSP(this.mode);
    if (this.onStateChange) this.onStateChange(true);

    const resp = await fetch(streamUrl, { signal: this.liveAbortController.signal });
    if (!resp.ok || !resp.body) {
      this.isLiveStream = false;
      this.isPlaying = false;
      if (this.onStateChange) this.onStateChange(false);
      throw new Error(`HTTP ${resp.status}`);
    }

    const sampleRate = Number(resp.headers.get('X-Sample-Rate')) || 44100;
    const reader = resp.body.getReader();
    let leftover = new Uint8Array(0);
    let nextTime = this.ctx.currentTime + 0.06;

    const pump = async () => {
      try {
        while (this.isLiveStream) {
          const { value, done } = await reader.read();
          if (done || !value) break;

          const combined = new Uint8Array(leftover.length + value.length);
          combined.set(leftover, 0);
          combined.set(value, leftover.length);

          const frameBytes = 4; // 2 channels * Int16
          const usableBytes = Math.floor(combined.length / frameBytes) * frameBytes;
          leftover = combined.subarray(usableBytes);

          if (usableBytes === 0) continue;

          const frames = usableBytes / frameBytes;
          const view = new DataView(combined.buffer, combined.byteOffset, usableBytes);
          const audioBuf = this.ctx.createBuffer(2, frames, sampleRate);
          const chL = audioBuf.getChannelData(0);
          const chR = audioBuf.getChannelData(1);

          for (let i = 0; i < frames; i++) {
            chL[i] = view.getInt16(i * 4, true) / 32768.0;
            chR[i] = view.getInt16(i * 4 + 2, true) / 32768.0;
          }

          const src = this.ctx.createBufferSource();
          src.buffer = audioBuf;
          src.connect(this.lowShelf);

          const now = this.ctx.currentTime;
          if (nextTime < now + 0.01) nextTime = now + 0.04;
          if (nextTime - now > 0.45) nextTime = now + 0.08;
          src.start(nextTime);
          nextTime += audioBuf.duration;
        }
      } catch (e) {
        if (e.name !== 'AbortError' && this.onError) this.onError(e);
      } finally {
        this.isLiveStream = false;
      }
    };
    pump();
  }
}
