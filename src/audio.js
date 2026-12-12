(function (SC) {
  'use strict';

  // Motor de audio 100 % procedural: música por zonas, ambiente y efectos.
  // Los efectos se generan por código y, encima, se mezclan muestras CC0 (Kenney y SFX Kit)
  // incluidas en src/samples.js como base64: sigue siendo un solo archivo, sin cargas externas.
  // Qué muestra acompaña a cada sonido. 'replace' sustituye al sonido por código; el resto se mezcla encima.
  var SAMPLE_MAP = {
    swing: { f: ['swish1', 'swish2'], v: 0.55 },
    dash: { f: ['whoosh'], v: 0.6 },
    hit: { f: ['impL', 'impM'], v: 0.6 },
    hurt: { f: ['impH'], v: 0.7 },
    land: { f: ['impD'], v: 0.5 },
    jump: { f: ['cloth'], v: 0.35 },
    double: { f: ['cloth'], v: 0.4, r: [1.25, 1.4] },
    step: { f: ['step00', 'step01', 'step02', 'step03', 'step04'], v: 0.22, replace: true },
    door: { f: ['door'], v: 0.7, replace: true },
    pickup: { f: ['coins', 'coins2'], v: 0.45 },
    geo: { f: ['coins2'], v: 0.28, r: [1.1, 1.3] },
    buy: { f: ['coins2'], v: 0.5 },
    menu: { f: ['roll'], v: 0.45, replace: true },
    spell: { f: ['burst'], v: 0.6 },
    fire: { f: ['whooshSoft'], v: 0.55 },
    wind: { f: ['whooshSoft'], v: 0.5 },
    thunder: { f: ['thunder'], v: 0.8 },
    meteor: { f: ['boom'], v: 0.7 },
    rumble: { f: ['rumble'], v: 0.55 },
    quake: { f: ['rumble'], v: 0.7, r: [0.8, 0.9] },
    boss: { f: ['drum'], v: 0.8 },
    roar: { f: ['boom'], v: 0.7, r: [0.75, 0.85] },
    bossDown: { f: ['metal'], v: 0.8 },
    enemyDie: { f: ['poof'], v: 0.5 },
    blink: { f: ['poof'], v: 0.5, r: [1.1, 1.2] },
    barrier: { f: ['mat'], v: 0.5 },
    parry: { f: ['slice'], v: 0.55, r: [1.2, 1.35] },
    unlock: { f: ['mat'], v: 0.4 }
  };

  // En la zona Ecos de otro sueño (pixel-art) los sonidos principales son retro (Kenney Digital/Jingles, CC0).
  var PX_MAP = {
    jump: { f: ['px_phaseJump1'], v: 0.3 }, double: { f: ['px_phaseJump1'], v: 0.32, r: [1.3, 1.45] },
    pickup: { f: ['px_powerUp2'], v: 0.4 }, geo: { f: ['px_pepSound1'], v: 0.3 }, soul: { f: ['px_powerUp7'], v: 0.32 },
    heal: { f: ['px_powerUp7'], v: 0.35 }, bench: { f: ['px_threeTone2'], v: 0.35 }, unlock: { f: ['px_zapTwoTone'], v: 0.4 },
    spell: { f: ['px_laser3'], v: 0.4 }, blink: { f: ['px_phaserDown2'], v: 0.4 }, hurt: { f: ['px_lowDown'], v: 0.55 },
    bossDown: { f: ['px_win'], v: 0.6 }, victory: { f: ['px_win'], v: 0.6 }
  };

  var AUDIO = {
    ctx: null, master: null, sfxGain: null, musicGain: null, echoSend: null,
    muted: false, ready: false, musicOn: true,
    timer: 0, step: 0, zone: 'santuario', noise: null,
    ambientTimer: 5, musicVolume: 1, sfxVolume: 1,
    baseMusic: 0.30, baseSfx: 0.80,
    buffers: {}, loading: false,

    init: function () {
      if (AUDIO.ready) return true;
      var Ctor = (typeof AudioContext !== 'undefined') ? AudioContext :
        (typeof webkitAudioContext !== 'undefined') ? webkitAudioContext : null;
      if (!Ctor) return false;
      try {
        AUDIO.ctx = new Ctor();
        AUDIO.master = AUDIO.ctx.createGain();
        AUDIO.master.gain.value = AUDIO.muted ? 0 : 0.80;

        // Compresor suave para que la mezcla no sature en móviles.
        var comp = AUDIO.ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.knee.value = 24;
        comp.ratio.value = 4;
        comp.attack.value = 0.006;
        comp.release.value = 0.24;
        AUDIO.master.connect(comp);
        comp.connect(AUDIO.ctx.destination);

        AUDIO.sfxGain = AUDIO.ctx.createGain();
        AUDIO.sfxGain.gain.value = AUDIO.baseSfx * AUDIO.sfxVolume;
        AUDIO.sfxGain.connect(AUDIO.master);

        AUDIO.musicGain = AUDIO.ctx.createGain();
        AUDIO.musicGain.gain.value = AUDIO.baseMusic * AUDIO.musicVolume;
        AUDIO.musicGain.connect(AUDIO.master);

        // Eco corto compartido por la música y el ambiente.
        var delay = AUDIO.ctx.createDelay(1.0);
        delay.delayTime.value = 0.28;
        var feedback = AUDIO.ctx.createGain();
        feedback.gain.value = 0.26;
        var wet = AUDIO.ctx.createGain();
        wet.gain.value = 0.20;
        AUDIO.echoSend = AUDIO.ctx.createGain();
        AUDIO.echoSend.gain.value = 1;
        AUDIO.echoSend.connect(delay);
        delay.connect(feedback);
        feedback.connect(delay);
        delay.connect(wet);
        wet.connect(AUDIO.master);

        var len = Math.floor(AUDIO.ctx.sampleRate * 2);
        AUDIO.noise = AUDIO.ctx.createBuffer(1, len, AUDIO.ctx.sampleRate);
        var data = AUDIO.noise.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        AUDIO.ready = true;
        AUDIO.loadSamples();
      } catch (e) { AUDIO.ready = false; }
      return AUDIO.ready;
    },

    // Decodifica las muestras incrustadas (base64 -> AudioBuffer). Si falla alguna, se queda el sonido por código.
    loadSamples: function () {
      if (AUDIO.loading || !SC.SAMPLES || !AUDIO.ctx) return;
      AUDIO.loading = true;
      Object.keys(SC.SAMPLES).forEach(function (key) {
        try {
          var b64 = SC.SAMPLES[key].split(',')[1], bin = atob(b64), bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          AUDIO.ctx.decodeAudioData(bytes.buffer, function (buf) { AUDIO.buffers[key] = buf; }, function () {});
        } catch (e) { /* sin muestra: queda el sonido por código */ }
      });
    },
    // Reproduce una muestra con volumen y tono ligeramente variables. Devuelve true si sonó.
    sample: function (key, vol, rate) {
      var buf = AUDIO.buffers[key];
      if (!buf || !AUDIO.ready || AUDIO.muted) return false;
      var c = AUDIO.ctx, src = c.createBufferSource(), g = c.createGain();
      src.buffer = buf;
      src.playbackRate.value = rate || 1;
      g.gain.value = vol === undefined ? 0.6 : vol;
      src.connect(g); g.connect(AUDIO.sfxGain);
      src.start();
      return true;
    },
    resume: function () {
      AUDIO.init();
      if (AUDIO.ctx && AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume();
    },
    toggleMute: function () {
      AUDIO.muted = !AUDIO.muted;
      if (AUDIO.master) AUDIO.master.gain.value = AUDIO.muted ? 0 : 0.80;
      return AUDIO.muted;
    },
    setLevels: function (music, sfx) {
      AUDIO.musicVolume = Math.max(0, Math.min(1, music === undefined ? 1 : music));
      AUDIO.sfxVolume = Math.max(0, Math.min(1, sfx === undefined ? 1 : sfx));
      if (AUDIO.musicGain) AUDIO.musicGain.gain.value = AUDIO.baseMusic * AUDIO.musicVolume;
      if (AUDIO.sfxGain) AUDIO.sfxGain.gain.value = AUDIO.baseSfx * AUDIO.sfxVolume;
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
    burst: function (dur, vol, filterFreq, type) {
      if (!AUDIO.ready || AUDIO.muted || !AUDIO.noise) return;
      var t = AUDIO.ctx.currentTime;
      var s = AUDIO.ctx.createBufferSource();
      s.buffer = AUDIO.noise;
      var f = AUDIO.ctx.createBiquadFilter();
      f.type = type || 'bandpass';
      f.frequency.value = filterFreq || 900;
      f.Q.value = type === 'bandpass' ? 0.8 : 0.5;
      var g = AUDIO.ctx.createGain();
      g.gain.setValueAtTime(vol || 0.2, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(AUDIO.sfxGain);
      s.start(t); s.stop(t + dur);
    },

    // Voz de música/ambiente: va al bus de música y al eco compartido.
    musicVoice: function (freq, dur, type, vol, attack, echo) {
      if (!AUDIO.ready || AUDIO.muted) return;
      var c = AUDIO.ctx, t = c.currentTime;
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.05), t + Math.max(0.008, attack || 0.015));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AUDIO.musicGain);
      if (echo && AUDIO.echoSend) {
        var e = c.createGain(); e.gain.value = echo;
        g.connect(e); e.connect(AUDIO.echoSend);
      }
      o.start(t); o.stop(t + dur + 0.04);
    },
    musicNoise: function (dur, vol, freq, type, echo) {
      if (!AUDIO.ready || AUDIO.muted || !AUDIO.noise) return;
      var c = AUDIO.ctx, t = c.currentTime;
      var s = c.createBufferSource(); s.buffer = AUDIO.noise;
      var f = c.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = freq || 700;
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.02), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(AUDIO.musicGain);
      if (echo && AUDIO.echoSend) {
        var e = c.createGain(); e.gain.value = echo;
        g.connect(e); e.connect(AUDIO.echoSend);
      }
      var offset = Math.random() * Math.max(0.01, (AUDIO.noise.duration || 2) - dur - 0.05);
      s.start(t, offset); s.stop(t + dur + 0.02);
    },

    play: function (name) {
      if (!AUDIO.ready || AUDIO.muted) return;
      var m = SAMPLE_MAP[name];
      if (AUDIO.zone === 'ecos' && PX_MAP[name] && AUDIO.buffers[PX_MAP[name].f[0]]) m = PX_MAP[name];
      if (m) {
        var key = m.f[Math.floor(Math.random() * m.f.length)];
        var rate = (m.r ? m.r[0] + Math.random() * (m.r[1] - m.r[0]) : 0.95 + Math.random() * 0.1);
        if (AUDIO.sample(key, m.v, rate) && m.replace) return;
      }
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
        case 'drip': AUDIO.tone(920, 0.12, 'sine', 0.09, 380); AUDIO.burst(0.08, 0.05, 2100); break;
        case 'rumble': AUDIO.tone(62, 0.7, 'sawtooth', 0.1, 40); AUDIO.burst(0.6, 0.12, 180); break;
        case 'chime': AUDIO.tone(880, 0.5, 'sine', 0.09, 1320); AUDIO.tone(1320, 0.4, 'triangle', 0.05, 1760, 0.08); break;
        case 'rain': AUDIO.burst(0.7, 0.1, 1400); AUDIO.tone(320, 0.6, 'sine', 0.04, 260); break;
        case 'spark': AUDIO.tone(1480, 0.1, 'square', 0.06, 2210); AUDIO.burst(0.08, 0.09, 3600); break;
        case 'water': AUDIO.tone(340, 0.4, 'sine', 0.1, 160); AUDIO.burst(0.3, 0.12, 900); break;
        case 'quake': AUDIO.tone(54, 0.9, 'sawtooth', 0.16, 34); AUDIO.burst(0.8, 0.18, 200); break;
        case 'cine': AUDIO.tone(220, 0.9, 'sine', 0.1, 440); AUDIO.tone(330, 1.2, 'triangle', 0.07, 660, 0.2); break;
        case 'step': AUDIO.tone(96, 0.05, 'sine', 0.035, 70); AUDIO.burst(0.045, 0.05, 420, 'lowpass'); break;
        case 'land': AUDIO.tone(84, 0.16, 'sine', 0.14, 44); AUDIO.burst(0.13, 0.13, 320, 'lowpass'); break;
        case 'enemyDie': AUDIO.tone(300, 0.24, 'sawtooth', 0.09, 80); AUDIO.burst(0.2, 0.11, 620); break;
        case 'boss': AUDIO.tone(68, 1.05, 'sawtooth', 0.2, 34); AUDIO.burst(0.8, 0.18, 190); break;
        case 'bossDown': AUDIO.tone(180, 0.7, 'triangle', 0.13, 90); AUDIO.tone(120, 1.0, 'sine', 0.11, 55, 0.12); break;
        case 'victory': AUDIO.tone(523.25, 0.5, 'triangle', 0.14, 523.25); AUDIO.tone(659.25, 0.5, 'triangle', 0.13, 659.25, 0.16); AUDIO.tone(783.99, 0.6, 'triangle', 0.13, 783.99, 0.32); AUDIO.tone(1046.5, 0.9, 'sine', 0.12, 1046.5, 0.50); break;
        case 'secret': AUDIO.tone(740, 0.18, 'sine', 0.12, 1100); AUDIO.tone(1100, 0.3, 'triangle', 0.09, 1480, 0.09); AUDIO.burst(0.18, 0.08, 3000, 'highpass'); break;
        case 'unlock': AUDIO.tone(392, 0.18, 'triangle', 0.12, 523.25); AUDIO.tone(523.25, 0.2, 'triangle', 0.11, 659.25, 0.1); AUDIO.tone(783.99, 0.35, 'sine', 0.1, 1046.5, 0.2); break;
        case 'buy': AUDIO.tone(988, 0.1, 'square', 0.08, 1319); AUDIO.tone(1319, 0.18, 'sine', 0.07, 1568, 0.07); break;
        case 'deny': AUDIO.tone(164, 0.22, 'square', 0.09, 110); break;
        case 'splash': AUDIO.burst(0.3, 0.16, 1100, 'lowpass'); AUDIO.tone(280, 0.25, 'sine', 0.05, 140); break;
        case 'heart': AUDIO.tone(62, 0.12, 'sine', 0.16, 45); AUDIO.tone(54, 0.14, 'sine', 0.12, 40, 0.16); break;
        case 'whisper': AUDIO.burst(0.8, 0.08, 900, 'bandpass'); AUDIO.tone(82, 0.9, 'sine', 0.04, 74); break;
      }
    },

    setZone: function (zone) {
      if (AUDIO.zone !== zone) {
        AUDIO.zone = zone;
        AUDIO.step = 0;
        AUDIO.timer = 0.05;
        AUDIO.ambientTimer = 2.5;
        // Pequeña caída de volumen para que el cambio de zona no chasquee.
        if (AUDIO.musicGain && AUDIO.ctx) {
          var t = AUDIO.ctx.currentTime;
          var target = AUDIO.baseMusic * AUDIO.musicVolume;
          AUDIO.musicGain.gain.cancelScheduledValues(t);
          AUDIO.musicGain.gain.setValueAtTime(Math.max(0.0001, AUDIO.musicGain.gain.value), t);
          AUDIO.musicGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
          AUDIO.musicGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, target), t + 0.85);
        }
      }
    },
    stopMusic: function () { AUDIO.musicOn = false; },
    startMusic: function () { AUDIO.musicOn = true; AUDIO.timer = 0.05; },

    // Ambiente procedural por bioma, encima de la música.
    ambient: function () {
      var amb = MUSIC[AUDIO.zone] ? MUSIC[AUDIO.zone].amb : 'dust';
      switch (amb) {
        case 'forest':
          AUDIO.musicVoice(1250 + Math.random() * 500, 0.14, 'sine', 0.028, 0.01, 0.3);
          AUDIO.musicVoice(1650 + Math.random() * 500, 0.12, 'sine', 0.022, 0.01, 0.3);
          AUDIO.musicNoise(1.6, 0.016, 520, 'bandpass', 0.4);
          break;
        case 'water':
          AUDIO.musicVoice(880 + Math.random() * 300, 0.18, 'sine', 0.04, 0.01, 0.5);
          AUDIO.musicNoise(0.5, 0.018, 1400, 'highpass', 0.3);
          break;
        case 'cave':
          AUDIO.musicVoice(1100 + Math.random() * 200, 0.2, 'sine', 0.035, 0.01, 0.6);
          AUDIO.musicNoise(1.8, 0.014, 260, 'lowpass', 0.5);
          break;
        case 'fire':
          for (var i = 0; i < 3; i++) AUDIO.musicNoise(0.06 + Math.random() * 0.1, 0.03, 900 + Math.random() * 1600, 'bandpass', 0.2);
          AUDIO.musicNoise(2.0, 0.02, 420, 'lowpass', 0.3);
          break;
        case 'void':
          AUDIO.musicNoise(1.4, 0.02, 700, 'bandpass', 0.6);
          AUDIO.musicVoice(73.42 + Math.random() * 12, 2.2, 'sine', 0.035, 0.6, 0.5);
          break;
        case 'wind':
          AUDIO.musicNoise(2.6, 0.026, 520 + Math.random() * 400, 'bandpass', 0.5);
          break;
        case 'storm':
          AUDIO.musicNoise(1.2, 0.03, 1600, 'highpass', 0.3);
          AUDIO.musicVoice(82, 1.4, 'sine', 0.03, 0.4, 0.4);
          break;
        case 'nightmare':
          AUDIO.musicNoise(1.6, 0.022, 620, 'bandpass', 0.7);
          AUDIO.musicVoice(55, 2.8, 'sawtooth', 0.025, 0.9, 0.4);
          AUDIO.musicVoice(58.27, 2.8, 'sine', 0.022, 0.9, 0.4);
          break;
        case 'dawn':
          AUDIO.musicVoice(1046.5, 1.6, 'sine', 0.04, 0.12, 0.6);
          AUDIO.musicVoice(1318.5, 1.4, 'triangle', 0.025, 0.2, 0.6);
          break;
        case 'metal':
          AUDIO.musicNoise(0.35, 0.02, 2400, 'bandpass', 0.6);
          AUDIO.musicVoice(196, 0.5, 'triangle', 0.025, 0.01, 0.6);
          break;
        default:
          AUDIO.musicNoise(2.4, 0.018, 420, 'lowpass', 0.4);
          break;
      }
    },

    update: function (dt) {
      if (!AUDIO.ready || !AUDIO.musicOn || AUDIO.muted) return;
      if (!AUDIO.ctx) return;

      AUDIO.ambientTimer -= dt;
      if (AUDIO.ambientTimer <= 0) {
        AUDIO.ambientTimer = 7 + Math.random() * 10;
        AUDIO.ambient();
      }

      var cfg = MUSIC[AUDIO.zone] || MUSIC.santuario;
      var scale = cfg.scale;
      AUDIO.timer -= dt;
      if (AUDIO.timer > 0) return;
      AUDIO.timer = cfg.tempo;
      var step = AUDIO.step++;
      var beat = step % 8;
      var bar = Math.floor(step / 8) % cfg.chords.length;
      var chord = cfg.chords[bar];
      var i;

      function note(degree, octave) {
        var n = scale[((degree % scale.length) + scale.length) % scale.length];
        return n * Math.pow(2, octave + Math.floor(degree / scale.length));
      }

      // Colchón armónico al inicio de cada compás.
      if (beat === 0) {
        for (i = 0; i < chord.length; i++) {
          AUDIO.musicVoice(note(chord[i], 0), cfg.tempo * 7.2, cfg.pad || 'triangle', 0.030, 0.55, 0.35);
        }
        AUDIO.musicVoice(note(chord[0], -1), cfg.tempo * 7.5, 'sine', 0.055, 0.08, 0.15);
      }

      // Bajo en pulso lento.
      if (beat === 0 || beat === 3 || beat === 6) {
        AUDIO.musicVoice(note(chord[0], -1), cfg.tempo * 3.6, cfg.bass || 'sine', 0.085, 0.02, 0.1);
      }

      // Arpegio: el corazón de la melodía.
      var deg = chord[(beat + (bar % 2)) % chord.length] +
        (beat % 4 === 3 ? scale.length : 0);
      AUDIO.musicVoice(note(deg, 1), cfg.tempo * 1.7, cfg.wave || 'triangle', 0.040, 0.012, 0.28);

      // Melodía más aguda y espaciada.
      if (beat === 2 || beat === 6) {
        var mel = cfg.mel[(bar + (beat === 6 ? 1 : 0)) % cfg.mel.length];
        AUDIO.musicVoice(note(mel, 2), cfg.tempo * 3.4, cfg.lead || 'sine', 0.030, 0.06, 0.45);
      }

      // Campana lejana cada cuatro compases.
      if (beat === 0 && bar === 0 && Math.floor(step / 8) % 4 === 0) {
        AUDIO.musicVoice(note(chord[2], 2), cfg.tempo * 6, 'sine', 0.024, 0.02, 0.7);
      }

      // Percusión y texturas rítmicas.
      if (cfg.perc === 'drum' && (beat === 0 || beat === 4)) {
        AUDIO.musicNoise(0.22, 0.10, 90, 'lowpass', 0.05);
        AUDIO.musicVoice(54, 0.22, 'sine', 0.07, 0.005, 0.05);
      } else if (cfg.perc === 'tick' && (beat === 2 || beat === 6)) {
        AUDIO.musicNoise(0.05, 0.028, 3800, 'highpass', 0.25);
      } else if (cfg.perc === 'water' && (beat === 0 || beat === 5)) {
        AUDIO.musicNoise(0.38, 0.022, 1300, 'bandpass', 0.5);
      } else if (cfg.perc === 'ember' && (beat === 1 || beat === 3 || beat === 7)) {
        AUDIO.musicNoise(0.06, 0.02, 1800 + Math.random() * 1600, 'bandpass', 0.3);
      } else if (cfg.perc === 'metal' && beat === 4) {
        AUDIO.musicVoice(392, 0.35, 'triangle', 0.018, 0.01, 0.6);
      }
    }
  };

  // Escalas, tempo y carácter de cada zona. Las 21 zonas del juego tienen
  // una identidad musical propia, pero todas comparten el mismo motor.
  var MUSIC = {
    santuario: { scale: [196, 233.08, 293.66, 349.23, 392], tempo: 0.46, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [1, 3, 4]], mel: [4, 3, 2, 4], amb: 'dust', perc: 'none' },
    verde: { scale: [220, 261.63, 329.63, 392, 440], tempo: 0.42, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [3, 0, 2], [2, 4, 1], [1, 3, 0]], mel: [2, 4, 3, 1], amb: 'forest', perc: 'none' },
    fuente: { scale: [174.61, 220, 261.63, 349.23, 392], tempo: 0.56, wave: 'sine', pad: 'triangle', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 0], [3, 1, 2]], mel: [4, 2, 1, 3], amb: 'water', perc: 'water' },
    cruce: { scale: [185, 233.08, 277.18, 370, 415.3], tempo: 0.40, wave: 'triangle', pad: 'sine', bass: 'triangle', lead: 'triangle', chords: [[0, 2, 4], [3, 0, 2], [1, 3, 4], [2, 4, 1]], mel: [4, 1, 3, 2], amb: 'forest', perc: 'tick' },
    niebla: { scale: [146.83, 184.99, 220, 277.18, 311.13], tempo: 0.62, wave: 'sine', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [2, 4, 1], [1, 3, 0], [4, 1, 3]], mel: [4, 3, 1, 2], amb: 'wind', perc: 'none' },
    cripta: { scale: [130.81, 174.61, 207.65, 261.63, 311.13], tempo: 0.66, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [0, 3, 4]], mel: [3, 1, 4, 2], amb: 'cave', perc: 'tick' },
    minas: { scale: [164.81, 196, 246.94, 329.63, 392], tempo: 0.36, wave: 'square', pad: 'triangle', bass: 'sawtooth', lead: 'triangle', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [2, 4, 1, 3], amb: 'metal', perc: 'drum' },
    cima: { scale: [246.94, 293.66, 369.99, 440, 493.88], tempo: 0.34, wave: 'sine', pad: 'triangle', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [2, 4, 1], [3, 0, 2], [1, 3, 4]], mel: [4, 3, 2, 1], amb: 'wind', perc: 'none' },
    archivo: { scale: [174.61, 233.08, 293.66, 349.23, 466.16], tempo: 0.50, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'triangle', chords: [[0, 2, 4], [3, 0, 2], [1, 4, 2], [2, 3, 0]], mel: [2, 1, 4, 3], amb: 'cave', perc: 'tick' },
    fortaleza: { scale: [138.59, 185, 233.08, 277.18, 369.99], tempo: 0.38, wave: 'sawtooth', pad: 'triangle', bass: 'sawtooth', lead: 'triangle', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'metal', perc: 'drum' },
    trono: { scale: [110, 155.56, 185, 246.94, 311.13], tempo: 0.72, wave: 'sine', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [0, 3, 4]], mel: [2, 4, 3, 1], amb: 'void', perc: 'none' },
    camaras: { scale: [123.47, 155.56, 196, 233.08, 293.66], tempo: 0.52, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [2, 4, 1], [4, 1, 3], [1, 3, 0]], mel: [4, 1, 2, 3], amb: 'void', perc: 'tick' },
    secreto: { scale: [196, 246.94, 293.66, 369.99, 440], tempo: 0.44, wave: 'sine', pad: 'triangle', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 3, 2, 1], amb: 'dawn', perc: 'none' },
    alba: { scale: [261.63, 329.63, 392, 493.88, 587.33], tempo: 0.40, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [2, 4, 1], [3, 0, 2], [1, 3, 4]], mel: [4, 2, 3, 1], amb: 'dawn', perc: 'none' },
    templo: { scale: [174.61, 220, 261.63, 329.63, 440], tempo: 0.54, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [0, 3, 4]], mel: [4, 3, 2, 4], amb: 'dawn', perc: 'none' },
    fuego: { scale: [130.81, 155.56, 196, 261.63, 311.13], tempo: 0.30, wave: 'sawtooth', pad: 'triangle', bass: 'sawtooth', lead: 'square', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [2, 4, 1, 3], amb: 'fire', perc: 'ember' },
    agua: { scale: [146.83, 196, 246.94, 293.66, 392], tempo: 0.60, wave: 'sine', pad: 'triangle', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [2, 4, 1], [4, 1, 3], [1, 3, 0]], mel: [4, 3, 1, 2], amb: 'water', perc: 'water' },
    tierra: { scale: [110, 146.83, 174.61, 220, 293.66], tempo: 0.50, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [2, 3, 4, 1], amb: 'forest', perc: 'drum' },
    aire: { scale: [293.66, 369.99, 440, 587.33, 739.99], tempo: 0.32, wave: 'sine', pad: 'triangle', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [3, 0, 2], [2, 4, 1], [1, 3, 4]], mel: [4, 3, 2, 1], amb: 'wind', perc: 'tick' },
    ascuas: { scale: [146.83, 174.61, 220, 293.66, 349.23], tempo: 0.34, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'fire', perc: 'drum' },
    glaciar: { scale: [261.63, 329.63, 392, 493.88, 587.33], tempo: 0.58, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'wind', perc: 'tick' },
    abismo: { scale: [103.83, 155.56, 207.65, 233.08, 311.13], tempo: 0.7, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'water', perc: 'water' },
    relojeria: { scale: [196, 220, 293.66, 392, 440], tempo: 0.3, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'metal', perc: 'tick' },
    tesoro: { scale: [261.63, 329.63, 392, 523.25, 659.25], tempo: 0.44, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'cave', perc: 'none' },
    espejismo: { scale: [220, 277.18, 329.63, 415.3, 554.37], tempo: 0.52, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'forest', perc: 'none' },
    pesadilla: { scale: [92.5, 110, 130.81, 155.56, 185], tempo: 0.74, wave: 'sawtooth', pad: 'sine', bass: 'sawtooth', lead: 'triangle', chords: [[0, 1, 4], [1, 2, 3], [0, 3, 4], [2, 3, 1]], mel: [4, 3, 1, 2], amb: 'nightmare', perc: 'drum' },
    aurora: { scale: [155.56, 196, 233.08, 311.13, 392], tempo: 0.38, wave: 'triangle', pad: 'sine', bass: 'sine', lead: 'sine', chords: [[0, 2, 4], [2, 4, 1], [3, 0, 2], [1, 4, 3]], mel: [4, 2, 3, 1], amb: 'dawn', perc: 'tick' },
    tormenta: { scale: [123.47, 164.81, 196, 246.94, 329.63], tempo: 0.36, wave: 'triangle', pad: 'sine', bass: 'sawtooth', lead: 'triangle', chords: [[0, 2, 4], [1, 3, 0], [2, 4, 1], [3, 0, 2]], mel: [4, 2, 3, 1], amb: 'storm', perc: 'drum' }
  };

  MUSIC.senisa = Object.assign({}, MUSIC.aurora, { tempo: 0.5, wave: 'sine' });
  MUSIC.aldea = Object.assign({}, MUSIC.verde, { tempo: 0.46 });

  SC.Audio = AUDIO;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
