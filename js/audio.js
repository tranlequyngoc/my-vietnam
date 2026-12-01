/* ==========================================================================
   My VIETNAM — audio.js
   Ambient Soundscape tổng hợp bằng WebAudio (không cần file âm thanh ngoài).
   Mỗi vùng đất có một "chất âm" riêng: chuông chùa, sóng biển, gió núi,
   cồng chiêng, phố phường…
   ========================================================================== */
(function () {
  'use strict';

  const PROFILES = {
    bell:   { noise: 0.035, filter: 1400, lfo: 0.07, depth: 500, tones: [{ f: [523.25, 659.25, 783.99], every: 7.5, dur: 6, gain: 0.13, type: 'sine' }] },
    wave:   { noise: 0.16,  filter: 720,  lfo: 0.085, depth: 420, tones: [] },
    wind:   { noise: 0.13,  filter: 460,  lfo: 0.05, depth: 260, tones: [] },
    river:  { noise: 0.1,   filter: 1150, lfo: 0.55, depth: 480, bandpass: true, tones: [] },
    gong:   { noise: 0.05,  filter: 900,  lfo: 0.04, depth: 200, tones: [{ f: [146.8, 196, 233], every: 9, dur: 6.5, gain: 0.16, type: 'sine' }] },
    pine:   { noise: 0.11,  filter: 520,  lfo: 0.07, depth: 300, tones: [{ f: [2093, 2637], every: 4.5, dur: 0.35, gain: 0.035, type: 'sine' }] },
    city:   { noise: 0.07,  filter: 320,  lfo: 0.03, depth: 140, hum: 82, tones: [{ f: [392], every: 11, dur: 4, gain: 0.05, type: 'sine' }] },
    lantern:{ noise: 0.06,  filter: 1000, lfo: 0.06, depth: 320, tones: [{ f: [392, 493.88], every: 6, dur: 3.4, gain: 0.07, type: 'triangle' }] }
  };

  let ctx = null, master = null, nodes = [], timers = [], current = null;

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }

  function noiseBuffer(seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;      // pink-ish
      d[i] = last * 3.2;
    }
    return buf;
  }

  function start(profile) {
    init();
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume();
    stop(true);
    const p = PROFILES[profile] || PROFILES.wave;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(4);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = p.bandpass ? 'bandpass' : 'lowpass';
    filter.frequency.value = p.filter;
    filter.Q.value = p.bandpass ? 1.2 : 0.7;

    const gain = ctx.createGain();
    gain.gain.value = p.noise;

    src.connect(filter).connect(gain).connect(master);
    src.start();
    nodes.push(src, filter, gain);

    // "thở" của âm thanh
    if (p.lfo) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = p.lfo;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = p.depth;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();
      nodes.push(lfo, lfoGain);
    }
    if (p.hum) {
      const hum = ctx.createOscillator();
      hum.type = 'sine';
      hum.frequency.value = p.hum;
      const hg = ctx.createGain();
      hg.gain.value = 0.05;
      hum.connect(hg).connect(master);
      hum.start();
      nodes.push(hum, hg);
    }

    (p.tones || []).forEach((t) => {
      const fire = () => {
        if (!ctx) return;
        t.f.forEach((freq, i) => {
          const o = ctx.createOscillator();
          o.type = t.type || 'sine';
          o.frequency.value = freq;
          const g = ctx.createGain();
          const now = ctx.currentTime + i * 0.06;
          g.gain.setValueAtTime(0, now);
          g.gain.linearRampToValueAtTime(t.gain / t.f.length, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + t.dur);
          o.connect(g).connect(master);
          o.start(now);
          o.stop(now + t.dur + 0.1);
        });
      };
      timers.push(setInterval(fire, t.every * 1000));
      setTimeout(fire, 400);
    });

    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.1);
    current = profile;
    return true;
  }

  function stop(silent) {
    timers.forEach((t) => clearInterval(t));
    timers = [];
    if (ctx && master) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + (silent ? 0.12 : 0.45));
    }
    const olds = nodes;
    nodes = [];
    current = null;
    setTimeout(() => {
      olds.forEach((n) => { try { n.stop && n.stop(); n.disconnect(); } catch (e) {} });
    }, silent ? 160 : 500);
  }

  window.AmbientSound = {
    toggle(profile) {
      if (current === profile) { stop(); return false; }
      return start(profile);
    },
    play(profile) { return start(profile); },
    stop,
    get playing() { return current; }
  };
})();
