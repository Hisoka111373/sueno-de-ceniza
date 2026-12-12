(function (SC) {
  'use strict';

  SC.VERSION = '0.12';
  SC.TILE = 24;
  SC.VIEW_W = 960;
  SC.VIEW_H = 540;

  SC.PAL = {
    ink: '#070a10',
    night: '#0d121b',
    stone: '#252b36',
    stoneLight: '#3b4454',
    bone: '#d8d2c0',
    ash: '#9aa1ad',
    pale: '#7ad6d0',
    cyan: '#58c7d6',
    gold: '#e0b661',
    red: '#d15b63',
    violet: '#8b6fc4',
    moss: '#6f9b78',
    shadow: '#141821'
  };

  SC.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  SC.lerp = function (a, b, t) { return a + (b - a) * t; };
  SC.approach = function (v, target, step) {
    if (v < target) return Math.min(v + step, target);
    if (v > target) return Math.max(v - step, target);
    return v;
  };
  SC.sign = function (v) { return v < 0 ? -1 : v > 0 ? 1 : 0; };
  SC.rand = function (a, b) {
    if (b === undefined) { b = a; a = 0; }
    return a + Math.random() * (b - a);
  };
  SC.randInt = function (a, b) { return Math.floor(SC.rand(a, b + 1)); };
  SC.choice = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  SC.chance = function (p) { return Math.random() < p; };

  SC.overlap = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };
  SC.pointIn = function (px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  };
  SC.dist = function (ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  };
  SC.aabb = function (x, y, w, h) { return { x: x, y: y, w: w, h: h }; };

  SC.formatTime = function (seconds) {
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };

  SC.shade = function (hex, alpha) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  };

  SC.mix = function (a, b, t) {
    function parse(c) {
      var h = c.replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var A = parse(a), B = parse(b);
    var r = Math.round(SC.lerp(A[0], B[0], t));
    var g = Math.round(SC.lerp(A[1], B[1], t));
    var bl = Math.round(SC.lerp(A[2], B[2], t));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  };

  SC.ROOM_W = 48;
  SC.ROOM_H = 24;

  SC.deepCopy = function (o) { return JSON.parse(JSON.stringify(o)); };
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
