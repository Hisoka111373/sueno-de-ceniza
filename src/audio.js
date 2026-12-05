(function (SC) {
  'use strict';

  var AUDIO = {
    ctx: null, master: null, sfxGain: null, musicGain: null,
    muted: false, ready: false, musicOn: true,
    timer: 0, step: 0, zone: 'santuario', noise: null,

    init: function () {
      if (AUDIO.ready) return true;
      var Ctor = (typeof AudioContext !== 'undefined') ? AudioContext :
        (typeof webkitAudioContext !== 'undefined') ? webkitAudioContext : null;
      if (!Ctor) return false;
      try {
        AUDIO.ctx = new Ctor();
        AUDIO.master = AUDIO.ctx.createGain();
        AUDIO.master.gain.value = AUDIO.muted ? 0 : 0.75;
        AUDIO.master.connect(AUDIO.ctx.destination);
        AUDIO.sfxGain = AUDIO.ctx.createGain();
        AUDIO.sfxGain.gain.value = 0.75;
        AUDIO.sfxGain.connect(AUDIO.master);
        AUDIO.musicGain = AUDIO.ctx.createGain();
        AUDIO.musicGain.gain.value = 0.22;
        AUDIO.musicGain.connect(AUDIO.master);
        var len = Math.floor(AUDIO.ctx.sampleRate * 0.5);
        AUDIO.noise = AUDIO.ctx.createBuffer(1, len, AUDIO.ctx.sampleRate);
        var data = AUDIO.noise.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        AUDIO.ready = true;
      } catch (e) { AUDIO.ready = false; }
      return AUDIO.ready;
    },
    resume: function () {
      AUDIO.init();
      if (AUDIO.ctx && AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume();
    },
    toggleMute: function () {
      AUDIO.muted = !AUDIO.muted;
      if (AUDIO.master) AUDIO.master.gain.value = AUDIO.muted ? 0 : 0.75;
      return AUDIO.muted;
    },
    setLevels: function (music, sfx) {
      AUDIO.musicVolume = music;
      AUDIO.sfxVolume = sfx;
      if (AUDIO.musicGain) AUDIO.musicGain.gain.value = 0.22 * music;
      if (AUDIO.sfxGain) AUDIO.sfxGain.gain.value = 0.75 * sfx;
    },
    tone: function (freq, dur, type, vol, glide, delay) {
      if (!AUDIO.ready || AUDIO.muted) return;
      var t = AUDIO.ctx.currentTime + (delay || 0);
      var o = AUDIO.ctx.createOscillator();
      var g = AUDIO.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, glide), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.2), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AUDIO.sfxGain);
      o.start(t); o.stop(t + dur + 0.02);
    },
    burst: function (dur, vol, filterFreq) {
      if (!AUDIO.ready || AUDIO.muted || !AUDIO.noise) return;
      var t = AUDIO.ctx.currentTime;
      var s = AUDIO.ctx.createBufferSource();
      s.buffer = AUDIO.noise;
      var f = AUDIO.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = filterFreq || 900;
      var g = AUDIO.ctx.createGain();
      g.gain.setValueAtTime(vol || 0.2, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(AUDIO.sfxGain);
      s.start(t); s.stop(t + dur);
    },
    play: function (name) {
      if (!AUDIO.ready || AUDIO.muted) return;
      switch (name) {
        case 'jump': AUDIO.tone(300, 0.16, 'sine', 0.14, 520); break;
        case 'double': AUDIO.tone(420, 0.19, 'triangle', 0.15, 760); break;
        case 'dash': AUDIO.burst(0.2, 0.25, 1500); AUDIO.tone(180, 0.2, 'sawtooth', 0.07, 70); break;
        case 'swing': AUDIO.burst(0.09, 0.18, 2400); break;
        case 'hit': AUDIO.burst(0.13, 0.3, 700); AUDIO.tone(150, 0.1, 'square', 0.08, 70); break;
        case 'hurt': AUDIO.tone(260, 0.28, 'sawtooth', 0.18, 85); break;
        case 'die': AUDIO.tone(220, 0.9, 'sine', 0.22, 45); break;
        case 'soul': AUDIO.tone(680, 0.24, 'sine', 0.16, 940); break;
        case 'spell': AUDIO.tone(520, 0.32, 'triangle', 0.18, 130); AUDIO.burst(0.25, 0.18, 1800); break;
        case 'parry': AUDIO.tone(1180, 0.16, 'square', 0.16, 620); AUDIO.tone(1760, 0.22, 'sine', 0.12, 1180, 0.04); AUDIO.burst(0.12, 0.2, 3200); break;
        case 'fire': AUDIO.burst(0.34, 0.22, 720); AUDIO.tone(180, 0.3, 'sawtooth', 0.1, 90); break;
        case 'thunder': AUDIO.burst(0.16, 0.26, 2600); AUDIO.tone(110, 0.32, 'square', 0.16, 55); break;
        case 'blink': AUDIO.tone(760, 0.14, 'sine', 0.12, 1520); break;
        case 'barrier': AUDIO.tone(330, 0.5, 'triangle', 0.13, 660); break;
        case 'heal': AUDIO.tone(390, 0.45, 'sine', 0.14, 780); break;
        case 'wind': AUDIO.burst(0.42, 0.16, 900); AUDIO.tone(260, 0.5, 'sine', 0.08, 520); break;
        case 'meteor': AUDIO.burst(0.3, 0.24, 480); AUDIO.tone(120, 0.5, 'sawtooth', 0.14, 60); break;
        case 'pickup': AUDIO.tone(660, 0.18, 'triangle', 0.18, 990); AUDIO.tone(990, 0.22, 'sine', 0.1, 1320, 0.08); break;
        case 'geo': AUDIO.tone(880, 0.09, 'square', 0.07, 1180); break;
        case 'bench': AUDIO.tone(330, 0.5, 'sine', 0.13, 495); AUDIO.tone(495, 0.6, 'sine', 0.09, 660, 0.12); break;
        case 'door': AUDIO.tone(190, 0.22, 'sine', 0.1, 130); break;
        case 'roar': AUDIO.tone(90, 0.7, 'sawtooth', 0.22, 45); AUDIO.burst(0.5, 0.2, 260); break;
        case 'menu': AUDIO.tone(520, 0.07, 'triangle', 0.1, 620); break;
        case 'save': AUDIO.tone(440, 0.3, 'sine', 0.12, 880); break;
      }
    },
    setZone: function (zone) {
      if (AUDIO.zone !== zone) { AUDIO.zone = zone; AUDIO.step = 0; AUDIO.timer = 0; }
    },
    stopMusic: function () { AUDIO.musicOn = false; },
    startMusic: function () { AUDIO.musicOn = true; },
    update: function (dt) {
      if (!AUDIO.ready || !AUDIO.musicOn || AUDIO.muted) return;
      var scales = {
        santuario: [196, 233.08, 293.66, 349.23, 392],
        verde: [220, 261.63, 329.63, 392, 440],
        fuente: [174.61, 220, 261.63, 349.23, 392],
        cruce: [185, 233.08, 277.18, 370, 415.3],
        niebla: [146.83, 184.99, 220, 277.18, 311.13],
        cripta: [130.81, 174.61, 207.65, 261.63, 311.13],
        minas: [164.81, 196, 246.94, 329.63, 392],
        cima: [246.94, 293.66, 369.99, 440, 493.88],
        archivo: [174.61, 233.08, 293.66, 349.23, 466.16],
        fortaleza: [138.59, 185, 233.08, 277.18, 369.99],
        trono: [110, 155.56, 185, 246.94, 311.13],
        camaras: [123.47, 155.56, 196, 233.08, 293.66],
        secreto: [196, 246.94, 293.66, 369.99, 440],
        ascuas: [146.83, 174.61, 220, 293.66, 349.23],
        glaciar: [261.63, 329.63, 392, 493.88, 587.33],
        abismo: [103.83, 155.56, 207.65, 233.08, 311.13],
        relojeria: [196, 220, 293.66, 392, 440],
        tesoro: [261.63, 329.63, 392, 523.25, 659.25],
        espejismo: [220, 277.18, 329.63, 415.3, 554.37],
        alba: [261.63, 329.63, 392, 493.88, 587.33]
      };
      var scale = scales[AUDIO.zone] || scales.santuario;
      AUDIO.timer -= dt;
      if (AUDIO.timer > 0) return;
      AUDIO.timer = 0.42;
      var i = AUDIO.step++;
      var note = scale[(i * 3 + Math.floor(i / 4)) % scale.length];
      if (i % 8 === 0) note *= 0.5;
      if (!AUDIO.ctx) return;
      var t = AUDIO.ctx.currentTime;
      var o = AUDIO.ctx.createOscillator();
      var g = AUDIO.ctx.createGain();
      o.type = i % 4 === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(note, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g); g.connect(AUDIO.musicGain);
      o.start(t); o.stop(t + 1.2);
      if (i % 8 === 0) {
        var bass = AUDIO.ctx.createOscillator();
        var bg = AUDIO.ctx.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(note * 0.5, t);
        bg.gain.setValueAtTime(0.0001, t);
        bg.gain.exponentialRampToValueAtTime(0.16, t + 0.1);
        bg.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        bass.connect(bg); bg.connect(AUDIO.musicGain);
        bass.start(t); bass.stop(t + 2.3);
      }
    }
  };

  SC.Audio = AUDIO;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
