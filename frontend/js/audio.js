/* ==========================================================================
   WEB AUDIO API — Harici ses dosyası gerektirmeyen tatlı efekt motoru
   ========================================================================== */
window.YuvaGame = window.YuvaGame || {};

(function (G) {
  let ctx = null;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
    if (G.state && !G.state.soundEnabled) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  G.audio = {
    click() {
      tone(520, 0.06, 'triangle', 0.07);
    },
    correct() {
      tone(523.25, 0.14, 'triangle', 0.14, 0);
      tone(659.25, 0.14, 'triangle', 0.14, 0.09);
      tone(783.99, 0.22, 'sine', 0.15, 0.18);
    },
    wrong() {
      tone(220, 0.14, 'sawtooth', 0.07, 0);
      tone(175, 0.18, 'sawtooth', 0.07, 0.1);
    },
    pickup() {
      tone(680, 0.09, 'sine', 0.12, 0);
      tone(980, 0.13, 'triangle', 0.12, 0.06);
    },
    coin() {
      tone(987.77, 0.09, 'sine', 0.12, 0);
      tone(1318.51, 0.2, 'sine', 0.13, 0.07);
    },
    plant() {
      tone(330, 0.09, 'triangle', 0.1, 0);
      tone(440, 0.11, 'sine', 0.1, 0.06);
    },
    water() {
      tone(440, 0.08, 'sine', 0.09, 0);
      tone(587, 0.08, 'sine', 0.09, 0.06);
      tone(740, 0.12, 'sine', 0.09, 0.12);
    },
    harvest() {
      tone(523.25, 0.1, 'triangle', 0.13, 0);
      tone(659.25, 0.1, 'triangle', 0.13, 0.08);
      tone(783.99, 0.12, 'triangle', 0.13, 0.16);
      tone(1046.5, 0.24, 'sine', 0.14, 0.24);
    },
    build() {
      tone(196, 0.1, 'square', 0.06, 0);
      tone(261.63, 0.12, 'triangle', 0.12, 0.1);
      tone(392, 0.14, 'triangle', 0.13, 0.2);
      tone(523.25, 0.28, 'sine', 0.15, 0.3);
    },
    gift() {
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, idx) => {
        tone(f, 0.18, 'triangle', 0.12, idx * 0.07);
      });
    }
  };
})(window.YuvaGame);
