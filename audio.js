(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.MealOracle = root.MealOracle || {};
  root.MealOracle.Audio = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  function createAudio(options) {
    const opts = options || {};
    const isMuted = typeof opts.isMuted === 'function' ? opts.isMuted : () => false;
    let ctx = null;

    function ensureContext() {
      if (isMuted()) return null;
      const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AudioCtx) return null;
      try {
        if (!ctx) {
          ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        return ctx;
      } catch (_err) {
        return null;
      }
    }

    function playTone(freq, startOffset, duration, gainPeak, type) {
      const c = ensureContext();
      if (!c) return;
      try {
        const now = c.currentTime + (startOffset || 0);
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak || 0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.03);
      } catch (_err) {
        // Ignore playback errors in restricted WebViews.
      }
    }

    function playNoiseBurst(startOffset, duration, filterFreq, gainPeak) {
      const c = ensureContext();
      if (!c) return;
      try {
        const sampleCount = Math.max(1, Math.floor(c.sampleRate * duration));
        const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i += 1) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
        }
        const source = c.createBufferSource();
        source.buffer = buffer;

        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = filterFreq;
        filter.Q.value = 1.6;

        const gain = c.createGain();
        const now = c.currentTime + (startOffset || 0);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak || 0.06, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        source.start(now);
        source.stop(now + duration + 0.02);
      } catch (_err) {
        // Ignore playback errors.
      }
    }

    return {
      unlock() {
        ensureContext();
      },

      playShuffle() {
        for (let i = 0; i < 6; i += 1) {
          playNoiseBurst(i * 0.065, 0.055, 1100 + i * 160, 0.045);
        }
      },

      playPick() {
        playTone(420, 0, 0.11, 0.06, 'triangle');
        playTone(630, 0.03, 0.12, 0.04, 'sine');
      },

      playFlip(rarity) {
        if (rarity === 'ssr') {
          this.playRevealSSR();
          return;
        }
        playNoiseBurst(0, 0.06, 1800, 0.035);
        if (rarity === 'rare') {
          playTone(587.33, 0.03, 0.36, 0.06, 'sine');
          playTone(880, 0.11, 0.45, 0.05, 'triangle');
        } else {
          playTone(523.25, 0.03, 0.25, 0.05, 'sine');
        }
      },

      playRevealSSR() {
        playNoiseBurst(0, 0.08, 2400, 0.03);
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((n, idx) => {
          playTone(n, 0.04 + idx * 0.075, 0.78, 0.055 - idx * 0.005, 'sine');
        });
      },
    };
  }

  return {
    createAudio,
  };
});
