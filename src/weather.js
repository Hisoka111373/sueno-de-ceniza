(function (SC) {
  'use strict';

  // Per-room climate and elemental atmosphere. Everything is procedural so the
  // game keeps its zero-assets promise: particles, tint, wind and ambience are
  // derived from the room metadata plus the global clock.
  function hash(n) {
    var v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  var TYPES = {
    dust: {
      name: 'Polvo de templo', element: 'earth', tint: '#d7c98e', particle: 'mote',
      ambience: ['wind', 'chime'], wind: 8
    },
    spores: {
      name: 'Esporas flotantes', element: 'earth', tint: '#8fc19a', particle: 'spore',
      ambience: ['wind', 'drip'], wind: 14
    },
    rain: {
      name: 'Lluvia fina', element: 'water', tint: '#5f8fa8', particle: 'rain',
      ambience: ['rain', 'drip'], wind: 26
    },
    storm: {
      name: 'Tormenta de ceniza', element: 'air', tint: '#7d8fb0', particle: 'rain',
      ambience: ['rain', 'thunder'], wind: 62, lightning: true
    },
    snow: {
      name: 'Nieve de altura', element: 'air', tint: '#b7ccdd', particle: 'snow',
      ambience: ['wind'], wind: 22
    },
    ash: {
      name: 'Ceniza que cae', element: 'fire', tint: '#b98a6a', particle: 'ash',
      ambience: ['wind', 'fire'], wind: 18
    },
    embers: {
      name: 'Aire encendido', element: 'fire', tint: '#e0a35b', particle: 'ember',
      ambience: ['fire', 'rumble'], wind: 10
    },
    heat: {
      name: 'Brasas ardientes', element: 'fire', tint: '#f0a070', particle: 'ember',
      ambience: ['fire', 'rumble'], wind: 6, heat: true
    },
    fog: {
      name: 'Niebla espesa', element: 'water', tint: '#9aa3b4', particle: 'fog',
      ambience: ['wind', 'drip'], wind: 4
    },
    bubbles: {
      name: 'Agua profunda', element: 'water', tint: '#58c7d6', particle: 'bubble',
      ambience: ['drip', 'rain'], wind: 0
    },
    leaves: {
      name: 'Hojas de raíz', element: 'earth', tint: '#a7c08b', particle: 'leaf',
      ambience: ['wind'], wind: 34
    },
    sand: {
      name: 'Arena en suspenso', element: 'earth', tint: '#c8b389', particle: 'sand',
      ambience: ['wind', 'rumble'], wind: 40
    },
    wind: {
      name: 'Viento cortante', element: 'air', tint: '#a7c0d0', particle: 'leaf',
      ambience: ['wind', 'chime'], wind: 58
    },
    void: {
      name: 'Aire del vacío', element: 'void', tint: '#b58fe0', particle: 'void',
      ambience: ['rumble', 'chime'], wind: 12
    }
  };

  var ZONE_CLIMATE = {
    santuario: 'dust', verde: 'spores', fuente: 'bubbles', cruce: 'leaves',
    niebla: 'fog', cripta: 'dust', minas: 'ash', cima: 'snow',
    archivo: 'dust', fortaleza: 'embers', trono: 'void', camaras: 'void',
    secreto: 'spores', alba: 'sand', templo: 'dust',
    fuego: 'heat', agua: 'bubbles', tierra: 'sand', aire: 'wind',
    pesadilla: 'void', aurora: 'fog', senisa: 'spores', aldea: 'leaves'
  };

  var ELEMENT_COLORS = {
    fire: '#e0a35b', water: '#58c7d6', earth: '#8fc19a',
    air: '#a7c0d0', void: '#b58fe0'
  };
  var ELEMENT_NAMES = {
    fire: 'FUEGO', water: 'AGUA', earth: 'TIERRA', air: 'AIRE', void: 'VACÍO'
  };

  function typeFor(room) {
    var key = (room && (room.climate || ZONE_CLIMATE[room.zone])) || 'dust';
    if (key === 'emicers') key = 'embers';
    return TYPES[key] || TYPES.dust;
  }

  var Weather = {
    types: TYPES,
    elementColors: ELEMENT_COLORS,
    elementNames: ELEMENT_NAMES,

    forRoom: function (room) { return typeFor(room); },

    label: function (room) {
      var t = typeFor(room);
      var el = room && room.element ? room.element : t.element;
      return (ELEMENT_NAMES[el] || 'AIRE') + ' · ' + t.name;
    },

    elementOf: function (room) {
      return (room && room.element) || typeFor(room).element || 'void';
    },

    // Sideways wind for elemental air rooms and storms. The value is smoothed
    // over time so the player never gets a hard shove from one frame to the next.
    windAt: function (game) {
      var t = typeFor(game.room);
      var el = Weather.elementOf(game.room);
      var gust = 0;
      if (t.wind > 0) {
        gust = Math.sin(game.time * 0.83) * t.wind + Math.sin(game.time * 2.17 + 1.4) * t.wind * 0.35;
      }
      if (el === 'air' && t.wind === 0) gust = Math.sin(game.time * 0.9) * 44;
      return gust;
    },

    tint: function (game) {
      return typeFor(game.room).tint;
    },

    update: function (dt, game) {
      var t = typeFor(game.room);
      game.windX = Weather.windAt(game);
      if (!game.weatherT) game.weatherT = 2.4;
      game.weatherT -= dt;
      if (game.weatherT > 0) return;
      var choices = t.ambience || ['wind'];
      var sound = choices[Math.floor(Math.random() * choices.length)];
      game.weatherT = 3.2 + Math.random() * 5.6;
      if (sound === 'thunder') {
        game.audio.play('thunder');
        game.shake(3);
      } else if (sound === 'fire') {
        game.audio.play('fire');
      } else if (sound === 'drip') {
        game.audio.play('drip');
      } else if (sound === 'chime') {
        game.audio.play('chime');
      } else if (sound === 'rumble') {
        game.audio.play('rumble');
      } else {
        game.audio.play('wind');
      }
      // Elemental rooms occasionally reward the mood with a tiny ambient burst.
      if (t.element === 'fire' && Math.random() < 0.5) {
        game.burst(game.room.w * SC.TILE * Math.random(), SC.VIEW_H + game.camera.y, '#e0a35b', 2, 40);
      }
    },

    drawBack: function (ctx, game, cam) {
      var t = typeFor(game.room);
      var el = Weather.elementOf(game.room);
      var time = game.time;
      var tint = ELEMENT_COLORS[el] || t.tint;

      // Elemental colour grade.
      var grade = ctx.createLinearGradient(0, 0, 0, SC.VIEW_H);
      grade.addColorStop(0, SC.shade(tint, 0.07));
      grade.addColorStop(0.6, SC.shade(tint, 0.025));
      grade.addColorStop(1, SC.shade(tint, 0.09));
      ctx.fillStyle = grade;
      ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);

      if (t.heat) {
        // Heat shimmer: stacked translucent bands that crawl.
        for (var h = 0; h < 6; h++) {
          var hy = SC.VIEW_H - 160 + h * 30 + Math.sin(time * 1.6 + h) * 5;
          ctx.fillStyle = SC.shade('#f0a070', 0.018 + h * 0.004);
          ctx.fillRect(0, hy, SC.VIEW_W, 18 + h * 4);
        }
        var lavaGlow = ctx.createLinearGradient(0, SC.VIEW_H - 90, 0, SC.VIEW_H);
        lavaGlow.addColorStop(0, SC.shade('#e0a35b', 0));
        lavaGlow.addColorStop(1, SC.shade('#e0a35b', 0.20 + Math.sin(time * 2.4) * 0.04));
        ctx.fillStyle = lavaGlow;
        ctx.fillRect(0, SC.VIEW_H - 90, SC.VIEW_W, 90);
      }

      if (el === 'water') {
        // Caustic ribbons near the bottom of submerged rooms.
        ctx.strokeStyle = SC.shade('#9fe6f0', 0.10 + Math.sin(time * 1.4) * 0.025);
        ctx.lineWidth = 2;
        for (var w = 0; w < 6; w++) {
          var wy = 270 + w * 34;
          ctx.beginPath();
          for (var wx = -20; wx <= SC.VIEW_W + 20; wx += 40) {
            var yy = wy + Math.sin(wx * 0.02 + time * 1.2 + w) * 6;
            if (wx === -20) ctx.moveTo(wx, yy); else ctx.lineTo(wx, yy);
          }
          ctx.stroke();
        }
      }

      if (el === 'earth') {
        // Slow tremors in the stone.
        var shake = Math.sin(time * 9) * Math.max(0, Math.sin(time * 0.37));
        if (shake > 0.92) {
          ctx.fillStyle = SC.shade('#d7c98e', 0.03);
          ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
        }
      }

      if (t.lightning && (time % 11) < 0.16) {
        var flash = Math.sin((time % 11) / 0.16 * Math.PI);
        ctx.fillStyle = SC.shade('#dfe9ff', 0.28 * flash);
        ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
      }

      if (t.particle === 'fog' || el === 'water') {
        for (var f = 0; f < 5; f++) {
          var fx = ((time * (8 + f * 3) - cam.x * 0.1) % (SC.VIEW_W + 300)) - 150;
          var fy = 180 + f * 70 + Math.sin(time * 0.3 + f) * 12;
          ctx.globalAlpha = 0.03 + f * 0.012;
          ctx.fillStyle = tint;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 260 + f * 40, 22 + f * 5, 0, 0, 6.283);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Vignette so elemental colour never washes out the play field.
      var vig = ctx.createRadialGradient(SC.VIEW_W / 2, SC.VIEW_H / 2, 210, SC.VIEW_W / 2, SC.VIEW_H / 2, 560);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(2,4,8,0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
    },

    drawFront: function (ctx, game, cam) {
      var t = typeFor(game.room);
      var time = game.time;
      var p = t.particle;
      var i, x, y, a;
      var tint = ELEMENT_COLORS[Weather.elementOf(game.room)] || t.tint;

      if (p === 'rain') {
        ctx.strokeStyle = SC.shade(tint, 0.30);
        ctx.lineWidth = 1;
        var heavy = Weather.elementOf(game.room) === 'air' ? 44 : 30;
        for (i = 0; i < heavy; i++) {
          x = (hash(i * 67) * (SC.VIEW_W + 160) + time * (210 + (i % 5) * 35) - cam.x * 0.5) % (SC.VIEW_W + 160);
          if (x < -80) x += SC.VIEW_W + 160;
          y = (hash(i * 71) * SC.VIEW_H + time * (560 + (i % 4) * 70)) % SC.VIEW_H;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 15); ctx.stroke();
        }
      } else if (p === 'snow') {
        for (i = 0; i < 42; i++) {
          x = (hash(i * 89) * SC.VIEW_W + Math.sin(time * 0.6 + i) * 28 - cam.x * 0.3) % SC.VIEW_W;
          if (x < 0) x += SC.VIEW_W;
          y = (hash(i * 97) * SC.VIEW_H + time * (34 + (i % 5) * 12)) % SC.VIEW_H;
          a = 0.25 + hash(i * 101) * 0.45;
          ctx.globalAlpha = a;
          ctx.fillStyle = i % 5 === 0 ? '#ffffff' : tint;
          ctx.beginPath(); ctx.arc(x, y, 1 + hash(i * 103) * 2.2, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (p === 'ash') {
        for (i = 0; i < 34; i++) {
          x = (hash(i * 73) * (SC.VIEW_W + 80) + Math.sin(time * 0.7 + i) * 30 - cam.x * 0.2) % (SC.VIEW_W + 80);
          if (x < -40) x += SC.VIEW_W + 80;
          y = (hash(i * 79) * SC.VIEW_H + time * (22 + (i % 6) * 9)) % SC.VIEW_H;
          ctx.globalAlpha = 0.18 + hash(i * 83) * 0.25;
          ctx.fillStyle = i % 4 === 0 ? '#d7c98e' : '#b9a6a0';
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.globalAlpha = 1;
      } else if (p === 'ember') {
        for (i = 0; i < 38; i++) {
          x = (hash(i * 53) * (SC.VIEW_W + 120) + Math.sin(time * 1.1 + i) * 18 - cam.x * 0.16) % (SC.VIEW_W + 120);
          if (x < -60) x += SC.VIEW_W + 120;
          y = SC.VIEW_H - ((time * (26 + (i % 7) * 16) + hash(i * 59) * SC.VIEW_H) % (SC.VIEW_H + 40));
          a = 0.3 + hash(i * 61) * 0.5;
          ctx.globalAlpha = a * (0.7 + Math.sin(time * 5 + i) * 0.3);
          ctx.fillStyle = i % 3 === 0 ? '#ffd27a' : tint;
          ctx.fillRect(x, y, 2, 3);
        }
        ctx.globalAlpha = 1;
      } else if (p === 'bubble') {
        for (i = 0; i < 26; i++) {
          x = (hash(i * 107) * SC.VIEW_W - cam.x * 0.22 + SC.VIEW_W) % SC.VIEW_W;
          y = SC.VIEW_H - ((time * (16 + (i % 6) * 12) + hash(i * 109) * SC.VIEW_H) % SC.VIEW_H);
          var r = 1.4 + hash(i * 113) * 3.4;
          ctx.strokeStyle = SC.shade('#a7e8f2', 0.22);
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
        }
      } else if (p === 'leaf') {
        for (i = 0; i < 26; i++) {
          x = (hash(i * 127) * (SC.VIEW_W + 100) + time * (46 + (i % 5) * 20) - cam.x * 0.32) % (SC.VIEW_W + 100);
          if (x < -50) x += SC.VIEW_W + 100;
          y = 60 + (hash(i * 131) * 420 + Math.sin(time * 0.9 + i) * 32) % 420;
          ctx.globalAlpha = 0.22 + hash(i * 137) * 0.3;
          ctx.fillStyle = i % 3 === 0 ? tint : '#8fc19a';
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(time + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 4, 2, 0, 0, 6.283); ctx.fill();
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      } else if (p === 'sand') {
        for (i = 0; i < 34; i++) {
          x = (hash(i * 149) * (SC.VIEW_W + 120) + time * (70 + (i % 6) * 22) - cam.x * 0.45) % (SC.VIEW_W + 120);
          if (x < -60) x += SC.VIEW_W + 120;
          y = 240 + (hash(i * 151) * 300 + Math.sin(time * 0.5 + i) * 14) % 300;
          ctx.globalAlpha = 0.12 + hash(i * 157) * 0.22;
          ctx.fillStyle = tint;
          ctx.fillRect(x, y, 2, 1);
        }
        ctx.globalAlpha = 1;
      } else if (p === 'void') {
        for (i = 0; i < 22; i++) {
          x = (hash(i * 163) * SC.VIEW_W + Math.sin(time * 0.35 + i) * 48 - cam.x * 0.14) % SC.VIEW_W;
          if (x < 0) x += SC.VIEW_W;
          y = (hash(i * 167) * SC.VIEW_H + time * (8 + (i % 4) * 5)) % SC.VIEW_H;
          ctx.globalAlpha = 0.10 + hash(i * 173) * 0.22;
          ctx.strokeStyle = tint;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(x, y, 2 + hash(i * 179) * 3, 0, 6.283); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        // Dust, spores and generic motes.
        for (i = 0; i < 34; i++) {
          x = (hash(i * 181) * (SC.VIEW_W + 80) + Math.sin(time * 0.4 + i) * 26 - cam.x * 0.14) % (SC.VIEW_W + 80);
          if (x < -40) x += SC.VIEW_W + 80;
          y = (hash(i * 191) * SC.VIEW_H + Math.sin(time * 0.7 + i * 1.3) * 16) % SC.VIEW_H;
          ctx.globalAlpha = 0.10 + hash(i * 193) * 0.24;
          ctx.fillStyle = i % 4 === 0 ? '#e0b661' : tint;
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }
  };

  SC.Weather = Weather;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
