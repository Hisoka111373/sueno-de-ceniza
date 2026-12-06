(function (SC) {
  'use strict';

  var KEYS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    Space: 'jump', KeyZ: 'jump',
    KeyJ: 'attack', KeyX: 'attack',
    KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash',
    KeyL: 'spell', KeyC: 'spell',
    KeyH: 'heal', KeyV: 'heal',
    KeyE: 'interact', Enter: 'interact',
    KeyM: 'map', Escape: 'pause', KeyP: 'pause',
    KeyQ: 'weapon', KeyR: 'erase', KeyO: 'sound',
    KeyF: 'parry', KeyT: 'spellcycle', KeyU: 'fullscreen', KeyB: 'mask'
  };

  var INPUT = {
    down: {}, pressed: {}, released: {}, rawDown: {}, latch: {},
    gamepadPrev: {}, anyPressed: false,
    init: function () { return INPUT; },
    update: function () {
      INPUT.pressed = {};
      INPUT.released = {};
      INPUT.anyPressed = false;
      var gp = null;
      if (typeof navigator !== 'undefined' && navigator.getGamepads) {
        var pads = navigator.getGamepads();
        for (var i = 0; i < pads.length; i++) { if (pads[i]) { gp = pads[i]; break; } }
      }
      var padState = {};
      if (gp) {
        var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        padState.left = ax < -0.35 || gp.buttons[14] && gp.buttons[14].pressed;
        padState.right = ax > 0.35 || gp.buttons[15] && gp.buttons[15].pressed;
        padState.up = ay < -0.45 || gp.buttons[12] && gp.buttons[12].pressed;
        padState.down = ay > 0.45 || gp.buttons[13] && gp.buttons[13].pressed;
        padState.jump = gp.buttons[0] && gp.buttons[0].pressed;
        padState.dash = gp.buttons[1] && gp.buttons[1].pressed;
        padState.attack = gp.buttons[2] && gp.buttons[2].pressed;
        padState.spell = gp.buttons[3] && gp.buttons[3].pressed;
        padState.heal = gp.buttons[5] && gp.buttons[5].pressed;
        padState.interact = gp.buttons[4] && gp.buttons[4].pressed;
        padState.pause = gp.buttons[9] && gp.buttons[9].pressed;
        padState.map = gp.buttons[8] && gp.buttons[8].pressed;
        padState.weapon = gp.buttons[6] && gp.buttons[6].pressed;
        padState.parry = gp.buttons[7] && gp.buttons[7].pressed;
        padState.spellcycle = gp.buttons[11] && gp.buttons[11].pressed;
        padState.mask = gp.buttons[10] && gp.buttons[10].pressed;
      }
      var names = ['left', 'right', 'up', 'down', 'jump', 'attack', 'dash', 'spell', 'heal', 'interact', 'map', 'pause', 'sound', 'fullscreen', 'weapon', 'erase', 'parry', 'spellcycle', 'mask'];
      for (var n = 0; n < names.length; n++) {
        var name = names[n];
        var keyboard = !!INPUT.rawDown[name] || !!INPUT.latch[name];
        var gamepad = !!padState[name];
        var now = keyboard || gamepad;
        var prev = !!INPUT.down[name];
        if (now && !prev) { INPUT.pressed[name] = true; INPUT.anyPressed = true; }
        if (!now && prev) INPUT.released[name] = true;
        INPUT.down[name] = now;
      }
      INPUT.gamepadPrev = padState;
      INPUT.latch = {};   // una pulsación muy corta cuenta aunque termine entre dos cuadros
    },
    isDown: function (name) { return !!INPUT.down[name]; },
    justPressed: function (name) { return !!INPUT.pressed[name]; },
    justReleased: function (name) { return !!INPUT.released[name]; },
    clear: function () {
      INPUT.down = {}; INPUT.pressed = {}; INPUT.released = {}; INPUT.rawDown = {};
    }
  };

  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('keydown', function (e) {
      var name = KEYS[e.code];
      if (name) {
        INPUT.rawDown[name] = true; INPUT.latch[name] = true;
        e.preventDefault();
      }
      if (e.code === 'Backspace') e.preventDefault();
    });
    window.addEventListener('keyup', function (e) {
      var name = KEYS[e.code];
      if (name) { INPUT.rawDown[name] = false; e.preventDefault(); }
    });
    window.addEventListener('blur', function () { INPUT.clear(); });
  }

  // Con teclado se ocultan los botones táctiles; al tocar la pantalla vuelven.
  function bindDeviceHint() {
    if (typeof document === 'undefined' || !document.body || !document.body.classList || !window.addEventListener) return;
    window.addEventListener('keydown', function () { document.body.classList.add('keyboard'); });
    window.addEventListener('touchstart', function () { document.body.classList.remove('keyboard'); });
  }

  function bindTouch() {
    bindDeviceHint();
    if (typeof document === 'undefined' || !document.getElementById || !document.querySelectorAll) return;
    var root = document.getElementById('touch');
    if (!root) return;
    if (document.body && document.body.classList) document.body.classList.add('touch');
    var nodes = root.querySelectorAll('[data-action]');
    for (var i = 0; i < nodes.length; i++) {
      (function (node) {
        var action = node.getAttribute('data-action');
        if (!action) return;
        function set(on) {
          INPUT.rawDown[action] = on;
          if (on) INPUT.latch[action] = true;
          if (node.classList) node.classList.toggle('active', on);
        }
        node.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          if (node.setPointerCapture) { try { node.setPointerCapture(e.pointerId); } catch (err) { /* ignorar */ } }
          set(true);
        });
        var ends = ['pointerup', 'pointercancel', 'lostpointercapture'];
        for (var j = 0; j < ends.length; j++) {
          node.addEventListener(ends[j], function (e) { e.preventDefault(); set(false); });
        }
      })(nodes[i]);
    }
  }

  bindTouch();

  SC.Input = INPUT;
})(typeof window !== 'undefined' ? (window.SC = window.SC || {}) : (global.SC = global.SC || {}));
