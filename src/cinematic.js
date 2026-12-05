(function (SC) {
  'use strict';

  // In-engine cutscenes. Everything is Canvas + WebAudio, so the build keeps
  // its zero-assets promise while still giving the game title cards, zone
  // reveals and boss introductions.
  var FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

  var ELEMENT_GLYPH = {
    fire: function (ctx, t) {
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(13, -2, 6, 10);
      ctx.quadraticCurveTo(2, 17, -3, 12);
      ctx.quadraticCurveTo(-12, 2, -4, -8);
      ctx.quadraticCurveTo(-2, -14, 0, -18);
      ctx.closePath(); ctx.fill();
    },
    water: function (ctx, t) {
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(15, 2, 0, 15);
      ctx.quadraticCurveTo(-15, 2, 0, -18);
      ctx.closePath(); ctx.fill();
    },
    earth: function (ctx, t) {
      ctx.beginPath();
      ctx.moveTo(-16, 12); ctx.lineTo(0, -16); ctx.lineTo(16, 12);
      ctx.lineTo(1, 5); ctx.closePath(); ctx.fill();
    },
    air: function (ctx, t) {
      ctx.lineWidth = 3;
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, -10 + i * 10, 12 - i * 2, 0.4, 5.4);
        ctx.stroke();
      }
    },
    void: function (ctx, t) {
      for (var r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.arc(0, 0, 5 + r * 5, t * (1 + r * 0.3), Math.PI * 1.4 + t * (1 + r * 0.3));
        ctx.stroke();
      }
    }
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function text(ctx, str, x, y, size, color, align, bold) {
    ctx.font = (bold ? 'bold ' : '') + size + 'px ' + FONT;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 8;
    ctx.fillText(str, x, y);
    ctx.shadowBlur = 0;
  }

  function wrap(ctx, str, x, y, maxW, size, color, lineH) {
    ctx.font = 'bold ' + size + 'px ' + FONT;
    var words = str.split(' ');
    var line = '';
    var lines = [];
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    for (var l = 0; l < lines.length; l++) {
      text(ctx, lines[l], x, y + l * lineH, size, color, 'center', true);
    }
    return lines.length;
  }

  var Cinematic = {
    disabled: false,
    cine: null,

    play: function (game, type, data) {
      if (this.disabled || !game || game.mode !== 'play') return null;
      var durations = { intro: 7.4, zone: 3.6, boss: 4.4 };
      var dur = durations[type] || 3;
      var old = this.cine;
      if (old && old.type === 'intro') dur = Math.max(1, dur - old.t);
      var c = {
        type: type,
        t: 0,
        dur: dur,
        data: data || {},
        skippable: true,
        seed: Math.random() * 100
      };
      this.cine = c;
      game.cine = c;
      game.shake(type === 'boss' ? 7 : 2);
      if (type === 'boss') game.audio.play('roar');
      else if (type === 'intro') game.audio.play('wind');
      else game.audio.play('chime');
      return c;
    },

    update: function (dt, game) {
      var c = this.cine || (game && game.cine);
      if (!c) return;
      this.cine = c;
      if (game) game.cine = c;
      c.t += dt;
      var d = c.data || {};
      if (c.type === 'intro' && game && Math.random() < 0.45) {
        game.burst(SC.rand(80, SC.VIEW_W - 80), SC.VIEW_H - 20, Math.random() < 0.5 ? '#e0a35b' : '#e8e2d0', 1, SC.rand(18, 46));
      }
      if (c.type === 'boss' && game && c.t < 0.7 && Math.random() < 0.4) {
        game.burst(SC.rand(120, SC.VIEW_W - 120), SC.rand(140, SC.VIEW_H - 120), d.element === 'fire' ? '#ff9d5a' : '#c96a70', 2, 120);
      }
      if (game && c.t >= c.dur) this.finish(game);
    },

    skip: function (game) {
      if (!this.cine) return;
      this.finish(game);
      if (game) game.audio.play('menu');
    },

    finish: function (game) {
      this.cine = null;
      if (game) game.cine = null;
    },

    blocking: function (game) {
      return !!(this.cine && game && game.cine);
    },

    draw: function (ctx, game) {
      var c = (game && game.cine) || this.cine;
      if (!c) return;
      var t = c.t, dur = c.dur, d = c.data || {};
      var aIn = clamp(t / 0.45, 0, 1);
      var aOut = clamp((dur - t) / 0.55, 0, 1);
      var alpha = Math.min(aIn, aOut);
      var cx = SC.VIEW_W / 2;
      var cy = SC.VIEW_H / 2;

      ctx.save();
      // Letterbox that slides in with the card.
      ctx.fillStyle = 'rgba(4,6,10,0.94)';
      ctx.fillRect(0, 0, SC.VIEW_W, 54 * alpha);
      ctx.fillRect(0, SC.VIEW_H - 54 * alpha, SC.VIEW_W, 54 * alpha);
      ctx.strokeStyle = 'rgba(224,182,97,' + (0.16 * alpha) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 54 * alpha); ctx.lineTo(SC.VIEW_W, 54 * alpha); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, SC.VIEW_H - 54 * alpha); ctx.lineTo(SC.VIEW_W, SC.VIEW_H - 54 * alpha); ctx.stroke();

      if (c.type === 'intro') {
        var g = ctx.createRadialGradient(cx, cy - 20, 20, cx, cy - 20, 340);
        g.addColorStop(0, 'rgba(224,182,97,' + (0.16 * alpha) + ')');
        g.addColorStop(0.6, 'rgba(40,54,74,' + (0.24 * alpha) + ')');
        g.addColorStop(1, 'rgba(2,4,8,' + (0.78 * alpha) + ')');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
        var pulse = 1 + Math.sin(t * 2.4) * 0.05;
        ctx.save();
        ctx.translate(cx, cy - 74);
        ctx.scale(pulse, pulse);
        ctx.strokeStyle = 'rgba(224,182,97,' + (0.5 * alpha) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 40, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.283); ctx.stroke();
        ctx.rotate(t * 0.6);
        ctx.fillStyle = 'rgba(224,182,97,' + (0.6 * alpha) + ')';
        for (var i = 0; i < 8; i++) {
          var ang = (i / 8) * Math.PI * 2;
          ctx.fillRect(Math.cos(ang) * 32 - 2, Math.sin(ang) * 32 - 2, 4, 4);
        }
        ctx.restore();
        text(ctx, 'SUEÑO DE CENIZA', cx, cy + 2, 46, 'rgba(240,232,214,' + alpha + ')', 'center', true);
        text(ctx, 'ACTO III · LA CENIZA QUE DESPIERTA', cx, cy + 44, 13, 'rgba(224,182,97,' + (0.9 * alpha) + ')');
        if (t > 1.4) {
          var q = clamp((t - 1.4) / 1.2, 0, 1);
          text(ctx, 'El reino duerme bajo un cielo que ya no recuerda su nombre.', cx, cy + 98, 14,
            'rgba(230,225,212,' + (0.72 * alpha * q) + ')');
        }
        if (t > 3.2) {
          var q2 = clamp((t - 3.2) / 1.4, 0, 1);
          text(ctx, 'Despierta. El templo aún guarda una puerta.', cx, cy + 128, 13,
            'rgba(154,217,196,' + (0.7 * alpha * q2) + ')');
        }
      } else if (c.type === 'zone') {
        var el = d.element || 'void';
        var color = (SC.Weather && SC.Weather.elementColors[el]) || '#e0b661';
        ctx.fillStyle = 'rgba(3,5,9,' + (0.42 * alpha) + ')';
        ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
        var sweep = clamp(t / 1.1, 0, 1);
        ctx.strokeStyle = SC.shade(color, 0.45 * alpha);
        ctx.lineWidth = 1;
        for (var s = 0; s < 5; s++) {
          var sy = cy - 80 + s * 40;
          ctx.beginPath();
          ctx.moveTo(cx - 300 * sweep, sy);
          ctx.lineTo(cx + 300 * sweep, sy);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(cx, cy - 52);
        ctx.strokeStyle = SC.shade(color, 0.8 * alpha);
        ctx.fillStyle = SC.shade(color, 0.55 * alpha);
        ctx.lineWidth = 2;
        if (ELEMENT_GLYPH[el]) ELEMENT_GLYPH[el](ctx, t);
        ctx.restore();
        text(ctx, (d.name || 'CÁMARA').toUpperCase(), cx, cy + 4, 30, 'rgba(240,236,224,' + alpha + ')', 'center', true);
        if (SC.Weather && d.zone) {
          var label = SC.Weather.label({ zone: d.zone, element: el, climate: d.climate });
          text(ctx, label, cx, cy + 40, 12, SC.shade(color, 0.9 * alpha));
          text(ctx, (SC.Weather.elementNames[el] || 'VACÍO') + ' · ' + (d.element ? 'CÁMARA ELEMENTAL' : 'ZONA'), cx, cy + 60, 10, 'rgba(200,196,184,' + (0.6 * alpha) + ')');
        }
      } else if (c.type === 'boss') {
        var bel = d.element || 'void';
        var bcolor = (SC.Weather && SC.Weather.elementColors[bel]) || '#c96a70';
        var bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 380);
        bg.addColorStop(0, 'rgba(70,20,22,' + (0.42 * alpha) + ')');
        bg.addColorStop(1, 'rgba(3,3,6,' + (0.72 * alpha) + ')');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, SC.VIEW_W, SC.VIEW_H);
        // Jagged element slashes.
        ctx.strokeStyle = SC.shade(bcolor, 0.35 * alpha);
        ctx.lineWidth = 2;
        for (var j = 0; j < 7; j++) {
          var jx = cx - 300 + j * 100 + Math.sin(t * 3 + j) * 12;
          ctx.beginPath(); ctx.moveTo(jx, cy - 150); ctx.lineTo(jx + 26, cy + 110); ctx.stroke();
        }
        var slam = clamp((t - 0.15) / 0.5, 0, 1);
        ctx.save();
        ctx.translate(cx, cy - 36);
        ctx.globalAlpha = alpha * slam;
        ctx.strokeStyle = bcolor;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 34 + (1 - slam) * 60, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, 6.283); ctx.stroke();
        ctx.fillStyle = bcolor;
        ctx.beginPath(); ctx.arc(0, 0, 7 + Math.sin(t * 6) * 2, 0, 6.283); ctx.fill();
        ctx.restore();
        var name = (d.name || 'GUARDIÁN').toUpperCase();
        var lines = wrap(ctx, name, cx, cy + 14, 700, 30, 'rgba(255,238,224,' + alpha + ')', 34);
        text(ctx, 'GUARDIÁN · CÁMARA SELLADA', cx, cy + 22 + lines * 34, 11,
          'rgba(255,141,129,' + (0.8 * alpha) + ')');
        text(ctx, (SC.Weather.elementNames[bel] || 'VACÍO') + ' · SIN PIEDAD', cx, cy + 42 + lines * 34, 10,
          'rgba(210,200,190,' + (0.58 * alpha) + ')');
      }

      // Skip hint.
      if (alpha > 0.4) {
        text(ctx, 'E / ESPACIO · OMITIR', SC.VIEW_W - 26, SC.VIEW_H - 26, 9,
          'rgba(200,196,184,' + (0.42 * alpha) + ')', 'right');
      }
      ctx.restore();
    }
  };

  SC.Cinematic = Cinematic;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
