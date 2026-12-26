/* @ds-bundle: {"format":4,"namespace":"Purrimer","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Icon"},{"name":"ActionList"},{"name":"ActionMenu"},{"name":"UnderlineNav"},{"name":"SegmentedControl"},{"name":"Tabs"},{"name":"TextField"},{"name":"Textarea"},{"name":"Select"},{"name":"Checkbox"},{"name":"Radio"},{"name":"Toggle"},{"name":"Label"},{"name":"Chip"},{"name":"CounterLabel"},{"name":"StateLabel"},{"name":"Banner"},{"name":"Timeline"},{"name":"Avatar"},{"name":"AvatarStack"},{"name":"Card"},{"name":"Dialog"},{"name":"Motion"},{"name":"MotionScope"},{"name":"Presence"},{"name":"Stagger"},{"name":"Swap"},{"name":"Collapse"},{"name":"Spinner"},{"name":"LoadingDots"},{"name":"Skeleton"},{"name":"ProgressBar"},{"name":"CountUp"},{"name":"Typewriter"},{"name":"TextReveal"},{"name":"Burst"},{"name":"CodeEditor"},{"name":"SpinBox"},{"name":"DateTimeEdit"},{"name":"Slider"},{"name":"Dial"},{"name":"ScrollBar"},{"name":"KeySequenceEdit"},{"name":"ComboBox"},{"name":"FontComboBox"},{"name":"CalendarWidget"},{"name":"LCDNumber"},{"name":"ToolButton"},{"name":"CommandLinkButton"},{"name":"DialogButtonBox"},{"name":"Menu"},{"name":"MenuBar"},{"name":"ToolBar"},{"name":"StatusBar"},{"name":"SizeGrip"},{"name":"DockWidget"},{"name":"MainWindow"},{"name":"MdiArea"},{"name":"Frame"},{"name":"GroupBox"},{"name":"ToolBox"},{"name":"StackedWidget"},{"name":"ScrollArea"},{"name":"Splitter"},{"name":"TabBar"},{"name":"ListView"},{"name":"TreeView"},{"name":"TableView"},{"name":"ColumnView"},{"name":"UndoView"},{"name":"ToolTip"},{"name":"RubberBand"},{"name":"MessageBox"},{"name":"InputDialog"},{"name":"ProgressDialog"},{"name":"ErrorMessage"},{"name":"ColorDialog"},{"name":"FontDialog"},{"name":"FileDialog"},{"name":"Wizard"},{"name":"SplashScreen"},{"name":"MobileFrame"},{"name":"MobileScreen"},{"name":"AppBar"},{"name":"BottomNav"},{"name":"BottomSheet"},{"name":"Snackbar"},{"name":"ListSection"},{"name":"ListItem"},{"name":"FAB"},{"name":"HoldMenu"},{"name":"SearchBar"},{"name":"ChipGroup"},{"name":"Widget"},{"name":"StatWidget"},{"name":"ListWidget"},{"name":"ProgressWidget"},{"name":"ActionsWidget"},{"name":"MobileNavigator"},{"name":"WheelPicker"},{"name":"KeyboardFooter"},{"name":"AlertSheet"},{"name":"ActionSheet"},{"name":"InfoButton"},{"name":"ReorderList"},{"name":"Carousel"},{"name":"ImageViewer"}]} */
// Sound. Every cue is synthesised with Web Audio, so there are no files to load.
// The theme pair picks the voices, data-motion picks the reading, and data-sound="off" mutes a region.
(function () {
  "use strict";
  var React = window.React;

  var E4 = 329.63, A4 = 440, D5 = 587.33, E5 = 659.26, Fs5 = 739.99, A5 = 880,
    B5 = 987.77, D6 = 1174.66, E6 = 1318.51, Fs6 = 1479.98, A6 = 1760;
  var SCALE = [D5, E5, Fs5, A5, B5, D6, E6, Fs6];

  // The voice for each cue. A cue missing from a pair is silent there on purpose.
  var VOICE = {
    ink: {
      check: "hush", uncheck: "hush", segment: "hush", detent: "hush", end: "hush", armed: "hush", hold: "hush", pickup: "hush",
      success: "hush", error: "hush", warning: "hush", notify: "hush", type: "paper"
    },
    colour: {
      "toggle-on": "felt", "toggle-off": "felt", check: "felt", uncheck: "felt", segment: "felt",
      detent: "paper", end: "paper", armed: "paper", hold: "felt",
      pickup: "felt", drop: "felt", commit: "felt", copy: "paper", remove: "felt", undo: "felt", land: "felt",
      success: "felt", celebrate: "felt", error: "felt", warning: "felt", notify: "felt", type: "paper"
    }
  };
  // Blanc and Noir play 7dB under Latte and Mocha.
  var PAIR_LEVEL = { ink: Math.pow(10, -7 / 20), colour: 1 };

  // Measured so every cue sits at its own loudness whichever voice plays it. A pair is [sleepy, playful].
  var GAIN = {
    hush: {
      check: 0.507, uncheck: 0.64275, segment: 0.40875, detent: 0.677, end: 0.50895, armed: 1.073, hold: 1.203, pickup: 1.073,
      success: 0.534, error: 0.448, warning: 0.313, notify: 0.352
    },
    felt: {
      "toggle-on": [0.236, 0.258], "toggle-off": [0.277, 0.352], check: [0.245, 0.273], uncheck: [0.312, 0.368], segment: [0.276, 0.321],
      hold: [0.374, 0.437], pickup: [0.288, 0.332], drop: [0.348, 0.347], commit: [0.616, 0.736], remove: [0.269, 0.356], undo: [0.303, 0.404],
      land: [0.199, 0.213], success: [0.33, 0.308], celebrate: [0.392, 0.307], error: 0.271, warning: 0.352, notify: 0.264
    },
    paper: { detent: 1.068, end: 0.794, armed: [0.92, 0.929], copy: [1.378, 1.374], type: 0.438 }
  };

  // These read the same in both motion kinds: a problem or an interruption is never playful.
  var CALM = { error: true, warning: true, notify: true };
  var OUTCOME = { success: true, celebrate: true, error: true, warning: true, notify: true };

  var REPEAT_GAP = 26;
  var OUTCOME_GAP = 400;
  var LAND_AFTER_OUTCOME = 1500;
  var RESUME_LIMIT = 250;

  function envelope(ctx, t, attack, decay, level) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  }

  function tone(S, f0, f1, t, attack, decay, level) {
    var o = S.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + attack + decay * 0.5);
    o.connect(envelope(S.ctx, t, attack, decay, level)).connect(S.bus);
    o.start(t);
    o.stop(t + attack + decay + 0.03);
  }

  function hiss(S, type, f0, f1, q, t, attack, decay, level) {
    var n = S.ctx.createBufferSource();
    var f = S.ctx.createBiquadFilter();
    n.buffer = S.kit.noise;
    n.loop = true;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + attack + decay);
    n.connect(f).connect(envelope(S.ctx, t, attack, decay, level)).connect(S.bus);
    n.start(t, (t * 0.37) % 1.5);
    n.stop(t + attack + decay + 0.03);
  }

  // Each voice answers the same gestures: note is a pitched hit, tick a contact, air a movement, thud a landing.
  var VOICES = {
    // Blanc and Noir. No room, no melody, and one tick shared by every threshold.
    hush: {
      room: 0,
      note: function (S, f, t, v, o) {
        var d = (o.len || 1) * 0.15;
        tone(S, f, f, t, 0.014, d, v);
        tone(S, f * 2, f * 2, t, 0.01, d * 0.4, v * (o.dull ? 0.3 : 0.06));
      },
      tick: function (S, f, t, v, o) {
        // pitch is how much of the note shows through: none for a plain tick, more where position matters.
        hiss(S, "bandpass", f * 1.8, f * 1.36, 1.3, t, 0.004, 0.014, v * (o.pitch ? 0.9 : 1.4));
        tone(S, f, f * (o.pitch ? 0.99 : 0.94), t, 0.004, o.pitch ? 0.034 : 0.014, v * (o.pitch || 0.35));
      },
      thud: function (S, t, v) {
        hiss(S, "bandpass", 620, 440, 1, t, 0.005, 0.03, v * 1.3);
        tone(S, 440, 392, t, 0.005, 0.04, v * 0.5);
      }
    },
    // Latte and Mocha. A soft mallet on felted keys, for anything with meaning.
    felt: {
      room: 0.16,
      note: function (S, f, t, v, o) {
        var a = S.playful ? 0.003 : 0.009;
        var d = (o.len || 1) * (S.playful ? 0.24 : 0.32);
        var to = o.to || f;
        tone(S, f, to, t, a, d, v);
        tone(S, f * 2, to * 2, t, a, d * 0.4, v * (o.dull ? 0.55 : S.playful ? 0.26 : 0.14));
        if (o.dull) tone(S, f * 3, to * 3, t, a, d * 0.4, v * 0.3);
        else tone(S, f * 4.02, to * 4.02, t, a, d * 0.12, v * (S.playful ? 0.07 : 0.03));
        hiss(S, "bandpass", 950, 700, 0.9, t, 0.002, 0.018, v * 0.22);
      },
      tick: function (S, f, t, v) {
        tone(S, f, f * 0.86, t, 0.0015, 0.034, v);
        hiss(S, "bandpass", 1500, 1100, 1, t, 0.001, 0.01, v * 0.4);
      },
      air: function (S, t, dur, v) { hiss(S, "bandpass", 480, 1300, 1.1, t, dur * 0.4, dur * 0.6, v); },
      thud: function (S, t, v) {
        tone(S, 430, 312, t, 0.003, 0.11, v);
        tone(S, 860, 640, t, 0.002, 0.06, v * 0.5);
        hiss(S, "lowpass", 900, 400, 0.7, t, 0.002, 0.04, v * 0.5);
      }
    },
    // Pencil ticks, for the small mechanical moments and for typing.
    paper: {
      room: 0.03,
      tick: function (S, f, t, v) {
        hiss(S, "bandpass", f * 3.4, f * 2.6, 2.4, t, 0.0008, 0.009, v * 1.6);
        hiss(S, "bandpass", f * 3, f * 3, 1.2, t + 0.011, 0.001, 0.007, v * 0.5);
      },
      thud: function (S, t, v) {
        hiss(S, "lowpass", 1500, 420, 0.8, t, 0.002, 0.06, v * 1.4);
        hiss(S, "bandpass", 2400, 1500, 1, t + 0.018, 0.002, 0.03, v * 0.35);
      }
    }
  };

  function hushTick(V, t) { V.tick(D5, t, 0.5); }
  function hushLook(V, t) { V.note(A5, t, 0.5, { len: 1.1 }); }

  var HUSH_SCORE = {
    check: function (V, t) { V.tick(A5, t, 0.5, { pitch: 0.6 }); },
    uncheck: function (V, t) { V.tick(E5, t, 0.5, { pitch: 0.45 }); },
    segment: function (V, t, step) { V.tick(SCALE[Math.min(step, 7)], t, 0.5, { pitch: 0.8 }); },
    detent: hushTick,
    armed: hushTick,
    hold: hushTick,
    pickup: hushTick,
    end: function (V, t) { V.thud(t, 0.6); },
    success: function (V, t) { V.note(D5, t, 0.5, { len: 1.2 }); },
    warning: hushLook,
    notify: hushLook,
    error: function (V, t) {
      V.note(A4, t, 0.5, { len: 0.5, dull: true });
      V.note(A4, t + 0.12, 0.45, { len: 0.6, dull: true });
    }
  };

  // Everything pitched sits on D major pentatonic, so cues that overlap still agree.
  var SCORE = {
    "toggle-on": function (V, t) {
      V.note(E5, t, 0.5, { len: 0.35 });
      V.note(V.playful ? B5 : A5, t + (V.playful ? 0.05 : 0.065), 0.6, { len: V.playful ? 0.5 : 0.4 });
    },
    "toggle-off": function (V, t) {
      V.note(A5, t, 0.5, { len: 0.3 });
      V.note(E5, t + (V.playful ? 0.05 : 0.065), 0.5, { len: 0.35 });
    },
    check: function (V, t) {
      V.tick(E5, t, 0.5);
      V.note(V.playful ? D6 : A5, t + 0.018, 0.5, { len: 0.35 });
    },
    uncheck: function (V, t) {
      V.tick(E5, t, 0.5);
      V.note(D5, t + 0.012, 0.3, { len: 0.25, dull: true });
    },
    segment: function (V, t, step) { V.note(SCALE[Math.min(step, 7)], t, 0.5, { len: V.playful ? 0.35 : 0.28 }); },
    detent: function (V, t, step) { V.tick(D5 * Math.pow(2, Math.min(step, 20) / 36), t, 0.5); },
    end: function (V, t) {
      V.thud(t, 0.6);
      V.tick(D5, t, 0.3);
    },
    armed: function (V, t) {
      V.tick(A5, t, 0.6);
      V.tick(V.playful ? D6 : A5, t + 0.03, 0.5);
    },
    hold: function (V, t) {
      V.air(t, 0.13, 0.3);
      V.note(A4, t + 0.02, 0.4, { to: V.playful ? A5 : E5, len: 0.6 });
    },
    pickup: function (V, t) {
      V.tick(D5, t, 0.5);
      V.note(D5, t + 0.01, 0.4, { to: V.playful ? A5 : Fs5, len: 0.45 });
    },
    drop: function (V, t) {
      V.thud(t, 0.7);
      if (V.playful) V.thud(t + 0.1, 0.25);
    },
    commit: function (V, t) { V.air(t, V.playful ? 0.13 : 0.2, 0.6); },
    copy: function (V, t) {
      V.tick(Fs5, t, 0.5);
      V.tick(Fs5, t + (V.playful ? 0.05 : 0.07), 0.5);
    },
    remove: function (V, t) { V.note(D5, t, 0.5, { to: A4, len: V.playful ? 0.4 : 0.5 }); },
    undo: function (V, t) { V.note(A4, t, 0.5, { to: D5, len: V.playful ? 0.4 : 0.5 }); },
    land: function (V, t) { V.note(D6, t, 0.45, { len: V.playful ? 0.6 : 0.45 }); },
    success: function (V, t) {
      if (V.playful) {
        V.note(D5, t, 0.5, { len: 0.8 });
        V.note(Fs5, t + 0.08, 0.5, { len: 0.8 });
        V.note(A5, t + 0.16, 0.6, { len: 1.4 });
      } else {
        V.note(D5, t, 0.5, { len: 1 });
        V.note(A5, t + 0.14, 0.5, { len: 1.3 });
      }
    },
    celebrate: function (V, t) {
      if (V.playful) {
        [D5, Fs5, A5, B5, D6].forEach(function (f, i) { V.note(f, t + i * 0.055, 0.45 + i * 0.03, { len: 0.8 + i * 0.12 }); });
        [A6, Fs6, E6, D6, B5, A5, Fs5].forEach(function (f, i) { V.tick(f / 1.5, t + 0.34 + i * 0.055 + (i % 2) * 0.014, 0.3 - i * 0.03); });
      } else {
        V.air(t, 0.5, 0.16);
        V.note(D5, t + 0.05, 0.4, { len: 1.5 });
        V.note(A5, t + 0.25, 0.4, { len: 1.5 });
        V.note(D6, t + 0.45, 0.35, { len: 1.6 });
      }
    },
    error: function (V, t) {
      V.note(A4, t, 0.6, { len: 0.45, dull: true });
      V.note(E4, t + 0.12, 0.65, { len: 0.7, dull: true });
    },
    warning: function (V, t) {
      V.note(E5, t, 0.5, { to: Fs5, len: 0.6 });
      V.note(E5, t + 0.17, 0.35, { to: Fs5, len: 0.6 });
    },
    notify: function (V, t) {
      V.note(A5, t, 0.45, { len: 0.8 });
      V.note(D6, t + 0.13, 0.5, { len: 1.1 });
    }
  };

  var KEY_LETTER = 0, KEY_SPACE = 1, KEY_DELETE = 2, KEY_RETURN = 3;

  // Writing, not a keyboard. hue comes from the character, so each letter keeps its own stroke; r is fresh every time, like a hand.
  function writeKey(S, t, key, hue, r) {
    if (key === KEY_SPACE) {
      hiss(S, "bandpass", 1300, 900, 0.8, t, 0.01, 0.034, 0.42);
    } else if (key === KEY_DELETE) {
      // An eraser: two short rubs, there and back.
      hiss(S, "bandpass", 850, 1250, 1, t, 0.009, 0.022, 0.6);
      hiss(S, "bandpass", 1250, 800, 1, t + 0.036, 0.009, 0.026, 0.5);
    } else if (key === KEY_RETURN) {
      // A full stop, then the hand sweeping back to the margin.
      hiss(S, "bandpass", 1500, 1000, 1.2, t, 0.002, 0.016, 0.9);
      tone(S, 520, 440, t, 0.002, 0.022, 0.22);
      hiss(S, "bandpass", 2300, 1100, 0.8, t + 0.03, 0.035, 0.075, 0.3);
    } else {
      var f = 1900 + hue * 1300 + r * 260;
      var d = 0.012 + ((hue * 7) % 1) * 0.014;
      hiss(S, "bandpass", f, f * (hue > 0.5 ? 1.22 : 0.8), 1.5, t, 0.003 + r * 0.002, d, 0.62);
      hiss(S, "bandpass", 760, 620, 1.4, t, 0.002, 0.009, 0.4);
      // Some letters take two strokes.
      if ((hue * 13) % 1 > 0.55) hiss(S, "bandpass", f * 0.86, f * 1.1, 1.5, t + d + 0.008, 0.003, d * 0.7, 0.34);
    }
  }

  var kits = new WeakMap();
  // One noise loop and one short room per context, from a fixed seed so every page sounds the same.
  function kitFor(ctx) {
    var kit = kits.get(ctx);
    if (kit) return kit;
    var rate = ctx.sampleRate;
    var seed = 7;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 1073741823.5 - 1;
    }
    var noise = ctx.createBuffer(1, rate * 2, rate);
    var data = noise.getChannelData(0);
    var i;
    for (i = 0; i < data.length; i++) data[i] = rand();
    var length = Math.floor(rate * 0.34);
    var room = ctx.createBuffer(2, length, rate);
    for (var c = 0; c < 2; c++) {
      var side = room.getChannelData(c);
      var low = 0;
      for (i = 0; i < length; i++) {
        low += 0.28 * (rand() - low);
        side[i] = i < rate * 0.006 ? 0 : low * Math.pow(1 - i / length, 3.2);
      }
    }
    kit = { noise: noise, room: room };
    kits.set(ctx, kit);
    return kit;
  }

  function gainFor(voice, cue, playful) {
    var g = GAIN[voice][cue];
    return typeof g === "number" ? g : g[playful ? 1 : 0];
  }

  // Schedules one cue on any audio context, an OfflineAudioContext included.
  function render(ctx, dest, pair, kind, cue, o) {
    var voice = VOICE[pair][cue];
    var V = VOICES[voice];
    var playful = kind === "playful" && !CALM[cue];
    var t = ctx.currentTime + 0.004;
    var bus = ctx.createGain();
    var nodes = [bus];
    var level = 1;
    var bend = 1;
    // Repeats vary a little in loudness and a few cents in pitch; more would leave the key.
    if (cue === "detent" && o.vary !== false) {
      level = 0.85 + Math.random() * 0.3;
      bend = Math.pow(2, (Math.random() * 12 - 6) / 1200);
    }
    bus.gain.value = gainFor(voice, cue, playful) * PAIR_LEVEL[pair] * level;
    bus.connect(dest);
    var S = { ctx: ctx, kit: kitFor(ctx), bus: bus, playful: playful };
    if (cue === "type") {
      writeKey(S, t, o.key || KEY_LETTER, o.hue == null ? 0.4 : o.hue, o.vary === false ? 0.5 : Math.random());
    } else {
      if (V.room) {
        var room = ctx.createConvolver();
        var wet = ctx.createGain();
        room.buffer = S.kit.room;
        wet.gain.value = V.room * (playful ? 0.8 : 1.4);
        bus.connect(room).connect(wet).connect(dest);
        nodes.push(room, wet);
      }
      (voice === "hush" ? HUSH_SCORE : SCORE)[cue]({
        playful: playful,
        note: function (f, at, v, n) { V.note(S, f * bend, at, v, { to: n.to && n.to * bend, len: n.len, dull: n.dull }); },
        tick: function (f, at, v, n) { V.tick(S, f * bend, at, v, n || {}); },
        air: function (at, dur, v) { V.air(S, at, dur, v); },
        thud: function (at, v) { V.thud(S, at, v); }
      }, t, o.step || 0);
    }
    return nodes;
  }

  var settings = { enabled: true, typing: false, volume: 0.8 };
  var listeners = [];
  var lastAt = {};
  var outcomeAt = -Infinity;
  var gesture = { el: null, at: -Infinity, typing: false };
  var live = null;

  // Browsers only allow audio after a gesture. Asking earlier would log a warning on every page load.
  function output() {
    if (live) return live;
    var active = navigator.userActivation;
    if (active && !active.hasBeenActive) return null;
    var Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    var ctx = new Context({ latencyHint: "interactive" });
    var master = ctx.createGain();
    var limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -4;
    limit.knee.value = 4;
    limit.ratio.value = 12;
    limit.attack.value = 0.002;
    limit.release.value = 0.1;
    master.connect(limit).connect(ctx.destination);
    live = { ctx: ctx, master: master };
    return live;
  }

  function closestAttr(el, name) {
    var host = el && el.closest ? el.closest("[" + name + "]") : null;
    return host ? host.getAttribute(name) : null;
  }

  function pairOf(theme) { return theme === "light" || theme === "dark" ? "colour" : "ink"; }

  // Whether a theme gives a cue a sound at all.
  function has(cue, theme) { return !!VOICE[pairOf(theme)][cue]; }

  function sourceOf(el) {
    if (el && el.isConnected) return el;
    return gesture.el && gesture.el.isConnected ? gesture.el : document.body || document.documentElement;
  }

  // seen marks a change people can already see happen, which Blanc and Noir leave silent.
  function play(cue, opts) {
    var o = opts || {};
    if (!settings.enabled || (cue === "type" && !settings.typing)) return false;
    var from = sourceOf(o.el);
    var theme = closestAttr(from, "data-theme");
    var pair = pairOf(theme);
    if (!has(cue, theme) || (o.seen && pair === "ink") || closestAttr(from, "data-sound") === "off") return false;
    var now = performance.now();
    if (now - (lastAt[cue] == null ? -Infinity : lastAt[cue]) < (OUTCOME[cue] ? OUTCOME_GAP : REPEAT_GAP)) return false;
    // A total that counts up to a success has already been announced.
    if (cue === "land" && now - outcomeAt < LAND_AFTER_OUTCOME) return false;
    var out = output();
    if (!out) return false;
    lastAt[cue] = now;
    if (OUTCOME[cue]) outcomeAt = now;
    var kind = closestAttr(from, "data-motion") === "playful" ? "playful" : "sleepy";
    function go() {
      out.master.gain.value = settings.volume * settings.volume * 1.6;
      var nodes = render(out.ctx, out.master, pair, kind, cue, o);
      setTimeout(function () { nodes.forEach(function (n) { n.disconnect(); }); }, 2600);
    }
    if (out.ctx.state === "running") {
      go();
      return true;
    }
    // A sleeping context wakes in a few milliseconds. If it takes longer the moment has passed, so the cue is dropped.
    out.ctx.resume().then(function () { if (performance.now() - now < RESUME_LIMIT) go(); }, function () {});
    return true;
  }

  function set(patch) {
    var next = Object.assign({}, settings, patch);
    next.volume = Math.min(1, Math.max(0, Number(next.volume) || 0));
    settings = next;
    listeners.slice().forEach(function (fn) { fn(); });
    return settings;
  }

  function get() { return settings; }

  function subscribe(fn) {
    listeners.push(fn);
    return function () { listeners = listeners.filter(function (x) { return x !== fn; }); };
  }

  // Spreads long ranges over the 20 pitches a detent can climb.
  function detentStep(v, min, max, step) {
    var n = (max - min) / step;
    var i = (v - min) / step;
    return n <= 20 ? Math.round(i) : Math.round(i / n * 20);
  }

  // One step on a slider or stepper: the end stop on arriving at an end, else a detent.
  function step(v, min, max, by, opts) {
    if (v === min || v === max) return play("end", opts);
    return play("detent", Object.assign({ step: detentStep(v, min, max, by) }, opts));
  }

  function hueOf(ch) { return ((ch || "e").toLowerCase().charCodeAt(0) * 0.618034) % 1; }

  if (typeof document !== "undefined" && !window.__purrimerSoundInput) {
    window.__purrimerSoundInput = true;
    var held = false;
    window.addEventListener("pointerdown", function (e) { gesture = { el: e.target, at: performance.now(), typing: false }; }, true);
    window.addEventListener("keydown", function (e) {
      held = e.repeat;
      gesture = { el: e.target, at: performance.now(), typing: false };
    }, true);
    // beforeinput also covers phone keyboards, which send no usable key names.
    window.addEventListener("beforeinput", function (e) {
      var el = e.target;
      var type = e.inputType || "";
      var ch = e.data ? e.data.slice(-1) : "";
      var letter = /^insert(Text|CompositionText)$/.test(type) && ch;
      var line = /^insert(LineBreak|Paragraph)$/.test(type);
      var erase = /^delete/.test(type);
      if (letter || erase) gesture.typing = true;
      if (held || !el.matches || !el.matches("textarea, input:not([type]), input[type=text], input[type=search]")) return;
      if (letter) play("type", { el: el, key: ch === " " ? KEY_SPACE : ch === "\n" ? KEY_RETURN : KEY_LETTER, hue: hueOf(ch) });
      else if (line) play("type", { el: el, key: KEY_RETURN });
      else if (erase && el.value) play("type", { el: el, key: KEY_DELETE });
    }, true);
  }

  function gestureWithin(ms) { return performance.now() - gesture.at < ms; }

  function useSound() {
    var s = React.useState(settings);
    React.useEffect(function () {
      s[1](settings);
      return subscribe(function () { s[1](settings); });
    }, []);
    return [s[0], set];
  }

  // Plays error when a field turns invalid, except while someone is still typing in it.
  function useErrorCue(status, id) {
    var prev = React.useRef(status);
    React.useEffect(function () {
      var was = prev.current;
      prev.current = status;
      if (status === "error" && was !== "error" && !gesture.typing) play("error", { el: document.getElementById(id) });
    }, [status]);
  }

  window.Purrimer = Object.assign(window.Purrimer || {}, {
    sound: {
      cues: Object.keys(VOICE.colour),
      play: play,
      step: step,
      has: has,
      set: set,
      get: get,
      subscribe: subscribe,
      gestureWithin: gestureWithin,
      render: render
    },
    useSound: useSound,
    useErrorCue: useErrorCue
  });
})();

(function () {
  "use strict";
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var useId = React.useId || function () { var r = useRef("pm-" + Math.random().toString(36).slice(2, 8)); return r.current; };
  var Sound = window.Purrimer.sound;
  var useErrorCue = window.Purrimer.useErrorCue;

  // Every 16px Octicon from @primer/octicons 19.15.0 (MIT).
  var ICONS = {"accessibility":"<path d=\"M9.923 5.302c.063.063.122.129.178.198H14A.75.75 0 0 1 14 7h-3.3l.578 5.163.362 2.997a.75.75 0 0 1-1.49.18L9.868 13H6.132l-.282 2.34a.75.75 0 0 1-1.49-.18l.362-2.997L5.3 7H2a.75.75 0 0 1 0-1.5h3.9a2.54 2.54 0 0 1 .176-.198 3 3 0 1 1 3.847 0ZM9.2 7.073h-.001a1.206 1.206 0 0 0-2.398 0L6.305 11.5h3.39ZM9.5 3a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 9.5 3Z\"></path>","accessibility-inset":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM3.75 6a.75.75 0 0 0 0 1.5h2.409a1.9 1.9 0 0 0-.025.151l-.307 2.508-.323 3.011a.75.75 0 0 0 1.492.16l.25-2.33h1.509l.25 2.33a.748.748 0 0 0 1.199.552.75.75 0 0 0 .291-.712l-.32-3-.309-2.519a1.9 1.9 0 0 0-.025-.151h2.409a.75.75 0 0 0 0-1.5h-8.5ZM8 6a2 2 0 1 0 .001-3.999A2 2 0 0 0 8 6Z\"></path>","ai-model":"<path d=\"M10.628 7.25a2.25 2.25 0 1 1 0 1.5H8.622a2.25 2.25 0 0 1-2.513 1.466L5.03 12.124a2.25 2.25 0 1 1-1.262-.814l1.035-1.832A2.245 2.245 0 0 1 4.25 8c0-.566.209-1.082.553-1.478L3.768 4.69a2.25 2.25 0 1 1 1.262-.814l1.079 1.908A2.25 2.25 0 0 1 8.622 7.25ZM2.5 2.5a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm4 4.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm6.25 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm-9.5 5.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z\"></path>","alert":"<path d=\"M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"></path>","alert-fill":"<path d=\"M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575ZM8 5a.75.75 0 0 0-.75.75v2.5a.75.75 0 0 0 1.5 0v-2.5A.75.75 0 0 0 8 5Zm1 6a1 1 0 1 0-2 0 1 1 0 0 0 2 0Z\"></path>","apps":"<path d=\"M1.5 3.25c0-.966.784-1.75 1.75-1.75h2.5c.966 0 1.75.784 1.75 1.75v2.5A1.75 1.75 0 0 1 5.75 7.5h-2.5A1.75 1.75 0 0 1 1.5 5.75Zm7 0c0-.966.784-1.75 1.75-1.75h2.5c.966 0 1.75.784 1.75 1.75v2.5a1.75 1.75 0 0 1-1.75 1.75h-2.5A1.75 1.75 0 0 1 8.5 5.75Zm-7 7c0-.966.784-1.75 1.75-1.75h2.5c.966 0 1.75.784 1.75 1.75v2.5a1.75 1.75 0 0 1-1.75 1.75h-2.5a1.75 1.75 0 0 1-1.75-1.75Zm7 0c0-.966.784-1.75 1.75-1.75h2.5c.966 0 1.75.784 1.75 1.75v2.5a1.75 1.75 0 0 1-1.75 1.75h-2.5a1.75 1.75 0 0 1-1.75-1.75ZM3.25 3a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h2.5A.25.25 0 0 0 6 5.75v-2.5A.25.25 0 0 0 5.75 3Zm7 0a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h2.5a.25.25 0 0 0 .25-.25v-2.5a.25.25 0 0 0-.25-.25Zm-7 7a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h2.5a.25.25 0 0 0 .25-.25v-2.5a.25.25 0 0 0-.25-.25Zm7 0a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h2.5a.25.25 0 0 0 .25-.25v-2.5a.25.25 0 0 0-.25-.25Z\"></path>","archive":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75v1.5A1.75 1.75 0 0 1 14.25 6H1.75A1.75 1.75 0 0 1 0 4.25ZM1.75 7a.75.75 0 0 1 .75.75v5.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-5.5a.75.75 0 0 1 1.5 0v5.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25v-5.5A.75.75 0 0 1 1.75 7Zm0-4.5a.25.25 0 0 0-.25.25v1.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-1.5a.25.25 0 0 0-.25-.25ZM6.25 8h3.5a.75.75 0 0 1 0 1.5h-3.5a.75.75 0 0 1 0-1.5Z\"></path>","arrow-both":"<path d=\"M3.72 3.72a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L2.56 7h10.88l-2.22-2.22a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l3.5 3.5a.75.75 0 0 1 0 1.06l-3.5 3.5a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l2.22-2.22H2.56l2.22 2.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215l-3.5-3.5a.75.75 0 0 1 0-1.06Z\"></path>","arrow-down":"<path d=\"M13.03 8.22a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.47 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l2.97 2.97V3.75a.75.75 0 0 1 1.5 0v7.44l2.97-2.97a.75.75 0 0 1 1.06 0Z\"></path>","arrow-down-left":"<path d=\"M11.78 4.22a.75.75 0 0 1 0 1.06l-5.26 5.26h4.2a.75.75 0 0 1 0 1.5H4.71a.75.75 0 0 1-.75-.75V5.28a.75.75 0 0 1 1.5 0v4.2l5.26-5.26a.75.75 0 0 1 1.06 0Z\"></path>","arrow-down-right":"<path d=\"M4.22 4.179a.75.75 0 0 1 1.06 0l5.26 5.26v-4.2a.75.75 0 0 1 1.5 0v6.01a.75.75 0 0 1-.75.75H5.28a.75.75 0 0 1 0-1.5h4.2L4.22 5.24a.75.75 0 0 1 0-1.06Z\"></path>","arrow-left":"<path d=\"M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z\"></path>","arrow-right":"<path d=\"M8.22 2.97a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l2.97-2.97H3.75a.75.75 0 0 1 0-1.5h7.44L8.22 4.03a.75.75 0 0 1 0-1.06Z\"></path>","arrow-switch":"<path d=\"M5.22 14.78a.75.75 0 0 0 1.06-1.06L4.56 12h8.69a.75.75 0 0 0 0-1.5H4.56l1.72-1.72a.75.75 0 0 0-1.06-1.06l-3 3a.75.75 0 0 0 0 1.06l3 3Zm5.56-6.5a.75.75 0 1 1-1.06-1.06l1.72-1.72H2.75a.75.75 0 0 1 0-1.5h8.69L9.72 2.28a.75.75 0 0 1 1.06-1.06l3 3a.75.75 0 0 1 0 1.06l-3 3Z\"></path>","arrow-up":"<path d=\"M3.47 7.78a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018L9 4.81v7.44a.75.75 0 0 1-1.5 0V4.81L4.53 7.78a.75.75 0 0 1-1.06 0Z\"></path>","arrow-up-left":"<path d=\"M3.96 4.75A.75.75 0 0 1 4.71 4h6.01a.75.75 0 0 1 0 1.5h-4.2l5.26 5.26a.75.75 0 0 1-1.06 1.061l-5.26-5.26v4.2a.75.75 0 0 1-1.5 0Z\"></path>","arrow-up-right":"<path d=\"M4.53 4.75A.75.75 0 0 1 5.28 4h6.01a.75.75 0 0 1 .75.75v6.01a.75.75 0 0 1-1.5 0v-4.2l-5.26 5.261a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L9.48 5.5h-4.2a.75.75 0 0 1-.75-.75Z\"></path>","beaker":"<path d=\"M5 5.782V2.5h-.25a.75.75 0 0 1 0-1.5h6.5a.75.75 0 0 1 0 1.5H11v3.282l3.666 5.76C15.619 13.04 14.543 15 12.767 15H3.233c-1.776 0-2.852-1.96-1.899-3.458Zm-2.4 6.565a.75.75 0 0 0 .633 1.153h9.534a.75.75 0 0 0 .633-1.153L12.225 10.5h-8.45ZM9.5 2.5h-3V6c0 .143-.04.283-.117.403L4.73 9h6.54L9.617 6.403A.746.746 0 0 1 9.5 6Z\"></path>","bell":"<path d=\"M8 16a2 2 0 0 0 1.985-1.75c.017-.137-.097-.25-.235-.25h-3.5c-.138 0-.252.113-.235.25A2 2 0 0 0 8 16ZM3 5a5 5 0 0 1 10 0v2.947c0 .05.015.098.042.139l1.703 2.555A1.519 1.519 0 0 1 13.482 13H2.518a1.516 1.516 0 0 1-1.263-2.36l1.703-2.554A.255.255 0 0 0 3 7.947Zm5-3.5A3.5 3.5 0 0 0 4.5 5v2.947c0 .346-.102.683-.294.97l-1.703 2.556a.017.017 0 0 0-.003.01l.001.006c0 .002.002.004.004.006l.006.004.007.001h10.964l.007-.001.006-.004.004-.006.001-.007a.017.017 0 0 0-.003-.01l-1.703-2.554a1.745 1.745 0 0 1-.294-.97V5A3.5 3.5 0 0 0 8 1.5Z\"></path>","bell-fill":"<path d=\"M8 16c.9 0 1.7-.6 1.9-1.5.1-.3-.1-.5-.4-.5h-3c-.3 0-.5.2-.4.5.2.9 1 1.5 1.9 1.5ZM3 5c0-2.8 2.2-5 5-5s5 2.2 5 5v3l1.7 2.6c.2.2.3.5.3.8 0 .8-.7 1.5-1.5 1.5h-11c-.8.1-1.5-.6-1.5-1.4 0-.3.1-.6.3-.8L3 8.1V5Z\"></path>","bell-slash":"<path d=\"m4.182 4.31.016.011 10.104 7.316.013.01 1.375.996a.75.75 0 1 1-.88 1.214L13.626 13H2.518a1.516 1.516 0 0 1-1.263-2.36l1.703-2.554A.255.255 0 0 0 3 7.947V5.305L.31 3.357a.75.75 0 1 1 .88-1.214Zm7.373 7.19L4.5 6.391v1.556c0 .346-.102.683-.294.97l-1.703 2.556a.017.017 0 0 0-.003.01c0 .005.002.009.005.012l.006.004.007.001ZM8 1.5c-.997 0-1.895.416-2.534 1.086A.75.75 0 1 1 4.38 1.55 5 5 0 0 1 13 5v2.373a.75.75 0 0 1-1.5 0V5A3.5 3.5 0 0 0 8 1.5ZM8 16a2 2 0 0 1-1.985-1.75c-.017-.137.097-.25.235-.25h3.5c.138 0 .252.113.235.25A2 2 0 0 1 8 16Z\"></path>","blocked":"<path d=\"M4.467.22a.749.749 0 0 1 .53-.22h6.006c.199 0 .389.079.53.22l4.247 4.247c.141.14.22.331.22.53v6.006a.749.749 0 0 1-.22.53l-4.247 4.247a.749.749 0 0 1-.53.22H4.997a.749.749 0 0 1-.53-.22L.22 11.533a.749.749 0 0 1-.22-.53V4.997c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.308v5.384L5.308 14.5h5.384l3.808-3.808V5.308L10.692 1.5ZM4 7.75A.75.75 0 0 1 4.75 7h6.5a.75.75 0 0 1 0 1.5h-6.5A.75.75 0 0 1 4 7.75Z\"></path>","bold":"<path d=\"M4 2h4.5a3.501 3.501 0 0 1 2.852 5.53A3.499 3.499 0 0 1 9.5 14H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm1 7v3h4.5a1.5 1.5 0 0 0 0-3Zm3.5-2a1.5 1.5 0 0 0 0-3H5v3Z\"></path>","book":"<path d=\"M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z\"></path>","bookmark":"<path d=\"M3 2.75C3 1.784 3.784 1 4.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 0 1-1.227.579L8 11.722l-3.773 3.107A.751.751 0 0 1 3 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.91l3.023-2.489a.75.75 0 0 1 .954 0l3.023 2.49V2.75a.25.25 0 0 0-.25-.25Z\"></path>","bookmark-filled":"<path d=\"M3 2.75C3 1.784 3.784 1 4.75 1h6.5c.966 0 1.75.784 1.75 1.75v11.5a.75.75 0 0 1-1.227.579L8 11.722l-3.773 3.107A.75.75 0 0 1 3 14.25V2.75Z\"></path>","bookmark-slash":"<path d=\"M1.19 1.143 4.182 3.31l.014.01 8.486 6.145.014.01 2.994 2.168a.75.75 0 1 1-.88 1.214L13 11.547v2.703a.75.75 0 0 1-1.206.596L8 11.944l-3.794 2.902A.75.75 0 0 1 3 14.25V4.305L.31 2.357a.75.75 0 1 1 .88-1.214ZM4.5 5.39v7.341l3.044-2.328a.75.75 0 0 1 .912 0l3.044 2.328V10.46ZM5.865 1h5.385c.966 0 1.75.784 1.75 1.75v3.624a.75.75 0 0 1-1.5 0V2.75a.25.25 0 0 0-.25-.25H5.865a.75.75 0 0 1 0-1.5Z\"></path>","bookmark-slash-fill":"<path d=\"M1.19 1.143a.75.75 0 1 0-.88 1.215L3 4.305v9.945a.75.75 0 0 0 1.206.596L8 11.944l3.794 2.902A.75.75 0 0 0 13 14.25v-2.703l1.81 1.31a.75.75 0 1 0 .88-1.214l-2.994-2.168a1.09 1.09 0 0 0-.014-.01L4.196 3.32a.712.712 0 0 0-.014-.01L1.19 1.143Zm2.934.203A.5.5 0 0 1 4.6 1h7.233C12.478 1 13 1.522 13 2.167v5.05a.5.5 0 0 1-.793.405l-7.9-5.717a.5.5 0 0 1-.183-.559Z\"></path>","briefcase":"<path d=\"M6.75 0h2.5C10.216 0 11 .784 11 1.75V3h3.25c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25v-8.5C0 3.784.784 3 1.75 3H5V1.75C5 .784 5.784 0 6.75 0ZM3.5 9.5a3.49 3.49 0 0 1-2-.627v4.377c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V8.873a3.49 3.49 0 0 1-2 .627Zm-1.75-5a.25.25 0 0 0-.25.25V6a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V4.75a.25.25 0 0 0-.25-.25H1.75ZM9.5 3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25V3Z\"></path>","broadcast":"<path d=\"M8.75 8.582v5.668a.75.75 0 0 1-1.5 0V8.582a1.75 1.75 0 1 1 1.5 0Zm3.983-7.125a.75.75 0 0 1 1.06.026A7.976 7.976 0 0 1 16 7c0 2.139-.84 4.083-2.207 5.517a.75.75 0 1 1-1.086-1.034A6.474 6.474 0 0 0 14.5 7a6.474 6.474 0 0 0-1.793-4.483.75.75 0 0 1 .026-1.06Zm-9.466 0c.3.286.312.76.026 1.06A6.474 6.474 0 0 0 1.5 7a6.47 6.47 0 0 0 1.793 4.483.75.75 0 0 1-1.086 1.034A7.973 7.973 0 0 1 0 7c0-2.139.84-4.083 2.207-5.517a.75.75 0 0 1 1.06-.026Zm8.556 2.321A4.988 4.988 0 0 1 13 7a4.988 4.988 0 0 1-1.177 3.222.75.75 0 1 1-1.146-.967A3.487 3.487 0 0 0 11.5 7c0-.86-.309-1.645-.823-2.255a.75.75 0 0 1 1.146-.967Zm-6.492.958A3.48 3.48 0 0 0 4.5 7a3.48 3.48 0 0 0 .823 2.255.75.75 0 0 1-1.146.967A4.981 4.981 0 0 1 3 7a4.982 4.982 0 0 1 1.188-3.236.75.75 0 1 1 1.143.972Z\"></path>","browser":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25ZM14.5 6h-13v7.25c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25Zm-6-3.5v2h6V2.75a.25.25 0 0 0-.25-.25ZM5 2.5v2h2v-2Zm-3.25 0a.25.25 0 0 0-.25.25V4.5h2v-2Z\"></path>","bug":"<path d=\"M4.72.22a.75.75 0 0 1 1.06 0l1 .999a3.488 3.488 0 0 1 2.441 0l.999-1a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.775.776c.616.63.995 1.493.995 2.444v.327c0 .1-.009.197-.025.292.408.14.764.392 1.029.722l1.968-.787a.75.75 0 0 1 .556 1.392L13 7.258V9h2.25a.75.75 0 0 1 0 1.5H13v.5c0 .409-.049.806-.141 1.186l2.17.868a.75.75 0 0 1-.557 1.392l-2.184-.873A4.997 4.997 0 0 1 8 16a4.997 4.997 0 0 1-4.288-2.427l-2.183.873a.75.75 0 0 1-.558-1.392l2.17-.868A5.036 5.036 0 0 1 3 11v-.5H.75a.75.75 0 0 1 0-1.5H3V7.258L.971 6.446a.75.75 0 0 1 .558-1.392l1.967.787c.265-.33.62-.583 1.03-.722a1.677 1.677 0 0 1-.026-.292V4.5c0-.951.38-1.814.995-2.444L4.72 1.28a.75.75 0 0 1 0-1.06Zm.53 6.28a.75.75 0 0 0-.75.75V11a3.5 3.5 0 1 0 7 0V7.25a.75.75 0 0 0-.75-.75ZM6.173 5h3.654A.172.172 0 0 0 10 4.827V4.5a2 2 0 1 0-4 0v.327c0 .096.077.173.173.173Z\"></path>","cache":"<path d=\"M2.5 5.724V8c0 .248.238.7 1.169 1.159.874.43 2.144.745 3.62.822a.75.75 0 1 1-.078 1.498c-1.622-.085-3.102-.432-4.204-.975a5.565 5.565 0 0 1-.507-.28V12.5c0 .133.058.318.282.551.227.237.591.483 1.101.707 1.015.447 2.47.742 4.117.742.406 0 .802-.018 1.183-.052a.751.751 0 1 1 .134 1.494C8.89 15.98 8.45 16 8 16c-1.805 0-3.475-.32-4.721-.869-.623-.274-1.173-.619-1.579-1.041-.408-.425-.7-.964-.7-1.59v-9c0-.626.292-1.165.7-1.591.406-.42.956-.766 1.579-1.04C4.525.32 6.195 0 8 0c1.806 0 3.476.32 4.721.869.623.274 1.173.619 1.579 1.041.408.425.7.964.7 1.59 0 .626-.292 1.165-.7 1.591-.406.42-.956.766-1.578 1.04C11.475 6.68 9.805 7 8 7c-1.805 0-3.475-.32-4.721-.869a6.15 6.15 0 0 1-.779-.407Zm0-2.224c0 .133.058.318.282.551.227.237.591.483 1.101.707C4.898 5.205 6.353 5.5 8 5.5c1.646 0 3.101-.295 4.118-.742.508-.224.873-.471 1.1-.708.224-.232.282-.417.282-.55 0-.133-.058-.318-.282-.551-.227-.237-.591-.483-1.101-.707C11.102 1.795 9.647 1.5 8 1.5c-1.646 0-3.101.295-4.118.742-.508.224-.873.471-1.1.708-.224.232-.282.417-.282.55Z\"></path><path d=\"M14.49 7.582a.375.375 0 0 0-.66-.313l-3.625 4.625a.375.375 0 0 0 .295.606h2.127l-.619 2.922a.375.375 0 0 0 .666.304l3.125-4.125A.375.375 0 0 0 15.5 11h-1.778l.769-3.418Z\"></path>","calendar":"<path d=\"M4.75 0a.75.75 0 0 1 .75.75V2h5V.75a.75.75 0 0 1 1.5 0V2h1.25c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V3.75C1 2.784 1.784 2 2.75 2H4V.75A.75.75 0 0 1 4.75 0ZM2.5 7.5v6.75c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V7.5Zm10.75-4H2.75a.25.25 0 0 0-.25.25V6h11V3.75a.25.25 0 0 0-.25-.25Z\"></path>","check":"<path d=\"M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z\"></path>","check-circle":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm1.5 0a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm10.28-1.72-4.5 4.5a.75.75 0 0 1-1.06 0l-2-2a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l1.47 1.47 3.97-3.97a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","check-circle-fill":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm3.78-9.72a.751.751 0 0 0-.018-1.042.751.751 0 0 0-1.042-.018L6.75 9.19 5.28 7.72a.751.751 0 0 0-1.042.018.751.751 0 0 0-.018 1.042l2 2a.75.75 0 0 0 1.06 0Z\"></path>","checkbox":"<path d=\"M2.75 1h10.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75C1 1.784 1.784 1 2.75 1ZM2.5 2.75v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25H2.75a.25.25 0 0 0-.25.25Zm9.28 3.53-4.5 4.5a.75.75 0 0 1-1.06 0l-2-2a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l1.47 1.47 3.97-3.97a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","checklist":"<path d=\"M2.5 1.75v11.5c0 .138.112.25.25.25h3.17a.75.75 0 0 1 0 1.5H2.75A1.75 1.75 0 0 1 1 13.25V1.75C1 .784 1.784 0 2.75 0h8.5C12.216 0 13 .784 13 1.75v7.736a.75.75 0 0 1-1.5 0V1.75a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25Zm13.274 9.537v-.001l-4.557 4.45a.75.75 0 0 1-1.055-.008l-1.943-1.95a.75.75 0 0 1 1.062-1.058l1.419 1.425 4.026-3.932a.75.75 0 1 1 1.048 1.074ZM4.75 4h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM4 7.75A.75.75 0 0 1 4.75 7h2a.75.75 0 0 1 0 1.5h-2A.75.75 0 0 1 4 7.75Z\"></path>","chevron-down":"<path d=\"M12.78 5.22a.749.749 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.06 0L3.22 6.28a.749.749 0 1 1 1.06-1.06L8 8.939l3.72-3.719a.749.749 0 0 1 1.06 0Z\"></path>","chevron-left":"<path d=\"M9.78 12.78a.75.75 0 0 1-1.06 0L4.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L6.06 8l3.72 3.72a.75.75 0 0 1 0 1.06Z\"></path>","chevron-right":"<path d=\"M6.22 3.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L9.94 8 6.22 4.28a.75.75 0 0 1 0-1.06Z\"></path>","chevron-up":"<path d=\"M3.22 10.53a.749.749 0 0 1 0-1.06l4.25-4.25a.749.749 0 0 1 1.06 0l4.25 4.25a.749.749 0 1 1-1.06 1.06L8 6.811 4.28 10.53a.749.749 0 0 1-1.06 0Z\"></path>","circle":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z\"></path>","circle-slash":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM3.965 13.096a6.5 6.5 0 0 0 9.131-9.131ZM1.5 8a6.474 6.474 0 0 0 1.404 4.035l9.131-9.131A6.499 6.499 0 0 0 1.5 8Z\"></path>","clock":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5a.75.75 0 0 1 1.5 0Z\"></path>","clock-fill":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8.575-3.25a.825.825 0 1 0-1.65 0v3.5c0 .337.205.64.519.766l2.5 1a.825.825 0 0 0 .612-1.532l-1.981-.793Z\"></path>","cloud":"<path d=\"M2 7.25A5.225 5.225 0 0 1 7.25 2a5.222 5.222 0 0 1 4.767 3.029A4.472 4.472 0 0 1 16 9.5c0 2.505-1.995 4.5-4.5 4.5h-8A3.474 3.474 0 0 1 0 10.5c0-1.41.809-2.614 2.001-3.17Zm1.54.482a.75.75 0 0 1-.556.832c-.86.22-1.484.987-1.484 1.936 0 1.124.876 2 2 2h8c1.676 0 3-1.324 3-3s-1.324-3-3-3a.75.75 0 0 1-.709-.504A3.72 3.72 0 0 0 7.25 3.5C5.16 3.5 3.5 5.16 3.5 7.25c.002.146.014.292.035.436l.004.036.001.008Z\"></path>","cloud-offline":"<path d=\"M7.25 2c-.69 0-1.351.13-1.957.371a.75.75 0 1 0 .554 1.394c.43-.17.903-.265 1.403-.265a3.72 3.72 0 0 1 3.541 2.496.75.75 0 0 0 .709.504c1.676 0 3 1.324 3 3a3 3 0 0 1-.681 1.92.75.75 0 0 0 1.156.955A4.496 4.496 0 0 0 16 9.5a4.472 4.472 0 0 0-3.983-4.471A5.222 5.222 0 0 0 7.25 2ZM.72 1.72a.75.75 0 0 1 1.06 0l2.311 2.31c.03.025.056.052.08.08l8.531 8.532.035.034 2.043 2.044a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215l-1.8-1.799a4.54 4.54 0 0 1-.42.019h-8A3.474 3.474 0 0 1 0 10.5c0-1.41.809-2.614 2.001-3.17a5.218 5.218 0 0 1 .646-2.622L.72 2.78a.75.75 0 0 1 0-1.06ZM3.5 7.25c.004.161.018.322.041.481a.75.75 0 0 1-.557.833c-.86.22-1.484.986-1.484 1.936 0 1.124.876 2 2 2h6.94L3.771 5.832A3.788 3.788 0 0 0 3.5 7.25Z\"></path>","code":"<path d=\"m11.28 3.22 4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L13.94 8l-3.72-3.72a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Zm-6.56 0a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L2.06 8l3.72 3.72a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L.47 8.53a.75.75 0 0 1 0-1.06Z\"></path>","code-of-conduct":"<path d=\"M8.048 2.241c.964-.709 2.079-1.238 3.325-1.241a4.616 4.616 0 0 1 3.282 1.355c.41.408.757.86.996 1.428.238.568.348 1.206.347 1.968 0 2.193-1.505 4.254-3.081 5.862-1.496 1.526-3.213 2.796-4.249 3.563l-.22.163a.749.749 0 0 1-.895 0l-.221-.163c-1.036-.767-2.753-2.037-4.249-3.563C1.51 10.008.007 7.952.002 5.762a4.614 4.614 0 0 1 1.353-3.407C3.123.585 6.223.537 8.048 2.24Zm-1.153.983c-1.25-1.033-3.321-.967-4.48.191a3.115 3.115 0 0 0-.913 2.335c0 1.556 1.109 3.24 2.652 4.813C5.463 11.898 6.96 13.032 8 13.805c.353-.262.758-.565 1.191-.905l-1.326-1.223a.75.75 0 0 1 1.018-1.102l1.48 1.366c.328-.281.659-.577.984-.887L9.99 9.802a.75.75 0 1 1 1.019-1.103l1.384 1.28c.295-.329.566-.661.81-.995L12.92 8.7l-1.167-1.168c-.674-.671-1.78-.664-2.474.03-.268.269-.538.537-.802.797-.893.882-2.319.843-3.185-.032-.346-.35-.693-.697-1.043-1.047a.75.75 0 0 1-.04-1.016c.162-.191.336-.401.52-.623.62-.748 1.356-1.637 2.166-2.417Zm7.112 4.442c.313-.65.491-1.293.491-1.916v-.001c0-.614-.088-1.045-.23-1.385-.143-.339-.357-.633-.673-.949a3.111 3.111 0 0 0-2.218-.915c-1.092.003-2.165.627-3.226 1.602-.823.755-1.554 1.637-2.228 2.45l-.127.154.562.566a.755.755 0 0 0 1.066.02l.794-.79c1.258-1.258 3.312-1.31 4.594-.032.396.394.792.791 1.173 1.173Z\"></path>","code-review":"<path d=\"M1.75 1h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 13H8.061l-2.574 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25v-8.5C0 1.784.784 1 1.75 1ZM1.5 2.75v8.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25Zm5.28 1.72a.75.75 0 0 1 0 1.06L5.31 7l1.47 1.47a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-2-2a.75.75 0 0 1 0-1.06l2-2a.75.75 0 0 1 1.06 0Zm2.44 0a.75.75 0 0 1 1.06 0l2 2a.75.75 0 0 1 0 1.06l-2 2a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L10.69 7 9.22 5.53a.75.75 0 0 1 0-1.06Z\"></path>","code-square":"<path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25Zm7.47 3.97a.75.75 0 0 1 1.06 0l2 2a.75.75 0 0 1 0 1.06l-2 2a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L10.69 8 9.22 6.53a.75.75 0 0 1 0-1.06ZM6.78 6.53 5.31 8l1.47 1.47a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215l-2-2a.75.75 0 0 1 0-1.06l2-2a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","codescan":"<path d=\"M8.47 4.97a.75.75 0 0 0 0 1.06L9.94 7.5 8.47 8.97a.75.75 0 1 0 1.06 1.06l2-2a.75.75 0 0 0 0-1.06l-2-2a.75.75 0 0 0-1.06 0ZM6.53 6.03a.75.75 0 0 0-1.06-1.06l-2 2a.75.75 0 0 0 0 1.06l2 2a.75.75 0 1 0 1.06-1.06L5.06 7.5l1.47-1.47Z\"></path><path d=\"M12.246 13.307a7.501 7.501 0 1 1 1.06-1.06l2.474 2.473a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM1.5 7.5a6.002 6.002 0 0 0 3.608 5.504 6.002 6.002 0 0 0 6.486-1.117.748.748 0 0 1 .292-.293A6 6 0 1 0 1.5 7.5Z\"></path>","codescan-checkmark":"<path d=\"M10.28 6.28a.75.75 0 1 0-1.06-1.06L6.25 8.19l-.97-.97a.75.75 0 0 0-1.06 1.06l1.5 1.5a.75.75 0 0 0 1.06 0l3.5-3.5Z\"></path><path d=\"M7.5 15a7.5 7.5 0 1 1 5.807-2.754l2.473 2.474a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215l-2.474-2.473A7.472 7.472 0 0 1 7.5 15Zm0-13.5a6 6 0 1 0 4.094 10.386.748.748 0 0 1 .293-.292 6.002 6.002 0 0 0 1.117-6.486A6.002 6.002 0 0 0 7.5 1.5Z\"></path>","codespaces":"<path d=\"M0 11.25c0-.966.784-1.75 1.75-1.75h12.5c.966 0 1.75.784 1.75 1.75v3A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25Zm2-9.5C2 .784 2.784 0 3.75 0h8.5C13.216 0 14 .784 14 1.75v5a1.75 1.75 0 0 1-1.75 1.75h-8.5A1.75 1.75 0 0 1 2 6.75Zm1.75-.25a.25.25 0 0 0-.25.25v5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-5a.25.25 0 0 0-.25-.25Zm-2 9.5a.25.25 0 0 0-.25.25v3c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-3a.25.25 0 0 0-.25-.25Z\"></path><path d=\"M7 12.75a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Zm-4 0a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z\"></path>","columns":"<path d=\"M2.75 0h2.5C6.216 0 7 .784 7 1.75v12.5A1.75 1.75 0 0 1 5.25 16h-2.5A1.75 1.75 0 0 1 1 14.25V1.75C1 .784 1.784 0 2.75 0Zm8 0h2.5C14.216 0 15 .784 15 1.75v12.5A1.75 1.75 0 0 1 13.25 16h-2.5A1.75 1.75 0 0 1 9 14.25V1.75C9 .784 9.784 0 10.75 0ZM2.5 1.75v12.5c0 .138.112.25.25.25h2.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Zm8 0v12.5c0 .138.112.25.25.25h2.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Z\"></path>","command-palette":"<path d=\"m6.354 8.04-4.773 4.773a.75.75 0 1 0 1.061 1.06L7.945 8.57a.75.75 0 0 0 0-1.06L2.642 2.206a.75.75 0 0 0-1.06 1.061L6.353 8.04ZM8.75 11.5a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5h-5.5Z\"></path>","comment":"<path d=\"M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h4.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z\"></path>","comment-discussion":"<path d=\"M1.75 1h8.5c.966 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 10.25 10H7.061l-2.574 2.573A1.458 1.458 0 0 1 2 11.543V10h-.25A1.75 1.75 0 0 1 0 8.25v-5.5C0 1.784.784 1 1.75 1ZM1.5 2.75v5.5c0 .138.112.25.25.25h1a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h3.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25Zm13 2a.25.25 0 0 0-.25-.25h-.5a.75.75 0 0 1 0-1.5h.5c.966 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 14.25 12H14v1.543a1.458 1.458 0 0 1-2.487 1.03L9.22 12.28a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l2.22 2.22v-2.19a.75.75 0 0 1 .75-.75h1a.25.25 0 0 0 .25-.25Z\"></path>","container":"<path d=\"m10.41.24 4.711 2.774c.544.316.878.897.879 1.526v5.01a1.77 1.77 0 0 1-.88 1.53l-7.753 4.521-.002.001a1.769 1.769 0 0 1-1.774 0H5.59L.873 12.85A1.761 1.761 0 0 1 0 11.327V6.292c0-.304.078-.598.22-.855l.004-.005.01-.019c.15-.262.369-.486.64-.643L8.641.239a1.752 1.752 0 0 1 1.765 0l.002.001ZM9.397 1.534l-7.17 4.182 4.116 2.388a.27.27 0 0 0 .269 0l7.152-4.148-4.115-2.422a.252.252 0 0 0-.252 0Zm-7.768 10.02 4.1 2.393V9.474a1.807 1.807 0 0 1-.138-.072L1.5 7.029v4.298c0 .095.05.181.129.227Zm8.6.642 1.521-.887v-4.45l-1.521.882ZM7.365 9.402h.001c-.044.026-.09.049-.136.071v4.472l1.5-.875V8.61Zm5.885 1.032 1.115-.65h.002a.267.267 0 0 0 .133-.232V5.264l-1.25.725Z\"></path>","copilot":"<path d=\"M7.998 15.035c-4.562 0-7.873-2.914-7.998-3.749V9.338c.085-.628.677-1.686 1.588-2.065.013-.07.024-.143.036-.218.029-.183.06-.384.126-.612-.201-.508-.254-1.084-.254-1.656 0-.87.128-1.769.693-2.484.579-.733 1.494-1.124 2.724-1.261 1.206-.134 2.262.034 2.944.765.05.053.096.108.139.165.044-.057.094-.112.143-.165.682-.731 1.738-.899 2.944-.765 1.23.137 2.145.528 2.724 1.261.566.715.693 1.614.693 2.484 0 .572-.053 1.148-.254 1.656.066.228.098.429.126.612.012.076.024.148.037.218.924.385 1.522 1.471 1.591 2.095v1.872c0 .766-3.351 3.795-8.002 3.795Zm0-1.485c2.28 0 4.584-1.11 5.002-1.433V7.862l-.023-.116c-.49.21-1.075.291-1.727.291-1.146 0-2.059-.327-2.71-.991A3.222 3.222 0 0 1 8 6.303a3.24 3.24 0 0 1-.544.743c-.65.664-1.563.991-2.71.991-.652 0-1.236-.081-1.727-.291l-.023.116v4.255c.419.323 2.722 1.433 5.002 1.433ZM6.762 2.83c-.193-.206-.637-.413-1.682-.297-1.019.113-1.479.404-1.713.7-.247.312-.369.789-.369 1.554 0 .793.129 1.171.308 1.371.162.181.519.379 1.442.379.853 0 1.339-.235 1.638-.54.315-.322.527-.827.617-1.553.117-.935-.037-1.395-.241-1.614Zm4.155-.297c-1.044-.116-1.488.091-1.681.297-.204.219-.359.679-.242 1.614.091.726.303 1.231.618 1.553.299.305.784.54 1.638.54.922 0 1.28-.198 1.442-.379.179-.2.308-.578.308-1.371 0-.765-.123-1.242-.37-1.554-.233-.296-.693-.587-1.713-.7Z\"></path><path d=\"M6.25 9.037a.75.75 0 0 1 .75.75v1.501a.75.75 0 0 1-1.5 0V9.787a.75.75 0 0 1 .75-.75Zm4.25.75v1.501a.75.75 0 0 1-1.5 0V9.787a.75.75 0 0 1 1.5 0Z\"></path>","copilot-error":"<path d=\"M16 11.24c0 .112-.072.274-.21.467L13 9.688V7.862l-.023-.116c-.49.21-1.075.291-1.727.291-.198 0-.388-.009-.571-.029L6.833 5.226a4.01 4.01 0 0 0 .17-.782c.117-.935-.037-1.395-.241-1.614-.193-.206-.637-.413-1.682-.297-.683.076-1.115.231-1.395.415l-1.257-.91c.579-.564 1.413-.877 2.485-.996 1.206-.134 2.262.034 2.944.765.05.053.096.108.139.165.044-.057.094-.112.143-.165.682-.731 1.738-.899 2.944-.765 1.23.137 2.145.528 2.724 1.261.566.715.693 1.614.693 2.484 0 .572-.053 1.148-.254 1.656.066.228.098.429.126.612.012.076.024.148.037.218.924.385 1.522 1.471 1.591 2.095Zm-5.083-8.707c-1.044-.116-1.488.091-1.681.297-.204.219-.359.679-.242 1.614.091.726.303 1.231.618 1.553.299.305.784.54 1.638.54.922 0 1.28-.198 1.442-.379.179-.2.308-.578.308-1.371 0-.765-.123-1.242-.37-1.554-.233-.296-.693-.587-1.713-.7Zm2.511 11.074c-1.393.776-3.272 1.428-5.43 1.428-4.562 0-7.873-2.914-7.998-3.749V9.338c.085-.628.677-1.686 1.588-2.065.013-.07.024-.143.036-.218.029-.183.06-.384.126-.612-.18-.455-.241-.963-.252-1.475L.31 4.107A.747.747 0 0 1 0 3.509V3.49a.748.748 0 0 1 .625-.73c.156-.026.306.047.435.139l14.667 10.578a.592.592 0 0 1 .227.264.752.752 0 0 1 .046.249v.022a.75.75 0 0 1-1.19.596Zm-1.367-.991L5.635 7.964a5.128 5.128 0 0 1-.889.073c-.652 0-1.236-.081-1.727-.291l-.023.116v4.255c.419.323 2.722 1.433 5.002 1.433 1.539 0 3.089-.505 4.063-.934Z\"></path>","copilot-warning":"<path d=\"M8.498 14.811a4.53 4.53 0 0 1-1.161-1.337 4.476 4.476 0 0 1-.587-2.224 4.496 4.496 0 0 1 4.5-4.5 4.5 4.5 0 0 1 4.5 4.5 4.5 4.5 0 0 1-7.252 3.561ZM10.5 8.75V11a.75.75 0 0 0 1.5 0V8.75a.75.75 0 1 0-1.5 0Zm.75 5.75a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\"></path><path d=\"m14.354 6.114-.05-.029a5.949 5.949 0 0 0-1.351-.589c.03-.19.047-.422.047-.709 0-.765-.123-1.242-.37-1.554-.233-.296-.693-.587-1.713-.7-1.044-.116-1.488.091-1.681.297-.204.219-.359.679-.242 1.614.058.462.165.834.316 1.127A6.025 6.025 0 0 0 6.369 7.76c-.472.185-1.015.277-1.623.277-.652 0-1.236-.081-1.727-.291l-.023.116v4.255c.265.205 1.285.725 2.577 1.079a5.937 5.937 0 0 0 .939 1.736C2.733 14.407.111 12.027 0 11.286V9.338c.085-.628.677-1.686 1.588-2.065.013-.07.024-.143.036-.218.029-.183.06-.384.126-.612-.201-.508-.254-1.084-.254-1.656 0-.87.128-1.769.693-2.484.579-.733 1.494-1.124 2.724-1.261 1.206-.134 2.262.034 2.944.765.05.053.096.108.139.165.044-.057.094-.112.143-.165.682-.731 1.738-.899 2.944-.765 1.23.137 2.145.528 2.724 1.261.566.715.693 1.614.693 2.484 0 .452-.033.906-.146 1.327ZM6.762 2.83c-.193-.206-.637-.413-1.682-.297-1.019.113-1.479.404-1.713.7-.247.312-.369.789-.369 1.554 0 .793.129 1.171.308 1.371.162.181.519.379 1.442.379.853 0 1.339-.235 1.638-.54.315-.322.527-.827.617-1.553.117-.935-.037-1.395-.241-1.614Z\"></path>","copy":"<path d=\"M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z\"></path><path d=\"M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z\"></path>","cpu":"<path d=\"M6.5.75V2h3V.75a.75.75 0 0 1 1.5 0V2h1.25c.966 0 1.75.784 1.75 1.75V5h1.25a.75.75 0 0 1 0 1.5H14v3h1.25a.75.75 0 0 1 0 1.5H14v1.25A1.75 1.75 0 0 1 12.25 14H11v1.25a.75.75 0 0 1-1.5 0V14h-3v1.25a.75.75 0 0 1-1.5 0V14H3.75A1.75 1.75 0 0 1 2 12.25V11H.75a.75.75 0 0 1 0-1.5H2v-3H.75a.75.75 0 0 1 0-1.5H2V3.75C2 2.784 2.784 2 3.75 2H5V.75a.75.75 0 0 1 1.5 0Zm5.75 11.75a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25ZM5.75 5h4.5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1-.75-.75v-4.5A.75.75 0 0 1 5.75 5Zm.75 4.5h3v-3h-3Z\"></path>","credit-card":"<path d=\"M10.75 9a.75.75 0 0 0 0 1.5h1.5a.75.75 0 0 0 0-1.5h-1.5Z\"></path><path d=\"M0 3.75C0 2.784.784 2 1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25ZM14.5 6.5h-13v5.75c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25Zm0-2.75a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25V5h13Z\"></path>","cross-reference":"<path d=\"M2.75 3.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h4.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 13H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 14.543V13H2.75A1.75 1.75 0 0 1 1 11.25v-7.5C1 2.784 1.784 2 2.75 2h5.5a.75.75 0 0 1 0 1.5ZM16 1.25v4.146a.25.25 0 0 1-.427.177L14.03 4.03l-3.75 3.75a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l3.75-3.75-1.543-1.543A.25.25 0 0 1 11.604 1h4.146a.25.25 0 0 1 .25.25Z\"></path>","dash":"<path d=\"M2 7.75A.75.75 0 0 1 2.75 7h10a.75.75 0 0 1 0 1.5h-10A.75.75 0 0 1 2 7.75Z\"></path>","database":"<path d=\"M1 3.5c0-.626.292-1.165.7-1.59.406-.422.956-.767 1.579-1.041C4.525.32 6.195 0 8 0c1.805 0 3.475.32 4.722.869.622.274 1.172.62 1.578 1.04.408.426.7.965.7 1.591v9c0 .626-.292 1.165-.7 1.59-.406.422-.956.767-1.579 1.041C11.476 15.68 9.806 16 8 16c-1.805 0-3.475-.32-4.721-.869-.623-.274-1.173-.62-1.579-1.04-.408-.426-.7-.965-.7-1.591Zm1.5 0c0 .133.058.318.282.551.227.237.591.483 1.101.707C4.898 5.205 6.353 5.5 8 5.5c1.646 0 3.101-.295 4.118-.742.508-.224.873-.471 1.1-.708.224-.232.282-.417.282-.55 0-.133-.058-.318-.282-.551-.227-.237-.591-.483-1.101-.707C11.102 1.795 9.647 1.5 8 1.5c-1.646 0-3.101.295-4.118.742-.508.224-.873.471-1.1.708-.224.232-.282.417-.282.55Zm0 4.5c0 .133.058.318.282.551.227.237.591.483 1.101.707C4.898 9.705 6.353 10 8 10c1.646 0 3.101-.295 4.118-.742.508-.224.873-.471 1.1-.708.224-.232.282-.417.282-.55V5.724c-.241.15-.503.286-.778.407C11.475 6.68 9.805 7 8 7c-1.805 0-3.475-.32-4.721-.869a6.15 6.15 0 0 1-.779-.407Zm0 2.225V12.5c0 .133.058.318.282.55.227.237.592.484 1.1.708 1.016.447 2.471.742 4.118.742 1.647 0 3.102-.295 4.117-.742.51-.224.874-.47 1.101-.707.224-.233.282-.418.282-.551v-2.275c-.241.15-.503.285-.778.406-1.247.549-2.917.869-4.722.869-1.805 0-3.475-.32-4.721-.869a6.327 6.327 0 0 1-.779-.406Z\"></path>","dependabot":"<path d=\"M5.75 7.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm5.25.75a.75.75 0 0 0-1.5 0v1.5a.75.75 0 0 0 1.5 0v-1.5Z\"></path><path d=\"M6.25 0h2A.75.75 0 0 1 9 .75V3.5h3.25a2.25 2.25 0 0 1 2.25 2.25V8h.75a.75.75 0 0 1 0 1.5h-.75v2.75a2.25 2.25 0 0 1-2.25 2.25h-8.5a2.25 2.25 0 0 1-2.25-2.25V9.5H.75a.75.75 0 0 1 0-1.5h.75V5.75A2.25 2.25 0 0 1 3.75 3.5H7.5v-2H6.25a.75.75 0 0 1 0-1.5ZM3 5.75v6.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-6.5a.75.75 0 0 0-.75-.75h-8.5a.75.75 0 0 0-.75.75Z\"></path>","desktop-download":"<path d=\"m4.927 5.427 2.896 2.896a.25.25 0 0 0 .354 0l2.896-2.896A.25.25 0 0 0 10.896 5H8.75V.75a.75.75 0 1 0-1.5 0V5H5.104a.25.25 0 0 0-.177.427Z\"></path><path d=\"M1.573 2.573a.25.25 0 0 0-.073.177v7.5a.25.25 0 0 0 .25.25h12.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25h-3a.75.75 0 1 1 0-1.5h3A1.75 1.75 0 0 1 16 2.75v7.5A1.75 1.75 0 0 1 14.25 12h-3.727c.099 1.041.52 1.872 1.292 2.757A.75.75 0 0 1 11.25 16h-6.5a.75.75 0 0 1-.565-1.243c.772-.885 1.192-1.716 1.292-2.757H1.75A1.75 1.75 0 0 1 0 10.25v-7.5A1.75 1.75 0 0 1 1.75 1h3a.75.75 0 0 1 0 1.5h-3a.25.25 0 0 0-.177.073ZM6.982 12a5.72 5.72 0 0 1-.765 2.5h3.566a5.72 5.72 0 0 1-.765-2.5H6.982Z\"></path>","device-camera":"<path d=\"M15 3c.55 0 1 .45 1 1v9c0 .55-.45 1-1 1H1c-.55 0-1-.45-1-1V4c0-.55.45-1 1-1 0-.55.45-1 1-1h4c.55 0 1 .45 1 1Zm-4.5 9c1.94 0 3.5-1.56 3.5-3.5S12.44 5 10.5 5 7 6.56 7 8.5 8.56 12 10.5 12ZM13 8.5c0 1.38-1.13 2.5-2.5 2.5S8 9.87 8 8.5 9.13 6 10.5 6 13 7.13 13 8.5ZM6 5V4H2v1Z\"></path>","device-camera-video":"<path d=\"M16 3.75v8.5a.75.75 0 0 1-1.136.643L11 10.575v.675A1.75 1.75 0 0 1 9.25 13h-7.5A1.75 1.75 0 0 1 0 11.25v-6.5C0 3.784.784 3 1.75 3h7.5c.966 0 1.75.784 1.75 1.75v.675l3.864-2.318A.75.75 0 0 1 16 3.75Zm-6.5 1a.25.25 0 0 0-.25-.25h-7.5a.25.25 0 0 0-.25.25v6.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-6.5ZM11 8.825l3.5 2.1v-5.85l-3.5 2.1Z\"></path>","device-desktop":"<path d=\"M14.25 1c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 14.25 12h-3.727c.099 1.041.52 1.872 1.292 2.757A.752.752 0 0 1 11.25 16h-6.5a.75.75 0 0 1-.565-1.243c.772-.885 1.192-1.716 1.292-2.757H1.75A1.75 1.75 0 0 1 0 10.25v-7.5C0 1.784.784 1 1.75 1ZM1.75 2.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25ZM9.018 12H6.982a5.72 5.72 0 0 1-.765 2.5h3.566a5.72 5.72 0 0 1-.765-2.5Z\"></path>","device-mobile":"<path d=\"M3.75 0h8.5C13.216 0 14 .784 14 1.75v12.5A1.75 1.75 0 0 1 12.25 16h-8.5A1.75 1.75 0 0 1 2 14.25V1.75C2 .784 2.784 0 3.75 0ZM3.5 1.75v12.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25ZM8 13a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z\"></path>","devices":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75V5a.75.75 0 0 1-1.5 0V2.75a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25H7A.75.75 0 0 1 7 12h-.268a5.712 5.712 0 0 1-.765 2.5H7A.75.75 0 0 1 7 16H4.5a.75.75 0 0 1-.565-1.243c.772-.885 1.193-1.716 1.292-2.757H1.75A1.75 1.75 0 0 1 0 10.25v-7.5Z\"></path><path d=\"M10.75 7h3.5c.967 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 14.25 16h-3.5A1.75 1.75 0 0 1 9 14.25v-5.5C9 7.784 9.783 7 10.75 7Zm-.25 1.75v5.5c0 .138.112.25.25.25h3.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25h-3.5a.25.25 0 0 0-.25.25Z\"></path>","diamond":"<path d=\"M.527 9.237a1.75 1.75 0 0 1 0-2.474L6.777.512a1.75 1.75 0 0 1 2.475 0l6.251 6.25a1.75 1.75 0 0 1 0 2.475l-6.25 6.251a1.75 1.75 0 0 1-2.475 0L.527 9.238Zm1.06-1.414a.25.25 0 0 0 0 .354l6.251 6.25a.25.25 0 0 0 .354 0l6.25-6.25a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.354 0l-6.25 6.25Z\"></path>","diff":"<path d=\"M8.75 1.75V5H12a.75.75 0 0 1 0 1.5H8.75v3.25a.75.75 0 0 1-1.5 0V6.5H4A.75.75 0 0 1 4 5h3.25V1.75a.75.75 0 0 1 1.5 0ZM4 13h8a.75.75 0 0 1 0 1.5H4A.75.75 0 0 1 4 13Z\"></path>","diff-added":"<path d=\"M2.75 1h10.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75C1 1.784 1.784 1 2.75 1Zm10.5 1.5H2.75a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25ZM8 4a.75.75 0 0 1 .75.75v2.5h2.5a.75.75 0 0 1 0 1.5h-2.5v2.5a.75.75 0 0 1-1.5 0v-2.5h-2.5a.75.75 0 0 1 0-1.5h2.5v-2.5A.75.75 0 0 1 8 4Z\"></path>","diff-ignored":"<path d=\"M13.25 1c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75C1 1.784 1.784 1 2.75 1ZM2.75 2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25Zm8.53 3.28-5.5 5.5a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l5.5-5.5a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","diff-modified":"<path d=\"M13.25 1c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75C1 1.784 1.784 1 2.75 1ZM2.75 2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25ZM8 10a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 10Z\"></path>","diff-removed":"<path d=\"M13.25 1c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75C1 1.784 1.784 1 2.75 1ZM2.75 2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25Zm8.5 6.25h-6.5a.75.75 0 0 1 0-1.5h6.5a.75.75 0 0 1 0 1.5Z\"></path>","diff-renamed":"<path d=\"M13.25 1c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25V2.75C1 1.784 1.784 1 2.75 1ZM2.75 2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25Zm9.03 6.03-3.25 3.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l1.97-1.97H4.75a.75.75 0 0 1 0-1.5h4.69L7.47 5.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l3.25 3.25a.75.75 0 0 1 0 1.06Z\"></path>","discussion-closed":"<path d=\"M0 2.75C0 1.783.784 1 1.75 1h8.5c.967 0 1.75.783 1.75 1.75v5.5A1.75 1.75 0 0 1 10.25 10H7.061l-2.574 2.573A1.457 1.457 0 0 1 2 11.543V10h-.25A1.75 1.75 0 0 1 0 8.25Zm1.75-.25a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h1a.75.75 0 0 1 .75.75v2.189L6.22 8.72a.747.747 0 0 1 .53-.22h3.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25Zm12.5 2h-.5a.75.75 0 0 1 0-1.5h.5c.967 0 1.75.783 1.75 1.75v5.5A1.75 1.75 0 0 1 14.25 12H14v1.543a1.457 1.457 0 0 1-2.487 1.03L9.22 12.28a.749.749 0 1 1 1.06-1.06l2.22 2.219V11.25a.75.75 0 0 1 .75-.75h1a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25Zm-5.47.28-3 3a.747.747 0 0 1-1.06 0l-1.5-1.5a.749.749 0 1 1 1.06-1.06l.97.969L7.72 3.72a.749.749 0 1 1 1.06 1.06Z\"></path>","discussion-duplicate":"<path d=\"M0 2.75C0 1.783.784 1 1.75 1h8.5c.967 0 1.75.783 1.75 1.75v5.5A1.75 1.75 0 0 1 10.25 10H7.061l-2.574 2.573A1.457 1.457 0 0 1 2 11.543V10h-.25A1.75 1.75 0 0 1 0 8.25Zm1.75-.25a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h1a.75.75 0 0 1 .75.75v2.189L6.22 8.72a.747.747 0 0 1 .53-.22h3.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25Zm12.5 2h-.5a.75.75 0 0 1 0-1.5h.5c.967 0 1.75.783 1.75 1.75v5.5A1.75 1.75 0 0 1 14.25 12H14v1.543a1.457 1.457 0 0 1-2.487 1.03L9.22 12.28a.749.749 0 1 1 1.06-1.06l2.22 2.219V11.25a.75.75 0 0 1 .75-.75h1a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25Zm-6.282.03L5.03 7.468a.749.749 0 1 1-1.06-1.061L6.907 3.47a.75.75 0 0 1 1.061 1.06Z\"></path>","discussion-outdated":"<path d=\"M0 2.75C0 1.783.784 1 1.75 1h8.5c.967 0 1.75.783 1.75 1.75v5.5A1.75 1.75 0 0 1 10.25 10H7.061l-2.574 2.573A1.457 1.457 0 0 1 2 11.543V10h-.25A1.75 1.75 0 0 1 0 8.25Zm1.75-.25a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h1a.75.75 0 0 1 .75.75v2.189L6.22 8.72a.747.747 0 0 1 .53-.22h3.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25Zm12.5 2h-.5a.75.75 0 0 1 0-1.5h.5c.967 0 1.75.783 1.75 1.75v5.5A1.75 1.75 0 0 1 14.25 12H14v1.543a1.457 1.457 0 0 1-2.487 1.03L9.22 12.28a.749.749 0 1 1 1.06-1.06l2.22 2.219V11.25a.75.75 0 0 1 .75-.75h1a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25ZM6.5 4v1.492l.466.187.036.015.812.375a.75.75 0 1 1-.628 1.362l-.795-.367-.92-.368A.75.75 0 0 1 5 6V4a.75.75 0 0 1 1.5 0Z\"></path>","dot":"<path d=\"M4 8a4 4 0 1 1 8 0 4 4 0 0 1-8 0Zm4-2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z\"></path>","dot-fill":"<path d=\"M8 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z\"></path>","download":"<path d=\"M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14Z\"></path><path d=\"M7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z\"></path>","duplicate":"<path d=\"M10.5 3a.75.75 0 0 1 .75.75v1h1a.75.75 0 0 1 0 1.5h-1v1a.75.75 0 0 1-1.5 0v-1h-1a.75.75 0 0 1 0-1.5h1v-1A.75.75 0 0 1 10.5 3Z\"></path><path d=\"M6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25v-7.5C5 .784 5.784 0 6.75 0ZM6.5 1.75v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25h-7.5a.25.25 0 0 0-.25.25Z\"></path><path d=\"M1.75 5A1.75 1.75 0 0 0 0 6.75v7.5C0 15.216.784 16 1.75 16h7.5A1.75 1.75 0 0 0 11 14.25v-1.5a.75.75 0 0 0-1.5 0v1.5a.25.25 0 0 1-.25.25h-7.5a.25.25 0 0 1-.25-.25v-7.5a.25.25 0 0 1 .25-.25h1.5a.75.75 0 0 0 0-1.5h-1.5Z\"></path>","ellipsis":"<path d=\"M0 5.75C0 4.784.784 4 1.75 4h12.5c.966 0 1.75.784 1.75 1.75v4.5A1.75 1.75 0 0 1 14.25 12H1.75A1.75 1.75 0 0 1 0 10.25ZM12 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM7 8a1 1 0 1 0 2 0 1 1 0 0 0-2 0ZM4 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z\"></path>","eye":"<path d=\"M8 2c1.981 0 3.671.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.45.678-1.367 1.932-2.637 3.023C11.67 13.008 9.981 14 8 14c-1.981 0-3.671-.992-4.933-2.078C1.797 10.83.88 9.576.43 8.898a1.62 1.62 0 0 1 0-1.798c.45-.677 1.367-1.931 2.637-3.022C4.33 2.992 6.019 2 8 2ZM1.679 7.932a.12.12 0 0 0 0 .136c.411.622 1.241 1.75 2.366 2.717C5.176 11.758 6.527 12.5 8 12.5c1.473 0 2.825-.742 3.955-1.715 1.124-.967 1.954-2.096 2.366-2.717a.12.12 0 0 0 0-.136c-.412-.621-1.242-1.75-2.366-2.717C10.824 4.242 9.473 3.5 8 3.5c-1.473 0-2.825.742-3.955 1.715-1.124.967-1.954 2.096-2.366 2.717ZM8 10a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 10Z\"></path>","eye-closed":"<path d=\"M.143 2.31a.75.75 0 0 1 1.047-.167l14.5 10.5a.75.75 0 1 1-.88 1.214l-2.248-1.628C11.346 13.19 9.792 14 8 14c-1.981 0-3.67-.992-4.933-2.078C1.797 10.832.88 9.577.43 8.9a1.619 1.619 0 0 1 0-1.797c.353-.533.995-1.42 1.868-2.305L.31 3.357A.75.75 0 0 1 .143 2.31Zm1.536 5.622A.12.12 0 0 0 1.657 8c0 .021.006.045.022.068.412.621 1.242 1.75 2.366 2.717C5.175 11.758 6.527 12.5 8 12.5c1.195 0 2.31-.488 3.29-1.191L9.063 9.695A2 2 0 0 1 6.058 7.52L3.529 5.688a14.207 14.207 0 0 0-1.85 2.244ZM8 3.5c-.516 0-1.017.09-1.499.251a.75.75 0 1 1-.473-1.423A6.207 6.207 0 0 1 8 2c1.981 0 3.67.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.11.166-.248.365-.41.587a.75.75 0 1 1-1.21-.887c.148-.201.272-.382.371-.53a.119.119 0 0 0 0-.137c-.412-.621-1.242-1.75-2.366-2.717C10.825 4.242 9.473 3.5 8 3.5Z\"></path>","feed-discussion":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16ZM4 5v5a1 1 0 0 0 1 1h1v1.5a.5.5 0 0 0 .854.354L8.707 11H11a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1Z\"></path>","feed-forked":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16ZM6 6.928a1.75 1.75 0 1 0-1 0V7.5A1.5 1.5 0 0 0 6.5 9h1v1.072a1.75 1.75 0 1 0 1 0V9h1A1.5 1.5 0 0 0 11 7.5v-.572a1.75 1.75 0 1 0-1 0V7.5a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5Z\"></path>","feed-heart":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm2.33-11.5c-1.22 0-1.83.5-2.323 1.136C7.513 5 6.903 4.5 5.682 4.5c-1.028 0-2.169.784-2.169 2.5 0 1.499 1.493 3.433 3.246 4.517.52.321.89.479 1.248.484.357-.005.728-.163 1.247-.484C11.007 10.433 12.5 8.5 12.5 7c0-1.716-1.14-2.5-2.17-2.5Z\"></path>","feed-issue-closed":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0Zm3.457 6.957a.999.999 0 1 0-1.414-1.414L7.25 8.336 5.957 7.043a.999.999 0 1 0-1.414 1.414l2 2a.999.999 0 0 0 1.414 0Z\"></path>","feed-issue-draft":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM3.802 7.334a.75.75 0 0 0-1.482-.233 5.8 5.8 0 0 0 0 1.798.749.749 0 1 0 1.482-.233 4.296 4.296 0 0 1 0-1.332ZM8 2.25a5.8 5.8 0 0 0-.899.07.749.749 0 1 0 .233 1.482 4.296 4.296 0 0 1 1.332 0 .75.75 0 0 0 .233-1.482A5.8 5.8 0 0 0 8 2.25Zm-.666 9.948a.75.75 0 0 0-.233 1.482 5.8 5.8 0 0 0 1.798 0 .749.749 0 1 0-.233-1.482 4.296 4.296 0 0 1-1.332 0Zm6.346-5.097a.749.749 0 1 0-1.482.233 4.296 4.296 0 0 1 0 1.332.75.75 0 0 0 1.482.233 5.8 5.8 0 0 0 0-1.798Zm-8.178-2.54a.75.75 0 0 0-.882-1.213A5.77 5.77 0 0 0 3.348 4.62a.749.749 0 1 0 1.213.882c.263-.361.58-.678.941-.941Zm-.941 5.937a.75.75 0 0 0-1.213.882 5.77 5.77 0 0 0 1.272 1.272.749.749 0 1 0 .882-1.213 4.285 4.285 0 0 1-.941-.941Zm6.819-7.15a.749.749 0 1 0-.882 1.213c.36.263.679.58.941.941a.75.75 0 0 0 1.213-.882 5.77 5.77 0 0 0-1.272-1.272Zm1.272 8.032a.749.749 0 1 0-1.213-.882c-.262.36-.581.679-.941.941a.75.75 0 0 0 .882 1.213 5.77 5.77 0 0 0 1.272-1.272Z\"></path>","feed-issue-open":"<path d=\"M3.75 8a4.25 4.25 0 1 1 8.5 0 4.25 4.25 0 0 1-8.5 0ZM9.5 8a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 9.5 8Z\"></path><path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-5.75a5.75 5.75 0 1 0 0 11.5 5.75 5.75 0 1 0 0-11.5Z\"></path>","feed-issue-reopen":"<path d=\"M.5 8a8 8 0 1 1 16 0 8 8 0 0 1-16 0Zm3.427-4.323a.25.25 0 0 0-.427.177V6c0 .138.112.25.25.25h2.146a.25.25 0 0 0 .177-.427l-.524-.524a4.003 4.003 0 0 1 6.862 1.858.75.75 0 0 0 1.467-.314 5.502 5.502 0 0 0-9.39-2.605Zm9.573 8.469V10a.25.25 0 0 0-.25-.25h-2.146a.25.25 0 0 0-.177.427l.524.524a4.002 4.002 0 0 1-6.862-1.858.75.75 0 0 0-1.467.314 5.502 5.502 0 0 0 9.39 2.605l.561.561a.25.25 0 0 0 .427-.177ZM10 8a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 10 8Z\"></path>","feed-merged":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm.25-11.25A1.75 1.75 0 1 0 6 6.428v3.144a1.75 1.75 0 1 0 1 0V8.236A2.99 2.99 0 0 0 9 9h.571a1.75 1.75 0 1 0 0-1H9a2 2 0 0 1-1.957-1.586A1.75 1.75 0 0 0 8.25 4.75Z\"></path>","feed-person":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm.847-8.145a2.502 2.502 0 1 0-1.694 0C5.471 8.261 4 9.775 4 11c0 .395.145.995 1 .995h6c.855 0 1-.6 1-.995 0-1.224-1.47-2.74-3.153-3.145Z\"></path>","feed-plus":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0Zm1.062 4.312a1 1 0 1 0-2 0v2.75h-2.75a1 1 0 0 0 0 2h2.75v2.75a1 1 0 1 0 2 0v-2.75h2.75a1 1 0 1 0 0-2h-2.75Z\"></path>","feed-public":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm4.5.25v3a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1H7v-1.5a1.5 1.5 0 0 1 2.443-1.167.75.75 0 0 0 .943-1.166A3 3 0 0 0 5.5 5.75v1.5a1 1 0 0 0-1 1Z\"></path>","feed-pull-request-closed":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM5.5 12.25A1.75 1.75 0 0 0 6 8.822V6.928A1.752 1.752 0 0 0 5.5 3.5 1.75 1.75 0 0 0 5 6.928v1.894a1.752 1.752 0 0 0 .5 3.428Zm5-5a.5.5 0 0 0-.5.5v1.072a1.752 1.752 0 0 0 .5 3.428 1.75 1.75 0 0 0 .5-3.428V7.75a.5.5 0 0 0-.5-.5Zm1.255-2.763a.5.5 0 0 0-.707-.707l-.53.531-.531-.531a.5.5 0 0 0-.707.707l.531.531-.531.53a.5.5 0 0 0 .707.707l.531-.53.53.53a.5.5 0 0 0 .707-.707l-.53-.53Z\"></path>","feed-pull-request-draft":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm7.25 2.5c0-.793-.527-1.462-1.25-1.678V6.928A1.752 1.752 0 0 0 5.5 3.5 1.75 1.75 0 0 0 5 6.928v1.894a1.752 1.752 0 0 0 .5 3.428 1.75 1.75 0 0 0 1.75-1.75Zm3.25 1.75a1.75 1.75 0 1 0 .001-3.499 1.75 1.75 0 0 0-.001 3.499Zm0-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm.75-3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z\"></path>","feed-pull-request-open":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm6.75 2.5c0-.793-.527-1.462-1.25-1.678V6.928A1.752 1.752 0 0 0 5 3.5a1.75 1.75 0 0 0-.5 3.428v1.894A1.752 1.752 0 0 0 5 12.25a1.75 1.75 0 0 0 1.75-1.75Zm3.25-5h.25a.5.5 0 0 1 .5.5v2.822a1.752 1.752 0 0 0 .5 3.428 1.75 1.75 0 0 0 .5-3.428V6a1.5 1.5 0 0 0-1.5-1.5H10V3.129a.25.25 0 0 0-.427-.177L7.702 4.823a.25.25 0 0 0 0 .354l1.871 1.871A.25.25 0 0 0 10 6.871Z\"></path>","feed-repo":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16ZM5.5 4A1.5 1.5 0 0 0 4 5.5v5c0 .828.5 1.5 1 1.5v-1a1 1 0 0 1 1-1h5v1h-1v1h1.5a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5Zm.5 7.25v2.514a.25.25 0 0 0 .426.178l.898-.888a.25.25 0 0 1 .352 0l.898.888A.25.25 0 0 0 9 13.764V11H6.25a.25.25 0 0 0-.25.25Z\"></path>","feed-rocket":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm3.031-12a4.38 4.38 0 0 0-3.097 1.283l-.23.229c-.156.157-.308.32-.452.49H5.65a.876.876 0 0 0-.746.417l-.856 1.388a.377.377 0 0 0 .21.556l1.552.477 1.35 1.35.478 1.553a.374.374 0 0 0 .555.21l1.389-.855a.876.876 0 0 0 .416-.746V8.747c.17-.144.333-.295.49-.452l.23-.23A4.379 4.379 0 0 0 12 4.969v-.093A.876.876 0 0 0 11.124 4Zm-5.107 7.144h-.001a.809.809 0 0 0-1.33-.881c-.395.394-.564 1.258-.62 1.62a.12.12 0 0 0 .035.108.12.12 0 0 0 .108.035c.362-.056 1.226-.225 1.62-.619a.803.803 0 0 0 .188-.263Z\"></path>","feed-star":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm.252-12.932a.476.476 0 0 0-.682.195l-1.2 2.432-2.684.39a.477.477 0 0 0-.266.816l1.944 1.892-.46 2.674a.479.479 0 0 0 .694.504L8 10.709l2.4 1.261a.478.478 0 0 0 .694-.504l-.458-2.673L12.578 6.9a.479.479 0 0 0-.265-.815l-2.685-.39-1.2-2.432a.473.473 0 0 0-.176-.195Z\"></path>","feed-tag":"<path d=\"M7.22 6.5a.72.72 0 1 1-1.44 0 .72.72 0 0 1 1.44 0Z\"></path><path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16ZM4 5v3.38c.001.397.159.778.44 1.059l3.211 3.213a1.202 1.202 0 0 0 1.698 0l3.303-3.303a1.202 1.202 0 0 0 0-1.698L9.439 4.44A1.5 1.5 0 0 0 8.379 4H5a1 1 0 0 0-1 1Z\"></path>","feed-trophy":"<path d=\"M11 5h1v1.146a1 1 0 0 1-.629.928L11 7.223V5ZM5 7.223l-.371-.149A1 1 0 0 1 4 6.146V5h1v2.223Z\"></path><path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16ZM3 5v1.146a2 2 0 0 0 1.257 1.858l.865.346a3.005 3.005 0 0 0 2.294 2.093C7.22 11.404 6.658 12 5.502 12H5.5a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1c-1.158 0-1.72-.595-1.916-1.557a3.005 3.005 0 0 0 2.294-2.094l.865-.346A2 2 0 0 0 13 6.146V5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1Z\"></path>","file":"<path d=\"M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 9 4.25V1.5Zm6.75.062V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z\"></path>","file-added":"<path d=\"M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V4.664a.25.25 0 0 0-.073-.177l-2.914-2.914a.25.25 0 0 0-.177-.073Zm4.48 3.758a.75.75 0 0 1 .755.745l.01 1.497h1.497a.75.75 0 0 1 0 1.5H9v1.507a.75.75 0 0 1-1.5 0V9.005l-1.502.01a.75.75 0 0 1-.01-1.5l1.507-.01-.01-1.492a.75.75 0 0 1 .745-.755Z\"></path>","file-badge":"<path d=\"M2.75 1.5a.25.25 0 0 0-.25.25v11.5c0 .138.112.25.25.25h3.5a.75.75 0 0 1 0 1.5h-3.5A1.75 1.75 0 0 1 1 13.25V1.75C1 .784 1.784 0 2.75 0h8a1.75 1.75 0 0 1 1.508.862.75.75 0 1 1-1.289.768.25.25 0 0 0-.219-.13h-8Z\"></path><path d=\"M8 7a3.999 3.999 0 0 1 7.605-1.733 4 4 0 0 1-1.115 4.863l.995 4.973a.75.75 0 0 1-.991.852l-2.409-.876a.248.248 0 0 0-.17 0l-2.409.876a.75.75 0 0 1-.991-.852l.994-4.973A3.994 3.994 0 0 1 8 7Zm4-2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm0 6.5c-.373 0-.745-.051-1.104-.154l-.649 3.243 1.155-.42c.386-.14.81-.14 1.196 0l1.155.42-.649-3.243A4.004 4.004 0 0 1 12 11Z\"></path>","file-binary":"<path d=\"M4 1.75C4 .784 4.784 0 5.75 0h5.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v8.586A1.75 1.75 0 0 1 14.25 15h-9a.75.75 0 0 1 0-1.5h9a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 10 4.25V1.5H5.75a.25.25 0 0 0-.25.25v2a.75.75 0 0 1-1.5 0Zm-4 6C0 6.784.784 6 1.75 6h1.5C4.216 6 5 6.784 5 7.75v2.5A1.75 1.75 0 0 1 3.25 12h-1.5A1.75 1.75 0 0 1 0 10.25ZM6.75 6h1.5a.75.75 0 0 1 .75.75v3.75h.75a.75.75 0 0 1 0 1.5h-3a.75.75 0 0 1 0-1.5h.75v-3h-.75a.75.75 0 0 1 0-1.5Zm-5 1.5a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h1.5a.25.25 0 0 0 .25-.25v-2.5a.25.25 0 0 0-.25-.25Zm9.75-5.938V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z\"></path>","file-code":"<path d=\"M4 1.75C4 .784 4.784 0 5.75 0h5.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v8.586A1.75 1.75 0 0 1 14.25 15h-9a.75.75 0 0 1 0-1.5h9a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 10 4.25V1.5H5.75a.25.25 0 0 0-.25.25v2.5a.75.75 0 0 1-1.5 0Zm1.72 4.97a.75.75 0 0 1 1.06 0l2 2a.75.75 0 0 1 0 1.06l-2 2a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l1.47-1.47-1.47-1.47a.75.75 0 0 1 0-1.06ZM3.28 7.78 1.81 9.25l1.47 1.47a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-2-2a.75.75 0 0 1 0-1.06l2-2a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Zm8.22-6.218V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z\"></path>","file-diff":"<path d=\"M1 1.75C1 .784 1.784 0 2.75 0h7.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V4.664a.25.25 0 0 0-.073-.177l-2.914-2.914a.25.25 0 0 0-.177-.073ZM8 3.25a.75.75 0 0 1 .75.75v1.5h1.5a.75.75 0 0 1 0 1.5h-1.5v1.5a.75.75 0 0 1-1.5 0V7h-1.5a.75.75 0 0 1 0-1.5h1.5V4A.75.75 0 0 1 8 3.25Zm-3 8a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z\"></path>","file-directory":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1H5c.55 0 1.07.26 1.4.7l.9 1.2a.25.25 0 0 0 .2.1h6.75c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25Zm1.75-.25a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H7.5c-.55 0-1.07-.26-1.4-.7l-.9-1.2a.25.25 0 0 0-.2-.1Z\"></path>","file-directory-fill":"<path d=\"M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75Z\"></path>","file-directory-open-fill":"<path d=\"M.513 1.513A1.75 1.75 0 0 1 1.75 1h3.5c.55 0 1.07.26 1.4.7l.9 1.2a.25.25 0 0 0 .2.1H13a1 1 0 0 1 1 1v.5H2.75a.75.75 0 0 0 0 1.5h11.978a1 1 0 0 1 .994 1.117L15 13.25A1.75 1.75 0 0 1 13.25 15H1.75A1.75 1.75 0 0 1 0 13.25V2.75c0-.464.184-.91.513-1.237Z\"></path>","file-directory-symlink":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1H5a1.75 1.75 0 0 1 1.4.7l.9 1.2a.25.25 0 0 0 .2.1h6.75c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 15H5.375a.75.75 0 0 1 0-1.5h8.875a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25H7.5a1.75 1.75 0 0 1-1.4-.7l-.9-1.2a.25.25 0 0 0-.2-.1H1.75a.25.25 0 0 0-.25.25v3a.75.75 0 0 1-1.5 0v-3Z\"></path><path d=\"M1.5 12.237a2.25 2.25 0 0 1 2.262-2.249L4 9.989v1.938c0 .218.26.331.42.183l2.883-2.677a.25.25 0 0 0 0-.366L4.42 6.39a.25.25 0 0 0-.42.183v1.916l-.229-.001A3.75 3.75 0 0 0 0 12.237v1.013a.75.75 0 0 0 1.5 0v-1.013Z\"></path>","file-media":"<path d=\"M16 13.25A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25V2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75ZM1.75 2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h.94l.03-.03 6.077-6.078a1.75 1.75 0 0 1 2.412-.06L14.5 10.31V2.75a.25.25 0 0 0-.25-.25Zm12.5 11a.25.25 0 0 0 .25-.25v-.917l-4.298-3.889a.25.25 0 0 0-.344.009L4.81 13.5ZM7 6a2 2 0 1 1-3.999.001A2 2 0 0 1 7 6ZM5.5 6a.5.5 0 1 0-1 0 .5.5 0 0 0 1 0Z\"></path>","file-moved":"<path d=\"M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-3.5a.75.75 0 0 1 0-1.5h3.5a.25.25 0 0 0 .25-.25V4.664a.25.25 0 0 0-.073-.177l-2.914-2.914a.25.25 0 0 0-.177-.073H3.75a.25.25 0 0 0-.25.25v6.5a.75.75 0 0 1-1.5 0v-6.5Z\"></path><path d=\"m5.427 15.573 3.146-3.146a.25.25 0 0 0 0-.354L5.427 8.927A.25.25 0 0 0 5 9.104V11.5H.75a.75.75 0 0 0 0 1.5H5v2.396c0 .223.27.335.427.177Z\"></path>","file-removed":"<path d=\"M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V4.664a.25.25 0 0 0-.073-.177l-2.914-2.914a.25.25 0 0 0-.177-.073Zm4.5 6h2.242a.75.75 0 0 1 0 1.5h-2.24l-2.254.015a.75.75 0 0 1-.01-1.5Z\"></path>","file-submodule":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1H5c.55 0 1.07.26 1.4.7l.9 1.2a.25.25 0 0 0 .2.1h6.75c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25Zm9.42 9.36 2.883-2.677a.25.25 0 0 0 0-.366L9.42 6.39a.249.249 0 0 0-.42.183V8.5H4.75a.75.75 0 0 0 0 1.5H9v1.927c0 .218.26.331.42.183Z\"></path>","file-symlink-file":"<path d=\"M2 1.75C2 .784 2.784 0 3.75 0h5.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v8.586A1.75 1.75 0 0 1 12.25 15h-7a.75.75 0 0 1 0-1.5h7a.25.25 0 0 0 .25-.25V6H9.75A1.75 1.75 0 0 1 8 4.25V1.5H3.75a.25.25 0 0 0-.25.25V4.5a.75.75 0 0 1-1.5 0Zm-.5 10.487v1.013a.75.75 0 0 1-1.5 0v-1.012a3.748 3.748 0 0 1 3.77-3.749L4 8.49V6.573a.25.25 0 0 1 .42-.183l2.883 2.678a.25.25 0 0 1 0 .366L4.42 12.111a.25.25 0 0 1-.42-.183V9.99l-.238-.003a2.25 2.25 0 0 0-2.262 2.25Zm8-10.675V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z\"></path>","file-zip":"<path d=\"M3.5 1.75v11.5c0 .09.048.173.126.217a.75.75 0 0 1-.752 1.298A1.748 1.748 0 0 1 2 13.25V1.75C2 .784 2.784 0 3.75 0h5.586c.464 0 .909.185 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v8.586A1.75 1.75 0 0 1 12.25 15h-.5a.75.75 0 0 1 0-1.5h.5a.25.25 0 0 0 .25-.25V4.664a.25.25 0 0 0-.073-.177L9.513 1.573a.25.25 0 0 0-.177-.073H7.25a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5h-3a.25.25 0 0 0-.25.25Zm3.75 8.75h.5c.966 0 1.75.784 1.75 1.75v3a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1-.75-.75v-3c0-.966.784-1.75 1.75-1.75ZM6 5.25a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 6 5.25Zm.75 2.25h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM8 6.75A.75.75 0 0 1 8.75 6h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 8 6.75ZM8.75 3h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM8 9.75A.75.75 0 0 1 8.75 9h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 8 9.75Zm-1 2.5v2.25h1v-2.25a.25.25 0 0 0-.25-.25h-.5a.25.25 0 0 0-.25.25Z\"></path>","filter":"<path d=\"M.75 3h14.5a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1 0-1.5ZM3 7.75A.75.75 0 0 1 3.75 7h8.5a.75.75 0 0 1 0 1.5h-8.5A.75.75 0 0 1 3 7.75Zm3 4a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z\"></path>","filter-remove":"<path d=\"M14.384 4.57a.752.752 0 0 0 1.061 0 .752.752 0 0 0 0-1.061l-.884-.884.883-.884A.75.75 0 0 0 14.384.68l-.884.884-.884-.884a.75.75 0 0 0-1.06 1.061l.883.884-.883.884a.75.75 0 0 0 1.06 1.061l.884-.884.884.884ZM.75 3a.75.75 0 0 0 0 1.5H9A.75.75 0 0 0 9 3H.75ZM3 7.75A.75.75 0 0 1 3.75 7h8.5a.75.75 0 0 1 0 1.5h-8.5A.75.75 0 0 1 3 7.75Zm3 4a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z\"></path>","fiscal-host":"<path d=\"M10 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z\"></path><path d=\"M4 9.25h-.75a.75.75 0 0 1 0-1.5H4v-1.5h-.75a.75.75 0 0 1 0-1.5H4V3.5a1 1 0 0 1 1-1h7.5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1ZM5.5 4v.793a.75.75 0 0 1 0 1.414v1.586a.75.75 0 0 1 0 1.414V10H12V4Z\"></path><path d=\"M12.75 14.25V14h-9.5v.25a.75.75 0 0 1-1.5 0V14A1.75 1.75 0 0 1 0 12.25V1.75C0 .784.784 0 1.75 0h12.5C15.217 0 16 .784 16 1.75v10.5A1.75 1.75 0 0 1 14.25 14v.25a.75.75 0 0 1-1.5 0ZM1.75 1.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25Z\"></path>","flame":"<path d=\"M9.533.753V.752c.217 2.385 1.463 3.626 2.653 4.81C13.37 6.74 14.498 7.863 14.498 10c0 3.5-3 6-6.5 6S1.5 13.512 1.5 10c0-1.298.536-2.56 1.425-3.286.376-.308.862 0 1.035.454C4.46 8.487 5.581 8.419 6 8c.282-.282.341-.811-.003-1.5C4.34 3.187 7.035.75 8.77.146c.39-.137.726.194.763.607ZM7.998 14.5c2.832 0 5-1.98 5-4.5 0-1.463-.68-2.19-1.879-3.383l-.036-.037c-1.013-1.008-2.3-2.29-2.834-4.434-.322.256-.63.579-.864.953-.432.696-.621 1.58-.046 2.73.473.947.67 2.284-.278 3.232-.61.61-1.545.84-2.403.633a2.79 2.79 0 0 1-1.436-.874A3.198 3.198 0 0 0 3 10c0 2.53 2.164 4.5 4.998 4.5Z\"></path>","fold":"<path d=\"M10.896 2H8.75V.75a.75.75 0 0 0-1.5 0V2H5.104a.25.25 0 0 0-.177.427l2.896 2.896a.25.25 0 0 0 .354 0l2.896-2.896A.25.25 0 0 0 10.896 2ZM8.75 15.25a.75.75 0 0 1-1.5 0V14H5.104a.25.25 0 0 1-.177-.427l2.896-2.896a.25.25 0 0 1 .354 0l2.896 2.896a.25.25 0 0 1-.177.427H8.75v1.25Zm-6.5-6.5a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM6 8a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5A.75.75 0 0 1 6 8Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM12 8a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5A.75.75 0 0 1 12 8Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5Z\"></path>","fold-down":"<path d=\"m8.177 14.323 2.896-2.896a.25.25 0 0 0-.177-.427H8.75V7.764a.75.75 0 1 0-1.5 0V11H5.104a.25.25 0 0 0-.177.427l2.896 2.896a.25.25 0 0 0 .354 0ZM2.25 5a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM6 4.25a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5a.75.75 0 0 1 .75.75ZM8.25 5a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM12 4.25a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5a.75.75 0 0 1 .75.75Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5Z\"></path>","fold-up":"<path d=\"M7.823 1.677 4.927 4.573A.25.25 0 0 0 5.104 5H7.25v3.236a.75.75 0 1 0 1.5 0V5h2.146a.25.25 0 0 0 .177-.427L8.177 1.677a.25.25 0 0 0-.354 0ZM13.75 11a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Zm-3.75.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75ZM7.75 11a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5ZM4 11.75a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75ZM1.75 11a.75.75 0 0 0 0 1.5h.5a.75.75 0 0 0 0-1.5h-.5Z\"></path>","gear":"<path d=\"M8 0a8.2 8.2 0 0 1 .701.031C9.444.095 9.99.645 10.16 1.29l.288 1.107c.018.066.079.158.212.224.231.114.454.243.668.386.123.082.233.09.299.071l1.103-.303c.644-.176 1.392.021 1.82.63.27.385.506.792.704 1.218.315.675.111 1.422-.364 1.891l-.814.806c-.049.048-.098.147-.088.294.016.257.016.515 0 .772-.01.147.038.246.088.294l.814.806c.475.469.679 1.216.364 1.891a7.977 7.977 0 0 1-.704 1.217c-.428.61-1.176.807-1.82.63l-1.102-.302c-.067-.019-.177-.011-.3.071a5.909 5.909 0 0 1-.668.386c-.133.066-.194.158-.211.224l-.29 1.106c-.168.646-.715 1.196-1.458 1.26a8.006 8.006 0 0 1-1.402 0c-.743-.064-1.289-.614-1.458-1.26l-.289-1.106c-.018-.066-.079-.158-.212-.224a5.738 5.738 0 0 1-.668-.386c-.123-.082-.233-.09-.299-.071l-1.103.303c-.644.176-1.392-.021-1.82-.63a8.12 8.12 0 0 1-.704-1.218c-.315-.675-.111-1.422.363-1.891l.815-.806c.05-.048.098-.147.088-.294a6.214 6.214 0 0 1 0-.772c.01-.147-.038-.246-.088-.294l-.815-.806C.635 6.045.431 5.298.746 4.623a7.92 7.92 0 0 1 .704-1.217c.428-.61 1.176-.807 1.82-.63l1.102.302c.067.019.177.011.3-.071.214-.143.437-.272.668-.386.133-.066.194-.158.211-.224l.29-1.106C6.009.645 6.556.095 7.299.03 7.53.01 7.764 0 8 0Zm-.571 1.525c-.036.003-.108.036-.137.146l-.289 1.105c-.147.561-.549.967-.998 1.189-.173.086-.34.183-.5.29-.417.278-.97.423-1.529.27l-1.103-.303c-.109-.03-.175.016-.195.045-.22.312-.412.644-.573.99-.014.031-.021.11.059.19l.815.806c.411.406.562.957.53 1.456a4.709 4.709 0 0 0 0 .582c.032.499-.119 1.05-.53 1.456l-.815.806c-.081.08-.073.159-.059.19.162.346.353.677.573.989.02.03.085.076.195.046l1.102-.303c.56-.153 1.113-.008 1.53.27.161.107.328.204.501.29.447.222.85.629.997 1.189l.289 1.105c.029.109.101.143.137.146a6.6 6.6 0 0 0 1.142 0c.036-.003.108-.036.137-.146l.289-1.105c.147-.561.549-.967.998-1.189.173-.086.34-.183.5-.29.417-.278.97-.423 1.529-.27l1.103.303c.109.029.175-.016.195-.045.22-.313.411-.644.573-.99.014-.031.021-.11-.059-.19l-.815-.806c-.411-.406-.562-.957-.53-1.456a4.709 4.709 0 0 0 0-.582c-.032-.499.119-1.05.53-1.456l.815-.806c.081-.08.073-.159.059-.19a6.464 6.464 0 0 0-.573-.989c-.02-.03-.085-.076-.195-.046l-1.102.303c-.56.153-1.113.008-1.53-.27a4.44 4.44 0 0 0-.501-.29c-.447-.222-.85-.629-.997-1.189l-.289-1.105c-.029-.11-.101-.143-.137-.146a6.6 6.6 0 0 0-1.142 0ZM11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9.5 8a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 9.5 8Z\"></path>","gift":"<path d=\"M2 2.75A2.75 2.75 0 0 1 4.75 0c.983 0 1.873.42 2.57 1.232.268.318.497.668.68 1.042.183-.375.411-.725.68-1.044C9.376.42 10.266 0 11.25 0a2.75 2.75 0 0 1 2.45 4h.55c.966 0 1.75.784 1.75 1.75v2c0 .698-.409 1.301-1 1.582v4.918A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V9.332C.409 9.05 0 8.448 0 7.75v-2C0 4.784.784 4 1.75 4h.55c-.192-.375-.3-.8-.3-1.25ZM7.25 9.5H2.5v4.75c0 .138.112.25.25.25h4.5Zm1.5 0v5h4.5a.25.25 0 0 0 .25-.25V9.5Zm0-4V8h5.5a.25.25 0 0 0 .25-.25v-2a.25.25 0 0 0-.25-.25Zm-7 0a.25.25 0 0 0-.25.25v2c0 .138.112.25.25.25h5.5V5.5h-5.5Zm3-4a1.25 1.25 0 0 0 0 2.5h2.309c-.233-.818-.542-1.401-.878-1.793-.43-.502-.915-.707-1.431-.707ZM8.941 4h2.309a1.25 1.25 0 0 0 0-2.5c-.516 0-1 .205-1.43.707-.337.392-.646.975-.879 1.793Z\"></path>","git-branch":"<path d=\"M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z\"></path>","git-commit":"<path d=\"M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z\"></path>","git-compare":"<path d=\"M9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM6 12v-1.646a.25.25 0 0 1 .427-.177l2.396 2.396a.25.25 0 0 1 0 .354l-2.396 2.396A.25.25 0 0 1 6 15.146V13.5H5A2.5 2.5 0 0 1 2.5 11V5.372a2.25 2.25 0 1 1 1.5 0V11a1 1 0 0 0 1 1ZM4 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0ZM12.75 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z\"></path>","git-merge":"<path d=\"M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z\"></path>","git-merge-queue":"<path d=\"M3.75 4.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5ZM3 7.75a.75.75 0 0 1 1.5 0v2.878a2.251 2.251 0 1 1-1.5 0Zm.75 5.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm5-7.75a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm5.75 2.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-1.5 0a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z\"></path>","git-pull-request":"<path d=\"M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z\"></path>","git-pull-request-closed":"<path d=\"M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z\"></path>","git-pull-request-draft":"<path d=\"M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z\"></path>","globe":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM5.78 8.75a9.64 9.64 0 0 0 1.363 4.177c.255.426.542.832.857 1.215.245-.296.551-.705.857-1.215A9.64 9.64 0 0 0 10.22 8.75Zm4.44-1.5a9.64 9.64 0 0 0-1.363-4.177c-.307-.51-.612-.919-.857-1.215a9.927 9.927 0 0 0-.857 1.215A9.64 9.64 0 0 0 5.78 7.25Zm-5.944 1.5H1.543a6.507 6.507 0 0 0 4.666 5.5c-.123-.181-.24-.365-.352-.552-.715-1.192-1.437-2.874-1.581-4.948Zm-2.733-1.5h2.733c.144-2.074.866-3.756 1.58-4.948.12-.197.237-.381.353-.552a6.507 6.507 0 0 0-4.666 5.5Zm10.181 1.5c-.144 2.074-.866 3.756-1.58 4.948-.12.197-.237.381-.353.552a6.507 6.507 0 0 0 4.666-5.5Zm2.733-1.5a6.507 6.507 0 0 0-4.666-5.5c.123.181.24.365.353.552.714 1.192 1.436 2.874 1.58 4.948Z\"></path>","goal":"<path d=\"M13.637 2.363h-.001l1.676.335c.09.018.164.084.19.173a.25.25 0 0 1-.062.249l-1.373 1.374a.876.876 0 0 1-.619.256H12.31L9.45 7.611A1.5 1.5 0 1 1 6.5 8a1.501 1.501 0 0 1 1.889-1.449l2.861-2.862V2.552c0-.232.092-.455.256-.619L12.88.559a.25.25 0 0 1 .249-.062c.089.026.155.1.173.19Z\"></path><path d=\"M2 8a6 6 0 1 0 11.769-1.656.751.751 0 1 1 1.442-.413 7.502 7.502 0 0 1-12.513 7.371A7.501 7.501 0 0 1 10.069.789a.75.75 0 0 1-.413 1.442A6.001 6.001 0 0 0 2 8Z\"></path><path d=\"M5 8a3.002 3.002 0 0 0 4.699 2.476 3 3 0 0 0 1.28-2.827.748.748 0 0 1 1.045-.782.75.75 0 0 1 .445.61A4.5 4.5 0 1 1 8.516 3.53a.75.75 0 1 1-.17 1.49A3 3 0 0 0 5 8Z\"></path>","grabber":"<path d=\"M10 13a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm0-4a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm-4 4a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm5-9a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM6 5a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z\"></path>","graph":"<path d=\"M1.5 1.75V13.5h13.75a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1-.75-.75V1.75a.75.75 0 0 1 1.5 0Zm14.28 2.53-5.25 5.25a.75.75 0 0 1-1.06 0L7 7.06 4.28 9.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.25-3.25a.75.75 0 0 1 1.06 0L10 7.94l4.72-4.72a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","hash":"<path d=\"M6.368 1.01a.75.75 0 0 1 .623.859L6.57 4.5h3.98l.46-2.868a.75.75 0 0 1 1.48.237L12.07 4.5h2.18a.75.75 0 0 1 0 1.5h-2.42l-.64 4h2.56a.75.75 0 0 1 0 1.5h-2.8l-.46 2.869a.75.75 0 0 1-1.48-.237l.42-2.632H5.45l-.46 2.869a.75.75 0 0 1-1.48-.237l.42-2.632H1.75a.75.75 0 0 1 0-1.5h2.42l.64-4H2.25a.75.75 0 0 1 0-1.5h2.8l.46-2.868a.75.75 0 0 1 .858-.622ZM9.67 10l.64-4H6.33l-.64 4Z\"></path>","heading":"<path d=\"M3.75 2a.75.75 0 0 1 .75.75V7h7V2.75a.75.75 0 0 1 1.5 0v10.5a.75.75 0 0 1-1.5 0V8.5h-7v4.75a.75.75 0 0 1-1.5 0V2.75A.75.75 0 0 1 3.75 2Z\"></path>","heart":"<path d=\"m8 14.25.345.666a.75.75 0 0 1-.69 0l-.008-.004-.018-.01a7.152 7.152 0 0 1-.31-.17 22.055 22.055 0 0 1-3.434-2.414C2.045 10.731 0 8.35 0 5.5 0 2.836 2.086 1 4.25 1 5.797 1 7.153 1.802 8 3.02 8.847 1.802 10.203 1 11.75 1 13.914 1 16 2.836 16 5.5c0 2.85-2.045 5.231-3.885 6.818a22.066 22.066 0 0 1-3.744 2.584l-.018.01-.006.003h-.002ZM4.25 2.5c-1.336 0-2.75 1.164-2.75 3 0 2.15 1.58 4.144 3.365 5.682A20.58 20.58 0 0 0 8 13.393a20.58 20.58 0 0 0 3.135-2.211C12.92 9.644 14.5 7.65 14.5 5.5c0-1.836-1.414-3-2.75-3-1.373 0-2.609.986-3.029 2.456a.749.749 0 0 1-1.442 0C6.859 3.486 5.623 2.5 4.25 2.5Z\"></path>","heart-fill":"<path d=\"M7.655 14.916v-.001h-.002l-.006-.003-.018-.01a22.066 22.066 0 0 1-3.744-2.584C2.045 10.731 0 8.35 0 5.5 0 2.836 2.086 1 4.25 1 5.797 1 7.153 1.802 8 3.02 8.847 1.802 10.203 1 11.75 1 13.914 1 16 2.836 16 5.5c0 2.85-2.044 5.231-3.886 6.818a22.094 22.094 0 0 1-3.433 2.414 7.152 7.152 0 0 1-.31.17l-.018.01-.008.004a.75.75 0 0 1-.69 0Z\"></path>","history":"<path d=\"m.427 1.927 1.215 1.215a8.002 8.002 0 1 1-1.6 5.685.75.75 0 1 1 1.493-.154 6.5 6.5 0 1 0 1.18-4.458l1.358 1.358A.25.25 0 0 1 3.896 6H.25A.25.25 0 0 1 0 5.75V2.104a.25.25 0 0 1 .427-.177ZM7.75 4a.75.75 0 0 1 .75.75v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7 8.25v-3.5A.75.75 0 0 1 7.75 4Z\"></path>","home":"<path d=\"M6.906.664a1.749 1.749 0 0 1 2.187 0l5.25 4.2c.415.332.657.835.657 1.367v7.019A1.75 1.75 0 0 1 13.25 15h-3.5a.75.75 0 0 1-.75-.75V9H7v5.25a.75.75 0 0 1-.75.75h-3.5A1.75 1.75 0 0 1 1 13.25V6.23c0-.531.242-1.034.657-1.366l5.25-4.2Zm1.25 1.171a.25.25 0 0 0-.312 0l-5.25 4.2a.25.25 0 0 0-.094.196v7.019c0 .138.112.25.25.25H5.5V8.25a.75.75 0 0 1 .75-.75h3.5a.75.75 0 0 1 .75.75v5.25h2.75a.25.25 0 0 0 .25-.25V6.23a.25.25 0 0 0-.094-.195Z\"></path>","home-fill":"<path d=\"M6.906.384a1.75 1.75 0 0 1 2.187 0l5.25 4.2c.415.332.657.835.657 1.367v7.019a1.75 1.75 0 0 1-1.75 1.75h-2.5a.75.75 0 0 1-.75-.75V8.72H6v5.25a.75.75 0 0 1-.75.75h-2.5A1.75 1.75 0 0 1 1 12.97V5.95c0-.531.242-1.034.657-1.366l5.249-4.2Z\"></path>","horizontal-rule":"<path d=\"M0 7.75A.75.75 0 0 1 .75 7h14.5a.75.75 0 0 1 0 1.5H.75A.75.75 0 0 1 0 7.75Z\"></path>","hourglass":"<path d=\"M2.75 1h10.5a.75.75 0 0 1 0 1.5h-.75v1.25a4.75 4.75 0 0 1-1.9 3.8l-.333.25a.25.25 0 0 0 0 .4l.333.25a4.75 4.75 0 0 1 1.9 3.8v1.25h.75a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5h.75v-1.25a4.75 4.75 0 0 1 1.9-3.8l.333-.25a.25.25 0 0 0 0-.4L5.4 7.55a4.75 4.75 0 0 1-1.9-3.8V2.5h-.75a.75.75 0 0 1 0-1.5ZM11 2.5H5v1.25c0 1.023.482 1.986 1.3 2.6l.333.25c.934.7.934 2.1 0 2.8l-.333.25a3.251 3.251 0 0 0-1.3 2.6v1.25h6v-1.25a3.251 3.251 0 0 0-1.3-2.6l-.333-.25a1.748 1.748 0 0 1 0-2.8l.333-.25a3.251 3.251 0 0 0 1.3-2.6Z\"></path>","hubot":"<path d=\"M0 8a8 8 0 0 1 16 0v5.25a.75.75 0 0 1-1.5 0V8a6.5 6.5 0 1 0-13 0v5.25a.75.75 0 0 1-1.5 0Zm3-1.25C3 5.784 3.784 5 4.75 5h6.5c.966 0 1.75.784 1.75 1.75v1.5A1.75 1.75 0 0 1 11.25 10h-6.5A1.75 1.75 0 0 1 3 8.25Zm1.47-.53a.75.75 0 0 0 0 1.06l1.5 1.5a.75.75 0 0 0 1.06 0L8 7.81l.97.97a.75.75 0 0 0 1.06 0l1.5-1.5a.749.749 0 0 0-.326-1.275.749.749 0 0 0-.734.215l-.97.97-.97-.97a.75.75 0 0 0-1.06 0l-.97.97-.97-.97a.75.75 0 0 0-1.06 0Zm1.03 6.03a.75.75 0 0 1 .75-.75h3.5a.75.75 0 0 1 0 1.5h-3.5a.75.75 0 0 1-.75-.75Z\"></path>","id-badge":"<path d=\"M3 7.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5v-3Zm10 .25a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1 0-1.5h4.5a.75.75 0 0 1 .75.75ZM10.25 11a.75.75 0 0 0 0-1.5h-2.5a.75.75 0 0 0 0 1.5h2.5Z\"></path><path d=\"M7.25 0h1.5c.966 0 1.75.784 1.75 1.75V3h3.75c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25v-8.5C0 3.784.784 3 1.75 3H5.5V1.75C5.5.784 6.284 0 7.25 0Zm3.232 4.5A1.75 1.75 0 0 1 8.75 6h-1.5a1.75 1.75 0 0 1-1.732-1.5H1.75a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25ZM7 1.75v2.5c0 .138.112.25.25.25h1.5A.25.25 0 0 0 9 4.25v-2.5a.25.25 0 0 0-.25-.25h-1.5a.25.25 0 0 0-.25.25Z\"></path>","image":"<path d=\"M16 13.25A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25V2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75ZM1.75 2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h.94l.03-.03 6.077-6.078a1.75 1.75 0 0 1 2.412-.06L14.5 10.31V2.75a.25.25 0 0 0-.25-.25Zm12.5 11a.25.25 0 0 0 .25-.25v-.917l-4.298-3.889a.25.25 0 0 0-.344.009L4.81 13.5ZM7 6a2 2 0 1 1-3.999.001A2 2 0 0 1 7 6ZM5.5 6a.5.5 0 1 0-1 0 .5.5 0 0 0 1 0Z\"></path>","inbox":"<path d=\"M2.8 2.06A1.75 1.75 0 0 1 4.41 1h7.18c.7 0 1.333.417 1.61 1.06l2.74 6.395c.04.093.06.194.06.295v4.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25v-4.5c0-.101.02-.202.06-.295Zm1.61.44a.25.25 0 0 0-.23.152L1.887 8H4.75a.75.75 0 0 1 .6.3L6.625 10h2.75l1.275-1.7a.75.75 0 0 1 .6-.3h2.863L11.82 2.652a.25.25 0 0 0-.23-.152Zm10.09 7h-2.875l-1.275 1.7a.75.75 0 0 1-.6.3h-3.5a.75.75 0 0 1-.6-.3L4.375 9.5H1.5v3.75c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25Z\"></path>","infinity":"<path d=\"M8 6.984c.59-.533 1.204-1.066 1.825-1.493.797-.548 1.7-.991 2.675-.991C14.414 4.5 16 6.086 16 8s-1.586 3.5-3.5 3.5c-.975 0-1.878-.444-2.675-.991-.621-.427-1.235-.96-1.825-1.493-.59.533-1.204 1.066-1.825 1.493-.797.547-1.7.991-2.675.991C1.586 11.5 0 9.914 0 8s1.586-3.5 3.5-3.5c.975 0 1.878.443 2.675.991.621.427 1.235.96 1.825 1.493ZM9.114 8c.536.483 1.052.922 1.56 1.273.704.483 1.3.727 1.826.727 1.086 0 2-.914 2-2 0-1.086-.914-2-2-2-.525 0-1.122.244-1.825.727-.51.35-1.025.79-1.561 1.273ZM3.5 6c-1.086 0-2 .914-2 2 0 1.086.914 2 2 2 .525 0 1.122-.244 1.825-.727.51-.35 1.025-.79 1.561-1.273-.536-.483-1.052-.922-1.56-1.273C4.621 6.244 4.025 6 3.5 6Z\"></path>","info":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z\"></path>","issue-closed":"<path d=\"M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z\"></path><path d=\"M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z\"></path>","issue-draft":"<path d=\"M14.307 11.655a.75.75 0 0 1 .165 1.048 8.05 8.05 0 0 1-1.769 1.77.75.75 0 0 1-.883-1.214 6.552 6.552 0 0 0 1.44-1.439.75.75 0 0 1 1.047-.165Zm-2.652-9.962a.75.75 0 0 1 1.048-.165 8.05 8.05 0 0 1 1.77 1.769.75.75 0 0 1-1.214.883 6.552 6.552 0 0 0-1.439-1.44.75.75 0 0 1-.165-1.047ZM6.749.097a8.074 8.074 0 0 1 2.502 0 .75.75 0 1 1-.233 1.482 6.558 6.558 0 0 0-2.036 0A.751.751 0 0 1 6.749.097ZM.955 6.125a.75.75 0 0 1 .624.857 6.558 6.558 0 0 0 0 2.036.75.75 0 1 1-1.482.233 8.074 8.074 0 0 1 0-2.502.75.75 0 0 1 .858-.624Zm14.09 0a.75.75 0 0 1 .858.624c.13.829.13 1.673 0 2.502a.75.75 0 1 1-1.482-.233 6.558 6.558 0 0 0 0-2.036.75.75 0 0 1 .624-.857Zm-8.92 8.92a.75.75 0 0 1 .857-.624 6.558 6.558 0 0 0 2.036 0 .75.75 0 1 1 .233 1.482c-.829.13-1.673.13-2.502 0a.75.75 0 0 1-.624-.858Zm-4.432-3.39a.75.75 0 0 1 1.048.165 6.552 6.552 0 0 0 1.439 1.44.751.751 0 0 1-.883 1.212 8.05 8.05 0 0 1-1.77-1.769.75.75 0 0 1 .166-1.048Zm2.652-9.962A.75.75 0 0 1 4.18 2.74a6.556 6.556 0 0 0-1.44 1.44.751.751 0 0 1-1.212-.883 8.05 8.05 0 0 1 1.769-1.77.75.75 0 0 1 1.048.166Z\"></path>","issue-opened":"<path d=\"M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z\"></path><path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z\"></path>","issue-reopened":"<path d=\"M5.029 2.217a6.5 6.5 0 0 1 9.437 5.11.75.75 0 1 0 1.492-.154 8 8 0 0 0-14.315-4.03L.427 1.927A.25.25 0 0 0 0 2.104V5.75A.25.25 0 0 0 .25 6h3.646a.25.25 0 0 0 .177-.427L2.715 4.215a6.491 6.491 0 0 1 2.314-1.998ZM1.262 8.169a.75.75 0 0 0-1.22.658 8.001 8.001 0 0 0 14.315 4.03l1.216 1.216a.25.25 0 0 0 .427-.177V10.25a.25.25 0 0 0-.25-.25h-3.646a.25.25 0 0 0-.177.427l1.358 1.358a6.501 6.501 0 0 1-11.751-3.11.75.75 0 0 0-.272-.506Z\"></path><path d=\"M9.06 9.06a1.5 1.5 0 1 1-2.12-2.12 1.5 1.5 0 0 1 2.12 2.12Z\"></path>","issue-tracked-by":"<path d=\"M1.5 8a6.5 6.5 0 0 1 13 0A.75.75 0 0 0 16 8a8 8 0 1 0-8 8 .75.75 0 0 0 0-1.5A6.5 6.5 0 0 1 1.5 8Z\"></path><path d=\"M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm3.573 5.823-2.896-2.896a.25.25 0 0 1 0-.354l2.896-2.896a.25.25 0 0 1 .427.177V11.5h3.25a.75.75 0 0 1 0 1.5H12v2.146a.25.25 0 0 1-.427.177Z\"></path>","issue-tracks":"<path d=\"M1.5 8a6.5 6.5 0 0 1 13 0A.75.75 0 0 0 16 8a8 8 0 1 0-8 8 .75.75 0 0 0 0-1.5A6.5 6.5 0 0 1 1.5 8Z\"></path><path d=\"M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm1.5 1.75a.75.75 0 0 1 .75-.75h5a.75.75 0 0 1 0 1.5h-5a.75.75 0 0 1-.75-.75Zm2.75 2.25a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z\"></path>","italic":"<path d=\"M6 2.75A.75.75 0 0 1 6.75 2h6.5a.75.75 0 0 1 0 1.5h-2.505l-3.858 9H9.25a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5h2.505l3.858-9H6.75A.75.75 0 0 1 6 2.75Z\"></path>","iterations":"<path d=\"M2.5 7.25a4.75 4.75 0 0 1 9.5 0 .75.75 0 0 0 1.5 0 6.25 6.25 0 1 0-6.25 6.25H12v2.146c0 .223.27.335.427.177l2.896-2.896a.25.25 0 0 0 0-.354l-2.896-2.896a.25.25 0 0 0-.427.177V12H7.25A4.75 4.75 0 0 1 2.5 7.25Z\"></path>","kebab-horizontal":"<path d=\"M8 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM1.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm13 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z\"></path>","key":"<path d=\"M10.5 0a5.499 5.499 0 1 1-1.288 10.848l-.932.932a.749.749 0 0 1-.53.22H7v.75a.749.749 0 0 1-.22.53l-.5.5a.749.749 0 0 1-.53.22H5v.75a.749.749 0 0 1-.22.53l-.5.5a.749.749 0 0 1-.53.22h-2A1.75 1.75 0 0 1 0 14.25v-2c0-.199.079-.389.22-.53l4.932-4.932A5.5 5.5 0 0 1 10.5 0Zm-4 5.5c-.001.431.069.86.205 1.269a.75.75 0 0 1-.181.768L1.5 12.56v1.69c0 .138.112.25.25.25h1.69l.06-.06v-1.19a.75.75 0 0 1 .75-.75h1.19l.06-.06v-1.19a.75.75 0 0 1 .75-.75h1.19l1.023-1.025a.75.75 0 0 1 .768-.18A4 4 0 1 0 6.5 5.5ZM11 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z\"></path>","key-asterisk":"<path d=\"M0 2.75A2.75 2.75 0 0 1 2.75 0h10.5A2.75 2.75 0 0 1 16 2.75v10.5A2.75 2.75 0 0 1 13.25 16H2.75A2.75 2.75 0 0 1 0 13.25ZM2.75 1.5c-.69 0-1.25.56-1.25 1.25v10.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25V2.75c0-.69-.56-1.25-1.25-1.25Z\"></path><path d=\"M8 4a.75.75 0 0 1 .75.75V6.7l1.69-.975a.75.75 0 0 1 .75 1.3L9.5 8l1.69.976a.75.75 0 0 1-.75 1.298L8.75 9.3v1.951a.75.75 0 0 1-1.5 0V9.299l-1.69.976a.75.75 0 0 1-.75-1.3L6.5 8l-1.69-.975a.75.75 0 0 1 .75-1.3l1.69.976V4.75A.75.75 0 0 1 8 4Z\"></path>","law":"<path d=\"M8.75.75V2h.985c.304 0 .603.08.867.231l1.29.736c.038.022.08.033.124.033h2.234a.75.75 0 0 1 0 1.5h-.427l2.111 4.692a.75.75 0 0 1-.154.838l-.53-.53.529.531-.001.002-.002.002-.006.006-.006.005-.01.01-.045.04c-.21.176-.441.327-.686.45C14.556 10.78 13.88 11 13 11a4.498 4.498 0 0 1-2.023-.454 3.544 3.544 0 0 1-.686-.45l-.045-.04-.016-.015-.006-.006-.004-.004v-.001a.75.75 0 0 1-.154-.838L12.178 4.5h-.162c-.305 0-.604-.079-.868-.231l-1.29-.736a.245.245 0 0 0-.124-.033H8.75V13h2.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5h2.5V3.5h-.984a.245.245 0 0 0-.124.033l-1.289.737c-.265.15-.564.23-.869.23h-.162l2.112 4.692a.75.75 0 0 1-.154.838l-.53-.53.529.531-.001.002-.002.002-.006.006-.016.015-.045.04c-.21.176-.441.327-.686.45C4.556 10.78 3.88 11 3 11a4.498 4.498 0 0 1-2.023-.454 3.544 3.544 0 0 1-.686-.45l-.045-.04-.016-.015-.006-.006-.004-.004v-.001a.75.75 0 0 1-.154-.838L2.178 4.5H1.75a.75.75 0 0 1 0-1.5h2.234a.249.249 0 0 0 .125-.033l1.288-.737c.265-.15.564-.23.869-.23h.984V.75a.75.75 0 0 1 1.5 0Zm2.945 8.477c.285.135.718.273 1.305.273s1.02-.138 1.305-.273L13 6.327Zm-10 0c.285.135.718.273 1.305.273s1.02-.138 1.305-.273L3 6.327Z\"></path>","light-bulb":"<path d=\"M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z\"></path>","link":"<path d=\"m7.775 3.275 1.25-1.25a3.5 3.5 0 1 1 4.95 4.95l-2.5 2.5a3.5 3.5 0 0 1-4.95 0 .751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018 1.998 1.998 0 0 0 2.83 0l2.5-2.5a2.002 2.002 0 0 0-2.83-2.83l-1.25 1.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042Zm-4.69 9.64a1.998 1.998 0 0 0 2.83 0l1.25-1.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-1.25 1.25a3.5 3.5 0 1 1-4.95-4.95l2.5-2.5a3.5 3.5 0 0 1 4.95 0 .751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018 1.998 1.998 0 0 0-2.83 0l-2.5 2.5a1.998 1.998 0 0 0 0 2.83Z\"></path>","link-external":"<path d=\"M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z\"></path>","list-ordered":"<path d=\"M5 3.25a.75.75 0 0 1 .75-.75h8.5a.75.75 0 0 1 0 1.5h-8.5A.75.75 0 0 1 5 3.25Zm0 5a.75.75 0 0 1 .75-.75h8.5a.75.75 0 0 1 0 1.5h-8.5A.75.75 0 0 1 5 8.25Zm0 5a.75.75 0 0 1 .75-.75h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1-.75-.75ZM.924 10.32a.5.5 0 0 1-.851-.525l.001-.001.001-.002.002-.004.007-.011c.097-.144.215-.273.348-.384.228-.19.588-.392 1.068-.392.468 0 .858.181 1.126.484.259.294.377.673.377 1.038 0 .987-.686 1.495-1.156 1.845l-.047.035c-.303.225-.522.4-.654.597h1.357a.5.5 0 0 1 0 1H.5a.5.5 0 0 1-.5-.5c0-1.005.692-1.52 1.167-1.875l.035-.025c.531-.396.8-.625.8-1.078a.57.57 0 0 0-.128-.376C1.806 10.068 1.695 10 1.5 10a.658.658 0 0 0-.429.163.835.835 0 0 0-.144.153ZM2.003 2.5V6h.503a.5.5 0 0 1 0 1H.5a.5.5 0 0 1 0-1h.503V3.308l-.28.14a.5.5 0 0 1-.446-.895l1.003-.5a.5.5 0 0 1 .723.447Z\"></path>","list-unordered":"<path d=\"M5.75 2.5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5Zm0 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5Zm0 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5ZM2 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm1-6a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM2 4a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z\"></path>","location":"<path d=\"m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132v-.001a5 5 0 1 0-7.072 7.072L8 14.07l3.536-3.534a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 9Z\"></path>","lock":"<path d=\"M4 4a4 4 0 0 1 8 0v2h.25c.966 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25v-5.5C2 6.784 2.784 6 3.75 6H4Zm8.25 3.5h-8.5a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25ZM10.5 6V4a2.5 2.5 0 1 0-5 0v2Z\"></path>","log":"<path d=\"M5 8.25a.75.75 0 0 1 .75-.75h4a.75.75 0 0 1 0 1.5h-4A.75.75 0 0 1 5 8.25ZM4 10.5A.75.75 0 0 0 4 12h4a.75.75 0 0 0 0-1.5H4Z\"></path><path d=\"M13-.005c1.654 0 3 1.328 3 3 0 .982-.338 1.933-.783 2.818-.443.879-1.028 1.758-1.582 2.588l-.011.017c-.568.853-1.104 1.659-1.501 2.446-.398.789-.623 1.494-.623 2.136a1.5 1.5 0 1 0 2.333-1.248.75.75 0 0 1 .834-1.246A3 3 0 0 1 13 16H3a3 3 0 0 1-3-3c0-1.582.891-3.135 1.777-4.506.209-.322.418-.637.623-.946.473-.709.923-1.386 1.287-2.048H2.51c-.576 0-1.381-.133-1.907-.783A2.68 2.68 0 0 1 0 2.995a3 3 0 0 1 3-3Zm0 1.5a1.5 1.5 0 0 0-1.5 1.5c0 .476.223.834.667 1.132A.75.75 0 0 1 11.75 5.5H5.368c-.467 1.003-1.141 2.015-1.773 2.963-.192.289-.381.571-.558.845C2.13 10.711 1.5 11.916 1.5 13A1.5 1.5 0 0 0 3 14.5h7.401A2.989 2.989 0 0 1 10 13c0-.979.338-1.928.784-2.812.441-.874 1.023-1.748 1.575-2.576l.017-.026c.568-.853 1.103-1.658 1.501-2.448.398-.79.623-1.497.623-2.143 0-.838-.669-1.5-1.5-1.5Zm-10 0a1.5 1.5 0 0 0-1.5 1.5c0 .321.1.569.27.778.097.12.325.227.74.227h7.674A2.737 2.737 0 0 1 10 2.995c0-.546.146-1.059.401-1.5Z\"></path>","logo-gist":"<path d=\"M4.7 8.73v-1h3.52v5.69c-.78.37-1.95.64-3.59.64C1.11 14.06 0 11.37 0 8.03 0 4.69 1.13 2 4.63 2c1.62 0 2.64.33 3.28.66v1.05c-1.22-.5-2-.73-3.28-.73-2.57 0-3.48 2.21-3.48 5.06 0 2.85.91 5.05 3.47 5.05.89 0 1.98-.07 2.53-.34V8.73Zm10.98.69h.03c2.22.2 2.75.95 2.75 2.23 0 1.21-.76 2.41-3.14 2.41-.75 0-1.83-.19-2.33-.39v-.94c.47.17 1.22.36 2.33.36 1.62 0 2.06-.69 2.06-1.42 0-.71-.22-1.21-1.77-1.34-2.26-.2-2.73-1-2.73-2.08 0-1.11.72-2.31 2.92-2.31.73 0 1.56.09 2.25.39v.94c-.61-.2-1.22-.36-2.27-.36-1.55 0-1.88.57-1.88 1.34 0 .69.28 1.04 1.78 1.17Zm8.58-3.33v.85h-2.42v4.87c0 .95.53 1.34 1.5 1.34.2 0 .42 0 .61-.03v.89c-.17.03-.5.05-.69.05-1.31 0-2.5-.6-2.5-2.13v-5H19.2v-.48l1.56-.44V3.9l1.08-.31v2.5h2.42Zm-13.17-.03v6.41c0 .54.19.7.67.7v.89c-1.14 0-1.72-.47-1.72-1.72V6.06h1.05Zm.25-2.33c0 .44-.34.78-.78.78a.76.76 0 0 1-.77-.78c0-.44.32-.78.77-.78s.78.34.78.78Z\"></path>","logo-github":"<path d=\"M8.81 7.35v5.74c0 .04-.01.11-.06.13 0 0-1.25.89-3.31.89-2.49 0-5.44-.78-5.44-5.92S2.58 1.99 5.1 2c2.18 0 3.06.49 3.2.58.04.05.06.09.06.14L7.94 4.5c0 .09-.09.2-.2.17-.36-.11-.9-.33-2.17-.33-1.47 0-3.05.42-3.05 3.73s1.5 3.7 2.58 3.7c.92 0 1.25-.11 1.25-.11v-2.3H4.88c-.11 0-.19-.08-.19-.17V7.35c0-.09.08-.17.19-.17h3.74c.11 0 .19.08.19.17Zm35.85 2.33c0 3.43-1.11 4.41-3.05 4.41-1.64 0-2.52-.83-2.52-.83s-.04.46-.09.52c-.03.06-.08.08-.14.08h-1.48c-.1 0-.19-.08-.19-.17l.02-11.11c0-.09.08-.17.17-.17h2.13c.09 0 .17.08.17.17v3.77s.82-.53 2.02-.53l-.01-.02c1.2 0 2.97.45 2.97 3.88ZM27.68 2.43c.09 0 .17.08.17.17v11.11c0 .09-.08.17-.17.17h-2.13c-.09 0-.17-.08-.17-.17l.02-4.75h-3.31v4.75c0 .09-.08.17-.17.17h-2.13c-.08 0-.17-.08-.17-.17V2.6c0-.09.08-.17.17-.17h2.13c.09 0 .17.08.17.17v4.09h3.31V2.6c0-.09.08-.17.17-.17Zm8.26 3.64c.11 0 .19.08.19.17l-.02 7.47c0 .09-.06.17-.17.17H34.6c-.07 0-.14-.04-.16-.09-.03-.06-.08-.45-.08-.45s-1.13.77-2.52.77c-1.69 0-2.92-.55-2.92-2.75V6.25c0-.09.08-.17.17-.17h2.14c.09 0 .17.08.17.17V11c0 .75.22 1.09.97 1.09s1.3-.39 1.3-.39V6.26c0-.11.06-.19.17-.19Zm-17.406 5.971h.005a.177.177 0 0 1 .141.179v1.5c0 .07-.03.14-.09.16-.1.05-.74.22-1.27.22-1.16 0-2.86-.25-2.86-2.69V8.13h-1.11c-.09 0-.17-.08-.17-.19V6.58c0-.08.05-.15.13-.17.07-.01 1.16-.28 1.16-.28V3.96c0-.08.05-.13.14-.13h2.16c.09 0 .14.05.14.13v2.11h1.59c.08 0 .16.08.16.17v1.7c0 .11-.07.19-.16.19h-1.59v3.131c0 .47.27.83 1.05.83.247 0 .481-.049.574-.05ZM12.24 6.06c.09 0 .17.08.17.17v7.37c0 .18-.05.27-.25.27h-1.92c-.17 0-.3-.07-.3-.27V6.26c0-.11.08-.2.17-.2Zm29.99 3.78c0-1.81-.73-2.05-1.5-1.97-.6.04-1.08.34-1.08.34v3.52s.49.34 1.22.36c1.03.03 1.36-.34 1.36-2.25ZM11.19 2.68c.75 0 1.36.61 1.36 1.38 0 .77-.61 1.38-1.36 1.38-.77 0-1.38-.61-1.38-1.38 0-.77.61-1.38 1.38-1.38Zm7.34 9.35v.001l.01.01h-.001l-.005-.001v.001c-.009-.001-.015-.011-.024-.011Z\"></path>","mail":"<path d=\"M1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25v-8.5C0 2.784.784 2 1.75 2ZM1.5 12.251c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V5.809L8.38 9.397a.75.75 0 0 1-.76 0L1.5 5.809v6.442Zm13-8.181v-.32a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25v.32L8 7.88Z\"></path>","mark-github":"<path d=\"M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z\"></path>","markdown":"<path d=\"M14.85 3c.63 0 1.15.52 1.14 1.15v7.7c0 .63-.51 1.15-1.15 1.15H1.15C.52 13 0 12.48 0 11.84V4.15C0 3.52.52 3 1.15 3ZM9 11V5H7L5.5 7 4 5H2v6h2V8l1.5 1.92L7 8v3Zm2.99.5L14.5 8H13V5h-2v3H9.5Z\"></path>","megaphone":"<path d=\"M3.25 9a.75.75 0 0 1 .75.75c0 2.142.456 3.828.733 4.653a.122.122 0 0 0 .05.064.212.212 0 0 0 .117.033h1.31c.085 0 .18-.042.258-.152a.45.45 0 0 0 .075-.366A16.743 16.743 0 0 1 6 9.75a.75.75 0 0 1 1.5 0c0 1.588.25 2.926.494 3.85.293 1.113-.504 2.4-1.783 2.4H4.9c-.686 0-1.35-.41-1.589-1.12A16.4 16.4 0 0 1 2.5 9.75.75.75 0 0 1 3.25 9Z\"></path><path d=\"M0 6a4 4 0 0 1 4-4h2.75a.75.75 0 0 1 .75.75v6.5a.75.75 0 0 1-.75.75H4a4 4 0 0 1-4-4Zm4-2.5a2.5 2.5 0 1 0 0 5h2v-5Z\"></path><path d=\"M15.59.082A.75.75 0 0 1 16 .75v10.5a.75.75 0 0 1-1.189.608l-.002-.001h.001l-.014-.01a5.775 5.775 0 0 0-.422-.25 10.63 10.63 0 0 0-1.469-.64C11.576 10.484 9.536 10 6.75 10a.75.75 0 0 1 0-1.5c2.964 0 5.174.516 6.658 1.043.423.151.787.302 1.092.443V2.014c-.305.14-.669.292-1.092.443C11.924 2.984 9.713 3.5 6.75 3.5a.75.75 0 0 1 0-1.5c2.786 0 4.826-.484 6.155-.957.665-.236 1.154-.47 1.47-.64.144-.077.284-.161.421-.25l.014-.01a.75.75 0 0 1 .78-.061Z\"></path>","mention":"<path d=\"M4.75 2.37a6.501 6.501 0 0 0 6.5 11.26.75.75 0 0 1 .75 1.298A7.999 7.999 0 0 1 .989 4.148 8 8 0 0 1 16 7.75v1.5a2.75 2.75 0 0 1-5.072 1.475 3.999 3.999 0 0 1-6.65-4.19A4 4 0 0 1 12 8v1.25a1.25 1.25 0 0 0 2.5 0V7.867a6.5 6.5 0 0 0-9.75-5.496ZM10.5 8a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z\"></path>","meter":"<path d=\"M8 1.5a6.5 6.5 0 1 0 6.016 4.035.75.75 0 0 1 1.388-.57 8 8 0 1 1-4.37-4.37.75.75 0 1 1-.569 1.389A6.473 6.473 0 0 0 8 1.5Zm6.28.22a.75.75 0 0 1 0 1.06l-4.063 4.064a2.5 2.5 0 1 1-1.06-1.06L13.22 1.72a.75.75 0 0 1 1.06 0ZM7 8a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z\"></path>","milestone":"<path d=\"M7.75 0a.75.75 0 0 1 .75.75V3h3.634c.414 0 .814.147 1.13.414l2.07 1.75a1.75 1.75 0 0 1 0 2.672l-2.07 1.75a1.75 1.75 0 0 1-1.13.414H8.5v5.25a.75.75 0 0 1-1.5 0V10H2.75A1.75 1.75 0 0 1 1 8.25v-3.5C1 3.784 1.784 3 2.75 3H7V.75A.75.75 0 0 1 7.75 0Zm4.384 8.5a.25.25 0 0 0 .161-.06l2.07-1.75a.248.248 0 0 0 0-.38l-2.07-1.75a.25.25 0 0 0-.161-.06H2.75a.25.25 0 0 0-.25.25v3.5c0 .138.112.25.25.25h9.384Z\"></path>","mirror":"<path d=\"M15.547 3.061A.75.75 0 0 1 16 3.75v8.5a.751.751 0 0 1-1.265.545l-4.5-4.25a.75.75 0 0 1 0-1.09l4.5-4.25a.75.75 0 0 1 .812-.144ZM0 12.25v-8.5a.751.751 0 0 1 1.265-.545l4.5 4.25a.75.75 0 0 1 0 1.09l-4.5 4.25A.75.75 0 0 1 0 12.25Zm1.5-6.76v5.02L4.158 8ZM11.842 8l2.658 2.51V5.49ZM8 4a.75.75 0 0 1 .75.75v.5a.75.75 0 0 1-1.5 0v-.5A.75.75 0 0 1 8 4Zm.75-2.25v.5a.75.75 0 0 1-1.5 0v-.5a.75.75 0 0 1 1.5 0Zm0 6v.5a.75.75 0 0 1-1.5 0v-.5a.75.75 0 0 1 1.5 0ZM8 10a.75.75 0 0 1 .75.75v.5a.75.75 0 0 1-1.5 0v-.5A.75.75 0 0 1 8 10Zm0 3a.75.75 0 0 1 .75.75v.5a.75.75 0 0 1-1.5 0v-.5A.75.75 0 0 1 8 13Z\"></path>","moon":"<path d=\"M9.598 1.591a.749.749 0 0 1 .785-.175 7.001 7.001 0 1 1-8.967 8.967.75.75 0 0 1 .961-.96 5.5 5.5 0 0 0 7.046-7.046.75.75 0 0 1 .175-.786Zm1.616 1.945a7 7 0 0 1-7.678 7.678 5.499 5.499 0 1 0 7.678-7.678Z\"></path>","mortar-board":"<path d=\"M7.693 1.066a.747.747 0 0 1 .614 0l7.25 3.25a.75.75 0 0 1 0 1.368L13 6.831v2.794c0 1.024-.81 1.749-1.66 2.173-.893.447-2.075.702-3.34.702-.278 0-.55-.012-.816-.036a.75.75 0 0 1 .133-1.494c.22.02.45.03.683.03 1.082 0 2.025-.221 2.67-.543.69-.345.83-.682.83-.832V7.503L8.307 8.934a.747.747 0 0 1-.614 0L4 7.28v1.663c.296.105.575.275.812.512.438.438.688 1.059.688 1.796v3a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75v-3c0-.737.25-1.358.688-1.796.237-.237.516-.407.812-.512V6.606L.443 5.684a.75.75 0 0 1 0-1.368ZM2.583 5 8 7.428 13.416 5 8 2.572ZM2.5 11.25v2.25H4v-2.25c0-.388-.125-.611-.25-.735a.697.697 0 0 0-.5-.203.707.707 0 0 0-.5.203c-.125.124-.25.347-.25.735Z\"></path>","move-to-bottom":"<path d=\"M7.47 10.78a.749.749 0 0 0 1.06 0l3.75-3.75a.749.749 0 1 0-1.06-1.06L8.75 8.439V1.75a.75.75 0 0 0-1.5 0v6.689L4.78 5.97a.749.749 0 1 0-1.06 1.06l3.75 3.75ZM3.75 13a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z\"></path>","move-to-end":"<path d=\"m10.78 8.53-3.75 3.75a.749.749 0 1 1-1.06-1.06l2.469-2.47H1.75a.75.75 0 0 1 0-1.5h6.689L5.97 4.78a.749.749 0 1 1 1.06-1.06l3.75 3.75a.749.749 0 0 1 0 1.06ZM13 12.25v-8.5a.75.75 0 0 1 1.5 0v8.5a.75.75 0 0 1-1.5 0Z\"></path>","move-to-start":"<path d=\"M5.22 7.47a.749.749 0 0 0 0 1.06l3.75 3.75a.749.749 0 1 0 1.06-1.06L7.561 8.75h6.689a.75.75 0 0 0 0-1.5H7.561l2.469-2.47a.749.749 0 1 0-1.06-1.06L5.22 7.47ZM3 3.75a.75.75 0 0 0-1.5 0v8.5a.75.75 0 0 0 1.5 0v-8.5Z\"></path>","move-to-top":"<path d=\"M3 2.25a.75.75 0 0 1 .75-.75h8.5a.75.75 0 0 1 0 1.5h-8.5A.75.75 0 0 1 3 2.25Zm5.53 2.97 3.75 3.75a.749.749 0 1 1-1.06 1.06L8.75 7.561v6.689a.75.75 0 0 1-1.5 0V7.561L4.78 10.03a.749.749 0 1 1-1.06-1.06l3.75-3.75a.749.749 0 0 1 1.06 0Z\"></path>","multi-select":"<path d=\"M5.75 7.5h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1 0-1.5Zm0 5h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1 0-1.5Zm-4-10h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5ZM2 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm1-6a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm10.314-3.082L11.07 2.417A.25.25 0 0 1 11.256 2h4.488a.25.25 0 0 1 .186.417l-2.244 2.5a.25.25 0 0 1-.372 0Z\"></path>","mute":"<path d=\"M8 2.75v10.5a.751.751 0 0 1-1.238.57L3.473 11H1.75A1.75 1.75 0 0 1 0 9.25v-2.5C0 5.784.784 5 1.75 5h1.722l3.29-2.82A.75.75 0 0 1 8 2.75Zm3.28 2.47L13 6.94l1.72-1.72a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L14.06 8l1.72 1.72a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L13 9.06l-1.72 1.72a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L11.94 8l-1.72-1.72a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Zm-7.042 1.1a.752.752 0 0 1-.488.18h-2a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h2c.179 0 .352.064.488.18L6.5 11.62V4.38Z\"></path>","no-entry":"<path d=\"M4.25 7.25a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5h-7.5Z\"></path><path d=\"M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z\"></path>","north-star":"<path d=\"M8.5.75a.75.75 0 0 0-1.5 0v5.19L4.391 3.33a.75.75 0 1 0-1.06 1.061L5.939 7H.75a.75.75 0 0 0 0 1.5h5.19l-2.61 2.609a.75.75 0 1 0 1.061 1.06L7 9.561v5.189a.75.75 0 0 0 1.5 0V9.56l2.609 2.61a.75.75 0 1 0 1.06-1.061L9.561 8.5h5.189a.75.75 0 0 0 0-1.5H9.56l2.61-2.609a.75.75 0 0 0-1.061-1.06L8.5 5.939V.75Z\"></path>","note":"<path d=\"M0 3.75C0 2.784.784 2 1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25Zm1.75-.25a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25ZM3.5 6.25a.75.75 0 0 1 .75-.75h7a.75.75 0 0 1 0 1.5h-7a.75.75 0 0 1-.75-.75Zm.75 2.25h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1 0-1.5Z\"></path>","number":"<path d=\"M9 4.75A.75.75 0 0 1 9.75 4h4a.75.75 0 0 1 .53 1.28l-1.89 1.892c.312.076.604.18.867.319.742.391 1.244 1.063 1.244 2.005 0 .653-.231 1.208-.629 1.627-.386.408-.894.653-1.408.777-1.01.243-2.225.063-3.124-.527a.751.751 0 0 1 .822-1.254c.534.35 1.32.474 1.951.322.306-.073.53-.201.67-.349.129-.136.218-.32.218-.596 0-.308-.123-.509-.444-.678-.373-.197-.98-.318-1.806-.318a.75.75 0 0 1-.53-1.28l1.72-1.72H9.75A.75.75 0 0 1 9 4.75Zm-3.587 5.763c-.35-.05-.77.113-.983.572a.75.75 0 1 1-1.36-.632c.508-1.094 1.589-1.565 2.558-1.425 1 .145 1.872.945 1.872 2.222 0 1.433-1.088 2.192-1.79 2.681-.308.216-.571.397-.772.573H7a.75.75 0 0 1 0 1.5H3.75a.75.75 0 0 1-.75-.75c0-.69.3-1.211.67-1.61.348-.372.8-.676 1.15-.92.8-.56 1.18-.904 1.18-1.474 0-.473-.267-.69-.587-.737ZM5.604.089A.75.75 0 0 1 6 .75v4.77h.711a.75.75 0 0 1 0 1.5H3.759a.75.75 0 0 1 0-1.5H4.5V2.15l-.334.223a.75.75 0 0 1-.832-1.248l1.5-1a.75.75 0 0 1 .77-.037Z\"></path>","organization":"<path d=\"M1.75 16A1.75 1.75 0 0 1 0 14.25V1.75C0 .784.784 0 1.75 0h8.5C11.216 0 12 .784 12 1.75v12.5c0 .085-.006.168-.018.25h2.268a.25.25 0 0 0 .25-.25V8.285a.25.25 0 0 0-.111-.208l-1.055-.703a.749.749 0 1 1 .832-1.248l1.055.703c.487.325.779.871.779 1.456v5.965A1.75 1.75 0 0 1 14.25 16h-3.5a.766.766 0 0 1-.197-.026c-.099.017-.2.026-.303.026h-3a.75.75 0 0 1-.75-.75V14h-1v1.25a.75.75 0 0 1-.75.75Zm-.25-1.75c0 .138.112.25.25.25H4v-1.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75v1.25h2.25a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25ZM3.75 6h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM3 3.75A.75.75 0 0 1 3.75 3h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 3 3.75Zm4 3A.75.75 0 0 1 7.75 6h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 7 6.75ZM7.75 3h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5ZM3 9.75A.75.75 0 0 1 3.75 9h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 3 9.75ZM7.75 9h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5Z\"></path>","package":"<path d=\"m8.878.392 5.25 3.045c.54.314.872.89.872 1.514v6.098a1.75 1.75 0 0 1-.872 1.514l-5.25 3.045a1.75 1.75 0 0 1-1.756 0l-5.25-3.045A1.75 1.75 0 0 1 1 11.049V4.951c0-.624.332-1.201.872-1.514L7.122.392a1.75 1.75 0 0 1 1.756 0ZM7.875 1.69l-4.63 2.685L8 7.133l4.755-2.758-4.63-2.685a.248.248 0 0 0-.25 0ZM2.5 5.677v5.372c0 .09.047.171.125.216l4.625 2.683V8.432Zm6.25 8.271 4.625-2.683a.25.25 0 0 0 .125-.216V5.677L8.75 8.432Z\"></path>","package-dependencies":"<path d=\"M6.122.392a1.75 1.75 0 0 1 1.756 0l5.25 3.045c.54.313.872.89.872 1.514V7.25a.75.75 0 0 1-1.5 0V5.677L7.75 8.432v6.384a1 1 0 0 1-1.502.865L.872 12.563A1.75 1.75 0 0 1 0 11.049V4.951c0-.624.332-1.2.872-1.514ZM7.125 1.69a.248.248 0 0 0-.25 0l-4.63 2.685L7 7.133l4.755-2.758ZM1.5 11.049a.25.25 0 0 0 .125.216l4.625 2.683V8.432L1.5 5.677Zm11.672-.282L11.999 12h3.251a.75.75 0 0 1 0 1.5h-3.251l1.173 1.233a.75.75 0 1 1-1.087 1.034l-2.378-2.5a.75.75 0 0 1 0-1.034l2.378-2.5a.75.75 0 0 1 1.087 1.034Z\"></path>","package-dependents":"<path d=\"M6.122.392a1.75 1.75 0 0 1 1.756 0l5.25 3.045c.54.313.872.89.872 1.514V7.25a.75.75 0 0 1-1.5 0V5.677L7.75 8.432v6.384a1 1 0 0 1-1.502.865L.872 12.563A1.75 1.75 0 0 1 0 11.049V4.951c0-.624.332-1.2.872-1.514ZM7.125 1.69a.248.248 0 0 0-.25 0l-4.63 2.685L7 7.133l4.755-2.758ZM1.5 11.049a.25.25 0 0 0 .125.216l4.625 2.683V8.432L1.5 5.677Zm10.828 3.684 1.173-1.233H10.25a.75.75 0 0 1 0-1.5h3.251l-1.173-1.233a.75.75 0 1 1 1.087-1.034l2.378 2.5a.75.75 0 0 1 0 1.034l-2.378 2.5a.75.75 0 0 1-1.087-1.034Z\"></path>","paintbrush":"<path d=\"M11.134 1.535c.7-.509 1.416-.942 2.076-1.155.649-.21 1.463-.267 2.069.34.603.601.568 1.411.368 2.07-.202.668-.624 1.39-1.125 2.096-1.011 1.424-2.496 2.987-3.775 4.249-1.098 1.084-2.132 1.839-3.04 2.3a3.744 3.744 0 0 1-1.055 3.217c-.431.431-1.065.691-1.657.861-.614.177-1.294.287-1.914.357A21.151 21.151 0 0 1 .797 16H.743l.007-.75H.749L.742 16a.75.75 0 0 1-.743-.742l.743-.008-.742.007v-.054a21.25 21.25 0 0 1 .13-2.284c.067-.647.187-1.287.358-1.914.17-.591.43-1.226.86-1.657a3.746 3.746 0 0 1 3.227-1.054c.466-.893 1.225-1.907 2.314-2.982 1.271-1.255 2.833-2.75 4.245-3.777ZM1.62 13.089c-.051.464-.086.929-.104 1.395.466-.018.932-.053 1.396-.104a10.511 10.511 0 0 0 1.668-.309c.526-.151.856-.325 1.011-.48a2.25 2.25 0 1 0-3.182-3.182c-.155.155-.329.485-.48 1.01a10.515 10.515 0 0 0-.309 1.67Zm10.396-10.34c-1.224.89-2.605 2.189-3.822 3.384l1.718 1.718c1.21-1.205 2.51-2.597 3.387-3.833.47-.662.78-1.227.912-1.662.134-.444.032-.551.009-.575h-.001V1.78c-.014-.014-.113-.113-.548.027-.432.14-.995.462-1.655.942Zm-4.832 7.266-.001.001a9.859 9.859 0 0 0 1.63-1.142L7.155 7.216a9.7 9.7 0 0 0-1.161 1.607c.482.302.889.71 1.19 1.192Z\"></path>","paper-airplane":"<path d=\"M.989 8 .064 2.68a1.342 1.342 0 0 1 1.85-1.462l13.402 5.744a1.13 1.13 0 0 1 0 2.076L1.913 14.782a1.343 1.343 0 0 1-1.85-1.463L.99 8Zm.603-5.288L2.38 7.25h4.87a.75.75 0 0 1 0 1.5H2.38l-.788 4.538L13.929 8Z\"></path>","paperclip":"<path d=\"M12.212 3.02a1.753 1.753 0 0 0-2.478.003l-5.83 5.83a3.007 3.007 0 0 0-.88 2.127c0 .795.315 1.551.88 2.116.567.567 1.333.89 2.126.89.79 0 1.548-.321 2.116-.89l5.48-5.48a.75.75 0 0 1 1.061 1.06l-5.48 5.48a4.492 4.492 0 0 1-3.177 1.33c-1.2 0-2.345-.487-3.187-1.33a4.483 4.483 0 0 1-1.32-3.177c0-1.195.475-2.341 1.32-3.186l5.83-5.83a3.25 3.25 0 0 1 5.553 2.297c0 .863-.343 1.691-.953 2.301L7.439 12.39c-.375.377-.884.59-1.416.593a1.998 1.998 0 0 1-1.412-.593 1.992 1.992 0 0 1 0-2.828l5.48-5.48a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042l-5.48 5.48a.492.492 0 0 0 0 .707.499.499 0 0 0 .352.154.51.51 0 0 0 .356-.154l5.833-5.827a1.755 1.755 0 0 0 0-2.481Z\"></path>","passkey-fill":"<path d=\"M2.743 4.757a3.757 3.757 0 1 1 5.851 3.119 5.991 5.991 0 0 1 2.15 1.383c.17.17.257.405.258.646.003.598.001 1.197 0 1.795L11 12.778v.721a.5.5 0 0 1-.5.5H1.221a.749.749 0 0 1-.714-.784 6.004 6.004 0 0 1 3.899-5.339 3.754 3.754 0 0 1-1.663-3.119Z\"></path><path d=\"M15.75 6.875c0 .874-.448 1.643-1.127 2.09a.265.265 0 0 0-.123.22v.59c0 .067-.026.13-.073.177l-.356.356a.125.125 0 0 0 0 .177l.356.356c.047.047.073.11.073.176v.231c0 .067-.026.13-.073.177l-.356.356a.125.125 0 0 0 0 .177l.356.356c.047.047.073.11.073.177v.287a.247.247 0 0 1-.065.168l-.8.88a.52.52 0 0 1-.77 0l-.8-.88a.247.247 0 0 1-.065-.168V9.185a.264.264 0 0 0-.123-.22 2.5 2.5 0 1 1 3.873-2.09ZM14 6.5a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z\"></path>","paste":"<path d=\"M3.626 3.533a.249.249 0 0 0-.126.217v9.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-9.5a.249.249 0 0 0-.126-.217.75.75 0 0 1 .752-1.298c.541.313.874.89.874 1.515v9.5A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25v-9.5c0-.625.333-1.202.874-1.515a.75.75 0 0 1 .752 1.298ZM5.75 1h4.5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-.75.75h-4.5A.75.75 0 0 1 5 4.75v-3A.75.75 0 0 1 5.75 1Zm.75 3h3V2.5h-3Z\"></path>","pencil":"<path d=\"M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.763a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z\"></path>","people":"<path d=\"M2 5.5a3.5 3.5 0 1 1 5.898 2.549 5.508 5.508 0 0 1 3.034 4.084.75.75 0 1 1-1.482.235 4 4 0 0 0-7.9 0 .75.75 0 0 1-1.482-.236A5.507 5.507 0 0 1 3.102 8.05 3.493 3.493 0 0 1 2 5.5ZM11 4a3.001 3.001 0 0 1 2.22 5.018 5.01 5.01 0 0 1 2.56 3.012.749.749 0 0 1-.885.954.752.752 0 0 1-.549-.514 3.507 3.507 0 0 0-2.522-2.372.75.75 0 0 1-.574-.73v-.352a.75.75 0 0 1 .416-.672A1.5 1.5 0 0 0 11 5.5.75.75 0 0 1 11 4Zm-5.5-.5a2 2 0 1 0-.001 3.999A2 2 0 0 0 5.5 3.5Z\"></path>","person":"<path d=\"M10.561 8.073a6.005 6.005 0 0 1 3.432 5.142.75.75 0 1 1-1.498.07 4.5 4.5 0 0 0-8.99 0 .75.75 0 0 1-1.498-.07 6.004 6.004 0 0 1 3.431-5.142 3.999 3.999 0 1 1 5.123 0ZM10.5 5a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z\"></path>","person-add":"<path d=\"M7.9 8.548h-.001a5.528 5.528 0 0 1 3.1 4.659.75.75 0 1 1-1.498.086A4.01 4.01 0 0 0 5.5 9.5a4.01 4.01 0 0 0-4.001 3.793.75.75 0 1 1-1.498-.085 5.527 5.527 0 0 1 3.1-4.66 3.5 3.5 0 1 1 4.799 0ZM13.25 0a.75.75 0 0 1 .75.75V2h1.25a.75.75 0 0 1 0 1.5H14v1.25a.75.75 0 0 1-1.5 0V3.5h-1.25a.75.75 0 0 1 0-1.5h1.25V.75a.75.75 0 0 1 .75-.75ZM5.5 4a2 2 0 1 0-.001 3.999A2 2 0 0 0 5.5 4Z\"></path>","person-fill":"<path d=\"M4.243 4.757a3.757 3.757 0 1 1 5.851 3.119 6.006 6.006 0 0 1 3.9 5.339.75.75 0 0 1-.715.784H2.721a.75.75 0 0 1-.714-.784 6.006 6.006 0 0 1 3.9-5.34 3.753 3.753 0 0 1-1.664-3.118Z\"></path>","pin":"<path d=\"m11.294.984 3.722 3.722a1.75 1.75 0 0 1-.504 2.826l-1.327.613a3.089 3.089 0 0 0-1.707 2.084l-.584 2.454c-.317 1.332-1.972 1.8-2.94.832L5.75 11.311 1.78 15.28a.749.749 0 1 1-1.06-1.06l3.969-3.97-2.204-2.204c-.968-.968-.5-2.623.832-2.94l2.454-.584a3.08 3.08 0 0 0 2.084-1.707l.613-1.327a1.75 1.75 0 0 1 2.826-.504ZM6.283 9.723l2.732 2.731a.25.25 0 0 0 .42-.119l.584-2.454a4.586 4.586 0 0 1 2.537-3.098l1.328-.613a.25.25 0 0 0 .072-.404l-3.722-3.722a.25.25 0 0 0-.404.072l-.613 1.328a4.584 4.584 0 0 1-3.098 2.537l-2.454.584a.25.25 0 0 0-.119.42l2.731 2.732Z\"></path>","pin-slash":"<path d=\"m1.655.595 13.75 13.75q.22.219.22.53 0 .311-.22.53-.219.22-.53.22-.311 0-.53-.22L.595 1.655q-.22-.219-.22-.53 0-.311.22-.53.219-.22.53-.22.311 0 .53.22ZM.72 14.22l4.5-4.5q.219-.22.53-.22.311 0 .53.22.22.219.22.53 0 .311-.22.53l-4.5 4.5q-.219.22-.53.22-.311 0-.53-.22-.22-.219-.22-.53 0-.311.22-.53Z\"></path><path d=\"m5.424 6.146-1.759.419q-.143.034-.183.175-.04.141.064.245l5.469 5.469q.104.104.245.064.141-.04.175-.183l.359-1.509q.072-.302.337-.465.264-.163.567-.091.302.072.465.337.162.264.09.567l-.359 1.509q-.238.999-1.226 1.278-.988.28-1.714-.446L2.485 8.046q-.726-.726-.446-1.714.279-.988 1.278-1.226l1.759-.419q.303-.072.567.091.265.163.337.465.072.302-.091.567-.163.264-.465.336ZM7.47 3.47q.155-.156.247-.355l.751-1.627Q8.851.659 9.75.498q.899-.16 1.544.486l3.722 3.722q.646.645.486 1.544-.161.899-.99 1.282l-1.627.751q-.199.092-.355.247-.219.22-.53.22-.311 0-.53-.22-.22-.219-.22-.53 0-.311.22-.53.344-.345.787-.549l1.627-.751q.118-.055.141-.183.023-.128-.069-.221l-3.722-3.722q-.092-.092-.221-.069-.128.023-.183.141l-.751 1.627q-.204.443-.549.787-.219.22-.53.22-.311 0-.53-.22-.22-.219-.22-.53 0-.311.22-.53Z\"></path>","pivot-column":"<path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.217 0 16 .784 16 1.75v5.5a.75.75 0 0 1-1.5 0V6.5h-8v8h.75a.75.75 0 0 1 0 1.5h-5.5A1.75 1.75 0 0 1 0 14.25ZM1.5 6.5v7.75c0 .138.112.25.25.25H5v-8Zm5-1.5h8V1.75a.25.25 0 0 0-.25-.25H6.5ZM5 5V1.5H1.75a.25.25 0 0 0-.25.25V5Z\"></path><path d=\"m11.017 9.89-2.882 2.677a.249.249 0 0 0 0 .366l2.882 2.677a.25.25 0 0 0 .421-.183V13.5H12.5A3.5 3.5 0 0 0 16 10a.75.75 0 0 0-1.5 0 2 2 0 0 1-2 2h-1.062v-1.927a.25.25 0 0 0-.421-.183Z\"></path>","play":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm4.879-2.773 4.264 2.559a.25.25 0 0 1 0 .428l-4.264 2.559A.25.25 0 0 1 6 10.559V5.442a.25.25 0 0 1 .379-.215Z\"></path>","plug":"<path d=\"M4 8H2.5a1 1 0 0 0-1 1v5.25a.75.75 0 0 1-1.5 0V9a2.5 2.5 0 0 1 2.5-2.5H4V5.133a1.75 1.75 0 0 1 1.533-1.737l2.831-.353.76-.913c.332-.4.825-.63 1.344-.63h.782c.966 0 1.75.784 1.75 1.75V4h2.25a.75.75 0 0 1 0 1.5H13v4h2.25a.75.75 0 0 1 0 1.5H13v.75a1.75 1.75 0 0 1-1.75 1.75h-.782c-.519 0-1.012-.23-1.344-.63l-.761-.912-2.83-.354A1.75 1.75 0 0 1 4 9.867Zm6.276-4.91-.95 1.14a.753.753 0 0 1-.483.265l-3.124.39a.25.25 0 0 0-.219.248v4.734c0 .126.094.233.219.249l3.124.39a.752.752 0 0 1 .483.264l.95 1.14a.25.25 0 0 0 .192.09h.782a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25h-.782a.25.25 0 0 0-.192.09Z\"></path>","plus":"<path d=\"M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 0 1 0 1.5H8.5v4.25a.75.75 0 0 1-1.5 0V8.5H2.75a.75.75 0 0 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z\"></path>","plus-circle":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7.25-3.25v2.5h2.5a.75.75 0 0 1 0 1.5h-2.5v2.5a.75.75 0 0 1-1.5 0v-2.5h-2.5a.75.75 0 0 1 0-1.5h2.5v-2.5a.75.75 0 0 1 1.5 0Z\"></path>","project":"<path d=\"M1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25V1.75C0 .784.784 0 1.75 0ZM1.5 1.75v12.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25ZM11.75 3a.75.75 0 0 1 .75.75v7.5a.75.75 0 0 1-1.5 0v-7.5a.75.75 0 0 1 .75-.75Zm-8.25.75a.75.75 0 0 1 1.5 0v5.5a.75.75 0 0 1-1.5 0ZM8 3a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 3Z\"></path>","project-roadmap":"<path d=\"M4.75 7a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5ZM5 4.75A.75.75 0 0 1 5.75 4h5.5a.75.75 0 0 1 0 1.5h-5.5A.75.75 0 0 1 5 4.75ZM6.75 10a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5Z\"></path><path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25Z\"></path>","project-symlink":"<path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16h-8.5a.75.75 0 0 1 0-1.5h8.5a.25.25 0 0 0 .25-.25V6.5h-13v1.75a.75.75 0 0 1-1.5 0ZM6.5 5h8V1.75a.25.25 0 0 0-.25-.25H6.5Zm-5 0H5V1.5H1.75a.25.25 0 0 0-.25.25Z\"></path><path d=\"M1.5 13.737a2.25 2.25 0 0 1 2.262-2.25L4 11.49v1.938c0 .218.26.331.42.183l2.883-2.677a.25.25 0 0 0 0-.366L4.42 7.89a.25.25 0 0 0-.42.183V9.99l-.23-.001A3.75 3.75 0 0 0 0 13.738v1.012a.75.75 0 0 0 1.5 0v-1.013Z\"></path>","project-template":"<path d=\"M1.5 1.75v1.562a.75.75 0 1 1-1.5 0V1.75C0 .784.784 0 1.75 0h1.562a.75.75 0 1 1 0 1.5H1.75a.25.25 0 0 0-.25.25ZM6.438 0h3.124a.75.75 0 1 1 0 1.5H6.438a.75.75 0 1 1 0-1.5Zm6.25 0h1.562C15.217 0 16 .784 16 1.75v1.562a.75.75 0 1 1-1.5 0V1.75a.25.25 0 0 0-.25-.25h-1.562a.75.75 0 1 1 0-1.5ZM1.5 6.438v3.124a.75.75 0 1 1-1.5 0V6.438a.75.75 0 1 1 1.5 0Zm14.5 0v3.124a.75.75 0 1 1-1.5 0V6.438a.75.75 0 1 1 1.5 0Zm-14.5 6.25v1.562c0 .138.112.25.25.25h1.562a.75.75 0 1 1 0 1.5H1.75A1.75 1.75 0 0 1 0 14.25v-1.562a.75.75 0 1 1 1.5 0Zm14.5 0v1.562A1.75 1.75 0 0 1 14.25 16h-1.562a.75.75 0 1 1 0-1.5h1.562a.25.25 0 0 0 .25-.25v-1.562a.75.75 0 1 1 1.5 0ZM6.438 14.5h3.124a.75.75 0 1 1 0 1.5H6.438a.75.75 0 1 1 0-1.5ZM6.5 3v1A.75.75 0 0 1 5 4V3a.75.75 0 0 1 1.5 0ZM2.25 5.75A.75.75 0 0 1 3 5h1a.75.75 0 0 1 0 1.5H3a.75.75 0 0 1-.75-.75Zm4.5 0A.75.75 0 0 1 7.5 5h1a.75.75 0 0 1 0 1.5h-1a.75.75 0 0 1-.75-.75Zm-1 1a.75.75 0 0 1 .75.75v1a.75.75 0 0 1-1.5 0v-1a.75.75 0 0 1 .75-.75Zm.75 4v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0Zm3.5-5a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z\"></path>","pulse":"<path d=\"M6 2c.306 0 .582.187.696.471L10 10.731l1.304-3.26A.751.751 0 0 1 12 7h3.25a.75.75 0 0 1 0 1.5h-2.742l-1.812 4.528a.751.751 0 0 1-1.392 0L6 4.77 4.696 8.03A.75.75 0 0 1 4 8.5H.75a.75.75 0 0 1 0-1.5h2.742l1.812-4.529A.751.751 0 0 1 6 2Z\"></path>","question":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.92 6.085h.001a.749.749 0 1 1-1.342-.67c.169-.339.436-.701.849-.977C6.845 4.16 7.369 4 8 4a2.756 2.756 0 0 1 1.637.525c.503.377.863.965.863 1.725 0 .448-.115.83-.329 1.15-.205.307-.47.513-.692.662-.109.072-.22.138-.313.195l-.006.004a6.24 6.24 0 0 0-.26.16.952.952 0 0 0-.276.245.75.75 0 0 1-1.248-.832c.184-.264.42-.489.692-.661.103-.067.207-.132.313-.195l.007-.004c.1-.061.182-.11.258-.161a.969.969 0 0 0 .277-.245C8.96 6.514 9 6.427 9 6.25a.612.612 0 0 0-.262-.525A1.27 1.27 0 0 0 8 5.5c-.369 0-.595.09-.74.187a1.01 1.01 0 0 0-.34.398ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"></path>","quote":"<path d=\"M1.75 2.5h10.5a.75.75 0 0 1 0 1.5H1.75a.75.75 0 0 1 0-1.5Zm4 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5Zm0 5h8.5a.75.75 0 0 1 0 1.5h-8.5a.75.75 0 0 1 0-1.5ZM2.5 7.75v6a.75.75 0 0 1-1.5 0v-6a.75.75 0 0 1 1.5 0Z\"></path>","read":"<path d=\"M7.115.65a1.752 1.752 0 0 1 1.77 0l6.25 3.663c.536.314.865.889.865 1.51v6.427A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25V5.823c0-.621.33-1.196.865-1.51Zm1.011 1.293a.252.252 0 0 0-.252 0l-5.72 3.353L6.468 7.76a2.748 2.748 0 0 1 3.066 0l4.312-2.464-5.719-3.353ZM13.15 12.5 8.772 9.06a1.25 1.25 0 0 0-1.544 0L2.85 12.5Zm1.35-5.85-3.687 2.106 3.687 2.897ZM5.187 8.756 1.5 6.65v5.003Z\"></path>","redo":"<path d=\"M14.78 6.28a.749.749 0 0 0 0-1.06l-3.5-3.5a.749.749 0 1 0-1.06 1.06L12.439 5H5.251l-.001.007L5.251 5a.8.8 0 0 0-.171.019A4.501 4.501 0 0 0 5.5 14h1.704a.75.75 0 0 0 0-1.5H5.5a3 3 0 1 1 0-6h6.939L10.22 8.72a.749.749 0 1 0 1.06 1.06l3.5-3.5Z\"></path>","rel-file-path":"<path d=\"M13.94 3.045a.75.75 0 0 0-1.38-.59l-4.5 10.5a.75.75 0 1 0 1.38.59l4.5-10.5ZM5 11.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z\"></path>","reply":"<path d=\"M6.78 1.97a.75.75 0 0 1 0 1.06L3.81 6h6.44A4.75 4.75 0 0 1 15 10.75v2.5a.75.75 0 0 1-1.5 0v-2.5a3.25 3.25 0 0 0-3.25-3.25H3.81l2.97 2.97a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L1.47 7.28a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z\"></path>","repo":"<path d=\"M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z\"></path>","repo-clone":"<path d=\"M3.5 0A2.5 2.5 0 0 0 1 2.5v9A2.5 2.5 0 0 0 3.5 14h2.75a.75.75 0 0 0 0-1.5H3.5a1 1 0 0 1 0-2h2.75a.75.75 0 0 0 0-1.5H3.5c-.356 0-.694.074-1 .208V2.5a1 1 0 0 1 1-1h8v2.75a.75.75 0 0 0 1.5 0V.75a.75.75 0 0 0-.75-.75H3.5Z\"></path><path d=\"M8 8.058C8 7.023 8.75 6 9.887 6h5.363a.75.75 0 0 1 .75.75v8.5a.75.75 0 0 1-.75.75h-5A2.25 2.25 0 0 1 8 13.75Zm6.5 3.442v-4H9.887c-.07 0-.156.031-.238.125a.663.663 0 0 0-.149.433v3.57c.235-.083.487-.128.75-.128Zm-5 2.25c0 .414.336.75.75.75h4.25V13h-4.25a.75.75 0 0 0-.75.75Z\"></path>","repo-deleted":"<path d=\"M1 2.5A2.5 2.5 0 0 1 3.5 0h8.75a.75.75 0 0 1 .75.75v7.5a.75.75 0 0 1-1.5 0V1.5h-8a1 1 0 0 0-1 1v6.708A2.492 2.492 0 0 1 3.5 9h4.75a.75.75 0 0 1 0 1.5H3.5a1 1 0 1 0 0 2h4.75a.75.75 0 0 1 0 1.5H3.5A2.5 2.5 0 0 1 1 11.5v-9Z\"></path><path d=\"M11.28 10.22a.75.75 0 1 0-1.06 1.06L11.94 13l-1.72 1.72a.75.75 0 1 0 1.06 1.06L13 14.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L14.06 13l1.72-1.72a.75.75 0 1 0-1.06-1.06L13 11.94l-1.72-1.72Z\"></path>","repo-forked":"<path d=\"M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z\"></path>","repo-locked":"<path d=\"M1 2.5A2.5 2.5 0 0 1 3.5 0h8.75a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V1.5h-8a1 1 0 0 0-1 1v6.708A2.492 2.492 0 0 1 3.5 9h2.75a.75.75 0 0 1 0 1.5H3.5a1 1 0 1 0 0 2h2.75a.75.75 0 0 1 0 1.5H3.5A2.5 2.5 0 0 1 1 11.5v-9Z\"></path><path d=\"M9 10.168V9a3 3 0 1 1 6 0v1.168c.591.281 1 .884 1 1.582v2.5A1.75 1.75 0 0 1 14.25 16h-4.5A1.75 1.75 0 0 1 8 14.25v-2.5c0-.698.409-1.3 1-1.582ZM13.5 10V9a1.5 1.5 0 0 0-3 0v1Z\"></path>","repo-pull":"<path d=\"M1 2.5A2.5 2.5 0 0 1 3.5 0h8.75a.75.75 0 0 1 .75.75V6a.75.75 0 0 1-1.5 0V1.5h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 3.5 9h3a.75.75 0 0 1 0 1.5h-3a1 1 0 0 0 0 2h3a.75.75 0 0 1 0 1.5h-3A2.5 2.5 0 0 1 1 11.5v-9Z\"></path><path d=\"M12.21 13.479a.75.75 0 1 0 1.061 1.061l2.504-2.505a.75.75 0 0 0 0-1.061L13.271 8.47a.75.75 0 0 0-1.061 1.06l1.224 1.225H8.75a.75.75 0 1 0 0 1.5h4.685l-1.225 1.224Z\"></path>","repo-push":"<path d=\"M1 2.5A2.5 2.5 0 0 1 3.5 0h8.75a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V1.5h-8a1 1 0 0 0-1 1v6.708A2.493 2.493 0 0 1 3.5 9h3.25a.75.75 0 0 1 0 1.5H3.5a1 1 0 0 0 0 2h5.75a.75.75 0 0 1 0 1.5H3.5A2.5 2.5 0 0 1 1 11.5Zm13.23 7.79h-.001l-1.224-1.224v6.184a.75.75 0 0 1-1.5 0V9.066L10.28 10.29a.75.75 0 0 1-1.06-1.061l2.505-2.504a.75.75 0 0 1 1.06 0L15.29 9.23a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018Z\"></path>","repo-template":"<path d=\"M13.25 8a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-.75a.75.75 0 0 1 0-1.5h.75v-.25a.75.75 0 0 1 .75-.75ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2ZM2.75 8a.75.75 0 0 1 .75.75v.268c.083-.012.166-.018.25-.018h.5a.75.75 0 0 1 0 1.5h-.5a.25.25 0 0 0-.25.25v.75c0 .28.114.532.3.714a.75.75 0 1 1-1.05 1.072A2.495 2.495 0 0 1 2 11.5V8.75A.75.75 0 0 1 2.75 8ZM11 .75a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0V1.5h-.75A.75.75 0 0 1 11 .75Zm-5 0A.75.75 0 0 1 6.75 0h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 .75Zm0 9A.75.75 0 0 1 6.75 9h2.5a.75.75 0 0 1 0 1.5h-2.5A.75.75 0 0 1 6 9.75ZM4.992.662a.75.75 0 0 1-.636.848c-.436.063-.783.41-.846.846a.751.751 0 0 1-1.485-.212A2.501 2.501 0 0 1 4.144.025a.75.75 0 0 1 .848.637ZM2.75 4a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 2.75 4Zm10.5 0a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Z\"></path>","report":"<path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"></path>","rocket":"<path d=\"M14.064 0h.186C15.216 0 16 .784 16 1.75v.186a8.752 8.752 0 0 1-2.564 6.186l-.458.459c-.314.314-.641.616-.979.904v3.207c0 .608-.315 1.172-.833 1.49l-2.774 1.707a.749.749 0 0 1-1.11-.418l-.954-3.102a1.214 1.214 0 0 1-.145-.125L3.754 9.816a1.218 1.218 0 0 1-.124-.145L.528 8.717a.749.749 0 0 1-.418-1.11l1.71-2.774A1.748 1.748 0 0 1 3.31 4h3.204c.288-.338.59-.665.904-.979l.459-.458A8.749 8.749 0 0 1 14.064 0ZM8.938 3.623h-.002l-.458.458c-.76.76-1.437 1.598-2.02 2.5l-1.5 2.317 2.143 2.143 2.317-1.5c.902-.583 1.74-1.26 2.499-2.02l.459-.458a7.25 7.25 0 0 0 2.123-5.127V1.75a.25.25 0 0 0-.25-.25h-.186a7.249 7.249 0 0 0-5.125 2.123ZM3.56 14.56c-.732.732-2.334 1.045-3.005 1.148a.234.234 0 0 1-.201-.064.234.234 0 0 1-.064-.201c.103-.671.416-2.273 1.15-3.003a1.502 1.502 0 1 1 2.12 2.12Zm6.94-3.935c-.088.06-.177.118-.266.175l-2.35 1.521.548 1.783 1.949-1.2a.25.25 0 0 0 .119-.213ZM3.678 8.116 5.2 5.766c.058-.09.117-.178.176-.266H3.309a.25.25 0 0 0-.213.119l-1.2 1.95ZM12 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"></path>","rows":"<path d=\"M16 10.75v2.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25v-2.5C0 9.784.784 9 1.75 9h12.5c.966 0 1.75.784 1.75 1.75Zm0-8v2.5A1.75 1.75 0 0 1 14.25 7H1.75A1.75 1.75 0 0 1 0 5.25v-2.5C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75Zm-1.75-.25H1.75a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-2.5a.25.25 0 0 0-.25-.25Zm0 8H1.75a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-2.5a.25.25 0 0 0-.25-.25Z\"></path>","rss":"<path d=\"M2.002 2.725a.75.75 0 0 1 .797-.699C8.79 2.42 13.58 7.21 13.974 13.201a.75.75 0 0 1-1.497.098 10.502 10.502 0 0 0-9.776-9.776.747.747 0 0 1-.7-.798ZM2.84 7.05h-.002a7.002 7.002 0 0 1 6.113 6.111.75.75 0 0 1-1.49.178 5.503 5.503 0 0 0-4.8-4.8.75.75 0 0 1 .179-1.489ZM2 13a1 1 0 1 1 2 0 1 1 0 0 1-2 0Z\"></path>","ruby":"<path d=\"M3.637 2.291A.748.748 0 0 1 4.23 2h7.54c.232 0 .451.107.593.291l3.48 4.5a.75.75 0 0 1-.072.999l-7.25 7a.75.75 0 0 1-1.042 0l-7.25-7a.75.75 0 0 1-.072-.999ZM4.598 3.5 1.754 7.177 8 13.207l6.246-6.03L11.402 3.5Z\"></path>","screen-full":"<path d=\"M1.75 10a.75.75 0 0 1 .75.75v2.5c0 .138.112.25.25.25h2.5a.75.75 0 0 1 0 1.5h-2.5A1.75 1.75 0 0 1 1 13.25v-2.5a.75.75 0 0 1 .75-.75Zm12.5 0a.75.75 0 0 1 .75.75v2.5A1.75 1.75 0 0 1 13.25 15h-2.5a.75.75 0 0 1 0-1.5h2.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 .75-.75ZM2.75 2.5a.25.25 0 0 0-.25.25v2.5a.75.75 0 0 1-1.5 0v-2.5C1 1.784 1.784 1 2.75 1h2.5a.75.75 0 0 1 0 1.5ZM10 1.75a.75.75 0 0 1 .75-.75h2.5c.966 0 1.75.784 1.75 1.75v2.5a.75.75 0 0 1-1.5 0v-2.5a.25.25 0 0 0-.25-.25h-2.5a.75.75 0 0 1-.75-.75Z\"></path>","screen-normal":"<path d=\"M10.75 1a.75.75 0 0 1 .75.75v2.5c0 .138.112.25.25.25h2.5a.75.75 0 0 1 0 1.5h-2.5A1.75 1.75 0 0 1 10 4.25v-2.5a.75.75 0 0 1 .75-.75Zm-5.5 0a.75.75 0 0 1 .75.75v2.5A1.75 1.75 0 0 1 4.25 6h-2.5a.75.75 0 0 1 0-1.5h2.5a.25.25 0 0 0 .25-.25v-2.5A.75.75 0 0 1 5.25 1ZM1 10.75a.75.75 0 0 1 .75-.75h2.5c.966 0 1.75.784 1.75 1.75v2.5a.75.75 0 0 1-1.5 0v-2.5a.25.25 0 0 0-.25-.25h-2.5a.75.75 0 0 1-.75-.75Zm9 1c0-.966.784-1.75 1.75-1.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.25.25 0 0 0-.25.25v2.5a.75.75 0 0 1-1.5 0Z\"></path>","search":"<path d=\"M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z\"></path>","server":"<path d=\"M1.75 1h12.5c.966 0 1.75.784 1.75 1.75v4c0 .372-.116.717-.314 1 .198.283.314.628.314 1v4a1.75 1.75 0 0 1-1.75 1.75H1.75A1.75 1.75 0 0 1 0 12.75v-4c0-.358.109-.707.314-1a1.739 1.739 0 0 1-.314-1v-4C0 1.784.784 1 1.75 1ZM1.5 2.75v4c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-4a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25Zm.25 5.75a.25.25 0 0 0-.25.25v4c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-4a.25.25 0 0 0-.25-.25ZM7 4.75A.75.75 0 0 1 7.75 4h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 7 4.75ZM7.75 10h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM3 4.75A.75.75 0 0 1 3.75 4h.5a.75.75 0 0 1 0 1.5h-.5A.75.75 0 0 1 3 4.75ZM3.75 10h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1 0-1.5Z\"></path>","share":"<path d=\"M3.75 6.5a.25.25 0 0 0-.25.25v6.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-6.5a.25.25 0 0 0-.25-.25h-1a.75.75 0 0 1 0-1.5h1c.966 0 1.75.784 1.75 1.75v6.5A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25v-6.5C2 5.784 2.784 5 3.75 5h1a.75.75 0 0 1 0 1.5ZM7.823.177a.25.25 0 0 1 .354 0l2.896 2.896a.25.25 0 0 1-.177.427H8.75v5.75a.75.75 0 0 1-1.5 0V3.5H5.104a.25.25 0 0 1-.177-.427Z\"></path>","share-android":"<path d=\"M15 3a3 3 0 0 1-5.175 2.066l-3.92 2.179a2.994 2.994 0 0 1 0 1.51l3.92 2.179a3 3 0 1 1-.73 1.31l-3.92-2.178a3 3 0 1 1 0-4.133l3.92-2.178A3 3 0 1 1 15 3Zm-1.5 10a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 13.5 13Zm-9-5a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 4.5 8Zm9-5a1.5 1.5 0 1 0-3.001.001A1.5 1.5 0 0 0 13.5 3Z\"></path>","shield":"<path d=\"M7.467.133a1.748 1.748 0 0 1 1.066 0l5.25 1.68A1.75 1.75 0 0 1 15 3.48V7c0 1.566-.32 3.182-1.303 4.682-.983 1.498-2.585 2.813-5.032 3.855a1.697 1.697 0 0 1-1.33 0c-2.447-1.042-4.049-2.357-5.032-3.855C1.32 10.182 1 8.566 1 7V3.48a1.75 1.75 0 0 1 1.217-1.667Zm.61 1.429a.25.25 0 0 0-.153 0l-5.25 1.68a.25.25 0 0 0-.174.238V7c0 1.358.275 2.666 1.057 3.86.784 1.194 2.121 2.34 4.366 3.297a.196.196 0 0 0 .154 0c2.245-.956 3.582-2.104 4.366-3.298C13.225 9.666 13.5 8.36 13.5 7V3.48a.251.251 0 0 0-.174-.237l-5.25-1.68ZM8.75 4.75v3a.75.75 0 0 1-1.5 0v-3a.75.75 0 0 1 1.5 0ZM9 10.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"></path>","shield-check":"<path d=\"m8.533.133 5.25 1.68A1.75 1.75 0 0 1 15 3.48V7c0 1.566-.32 3.182-1.303 4.682-.983 1.498-2.585 2.813-5.032 3.855a1.697 1.697 0 0 1-1.33 0c-2.447-1.042-4.049-2.357-5.032-3.855C1.32 10.182 1 8.566 1 7V3.48a1.75 1.75 0 0 1 1.217-1.667l5.25-1.68a1.748 1.748 0 0 1 1.066 0Zm-.61 1.429.001.001-5.25 1.68a.251.251 0 0 0-.174.237V7c0 1.36.275 2.666 1.057 3.859.784 1.194 2.121 2.342 4.366 3.298a.196.196 0 0 0 .154 0c2.245-.957 3.582-2.103 4.366-3.297C13.225 9.666 13.5 8.358 13.5 7V3.48a.25.25 0 0 0-.174-.238l-5.25-1.68a.25.25 0 0 0-.153 0ZM11.28 6.28l-3.5 3.5a.75.75 0 0 1-1.06 0l-1.5-1.5a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l.97.97 2.97-2.97a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","shield-lock":"<path d=\"m8.533.133 5.25 1.68A1.75 1.75 0 0 1 15 3.48V7c0 1.566-.32 3.182-1.303 4.682-.983 1.498-2.585 2.813-5.032 3.855a1.697 1.697 0 0 1-1.33 0c-2.447-1.042-4.049-2.357-5.032-3.855C1.32 10.182 1 8.566 1 7V3.48a1.75 1.75 0 0 1 1.217-1.667l5.25-1.68a1.748 1.748 0 0 1 1.066 0Zm-.61 1.429.001.001-5.25 1.68a.251.251 0 0 0-.174.237V7c0 1.36.275 2.666 1.057 3.859.784 1.194 2.121 2.342 4.366 3.298a.196.196 0 0 0 .154 0c2.245-.957 3.582-2.103 4.366-3.297C13.225 9.666 13.5 8.358 13.5 7V3.48a.25.25 0 0 0-.174-.238l-5.25-1.68a.25.25 0 0 0-.153 0ZM9.5 6.5c0 .536-.286 1.032-.75 1.3v2.45a.75.75 0 0 1-1.5 0V7.8A1.5 1.5 0 1 1 9.5 6.5Z\"></path>","shield-slash":"<path d=\"M8.533.133a1.75 1.75 0 0 0-1.066 0l-2.091.67a.75.75 0 0 0 .457 1.428l2.09-.67a.25.25 0 0 1 .153 0l5.25 1.68a.25.25 0 0 1 .174.239V7c0 .233-.008.464-.025.694a.75.75 0 1 0 1.495.112c.02-.27.03-.538.03-.806V3.48a1.75 1.75 0 0 0-1.217-1.667L8.533.133ZM1 2.857l-.69-.5a.75.75 0 1 1 .88-1.214l14.5 10.5a.75.75 0 1 1-.88 1.214l-1.282-.928c-.995 1.397-2.553 2.624-4.864 3.608-.425.181-.905.18-1.329 0-2.447-1.042-4.049-2.356-5.032-3.855C1.32 10.182 1 8.566 1 7Zm1.5 1.086V7c0 1.358.275 2.666 1.057 3.86.784 1.194 2.121 2.34 4.366 3.297.05.02.106.02.153 0 2.127-.905 3.439-1.982 4.237-3.108Z\"></path>","shield-x":"<path d=\"m8.533.133 5.25 1.68A1.75 1.75 0 0 1 15 3.48V7c0 1.566-.32 3.182-1.303 4.682-.983 1.498-2.585 2.813-5.032 3.855a1.697 1.697 0 0 1-1.33 0c-2.447-1.042-4.049-2.357-5.032-3.855C1.32 10.182 1 8.566 1 7V3.48a1.75 1.75 0 0 1 1.217-1.667l5.25-1.68a1.748 1.748 0 0 1 1.066 0Zm-.61 1.429.001.001-5.25 1.68a.251.251 0 0 0-.174.237V7c0 1.36.275 2.666 1.057 3.859.784 1.194 2.121 2.342 4.366 3.298a.196.196 0 0 0 .154 0c2.245-.957 3.582-2.103 4.366-3.297C13.225 9.666 13.5 8.358 13.5 7V3.48a.25.25 0 0 0-.174-.238l-5.25-1.68a.25.25 0 0 0-.153 0ZM6.78 5.22 8 6.44l1.22-1.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 7.5l1.22 1.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 8.56 6.78 9.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 7.5 5.72 6.28a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Z\"></path>","sidebar-collapse":"<path d=\"M6.823 7.823a.25.25 0 0 1 0 .354l-2.396 2.396A.25.25 0 0 1 4 10.396V5.604a.25.25 0 0 1 .427-.177Z\"></path><path d=\"M1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25V1.75C0 .784.784 0 1.75 0ZM1.5 1.75v12.5c0 .138.112.25.25.25H9.5v-13H1.75a.25.25 0 0 0-.25.25ZM11 14.5h3.25a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25H11Z\"></path>","sidebar-expand":"<path d=\"m4.177 7.823 2.396-2.396A.25.25 0 0 1 7 5.604v4.792a.25.25 0 0 1-.427.177L4.177 8.177a.25.25 0 0 1 0-.354Z\"></path><path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25H9.5v-13Zm12.5 13a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25H11v13Z\"></path>","sign-in":"<path d=\"M2 2.75C2 1.784 2.784 1 3.75 1h2.5a.75.75 0 0 1 0 1.5h-2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h2.5a.75.75 0 0 1 0 1.5h-2.5A1.75 1.75 0 0 1 2 13.25Zm6.56 4.5h5.69a.75.75 0 0 1 0 1.5H8.56l1.97 1.97a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L6.22 8.53a.75.75 0 0 1 0-1.06l3.25-3.25a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734Z\"></path>","sign-out":"<path d=\"M2 2.75C2 1.784 2.784 1 3.75 1h2.5a.75.75 0 0 1 0 1.5h-2.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h2.5a.75.75 0 0 1 0 1.5h-2.5A1.75 1.75 0 0 1 2 13.25Zm10.44 4.5-1.97-1.97a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l1.97-1.97H6.75a.75.75 0 0 1 0-1.5Z\"></path>","single-select":"<path d=\"m5.06 7.356 2.795 2.833c.08.081.21.081.29 0l2.794-2.833c.13-.131.038-.356-.145-.356H5.206c-.183 0-.275.225-.145.356Z\"></path><path d=\"M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 15H2.75A1.75 1.75 0 0 1 1 13.25Zm1.75-.25a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25Z\"></path>","skip":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm9.78-2.22-5.5 5.5a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l5.5-5.5a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","skip-fill":"<path d=\"M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm11.333-2.167a.825.825 0 0 0-1.166-1.166l-5.5 5.5a.825.825 0 0 0 1.166 1.166Z\"></path>","sliders":"<path d=\"M15 2.75a.75.75 0 0 1-.75.75h-4a.75.75 0 0 1 0-1.5h4a.75.75 0 0 1 .75.75Zm-8.5.75v1.25a.75.75 0 0 0 1.5 0v-4a.75.75 0 0 0-1.5 0V2H1.75a.75.75 0 0 0 0 1.5H6.5Zm1.25 5.25a.75.75 0 0 0 0-1.5h-6a.75.75 0 0 0 0 1.5h6ZM15 8a.75.75 0 0 1-.75.75H11.5V10a.75.75 0 1 1-1.5 0V6a.75.75 0 0 1 1.5 0v1.25h2.75A.75.75 0 0 1 15 8Zm-9 5.25v-2a.75.75 0 0 0-1.5 0v1.25H1.75a.75.75 0 0 0 0 1.5H4.5v1.25a.75.75 0 0 0 1.5 0v-2Zm9 0a.75.75 0 0 1-.75.75h-6a.75.75 0 0 1 0-1.5h6a.75.75 0 0 1 .75.75Z\"></path>","smiley":"<path d=\"M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm3.82 1.636a.75.75 0 0 1 1.038.175l.007.009c.103.118.22.222.35.31.264.178.683.37 1.285.37.602 0 1.02-.192 1.285-.371.13-.088.247-.192.35-.31l.007-.008a.75.75 0 0 1 1.222.87l-.022-.015c.02.013.021.015.021.015v.001l-.001.002-.002.003-.005.007-.014.019a2.066 2.066 0 0 1-.184.213c-.16.166-.338.316-.53.445-.63.418-1.37.638-2.127.629-.946 0-1.652-.308-2.126-.63a3.331 3.331 0 0 1-.715-.657l-.014-.02-.005-.006-.002-.003v-.002h-.001l.613-.432-.614.43a.75.75 0 0 1 .183-1.044ZM12 7a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM5 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm5.25 2.25.592.416a97.71 97.71 0 0 0-.592-.416Z\"></path>","sort-asc":"<path d=\"m12.927 2.573 3 3A.25.25 0 0 1 15.75 6H13.5v6.75a.75.75 0 0 1-1.5 0V6H9.75a.25.25 0 0 1-.177-.427l3-3a.25.25 0 0 1 .354 0ZM0 12.25a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1-.75-.75Zm0-4a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5H.75A.75.75 0 0 1 0 8.25Zm0-4a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5H.75A.75.75 0 0 1 0 4.25Z\"></path>","sort-desc":"<path d=\"M0 4.25a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5H.75A.75.75 0 0 1 0 4.25Zm0 4a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5H.75A.75.75 0 0 1 0 8.25Zm0 4a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1-.75-.75ZM13.5 10h2.25a.25.25 0 0 1 .177.427l-3 3a.25.25 0 0 1-.354 0l-3-3A.25.25 0 0 1 9.75 10H12V3.75a.75.75 0 0 1 1.5 0V10Z\"></path>","sparkle-fill":"<path d=\"M7.53 1.282a.5.5 0 0 1 .94 0l.478 1.306a7.492 7.492 0 0 0 4.464 4.464l1.305.478a.5.5 0 0 1 0 .94l-1.305.478a7.492 7.492 0 0 0-4.464 4.464l-.478 1.305a.5.5 0 0 1-.94 0l-.478-1.305a7.492 7.492 0 0 0-4.464-4.464L1.282 8.47a.5.5 0 0 1 0-.94l1.306-.478a7.492 7.492 0 0 0 4.464-4.464Z\"></path>","sparkles-fill":"<path d=\"M9.6 2.279a.426.426 0 0 1 .8 0l.407 1.112a6.386 6.386 0 0 0 3.802 3.802l1.112.407a.426.426 0 0 1 0 .8l-1.112.407a6.386 6.386 0 0 0-3.802 3.802l-.407 1.112a.426.426 0 0 1-.8 0l-.407-1.112a6.386 6.386 0 0 0-3.802-3.802L4.279 8.4a.426.426 0 0 1 0-.8l1.112-.407a6.386 6.386 0 0 0 3.802-3.802L9.6 2.279Zm-4.267 8.837a.178.178 0 0 1 .334 0l.169.464a2.662 2.662 0 0 0 1.584 1.584l.464.169a.178.178 0 0 1 0 .334l-.464.169a2.662 2.662 0 0 0-1.584 1.584l-.169.464a.178.178 0 0 1-.334 0l-.169-.464a2.662 2.662 0 0 0-1.584-1.584l-.464-.169a.178.178 0 0 1 0-.334l.464-.169a2.662 2.662 0 0 0 1.584-1.584l.169-.464ZM2.8.14a.213.213 0 0 1 .4 0l.203.556a3.2 3.2 0 0 0 1.901 1.901l.556.203a.213.213 0 0 1 0 .4l-.556.203a3.2 3.2 0 0 0-1.901 1.901L3.2 5.86a.213.213 0 0 1-.4 0l-.203-.556A3.2 3.2 0 0 0 .696 3.403L.14 3.2a.213.213 0 0 1 0-.4l.556-.203A3.2 3.2 0 0 0 2.597.696L2.8.14Z\"></path>","sponsor-tiers":"<path d=\"M10.586 1C12.268 1 13.5 2.37 13.5 4.25c0 1.745-.996 3.359-2.622 4.831-.166.15-.336.297-.509.438l1.116 5.584a.75.75 0 0 1-.991.852l-2.409-.876a.25.25 0 0 0-.17 0l-2.409.876a.75.75 0 0 1-.991-.852L5.63 9.519a13.78 13.78 0 0 1-.51-.438C3.497 7.609 2.5 5.995 2.5 4.25 2.5 2.37 3.732 1 5.414 1c.963 0 1.843.403 2.474 1.073L8 2.198l.112-.125a3.385 3.385 0 0 1 2.283-1.068L10.586 1Zm-3.621 9.495-.718 3.594 1.155-.42a1.75 1.75 0 0 1 1.028-.051l.168.051 1.154.42-.718-3.592c-.199.13-.37.235-.505.314l-.169.097a.75.75 0 0 1-.72 0 9.54 9.54 0 0 1-.515-.308l-.16-.105ZM10.586 2.5c-.863 0-1.611.58-1.866 1.459-.209.721-1.231.721-1.44 0C7.025 3.08 6.277 2.5 5.414 2.5 4.598 2.5 4 3.165 4 4.25c0 1.23.786 2.504 2.128 3.719.49.443 1.018.846 1.546 1.198l.325.21.076-.047.251-.163a13.341 13.341 0 0 0 1.546-1.198C11.214 6.754 12 5.479 12 4.25c0-1.085-.598-1.75-1.414-1.75Z\"></path>","square":"<path d=\"M4 5.75C4 4.784 4.784 4 5.75 4h4.5c.966 0 1.75.784 1.75 1.75v4.5A1.75 1.75 0 0 1 10.25 12h-4.5A1.75 1.75 0 0 1 4 10.25Zm1.75-.25a.25.25 0 0 0-.25.25v4.5c0 .138.112.25.25.25h4.5a.25.25 0 0 0 .25-.25v-4.5a.25.25 0 0 0-.25-.25Z\"></path>","square-circle":"<path d=\"M8 16A8 8 0 1 1 8 0a8 8 0 0 1 0 16Zm0-1.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z\"></path><path d=\"M5 5.75A.75.75 0 0 1 5.75 5h4.5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-.75.75h-4.5a.75.75 0 0 1-.75-.75Z\"></path>","square-fill":"<path d=\"M5.75 4h4.5c.966 0 1.75.784 1.75 1.75v4.5A1.75 1.75 0 0 1 10.25 12h-4.5A1.75 1.75 0 0 1 4 10.25v-4.5C4 4.784 4.784 4 5.75 4Z\"></path>","squirrel":"<path d=\"M3.499.75a.75.75 0 0 1 1.5 0v.996C5.9 2.903 6.793 3.65 7.662 4.376l.24.202c-.036-.694.055-1.422.426-2.163C9.1.873 10.794-.045 12.622.26 14.408.558 16 1.94 16 4.25c0 1.278-.954 2.575-2.44 2.734l.146.508.065.22c.203.701.412 1.455.476 2.226.142 1.707-.4 3.03-1.487 3.898C11.714 14.671 10.27 15 8.75 15h-6a.75.75 0 0 1 0-1.5h1.376a4.484 4.484 0 0 1-.563-1.191 3.835 3.835 0 0 1-.05-2.063 4.647 4.647 0 0 1-2.025-.293.75.75 0 0 1 .525-1.406c1.357.507 2.376-.006 2.698-.318l.009-.01a.747.747 0 0 1 1.06 0 .748.748 0 0 1-.012 1.074c-.912.92-.992 1.835-.768 2.586.221.74.745 1.337 1.196 1.621H8.75c1.343 0 2.398-.296 3.074-.836.635-.507 1.036-1.31.928-2.602-.05-.603-.216-1.224-.422-1.93l-.064-.221c-.12-.407-.246-.84-.353-1.29a2.425 2.425 0 0 1-.507-.441 3.075 3.075 0 0 1-.633-1.248.75.75 0 0 1 1.455-.364c.046.185.144.436.31.627.146.168.353.305.712.305.738 0 1.25-.615 1.25-1.25 0-1.47-.95-2.315-2.123-2.51-1.172-.196-2.227.387-2.706 1.345-.46.92-.27 1.774.019 3.062l.042.19a.884.884 0 0 1 .01.05c.348.443.666.949.94 1.553a.75.75 0 1 1-1.365.62c-.553-1.217-1.32-1.94-2.3-2.768L6.7 5.527c-.814-.68-1.75-1.462-2.692-2.619a3.737 3.737 0 0 0-1.023.88c-.406.495-.663 1.036-.722 1.508.116.122.306.21.591.239.388.038.797-.06 1.032-.19a.75.75 0 0 1 .728 1.31c-.515.287-1.23.439-1.906.373-.682-.067-1.473-.38-1.879-1.193L.75 5.677V5.5c0-.984.48-1.94 1.077-2.664.46-.559 1.05-1.055 1.673-1.353V.75Z\"></path>","stack":"<path d=\"M7.122.392a1.75 1.75 0 0 1 1.756 0l5.003 2.902c.83.481.83 1.68 0 2.162L8.878 8.358a1.75 1.75 0 0 1-1.756 0L2.119 5.456a1.251 1.251 0 0 1 0-2.162ZM8.125 1.69a.248.248 0 0 0-.25 0l-4.63 2.685 4.63 2.685a.248.248 0 0 0 .25 0l4.63-2.685ZM1.601 7.789a.75.75 0 0 1 1.025-.273l5.249 3.044a.248.248 0 0 0 .25 0l5.249-3.044a.75.75 0 0 1 .752 1.298l-5.248 3.044a1.75 1.75 0 0 1-1.756 0L1.874 8.814A.75.75 0 0 1 1.6 7.789Zm0 3.5a.75.75 0 0 1 1.025-.273l5.249 3.044a.248.248 0 0 0 .25 0l5.249-3.044a.75.75 0 0 1 .752 1.298l-5.248 3.044a1.75 1.75 0 0 1-1.756 0l-5.248-3.044a.75.75 0 0 1-.273-1.025Z\"></path>","star":"<path d=\"M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z\"></path>","star-fill":"<path d=\"M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z\"></path>","stop":"<path d=\"M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .389.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z\"></path>","stopwatch":"<path d=\"M5.75.75A.75.75 0 0 1 6.5 0h3a.75.75 0 0 1 0 1.5h-.75v1l-.001.041a6.724 6.724 0 0 1 3.464 1.435l.007-.006.75-.75a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734l-.75.75-.006.007a6.75 6.75 0 1 1-10.548 0L2.72 5.03l-.75-.75a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018l.75.75.007.006A6.72 6.72 0 0 1 7.25 2.541V1.5H6.5a.75.75 0 0 1-.75-.75ZM8 14.5a5.25 5.25 0 1 0-.001-10.501A5.25 5.25 0 0 0 8 14.5Zm.389-6.7 1.33-1.33a.75.75 0 1 1 1.061 1.06L9.45 8.861A1.503 1.503 0 0 1 8 10.75a1.499 1.499 0 1 1 .389-2.95Z\"></path>","strikethrough":"<path d=\"M11.055 8.5c.524.536.815 1.257.811 2.007a3.133 3.133 0 0 1-1.12 2.408C9.948 13.597 8.748 14 7.096 14c-1.706 0-3.104-.607-3.902-1.377a.751.751 0 0 1 1.042-1.079c.48.463 1.487.956 2.86.956 1.422 0 2.232-.346 2.676-.726.435-.372.594-.839.594-1.267 0-.472-.208-.857-.647-1.197-.448-.346-1.116-.623-1.951-.81H1.75a.75.75 0 0 1 0-1.5h12.5a.75.75 0 0 1 0 1.5ZM7.581 3.25c-2.036 0-2.778 1.082-2.778 1.786 0 .055.002.107.006.157a.75.75 0 0 1-1.496.114 3.506 3.506 0 0 1-.01-.271c0-1.832 1.75-3.286 4.278-3.286 1.418 0 2.721.58 3.514 1.093a.75.75 0 1 1-.814 1.26c-.64-.414-1.662-.853-2.7-.853Z\"></path>","sun":"<path d=\"M8 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm0-1.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm5.657-8.157a.75.75 0 0 1 0 1.061l-1.061 1.06a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l1.06-1.06a.75.75 0 0 1 1.06 0Zm-9.193 9.193a.75.75 0 0 1 0 1.06l-1.06 1.061a.75.75 0 1 1-1.061-1.06l1.06-1.061a.75.75 0 0 1 1.061 0ZM8 0a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0V.75A.75.75 0 0 1 8 0ZM3 8a.75.75 0 0 1-.75.75H.75a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 3 8Zm13 0a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1 0-1.5h1.5A.75.75 0 0 1 16 8Zm-8 5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 8 13Zm3.536-1.464a.75.75 0 0 1 1.06 0l1.061 1.06a.75.75 0 0 1-1.06 1.061l-1.061-1.06a.75.75 0 0 1 0-1.061ZM2.343 2.343a.75.75 0 0 1 1.061 0l1.06 1.061a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-1.06-1.06a.75.75 0 0 1 0-1.06Z\"></path>","sync":"<path d=\"M1.705 8.005a.75.75 0 0 1 .834.656 5.5 5.5 0 0 0 9.592 2.97l-1.204-1.204a.25.25 0 0 1 .177-.427h3.646a.25.25 0 0 1 .25.25v3.646a.25.25 0 0 1-.427.177l-1.38-1.38A7.002 7.002 0 0 1 1.05 8.84a.75.75 0 0 1 .656-.834ZM8 2.5a5.487 5.487 0 0 0-4.131 1.869l1.204 1.204A.25.25 0 0 1 4.896 6H1.25A.25.25 0 0 1 1 5.75V2.104a.25.25 0 0 1 .427-.177l1.38 1.38A7.002 7.002 0 0 1 14.95 7.16a.75.75 0 0 1-1.49.178A5.5 5.5 0 0 0 8 2.5Z\"></path>","tab":"<path d=\"m10.78 8.53-3.75 3.75a.749.749 0 1 1-1.06-1.06l2.469-2.47H1.75a.75.75 0 0 1 0-1.5h6.689L5.97 4.78a.749.749 0 1 1 1.06-1.06l3.75 3.75a.749.749 0 0 1 0 1.06ZM13 12.25v-8.5a.75.75 0 0 1 1.5 0v8.5a.75.75 0 0 1-1.5 0Z\"></path>","tab-external":"<path d=\"M3.25 4a.25.25 0 0 0-.25.25v9a.75.75 0 0 1-.75.75H.75a.75.75 0 0 1 0-1.5h.75V4.25c0-.966.784-1.75 1.75-1.75h9.5c.966 0 1.75.784 1.75 1.75v8.25h.75a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75v-9a.25.25 0 0 0-.25-.25h-9.5Z\"></path><path d=\"m7.97 7.97-2.75 2.75a.75.75 0 1 0 1.06 1.06l2.75-2.75 1.543 1.543a.25.25 0 0 0 .427-.177V6.25a.25.25 0 0 0-.25-.25H6.604a.25.25 0 0 0-.177.427L7.97 7.97Z\"></path>","table":"<path d=\"M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25ZM6.5 6.5v8h7.75a.25.25 0 0 0 .25-.25V6.5Zm8-1.5V1.75a.25.25 0 0 0-.25-.25H6.5V5Zm-13 1.5v7.75c0 .138.112.25.25.25H5v-8ZM5 5V1.5H1.75a.25.25 0 0 0-.25.25V5Z\"></path>","tag":"<path d=\"M1 7.775V2.75C1 1.784 1.784 1 2.75 1h5.025c.464 0 .91.184 1.238.513l6.25 6.25a1.75 1.75 0 0 1 0 2.474l-5.026 5.026a1.75 1.75 0 0 1-2.474 0l-6.25-6.25A1.752 1.752 0 0 1 1 7.775Zm1.5 0c0 .066.026.13.073.177l6.25 6.25a.25.25 0 0 0 .354 0l5.025-5.025a.25.25 0 0 0 0-.354l-6.25-6.25a.25.25 0 0 0-.177-.073H2.75a.25.25 0 0 0-.25.25ZM6 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z\"></path>","tasklist":"<path d=\"M2 2h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm4.655 8.595a.75.75 0 0 1 0 1.06L4.03 14.28a.75.75 0 0 1-1.06 0l-1.5-1.5a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l.97.97 2.095-2.095a.75.75 0 0 1 1.06 0ZM9.75 2.5h5.5a.75.75 0 0 1 0 1.5h-5.5a.75.75 0 0 1 0-1.5Zm0 5h5.5a.75.75 0 0 1 0 1.5h-5.5a.75.75 0 0 1 0-1.5Zm0 5h5.5a.75.75 0 0 1 0 1.5h-5.5a.75.75 0 0 1 0-1.5Zm-7.25-9v3h3v-3Z\"></path>","telescope":"<path d=\"M14.184 1.143v-.001l1.422 2.464a1.75 1.75 0 0 1-.757 2.451L3.104 11.713a1.75 1.75 0 0 1-2.275-.702l-.447-.775a1.75 1.75 0 0 1 .53-2.32L11.682.573a1.748 1.748 0 0 1 2.502.57Zm-4.709 9.32h-.001l2.644 3.863a.75.75 0 1 1-1.238.848l-1.881-2.75v2.826a.75.75 0 0 1-1.5 0v-2.826l-1.881 2.75a.75.75 0 1 1-1.238-.848l2.049-2.992a.746.746 0 0 1 .293-.253l1.809-.87a.749.749 0 0 1 .944.252ZM9.436 3.92h-.001l-4.97 3.39.942 1.63 5.42-2.61Zm3.091-2.108h.001l-1.85 1.26 1.505 2.605 2.016-.97a.247.247 0 0 0 .13-.151.247.247 0 0 0-.022-.199l-1.422-2.464a.253.253 0 0 0-.161-.119.254.254 0 0 0-.197.038ZM1.756 9.157a.25.25 0 0 0-.075.33l.447.775a.25.25 0 0 0 .325.1l1.598-.769-.83-1.436-1.465 1Z\"></path>","telescope-fill":"<path d=\"M11.905.42a1.5 1.5 0 0 1 2.144.49l1.692 2.93a1.5 1.5 0 0 1-.649 2.102L2.895 11.815a1.5 1.5 0 0 1-1.95-.602l-.68-1.176a1.5 1.5 0 0 1 .455-1.99L11.905.422Zm-3.374 9.79a.75.75 0 0 1 .944.253l2.644 3.864a.751.751 0 0 1-1.238.847L9 12.424v2.826a.75.75 0 0 1-1.5 0v-2.826l-1.881 2.75a.75.75 0 1 1-1.238-.848l2.048-2.992a.752.752 0 0 1 .293-.252l1.81-.871Zm2.476-3.965v-.001l1.356-.653-1.52-2.631-1.243.848ZM3.279 8.119l.835 1.445 1.355-.653-.947-1.64Z\"></path>","terminal":"<path d=\"M0 2.75C0 1.784.784 1 1.75 1h12.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 14.25 15H1.75A1.75 1.75 0 0 1 0 13.25Zm1.75-.25a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V2.75a.25.25 0 0 0-.25-.25ZM7.25 8a.749.749 0 0 1-.22.53l-2.25 2.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L5.44 8 3.72 6.28a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215l2.25 2.25c.141.14.22.331.22.53Zm1.5 1.5h3a.75.75 0 0 1 0 1.5h-3a.75.75 0 0 1 0-1.5Z\"></path>","three-bars":"<path d=\"M1 2.75A.75.75 0 0 1 1.75 2h12.5a.75.75 0 0 1 0 1.5H1.75A.75.75 0 0 1 1 2.75Zm0 5A.75.75 0 0 1 1.75 7h12.5a.75.75 0 0 1 0 1.5H1.75A.75.75 0 0 1 1 7.75ZM1.75 12h12.5a.75.75 0 0 1 0 1.5H1.75a.75.75 0 0 1 0-1.5Z\"></path>","thumbsdown":"<path d=\"M7.653 15.369a.75.75 0 0 1-.776.371l-.238-.04a3.25 3.25 0 0 1-2.591-4.099L4.506 10h-.665A3.25 3.25 0 0 1 .723 5.833l1.135-3.859A2.75 2.75 0 0 1 4.482 0H9.43c.78.003 1.538.25 2.168.702A1.752 1.752 0 0 1 12.989 0h1.272A1.75 1.75 0 0 1 16 1.75v6.5A1.75 1.75 0 0 1 14.25 10h-3.417a.25.25 0 0 0-.217.127ZM11.25 2.351l-.396-.33a2.248 2.248 0 0 0-1.44-.521H4.496a1.25 1.25 0 0 0-1.199.897L2.162 6.256A1.75 1.75 0 0 0 3.841 8.5H5.5a.75.75 0 0 1 .721.956l-.731 2.558a1.75 1.75 0 0 0 1.127 2.14L9.31 9.389a1.75 1.75 0 0 1 1.523-.889h.417Zm1.5 6.149h1.5a.25.25 0 0 0 .25-.25v-6.5a.25.25 0 0 0-.25-.25H13a.25.25 0 0 0-.25.25Z\"></path>","thumbsup":"<path d=\"M8.347.631A.75.75 0 0 1 9.123.26l.238.04a3.25 3.25 0 0 1 2.591 4.098L11.494 6h.665a3.25 3.25 0 0 1 3.118 4.167l-1.135 3.859A2.751 2.751 0 0 1 11.503 16H6.586a3.75 3.75 0 0 1-2.184-.702A1.75 1.75 0 0 1 3 16H1.75A1.75 1.75 0 0 1 0 14.25v-6.5C0 6.784.784 6 1.75 6h3.417a.25.25 0 0 0 .217-.127ZM4.75 13.649l.396.33c.404.337.914.521 1.44.521h4.917a1.25 1.25 0 0 0 1.2-.897l1.135-3.859A1.75 1.75 0 0 0 12.159 7.5H10.5a.75.75 0 0 1-.721-.956l.731-2.558a1.75 1.75 0 0 0-1.127-2.14L6.69 6.611a1.75 1.75 0 0 1-1.523.889H4.75ZM3.25 7.5h-1.5a.25.25 0 0 0-.25.25v6.5c0 .138.112.25.25.25H3a.25.25 0 0 0 .25-.25Z\"></path>","tools":"<path d=\"M5.433 2.304A4.492 4.492 0 0 0 3.5 6c0 1.598.832 3.002 2.09 3.802.518.328.929.923.902 1.64v.008l-.164 3.337a.75.75 0 1 1-1.498-.073l.163-3.33c.002-.085-.05-.216-.207-.316A5.996 5.996 0 0 1 2 6a5.993 5.993 0 0 1 2.567-4.92 1.482 1.482 0 0 1 1.673-.04c.462.296.76.827.76 1.423v2.82c0 .082.041.16.11.206l.75.51a.25.25 0 0 0 .28 0l.75-.51A.249.249 0 0 0 9 5.282V2.463c0-.596.298-1.127.76-1.423a1.482 1.482 0 0 1 1.673.04A5.993 5.993 0 0 1 14 6a5.996 5.996 0 0 1-2.786 5.068c-.157.1-.209.23-.207.315l.163 3.33a.752.752 0 0 1-1.094.714.75.75 0 0 1-.404-.64l-.164-3.345c-.027-.717.384-1.312.902-1.64A4.495 4.495 0 0 0 12.5 6a4.492 4.492 0 0 0-1.933-3.696c-.024.017-.067.067-.067.16v2.818a1.75 1.75 0 0 1-.767 1.448l-.75.51a1.75 1.75 0 0 1-1.966 0l-.75-.51A1.75 1.75 0 0 1 5.5 5.282V2.463c0-.092-.043-.142-.067-.159Z\"></path>","tracked-by-closed-completed":"<path d=\"M1.5 8a6.5 6.5 0 1 1 13 0A.75.75 0 0 0 16 8a8 8 0 1 0-8 8 .75.75 0 0 0 0-1.5A6.5 6.5 0 0 1 1.5 8Z\"></path><path d=\"m8.677 12.427 2.896 2.896a.25.25 0 0 0 .427-.177V13h3.25a.75.75 0 0 0 0-1.5H12V9.354a.25.25 0 0 0-.427-.177l-2.896 2.896a.25.25 0 0 0 0 .354ZM11.28 6.78a.749.749 0 1 0-1.06-1.06L7.25 8.689 5.78 7.22a.749.749 0 1 0-1.06 1.06l2 2a.749.749 0 0 0 1.06 0l3.5-3.5Z\"></path>","tracked-by-closed-not-planned":"<path d=\"M1.5 8a6.5 6.5 0 1 1 13 0A.75.75 0 0 0 16 8a8 8 0 1 0-8 8 .75.75 0 0 0 0-1.5A6.5 6.5 0 0 1 1.5 8Z\"></path><path d=\"m8.677 12.427 2.896 2.896a.25.25 0 0 0 .427-.177V13h3.25a.75.75 0 0 0 0-1.5H12V9.354a.25.25 0 0 0-.427-.177l-2.896 2.896a.25.25 0 0 0 0 .354ZM11.28 5.78a.749.749 0 1 0-1.06-1.06l-5.5 5.5a.749.749 0 1 0 1.06 1.06l5.5-5.5Z\"></path>","trash":"<path d=\"M11 1.75V3h2.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75ZM4.496 6.675l.66 6.6a.25.25 0 0 0 .249.225h5.19a.25.25 0 0 0 .249-.225l.66-6.6a.75.75 0 0 1 1.492.149l-.66 6.6A1.748 1.748 0 0 1 10.595 15h-5.19a1.75 1.75 0 0 1-1.741-1.575l-.66-6.6a.75.75 0 1 1 1.492-.15ZM6.5 1.75V3h3V1.75a.25.25 0 0 0-.25-.25h-2.5a.25.25 0 0 0-.25.25Z\"></path>","triangle-down":"<path d=\"m4.427 7.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.396 7H4.604a.25.25 0 0 0-.177.427Z\"></path>","triangle-left":"<path d=\"M9.573 4.427 6.177 7.823a.25.25 0 0 0 0 .354l3.396 3.396a.25.25 0 0 0 .427-.177V4.604a.25.25 0 0 0-.427-.177Z\"></path>","triangle-right":"<path d=\"m6.427 4.427 3.396 3.396a.25.25 0 0 1 0 .354l-3.396 3.396A.25.25 0 0 1 6 11.396V4.604a.25.25 0 0 1 .427-.177Z\"></path>","triangle-up":"<path d=\"m4.427 9.573 3.396-3.396a.25.25 0 0 1 .354 0l3.396 3.396a.25.25 0 0 1-.177.427H4.604a.25.25 0 0 1-.177-.427Z\"></path>","trophy":"<path d=\"M3.217 6.962A3.75 3.75 0 0 1 0 3.25v-.5C0 1.784.784 1 1.75 1h1.356c.228-.585.796-1 1.462-1h6.864c.647 0 1.227.397 1.462 1h1.356c.966 0 1.75.784 1.75 1.75v.5a3.75 3.75 0 0 1-3.217 3.712 5.014 5.014 0 0 1-2.771 3.117l.144 1.446c.005.05.03.12.114.204.086.087.217.17.373.227.283.103.618.274.89.568.285.31.467.723.467 1.226v.75h1.25a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1 0-1.5H4v-.75c0-.503.182-.916.468-1.226.27-.294.606-.465.889-.568.139-.048.266-.126.373-.227.084-.085.109-.153.114-.204l.144-1.446a5.015 5.015 0 0 1-2.77-3.117ZM4.5 1.568V5.5a3.5 3.5 0 1 0 7 0V1.568a.068.068 0 0 0-.068-.068H4.568a.068.068 0 0 0-.068.068Zm2.957 8.902-.12 1.204c-.093.925-.858 1.47-1.467 1.691a.766.766 0 0 0-.3.176c-.037.04-.07.093-.07.21v.75h5v-.75c0-.117-.033-.17-.07-.21a.766.766 0 0 0-.3-.176c-.609-.221-1.374-.766-1.466-1.69l-.12-1.204a5.064 5.064 0 0 1-1.087 0ZM13 2.5v2.872a2.25 2.25 0 0 0 1.5-2.122v-.5a.25.25 0 0 0-.25-.25H13Zm-10 0H1.75a.25.25 0 0 0-.25.25v.5c0 .98.626 1.813 1.5 2.122Z\"></path>","typography":"<path d=\"M6.71 10H2.332l-.874 2.498a.75.75 0 0 1-1.415-.496l3.39-9.688a1.217 1.217 0 0 1 2.302.018l3.227 9.681a.75.75 0 0 1-1.423.474Zm3.13-4.358C10.53 4.374 11.87 4 13 4c1.5 0 3 .939 3 2.601v5.649a.75.75 0 0 1-1.448.275C13.995 12.82 13.3 13 12.5 13c-.77 0-1.514-.231-2.078-.709-.577-.488-.922-1.199-.922-2.041 0-.694.265-1.411.887-1.944C11 7.78 11.88 7.5 13 7.5h1.5v-.899c0-.54-.5-1.101-1.5-1.101-.869 0-1.528.282-1.84.858a.75.75 0 1 1-1.32-.716ZM6.21 8.5 4.574 3.594 2.857 8.5Zm8.29.5H13c-.881 0-1.375.22-1.637.444-.253.217-.363.5-.363.806 0 .408.155.697.39.896.249.21.63.354 1.11.354.732 0 1.26-.209 1.588-.449.35-.257.412-.495.412-.551Z\"></path>","undo":"<path d=\"M1.22 6.28a.749.749 0 0 1 0-1.06l3.5-3.5a.749.749 0 1 1 1.06 1.06L3.561 5h7.188l.001.007L10.749 5c.058 0 .116.007.171.019A4.501 4.501 0 0 1 10.5 14H8.796a.75.75 0 0 1 0-1.5H10.5a3 3 0 1 0 0-6H3.561L5.78 8.72a.749.749 0 1 1-1.06 1.06l-3.5-3.5Z\"></path>","unfold":"<path d=\"m8.177.677 2.896 2.896a.25.25 0 0 1-.177.427H8.75v1.25a.75.75 0 0 1-1.5 0V4H5.104a.25.25 0 0 1-.177-.427L7.823.677a.25.25 0 0 1 .354 0ZM7.25 10.75a.75.75 0 0 1 1.5 0V12h2.146a.25.25 0 0 1 .177.427l-2.896 2.896a.25.25 0 0 1-.354 0l-2.896-2.896A.25.25 0 0 1 5.104 12H7.25v-1.25Zm-5-2a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM6 8a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5A.75.75 0 0 1 6 8Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5ZM12 8a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1 0-1.5h.5A.75.75 0 0 1 12 8Zm2.25.75a.75.75 0 0 0 0-1.5h-.5a.75.75 0 0 0 0 1.5h.5Z\"></path>","unlink":"<path d=\"M12.914 5.914a2 2 0 0 0-2.828-2.828l-.837.837a.75.75 0 1 1-1.06-1.061l.836-.837a3.5 3.5 0 1 1 4.95 4.95l-.195.194a.75.75 0 0 1-1.06-1.06l.194-.195Zm-1.87 3.482a.759.759 0 0 1-.07.079c-.63.63-1.468 1.108-2.343 1.263-.89.159-1.86-.017-2.606-.763a.75.75 0 1 1 1.06-1.06c.329.327.767.438 1.284.347.493-.088 1.018-.36 1.445-.752l-1.247-.897a.709.709 0 0 1-.01-.008l-.295-.212c-.94-.597-1.984-.499-2.676.193l-2.5 2.5a2 2 0 1 0 2.828 2.828l.837-.836a.75.75 0 0 1 1.06 1.06l-.836.837a3.5 3.5 0 0 1-4.95-4.95l2.5-2.5a3.472 3.472 0 0 1 1.354-.848L2.312 3.109a.75.75 0 0 1 .876-1.218l5.93 4.27c.115.074.226.155.335.24l6.235 4.49a.75.75 0 0 1-.876 1.218l-3.768-2.713Z\"></path>","unlock":"<path d=\"M5.5 4v2h7A1.5 1.5 0 0 1 14 7.5v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-6A1.5 1.5 0 0 1 3.499 6H4V4a4 4 0 0 1 7.371-2.154.75.75 0 0 1-1.264.808A2.5 2.5 0 0 0 5.5 4Zm-2 3.5v6h9v-6h-9Z\"></path>","unmute":"<path d=\"M7.563 2.069A.75.75 0 0 1 8 2.75v10.5a.751.751 0 0 1-1.238.57L3.472 11H1.75A1.75 1.75 0 0 1 0 9.25v-2.5C0 5.784.784 5 1.75 5h1.723l3.289-2.82a.75.75 0 0 1 .801-.111ZM6.5 4.38 4.238 6.319a.748.748 0 0 1-.488.181h-2a.25.25 0 0 0-.25.25v2.5c0 .138.112.25.25.25h2c.179 0 .352.064.488.18L6.5 11.62Zm6.096-2.038a.75.75 0 0 1 1.06 0 8 8 0 0 1 0 11.314.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042 6.5 6.5 0 0 0 0-9.193.75.75 0 0 1 0-1.06Zm-1.06 2.121-.001.001a5 5 0 0 1 0 7.07.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734 3.5 3.5 0 0 0 0-4.95.75.75 0 1 1 1.061-1.061Z\"></path>","unread":"<path d=\"M10.5 3.5H1.75a.25.25 0 0 0-.25.25v.32L8 7.88l3.02-1.77a.75.75 0 0 1 .758 1.295L8.379 9.397a.75.75 0 0 1-.758 0L1.5 5.809v6.441c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-4.5a.75.75 0 0 1 1.5 0v4.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25V4.513a.75.75 0 0 1 0-.027V3.75C0 2.784.784 2 1.75 2h8.75a.75.75 0 0 1 0 1.5Z\"></path><path d=\"M14 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z\"></path>","unverified":"<path d=\"M6.415.52a2.677 2.677 0 0 1 3.17 0l.928.68c.153.113.33.186.518.215l1.138.175a2.678 2.678 0 0 1 2.241 2.24l.175 1.138c.029.187.102.365.215.518l.68.928a2.677 2.677 0 0 1 0 3.17l-.68.928a1.186 1.186 0 0 0-.215.518l-.175 1.138a2.678 2.678 0 0 1-2.241 2.241l-1.138.175a1.186 1.186 0 0 0-.518.215l-.928.68a2.677 2.677 0 0 1-3.17 0l-.928-.68a1.186 1.186 0 0 0-.518-.215L3.83 14.41a2.678 2.678 0 0 1-2.24-2.24l-.175-1.138a1.186 1.186 0 0 0-.215-.518l-.68-.928a2.677 2.677 0 0 1 0-3.17l.68-.928a1.17 1.17 0 0 0 .215-.518l.175-1.14a2.678 2.678 0 0 1 2.24-2.24l1.138-.175c.187-.029.365-.102.518-.215l.928-.68Zm2.282 1.209a1.18 1.18 0 0 0-1.394 0l-.928.68a2.67 2.67 0 0 1-1.18.489l-1.136.174a1.18 1.18 0 0 0-.987.987l-.174 1.137a2.67 2.67 0 0 1-.489 1.18l-.68.927c-.305.415-.305.98 0 1.394l.68.928c.256.348.423.752.489 1.18l.174 1.136c.078.51.478.909.987.987l1.137.174c.427.066.831.233 1.18.489l.927.68c.415.305.98.305 1.394 0l.928-.68a2.67 2.67 0 0 1 1.18-.489l1.136-.174c.51-.078.909-.478.987-.987l.174-1.137c.066-.427.233-.831.489-1.18l.68-.927c.305-.415.305-.98 0-1.394l-.68-.928a2.67 2.67 0 0 1-.489-1.18l-.174-1.136a1.18 1.18 0 0 0-.987-.987l-1.137-.174a2.67 2.67 0 0 1-1.18-.489ZM6.92 6.085h.001a.75.75 0 0 1-1.342-.67c.169-.339.436-.701.849-.977C6.846 4.16 7.369 4 8 4a2.76 2.76 0 0 1 1.638.525c.502.377.862.965.862 1.725 0 .448-.115.83-.329 1.15-.205.307-.47.513-.692.662-.109.072-.22.138-.313.195l-.006.004a6.24 6.24 0 0 0-.26.16.952.952 0 0 0-.276.245.75.75 0 0 1-1.248-.832c.184-.264.42-.489.692-.661.109-.073.22-.139.313-.195l.007-.004c.1-.061.182-.11.258-.161a.969.969 0 0 0 .277-.245C8.96 6.514 9 6.427 9 6.25a.612.612 0 0 0-.262-.525A1.27 1.27 0 0 0 8 5.5c-.369 0-.595.09-.74.187a1.01 1.01 0 0 0-.34.398ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z\"></path>","upload":"<path d=\"M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14Z\"></path><path d=\"M11.78 4.72a.749.749 0 1 1-1.06 1.06L8.75 3.811V9.5a.75.75 0 0 1-1.5 0V3.811L5.28 5.78a.749.749 0 1 1-1.06-1.06l3.25-3.25a.749.749 0 0 1 1.06 0l3.25 3.25Z\"></path>","verified":"<path d=\"m9.585.52.929.68c.153.112.331.186.518.215l1.138.175a2.678 2.678 0 0 1 2.24 2.24l.174 1.139c.029.187.103.365.215.518l.68.928a2.677 2.677 0 0 1 0 3.17l-.68.928a1.174 1.174 0 0 0-.215.518l-.175 1.138a2.678 2.678 0 0 1-2.241 2.241l-1.138.175a1.17 1.17 0 0 0-.518.215l-.928.68a2.677 2.677 0 0 1-3.17 0l-.928-.68a1.174 1.174 0 0 0-.518-.215L3.83 14.41a2.678 2.678 0 0 1-2.24-2.24l-.175-1.138a1.17 1.17 0 0 0-.215-.518l-.68-.928a2.677 2.677 0 0 1 0-3.17l.68-.928c.112-.153.186-.331.215-.518l.175-1.14a2.678 2.678 0 0 1 2.24-2.24l1.139-.175c.187-.029.365-.103.518-.215l.928-.68a2.677 2.677 0 0 1 3.17 0ZM7.303 1.728l-.927.68a2.67 2.67 0 0 1-1.18.489l-1.137.174a1.179 1.179 0 0 0-.987.987l-.174 1.136a2.677 2.677 0 0 1-.489 1.18l-.68.928a1.18 1.18 0 0 0 0 1.394l.68.927c.256.348.424.753.489 1.18l.174 1.137c.078.509.478.909.987.987l1.136.174a2.67 2.67 0 0 1 1.18.489l.928.68c.414.305.979.305 1.394 0l.927-.68a2.67 2.67 0 0 1 1.18-.489l1.137-.174a1.18 1.18 0 0 0 .987-.987l.174-1.136a2.67 2.67 0 0 1 .489-1.18l.68-.928a1.176 1.176 0 0 0 0-1.394l-.68-.927a2.686 2.686 0 0 1-.489-1.18l-.174-1.137a1.179 1.179 0 0 0-.987-.987l-1.136-.174a2.677 2.677 0 0 1-1.18-.489l-.928-.68a1.176 1.176 0 0 0-1.394 0ZM11.28 6.78l-3.75 3.75a.75.75 0 0 1-1.06 0L4.72 8.78a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L7 8.94l3.22-3.22a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042Z\"></path>","versions":"<path d=\"M7.75 14A1.75 1.75 0 0 1 6 12.25v-8.5C6 2.784 6.784 2 7.75 2h6.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14Zm-.25-1.75c0 .138.112.25.25.25h6.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25h-6.5a.25.25 0 0 0-.25.25ZM4.9 3.508a.75.75 0 0 1-.274 1.025.249.249 0 0 0-.126.217v6.5c0 .09.048.173.126.217a.75.75 0 0 1-.752 1.298A1.75 1.75 0 0 1 3 11.25v-6.5c0-.649.353-1.214.874-1.516a.75.75 0 0 1 1.025.274ZM1.625 5.533h.001a.249.249 0 0 0-.126.217v4.5c0 .09.048.173.126.217a.75.75 0 0 1-.752 1.298A1.748 1.748 0 0 1 0 10.25v-4.5a1.748 1.748 0 0 1 .873-1.516.75.75 0 1 1 .752 1.299Z\"></path>","video":"<path d=\"M0 3.75C0 2.784.784 2 1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25Zm1.75-.25a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25Z\"></path><path d=\"M6 10.559V5.442a.25.25 0 0 1 .379-.215l4.264 2.559a.25.25 0 0 1 0 .428l-4.264 2.559A.25.25 0 0 1 6 10.559Z\"></path>","webhook":"<path d=\"M5.5 4.25a2.25 2.25 0 0 1 4.5 0 .75.75 0 0 0 1.5 0 3.75 3.75 0 1 0-6.14 2.889l-2.272 4.258a.75.75 0 0 0 1.324.706L7 7.25a.75.75 0 0 0-.309-1.015A2.25 2.25 0 0 1 5.5 4.25Z\"></path><path d=\"M7.364 3.607a.75.75 0 0 1 1.03.257l2.608 4.349a3.75 3.75 0 1 1-.628 6.785.75.75 0 0 1 .752-1.299 2.25 2.25 0 1 0-.033-3.88.75.75 0 0 1-1.03-.256L7.107 4.636a.75.75 0 0 1 .257-1.03Z\"></path><path d=\"M2.9 8.776A.75.75 0 0 1 2.625 9.8 2.25 2.25 0 1 0 6 11.75a.75.75 0 0 1 .75-.751h5.5a.75.75 0 0 1 0 1.5H7.425a3.751 3.751 0 1 1-5.55-3.998.75.75 0 0 1 1.024.274Z\"></path>","workflow":"<path d=\"M0 1.75C0 .784.784 0 1.75 0h3.5C6.216 0 7 .784 7 1.75v3.5A1.75 1.75 0 0 1 5.25 7H4v4a1 1 0 0 0 1 1h4v-1.25C9 9.784 9.784 9 10.75 9h3.5c.966 0 1.75.784 1.75 1.75v3.5A1.75 1.75 0 0 1 14.25 16h-3.5A1.75 1.75 0 0 1 9 14.25v-.75H5A2.5 2.5 0 0 1 2.5 11V7h-.75A1.75 1.75 0 0 1 0 5.25Zm1.75-.25a.25.25 0 0 0-.25.25v3.5c0 .138.112.25.25.25h3.5a.25.25 0 0 0 .25-.25v-3.5a.25.25 0 0 0-.25-.25Zm9 9a.25.25 0 0 0-.25.25v3.5c0 .138.112.25.25.25h3.5a.25.25 0 0 0 .25-.25v-3.5a.25.25 0 0 0-.25-.25Z\"></path>","x":"<path d=\"M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z\"></path>","x-circle":"<path d=\"M2.344 2.343h-.001a8 8 0 0 1 11.314 11.314A8.002 8.002 0 0 1 .234 10.089a8 8 0 0 1 2.11-7.746Zm1.06 10.253a6.5 6.5 0 1 0 9.108-9.275 6.5 6.5 0 0 0-9.108 9.275ZM6.03 4.97 8 6.94l1.97-1.97a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l1.97 1.97a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-1.97 1.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L6.94 8 4.97 6.03a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018Z\"></path>","x-circle-fill":"<path d=\"M2.343 13.657A8 8 0 1 1 13.658 2.343 8 8 0 0 1 2.343 13.657ZM6.03 4.97a.751.751 0 0 0-1.042.018.751.751 0 0 0-.018 1.042L6.94 8 4.97 9.97a.749.749 0 0 0 .326 1.275.749.749 0 0 0 .734-.215L8 9.06l1.97 1.97a.749.749 0 0 0 1.275-.326.749.749 0 0 0-.215-.734L9.06 8l1.97-1.97a.749.749 0 0 0-.326-1.275.749.749 0 0 0-.734.215L8 6.94Z\"></path>","zap":"<path d=\"M9.504.43a1.516 1.516 0 0 1 2.437 1.713L10.415 5.5h2.123c1.57 0 2.346 1.909 1.22 3.004l-7.34 7.142a1.249 1.249 0 0 1-.871.354h-.302a1.25 1.25 0 0 1-1.157-1.723L5.633 10.5H3.462c-1.57 0-2.346-1.909-1.22-3.004L9.503.429Zm1.047 1.074L3.286 8.571A.25.25 0 0 0 3.462 9H6.75a.75.75 0 0 1 .694 1.034l-1.713 4.188 6.982-6.793A.25.25 0 0 0 12.538 7H9.25a.75.75 0 0 1-.683-1.06l2.008-4.418.003-.006a.036.036 0 0 0-.004-.009l-.006-.006-.008-.001c-.003 0-.006.002-.009.004Z\"></path>","zoom-in":"<path d=\"M3.75 7.5a.75.75 0 0 1 .75-.75h2.25V4.5a.75.75 0 0 1 1.5 0v2.25h2.25a.75.75 0 0 1 0 1.5H8.25v2.25a.75.75 0 0 1-1.5 0V8.25H4.5a.75.75 0 0 1-.75-.75Z\"></path><path d=\"M7.5 0a7.5 7.5 0 0 1 5.807 12.247l2.473 2.473a.749.749 0 1 1-1.06 1.06l-2.473-2.473A7.5 7.5 0 1 1 7.5 0Zm-6 7.5a6 6 0 1 0 12 0 6 6 0 0 0-12 0Z\"></path>","zoom-out":"<path d=\"M4.5 6.75h6a.75.75 0 0 1 0 1.5h-6a.75.75 0 0 1 0-1.5Z\"></path><path d=\"M0 7.5a7.5 7.5 0 1 1 13.307 4.747l2.473 2.473a.749.749 0 1 1-1.06 1.06l-2.473-2.473A7.5 7.5 0 0 1 0 7.5Zm7.5-6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z\"></path>"};

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) out.push(arguments[i]);
    }
    return out.join(" ");
  }

  function omit(obj, keys) {
    var out = {};
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && keys.indexOf(k) === -1) out[k] = obj[k];
    }
    return out;
  }

  // Renders an icon given as a name, an element or nothing.
  function visual(v, size) {
    if (!v) return null;
    if (typeof v === "string") return h(Icon, { name: v, size: size || 16 });
    return v;
  }

  var warnedIcons = {};

  function Icon(props) {
    var size = props.size || 16;
    var path = ICONS[props.name];
    if (!path) {
      if (props.name && !warnedIcons[props.name] && typeof console !== "undefined") {
        warnedIcons[props.name] = true;
        console.warn("Purrimer Icon: no Octicon named \"" + props.name + "\".");
      }
      return null;
    }
    var label = props["aria-label"];
    return h("svg", {
      className: cx("pm-icon", props.className),
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      role: label ? "img" : undefined,
      "aria-label": label,
      "aria-hidden": label ? undefined : "true",
      focusable: "false",
      dangerouslySetInnerHTML: { __html: path }
    });
  }
  Icon.names = Object.keys(ICONS);

  function Button(props) {
    var variant = props.variant || "default";
    var size = props.size || "medium";
    var rest = omit(props, ["variant", "size", "block", "leadingVisual", "trailingVisual", "count", "className", "children", "type"]);
    return h("button", Object.assign({
      type: props.type || "button",
      className: cx(
        "pm-btn",
        variant !== "default" && "pm-btn-" + variant,
        size === "small" && "pm-btn-sm",
        size === "large" && "pm-btn-lg",
        props.block && "pm-btn-block",
        props.className
      )
    }, rest),
      visual(props.leadingVisual),
      props.children,
      props.count != null ? h("span", { className: "pm-counter" }, props.count) : null,
      visual(props.trailingVisual)
    );
  }

  function IconButton(props) {
    var variant = props.variant || "default";
    var size = props.size || "medium";
    var rest = omit(props, ["variant", "size", "icon", "className", "type"]);
    return h("button", Object.assign({
      type: props.type || "button",
      className: cx(
        "pm-btn pm-btn-icon",
        variant !== "default" && "pm-btn-" + variant,
        size === "small" && "pm-btn-sm",
        size === "large" && "pm-btn-lg",
        props.className
      )
    }, rest), visual(props.icon));
  }

  function CounterLabel(props) {
    return h("span", { className: cx("pm-counter", props.variant === "primary" && "pm-counter-primary", props.className) }, props.children);
  }

  function Label(props) {
    var v = props.variant || "default";
    return h("span", { className: cx("pm-label", v !== "default" && "pm-label-" + v, props.size === "large" && "pm-label-lg", props.className) }, props.children);
  }

  function Chip(props) {
    var tone = props.tone || "neutral";
    return h("span", { className: cx("pm-chip", tone !== "neutral" && "pm-chip-" + tone, props.className) },
      visual(props.leadingVisual, 12),
      props.children
    );
  }

  var STATE_ICONS = {
    open: "issue-opened",
    closed: "issue-closed",
    merged: "git-merge",
    draft: "git-pull-request-draft",
    pullOpen: "git-pull-request",
    pullClosed: "git-pull-request"
  };
  var STATE_TONE = { open: "open", closed: "closed", merged: "merged", draft: "draft", pullOpen: "open", pullClosed: "closed" };

  function StateLabel(props) {
    var status = props.status || "open";
    return h("span", { className: cx("pm-state", "pm-state-" + STATE_TONE[status], props.size === "small" && "pm-state-sm", props.className) },
      h(Icon, { name: STATE_ICONS[status], size: 16 }),
      props.children
    );
  }

  function TextField(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var invalid = props.validationStatus === "error";
    var describedBy = [];
    if (props.caption) describedBy.push(id + "-caption");
    if (props.validationMessage) describedBy.push(id + "-validation");
    var size = props.size || "medium";
    useErrorCue(props.validationStatus, id);
    var inputProps = omit(props, ["label", "caption", "validationMessage", "validationStatus", "required", "leadingVisual", "size", "className", "id"]);
    return h("div", { className: cx("pm-field", props.className) },
      props.label ? h("label", { className: "pm-field-label", htmlFor: id }, props.label, props.required ? h("span", { className: "pm-field-required", "aria-hidden": "true" }, "*") : null) : null,
      h("div", { className: "pm-input-wrap" },
        props.leadingVisual ? h("span", { className: "pm-input-leading" }, visual(props.leadingVisual)) : null,
        h("input", Object.assign({
          id: id,
          className: cx("pm-input", size === "small" && "pm-input-sm", size === "large" && "pm-input-lg"),
          required: props.required,
          "aria-invalid": invalid ? "true" : undefined,
          "aria-describedby": describedBy.length ? describedBy.join(" ") : undefined
        }, inputProps))
      ),
      props.validationMessage ? h("div", { id: id + "-validation", className: cx("pm-field-validation", "pm-field-validation-" + (props.validationStatus || "error")) },
        h(Icon, { name: props.validationStatus === "success" ? "check-circle" : "alert", size: 12 }),
        props.validationMessage) : null,
      props.caption ? h("div", { id: id + "-caption", className: "pm-field-caption" }, props.caption) : null
    );
  }

  function Textarea(props) {
    var autoId = useId();
    var id = props.id || autoId;
    useErrorCue(props.validationStatus, id);
    var rest = omit(props, ["label", "caption", "validationMessage", "validationStatus", "className", "id"]);
    var invalid = props.validationStatus === "error";
    return h("div", { className: cx("pm-field", props.className) },
      props.label ? h("label", { className: "pm-field-label", htmlFor: id }, props.label) : null,
      h("textarea", Object.assign({ id: id, className: "pm-textarea", "aria-invalid": invalid ? "true" : undefined }, rest)),
      props.validationMessage ? h("div", { className: cx("pm-field-validation", "pm-field-validation-" + (props.validationStatus || "error")) },
        h(Icon, { name: props.validationStatus === "success" ? "check-circle" : "alert", size: 12 }), props.validationMessage) : null,
      props.caption ? h("div", { className: "pm-field-caption" }, props.caption) : null
    );
  }

  function selectOptions(props) {
    if (props.options) {
      return props.options.map(function (o) {
        if (typeof o === "string" || typeof o === "number") return { value: String(o), label: String(o) };
        return { value: String(o.value), label: o.label != null ? o.label : String(o.value), disabled: !!o.disabled };
      });
    }
    return React.Children.toArray(props.children).filter(function (c) { return c && c.type === "option"; }).map(function (c) {
      var v = c.props.value != null ? c.props.value : c.props.children;
      return { value: String(v), label: c.props.children, disabled: !!c.props.disabled };
    });
  }

  function optionText(o) {
    return typeof o.label === "string" || typeof o.label === "number" ? String(o.label) : o.value;
  }

  // A custom listbox, not a native select, so the open state can match ActionMenu on every platform.
  function Select(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var listId = id + "-list";
    var labelId = id + "-label";
    var captionId = id + "-caption";
    var options = selectOptions(props);
    var controlled = props.value !== undefined;
    var initial = props.defaultValue !== undefined ? String(props.defaultValue) : (props.placeholder || !options[0] ? "" : options[0].value);
    var inner = useState(initial);
    var value = controlled ? String(props.value) : inner[0];
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var activeState = useState(-1);
    var active = activeState[0];
    var root = useRef(null);
    var btn = useRef(null);
    var list = useRef(null);
    var typed = useRef({ text: "", at: 0 });
    var selected = -1;
    options.forEach(function (o, i) { if (o.value === value) selected = i; });
    var current = options[selected];

    function step(from, dir) {
      for (var n = 0, i = from; n < options.length; n++) {
        i = (i + dir + options.length) % options.length;
        if (!options[i].disabled) return i;
      }
      return -1;
    }
    function setOpen(next) {
      openState[1](next);
      if (next) activeState[1](selected >= 0 && !options[selected].disabled ? selected : step(-1, 1));
    }
    function choose(i) {
      var o = options[i];
      if (!o || o.disabled) return;
      if (!controlled) inner[1](o.value);
      if (o.value !== value) Sound.play("check", { seen: true });
      if (props.onChange && o.value !== value) {
        var target = { value: o.value, name: props.name };
        props.onChange({ target: target, currentTarget: target, value: o.value });
      }
      openState[1](false);
      if (btn.current) btn.current.focus();
    }
    function typeahead(ch) {
      var now = Date.now();
      typed.current.text = now - typed.current.at > 600 ? ch : typed.current.text + ch;
      typed.current.at = now;
      var q = typed.current.text.toLowerCase();
      var from = open ? active : selected;
      // A repeated single letter cycles to the next match; a longer string keeps the current one if it still matches.
      var start = from < 0 ? 0 : (q.length > 1 ? from : from + 1);
      for (var n = 0; n < options.length; n++) {
        var i = (start + n) % options.length;
        var o = options[i];
        if (!o.disabled && optionText(o).toLowerCase().indexOf(q) === 0) return i;
      }
      return -1;
    }
    function onKeyDown(e) {
      if (props.disabled) return;
      var k = e.key;
      if (k === "ArrowDown" || k === "ArrowUp") {
        e.preventDefault();
        if (!open) setOpen(true);
        else activeState[1](step(active, k === "ArrowDown" ? 1 : -1));
      } else if ((k === "Home" || k === "End") && open) {
        e.preventDefault();
        activeState[1](k === "Home" ? step(-1, 1) : step(0, -1));
      } else if (k === "Enter" || k === " ") {
        e.preventDefault();
        if (open && active >= 0) choose(active);
        else setOpen(true);
      } else if (k === "Escape" && open) {
        e.preventDefault();
        openState[1](false);
      } else if (k === "Tab" && open) {
        openState[1](false);
      } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var i = typeahead(k);
        if (i < 0) return;
        if (open) activeState[1](i);
        else choose(i);
      }
    }

    useEffect(function () {
      if (!open) return undefined;
      function onDoc(e) { if (root.current && !root.current.contains(e.target)) openState[1](false); }
      document.addEventListener("mousedown", onDoc);
      return function () { document.removeEventListener("mousedown", onDoc); };
    }, [open]);
    useEffect(function () {
      if (open && active < 0) activeState[1](selected >= 0 ? selected : step(-1, 1));
    }, [open]);
    useEffect(function () {
      if (!open || active < 0 || !list.current) return;
      var el = list.current.querySelector('[data-i="' + active + '"]');
      // Scroll the listbox only; scrollIntoView would also scroll the page.
      if (el) {
        var lb = list.current, top = el.offsetTop, bottom = top + el.offsetHeight;
        if (top < lb.scrollTop) lb.scrollTop = top;
        else if (bottom > lb.scrollTop + lb.clientHeight) lb.scrollTop = bottom - lb.clientHeight;
      }
    }, [open, active]);

    return h("div", { className: cx("pm-field", props.className) },
      props.label ? h("label", { className: "pm-field-label", id: labelId, htmlFor: id }, props.label) : null,
      h("div", { ref: root, className: cx("pm-select-wrap", open && "pm-select-open") },
        h("button", {
          ref: btn,
          type: "button",
          id: id,
          className: "pm-select",
          role: "combobox",
          "aria-haspopup": "listbox",
          "aria-expanded": open ? "true" : "false",
          "aria-controls": listId,
          "aria-labelledby": props.label ? labelId + " " + id : undefined,
          "aria-label": props.label ? undefined : props["aria-label"],
          "aria-activedescendant": open && active >= 0 ? id + "-opt-" + active : undefined,
          "aria-invalid": props["aria-invalid"],
          "aria-required": props.required ? "true" : undefined,
          "aria-describedby": props.caption ? captionId : props["aria-describedby"],
          disabled: props.disabled,
          onClick: function () { setOpen(!open); },
          onKeyDown: onKeyDown,
          onBlur: function (e) { if (open && !(root.current && root.current.contains(e.relatedTarget))) openState[1](false); }
        },
          h("span", { className: cx("pm-select-value", !current && "pm-select-placeholder") }, current ? current.label : (props.placeholder || "")),
          h("span", { className: "pm-select-arrow", "aria-hidden": "true" }, h(Icon, { name: "chevron-down" }))
        ),
        props.name ? h("input", { type: "hidden", name: props.name, value: value }) : null,
        open ? h("ul", { ref: list, id: listId, role: "listbox", tabIndex: -1, className: "pm-select-list", "aria-labelledby": props.label ? labelId : undefined, "aria-label": props.label ? undefined : props["aria-label"] },
          options.map(function (o, i) {
            return h("li", {
              key: o.value + ":" + i,
              id: id + "-opt-" + i,
              "data-i": i,
              role: "option",
              "aria-selected": i === selected ? "true" : "false",
              "aria-disabled": o.disabled ? "true" : undefined,
              className: cx("pm-select-option", i === active && "pm-select-option-active"),
              onMouseDown: function (e) { e.preventDefault(); },
              onMouseMove: function () { if (i !== active && !o.disabled) activeState[1](i); },
              onClick: function () { choose(i); }
            },
              h("span", { className: "pm-select-check" }, i === selected ? h(Icon, { name: "check" }) : null),
              h("span", { className: "pm-select-option-label" }, o.label)
            );
          })
        ) : null
      ),
      props.caption ? h("div", { className: "pm-field-caption", id: captionId }, props.caption) : null
    );
  }

  function Choice(type, props) {
    var ref = useRef(null);
    useEffect(function () {
      if (ref.current && type === "checkbox") ref.current.indeterminate = !!props.indeterminate;
    }, [props.indeterminate]);
    var rest = omit(props, ["label", "caption", "indeterminate", "className", "onChange"]);
    function onChange(e) {
      Sound.play(e.target.checked ? "check" : "uncheck", { el: e.target });
      if (props.onChange) props.onChange(e);
    }
    return h("label", { className: cx("pm-choice", props.className) },
      h("input", Object.assign({ ref: ref, type: type, className: type === "checkbox" ? "pm-checkbox" : "pm-radio" }, rest, { onChange: onChange })),
      h("span", { className: "pm-choice-text" },
        props.label,
        props.caption ? h("span", { className: "pm-choice-caption" }, props.caption) : null
      )
    );
  }

  function Checkbox(props) { return Choice("checkbox", props); }
  function Radio(props) { return Choice("radio", props); }

  function Toggle(props) {
    var controlled = props.checked != null;
    var s = useState(!!props.defaultChecked);
    var on = controlled ? props.checked : s[0];
    function flip() {
      if (props.disabled) return;
      Sound.play(on ? "toggle-off" : "toggle-on");
      if (!controlled) s[1](!on);
      if (props.onChange) props.onChange(!on);
    }
    return h("button", {
      type: "button",
      role: "switch",
      "aria-checked": on ? "true" : "false",
      "aria-label": props["aria-label"],
      disabled: props.disabled,
      className: cx("pm-toggle", props.size === "small" && "pm-toggle-sm", props.className),
      onClick: flip
    },
      props.hideStatus ? null : h("span", { "aria-hidden": "true" }, on ? "On" : "Off"),
      h("span", { className: "pm-toggle-track", "aria-hidden": "true" },
        h("span", { className: "pm-toggle-glyph pm-toggle-glyph-on" }),
        h("span", { className: "pm-toggle-glyph pm-toggle-glyph-off" }),
        h("span", { className: "pm-toggle-handle" })
      )
    );
  }

  function SegmentedControl(props) {
    var items = props.items || [];
    var controlled = props.selectedIndex != null;
    var s = useState(props.defaultSelectedIndex || 0);
    var sel = controlled ? props.selectedIndex : s[0];
    return h("div", { role: "toolbar", "aria-label": props["aria-label"], className: cx("pm-seg", props.size === "small" && "pm-seg-sm", props.className) },
      items.map(function (it, i) {
        var item = typeof it === "string" ? { label: it } : it;
        return h("button", {
          key: i,
          type: "button",
          className: "pm-seg-btn",
          "aria-current": i === sel ? "true" : "false",
          "aria-label": item.iconOnly ? item.label : undefined,
          onClick: function () {
            if (i !== sel) Sound.play("segment", { step: i });
            if (!controlled) s[1](i);
            if (props.onChange) props.onChange(i);
          }
        }, visual(item.icon), item.iconOnly ? null : item.label);
      })
    );
  }

  function UnderlineNav(props) {
    var items = props.items || [];
    return h("nav", { "aria-label": props["aria-label"], className: cx("pm-unav", props.className) },
      items.map(function (item, i) {
        return h("a", {
          key: i,
          href: item.href || "#",
          className: "pm-unav-item",
          "aria-current": item.current ? "page" : undefined,
          onClick: item.onClick
        }, h("span", { className: "pm-unav-label" }, visual(item.icon), item.label, item.count != null ? h("span", { className: "pm-counter" }, item.count) : null));
      })
    );
  }

  function Tabs(props) {
    var tabs = props.tabs || [];
    var base = useId();
    var s = useState(props.defaultIndex || 0);
    var sel = s[0];
    var hasPanel = !!(tabs[sel] && tabs[sel].content != null);
    function select(i) {
      if (i !== sel) Sound.play("segment", { step: i });
      s[1](i);
    }
    return h("div", { className: cx("pm-tabs", hasPanel && "pm-tabs-has-panel", props.className) },
      h("div", { role: "tablist", "aria-label": props["aria-label"], className: "pm-tabs-list" },
        tabs.map(function (t, i) {
          return h("button", {
            key: i,
            type: "button",
            role: "tab",
            id: base + "-tab-" + i,
            "aria-selected": i === sel ? "true" : "false",
            "aria-controls": base + "-panel-" + i,
            tabIndex: i === sel ? 0 : -1,
            className: "pm-tab",
            onClick: function () { select(i); },
            onKeyDown: function (e) {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                var n = (sel + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
                select(n);
                var el = document.getElementById(base + "-tab-" + n);
                if (el) el.focus();
              }
            }
          }, t.label);
        })
      ),
      tabs[sel] && tabs[sel].content != null ? h("div", { role: "tabpanel", id: base + "-panel-" + sel, "aria-labelledby": base + "-tab-" + sel, className: "pm-tabs-panel" }, tabs[sel].content) : null
    );
  }

  function ActionListItem(item, i, onSelect) {
    if (item.divider) return h("li", { key: i, role: "separator", className: "pm-alist-divider" });
    if (item.group) return h("li", { key: i, role: "presentation", className: "pm-alist-group" }, item.group);
    var selectable = item.selected != null;
    return h("li", {
      key: i,
      role: item.role || (selectable ? "menuitemcheckbox" : undefined),
      tabIndex: item.disabled ? -1 : 0,
      "aria-current": item.current ? "page" : undefined,
      "aria-checked": selectable ? (item.selected ? "true" : "false") : undefined,
      "aria-disabled": item.disabled ? "true" : undefined,
      className: cx("pm-alist-item", item.variant === "danger" && "pm-alist-danger"),
      onClick: function () {
        if (item.disabled) return;
        if (item.onSelect) item.onSelect();
        if (onSelect) onSelect(item, i);
      },
      onKeyDown: function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.currentTarget.click(); }
      }
    },
      selectable ? h("span", { className: "pm-alist-leading pm-alist-check" }, item.selected ? h(Icon, { name: "check" }) : null) : null,
      item.leadingVisual ? h("span", { className: "pm-alist-leading" }, visual(item.leadingVisual)) : null,
      h("span", { className: "pm-alist-content" }, item.label, item.description ? h("span", { className: "pm-alist-desc" }, item.description) : null),
      item.trailingVisual != null ? h("span", { className: "pm-alist-trailing" }, visual(item.trailingVisual)) : null
    );
  }

  function ActionList(props) {
    var items = props.items || [];
    return h("ul", { role: props.role, "aria-label": props["aria-label"], className: cx("pm-alist", props.className) },
      items.map(function (it, i) { return ActionListItem(it, i, props.onSelect); })
    );
  }

  function ActionMenu(props) {
    var s = useState(!!props.defaultOpen);
    var open = s[0];
    var root = useRef(null);
    useEffect(function () {
      if (!open) return undefined;
      function onDoc(e) { if (root.current && !root.current.contains(e.target)) s[1](false); }
      function onKey(e) { if (e.key === "Escape") s[1](false); }
      document.addEventListener("mousedown", onDoc);
      document.addEventListener("keydown", onKey);
      return function () {
        document.removeEventListener("mousedown", onDoc);
        document.removeEventListener("keydown", onKey);
      };
    }, [open]);
    var anchor = props.icon
      ? h(IconButton, { icon: props.icon, "aria-label": props.label, "aria-haspopup": "true", "aria-expanded": open ? "true" : "false", variant: props.variant, onClick: function () { s[1](!open); } })
      : h(Button, { trailingVisual: "triangle-down", variant: props.variant, "aria-haspopup": "true", "aria-expanded": open ? "true" : "false", onClick: function () { s[1](!open); } }, props.label);
    return h("div", { ref: root, className: cx("pm-menu", open && "pm-menu-open", props.className) },
      anchor,
      open ? h("div", { className: "pm-overlay" },
        h(ActionList, { role: "menu", items: (props.items || []).map(function (it) { return Object.assign({ role: it.divider || it.group ? undefined : "menuitem" }, it); }), onSelect: function (item, i) {
          if (props.onSelect) props.onSelect(item, i);
          if (props.closeOnSelect !== false) s[1](false);
        } })
      ) : null
    );
  }

  var BANNER_ICON = { info: "info", warning: "alert", critical: "stop", success: "check-circle", upsell: "star" };

  function Banner(props) {
    var variant = props.variant || "info";
    var s = useState(true);
    var ref = useRef(null);
    var cue = props.cue !== undefined ? props.cue : variant === "critical" ? "error" : null;
    useEffect(function () {
      if (cue) Sound.play(cue, { el: ref.current });
    }, [cue]);
    if (!s[0]) return null;
    return h("div", { ref: ref, role: variant === "critical" ? "alert" : "status", className: cx("pm-banner", variant !== "info" && "pm-banner-" + variant, props.className) },
      h("span", { className: "pm-banner-icon" }, h(Icon, { name: BANNER_ICON[variant] })),
      h("div", { className: "pm-banner-body" },
        props.title ? h("div", { className: "pm-banner-title" }, props.title) : null,
        h("div", null, props.children),
        props.actions ? h("div", { className: "pm-banner-actions" }, props.actions) : null
      ),
      props.onDismiss !== undefined ? h(IconButton, { icon: "x", variant: "invisible", "aria-label": "Dismiss", onClick: function () { s[1](false); if (props.onDismiss) props.onDismiss(); } }) : null
    );
  }

  function Timeline(props) {
    var items = props.items || [];
    return h("div", { className: cx("pm-timeline", props.className) },
      items.map(function (it, i) {
        if (it.break) return h("div", { key: i, className: "pm-tl-break", role: "separator" });
        return h("div", { key: i, className: cx("pm-tl-item", it.condensed && "pm-tl-condensed") },
          h("div", { className: cx("pm-tl-badge", it.tone && "pm-tl-badge-" + it.tone) }, h(Icon, { name: it.icon || "git-commit" })),
          h("div", { className: "pm-tl-body" }, it.content)
        );
      })
    );
  }

  function initials(name) {
    var parts = String(name || "?").trim().split(/\s+/);
    return ((parts[0] || "?")[0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
  }

  function hashTone(name) {
    var n = 0;
    var str = String(name || "");
    for (var i = 0; i < str.length; i++) n = (n * 31 + str.charCodeAt(i)) % 5;
    return n;
  }

  function Avatar(props) {
    var size = props.size || 32;
    var tone = hashTone(props.name);
    return h("span", {
      className: cx("pm-avatar", props.square && (size <= 24 ? "pm-avatar-square pm-avatar-square-sm" : "pm-avatar-square"), !props.src && tone > 0 && "pm-avatar-tone-" + tone, props.className),
      style: Object.assign({ "--pm-av": size + "px" }, props.style),
      role: "img",
      "aria-label": props.name
    }, props.src ? h("img", { src: props.src, alt: "" }) : initials(props.name));
  }

  function AvatarStack(props) {
    var people = props.people || [];
    var max = props.max || 4;
    var size = props.size || 20;
    var shown = people.slice(0, max);
    var extra = people.length - shown.length;
    // The first avatar sits on top; the rest tuck behind it until hovered.
    return h("span", { className: cx("pm-avatar-stack", props.className), tabIndex: 0, role: "group", "aria-label": people.length + " people" },
      shown.map(function (p, i) { return h(Avatar, Object.assign({ key: i, size: size, style: { zIndex: shown.length - i + 1 } }, typeof p === "string" ? { name: p } : p)); }),
      extra > 0 ? h("span", { className: "pm-avatar pm-avatar-more", style: { "--pm-av": size + "px", zIndex: 0 }, "aria-label": extra + " more" }, "+" + extra) : null
    );
  }

  function Card(props) {
    return h("section", { className: cx("pm-card", props.interactive && "pm-card-interactive", props.className), onClick: props.onClick, style: props.style },
      props.title || props.headerActions ? h("div", { className: "pm-card-header" },
        props.headerVisual ? visual(props.headerVisual) : null,
        h("h3", { className: "pm-card-title", style: { flex: 1 } }, props.title),
        props.headerActions || null
      ) : null,
      props.rows ? props.rows.map(function (r, i) { return h("div", { key: i, className: "pm-card-row" }, r); }) : null,
      props.children != null ? h("div", { className: "pm-card-body" }, props.children) : null
    );
  }

  function Dialog(props) {
    var titleId = useId();
    useEffect(function () {
      if (!props.onClose) return undefined;
      function onKey(e) { if (e.key === "Escape") props.onClose(); }
      document.addEventListener("keydown", onKey);
      return function () { document.removeEventListener("keydown", onKey); };
    }, [props.onClose]);
    var dialog = h("div", { role: "dialog", "aria-modal": props.inline ? undefined : "true", "aria-labelledby": titleId, className: cx("pm-dialog", props.width === "small" && "pm-dialog-sm", props.width === "large" && "pm-dialog-lg", props.className) },
      h("div", { className: "pm-dialog-header" },
        h("div", { className: "pm-dialog-titles" },
          h("h2", { id: titleId, className: "pm-dialog-title" }, props.title),
          props.subtitle ? h("div", { className: "pm-dialog-subtitle" }, props.subtitle) : null
        ),
        props.onClose ? h(IconButton, { icon: "x", variant: "invisible", "aria-label": "Close", onClick: props.onClose }) : null
      ),
      h("div", { className: "pm-dialog-body" }, props.children),
      props.footer ? h("div", { className: "pm-dialog-footer" }, props.footer) : null
    );
    if (props.inline) return dialog;
    return h("div", { className: "pm-backdrop", style: { position: "fixed", inset: 0, zIndex: 100 }, onMouseDown: function (e) { if (e.target === e.currentTarget && props.onClose) props.onClose(); } }, dialog);
  }


  // Motion. Sleepy is the default kind; playful is opted into with MotionScope or data-motion.
  var useLayoutEffect = React.useLayoutEffect;
  var useContext = React.useContext;
  var useCallback = React.useCallback;
  var MotionContext = React.createContext(null);

  var CATALOG = [{"name":"wake","category":"enter","cat":"Eyes open after a nap.","use":"Content that appears in place: a panel's body, a loaded image, a tooltip.","sleepy":"A slow fade with a soft blur clearing over 600ms.","playful":"A quick fade, no blur, done in about half the time."},{"name":"rise","category":"enter","cat":"Gets up from the cushion.","use":"The default entrance for cards, rows, Banners and form sections.","sleepy":"Drifts up 8px out of a soft blur, no overshoot.","playful":"Springs up 18px and overshoots a touch before settling."},{"name":"hop-down","category":"enter","cat":"Hops down from a shelf.","use":"Things that come from above: a notification bar, a sticky header, a dropdown hint.","sleepy":"Settles down 8px out of a blur.","playful":"Drops 18px and springs past its spot."},{"name":"slink-left","category":"enter","cat":"Slinks in from the left.","use":"Side panels, the next step of a wizard going back, items arriving from a start-side source.","sleepy":"Glides 24px from the start side.","playful":"Darts 56px and springs into place."},{"name":"slink-right","category":"enter","cat":"Slinks in from the right.","use":"Toasts, the next step of a wizard, items arriving from an end-side source.","sleepy":"Glides 24px from the end side.","playful":"Darts 56px and springs into place."},{"name":"pounce","category":"enter","cat":"Pounces on a toy.","use":"Small things that deserve a moment: a new badge, an avatar joining, a success icon.","sleepy":"Grows from 96% with no overshoot.","playful":"Grows from 50% with a two-wobble bounce."},{"name":"land","category":"enter","cat":"Lands on all four paws.","use":"Hero objects dropping into a layout: an achievement, a dropped file, an empty-state illustration.","sleepy":"Floats down from 24px above.","playful":"Falls under gravity, squashes on contact, rebounds once."},{"name":"uncurl","category":"enter","cat":"Uncurls from a ball.","use":"Rounded things: avatars, icon tiles, chips that appear from a gesture.","sleepy":"Turns 4 degrees and grows from 96%.","playful":"Spins in 18 degrees from half size with a spring."},{"name":"roll-over","category":"enter","cat":"Rolls over to show its belly.","use":"Revealing the other side: a flipped card, a confirmation replacing a form.","sleepy":"Tips forward 14 degrees in perspective.","playful":"Flips 63 degrees and springs flat."},{"name":"unfurl","category":"enter","cat":"Stretches out after sleep.","use":"Content that opens downward: menus, accordions, inline forms.","sleepy":"A clip opens top to bottom over 600ms.","playful":"The clip springs open past its edge and settles."},{"name":"peek","category":"enter","cat":"Peeks over the edge of the sofa.","use":"Things that come up from a fixed edge: a bottom bar, a snackbar, a quick-reply row.","sleepy":"Rises from behind its own bottom edge, slowly.","playful":"Pops up from behind the edge and overshoots."},{"name":"open-eyes","category":"enter","cat":"Opens its eyes wide.","use":"Thin elements: dividers, progress rails, a status line appearing.","sleepy":"Opens vertically from a sliver over 400ms.","playful":"Snaps open with a little spring."},{"name":"emerge","category":"enter","cat":"Emerges from under a blanket.","use":"Large surfaces and images: a page hero, a preview, a background illustration.","sleepy":"Comes into focus from a heavy blur over 900ms.","playful":"A light blur and a spring from 104%."},{"name":"tumble","category":"enter","cat":"Tumbles in, paws over tail.","use":"Rare, joyful arrivals: a sticker, a reward token. Never for chrome.","sleepy":"Rolls in 60 degrees from the start side.","playful":"A full turn from 84px away, spring at the end."},{"name":"doze","category":"exit","cat":"Dozes off.","use":"The default exit: tooltips, panels, anything that disappears in place.","sleepy":"Fades into a soft blur over 320ms.","playful":"A 240ms fade with a slight wind-up."},{"name":"lie-down","category":"exit","cat":"Lies back down.","use":"The mirror of rise: dismissing cards, Banners and rows.","sleepy":"Sinks 8px as it fades.","playful":"Lifts a hair, then drops 18px and fades."},{"name":"hop-up","category":"exit","cat":"Hops up onto the shelf.","use":"Things that leave upward: a notification bar, a header hiding on scroll.","sleepy":"Lifts 8px as it fades.","playful":"Dips first, then leaps 18px away."},{"name":"slink-out-left","category":"exit","cat":"Slinks off to the left.","use":"The previous step of a flow, a swiped-away row.","sleepy":"Glides 24px toward the start side.","playful":"Winds up, then darts 56px off."},{"name":"slink-out-right","category":"exit","cat":"Slinks off to the right.","use":"Dismissed toasts, rows archived to the end side.","sleepy":"Glides 24px toward the end side.","playful":"Winds up, then darts 56px off."},{"name":"tuck","category":"exit","cat":"Tucks its paws in.","use":"The mirror of pounce: removing a badge, a chip, a reaction.","sleepy":"Shrinks to 96% as it fades.","playful":"Swells slightly, then shrinks to half."},{"name":"curl-up","category":"exit","cat":"Curls up to sleep.","use":"The mirror of uncurl: avatars leaving, icon tiles removed.","sleepy":"Turns 4 degrees and shrinks a little.","playful":"Winds back, then spins 18 degrees into half size."},{"name":"furl","category":"exit","cat":"Folds back into a loaf.","use":"The mirror of unfurl: closing menus, collapsing inline forms.","sleepy":"The clip closes bottom to top.","playful":"A small wind-up, then the clip snaps shut."},{"name":"duck","category":"exit","cat":"Ducks behind the sofa.","use":"The mirror of peek: bottom bars and snackbars leaving.","sleepy":"Sinks behind its bottom edge.","playful":"Pops up a hair, then drops out of sight."},{"name":"close-eyes","category":"exit","cat":"Closes its eyes.","use":"The mirror of open-eyes: thin rails and dividers going away.","sleepy":"Narrows to a sliver and fades.","playful":"Squints, then shuts quickly."},{"name":"slip-away","category":"exit","cat":"Slips away unnoticed.","use":"The mirror of emerge: large surfaces and images leaving.","sleepy":"Melts into a heavy blur.","playful":"A light blur and a quick shrink."},{"name":"scamper","category":"exit","cat":"Scampers off.","use":"Rare, joyful exits: a completed task card, a sticker leaving. Never for chrome.","sleepy":"A small hop, then an unhurried slide away.","playful":"A hop, a wind-up and a dash 168px off."},{"name":"ear-twitch","category":"attention","cat":"An ear twitches at a sound.","use":"Something changed and is worth a glance: a new notification bell, an updated count.","sleepy":"One 2-degree flick, then stillness.","playful":"Two 9-degree flicks."},{"name":"tail-swish","category":"attention","cat":"The tail swishes side to side.","use":"Gentle invitation to interact: a feature tip, a draggable handle.","sleepy":"A slow 3-degree sway.","playful":"Two quick 13-degree swishes."},{"name":"head-tilt","category":"attention","cat":"Tilts its head, curious.","use":"A question or an unclear state: a help icon, a field asking for input.","sleepy":"Tilts 4 degrees, holds, returns.","playful":"Tilts 18 degrees, holds, springs back."},{"name":"paw-tap","category":"attention","cat":"Taps you with a paw.","use":"Nudging toward the next action: an unclicked primary button, a pending step.","sleepy":"Two 2px taps.","playful":"Two squashy taps, twice."},{"name":"perk-up","category":"attention","cat":"Perks up at the treat bag.","use":"Highlighting something new or chosen: a newly added row, a selected plan.","sleepy":"Lifts 3px and grows 3%.","playful":"Lifts 7px, grows 14%, settles with a bounce."},{"name":"slow-blink","category":"attention","cat":"The slow blink of trust.","use":"A quiet are-you-still-there: an idle session, a waiting draft.","sleepy":"Dims twice over 1.8 seconds.","playful":"Two quick blinks."},{"name":"hiss","category":"attention","cat":"A small hiss.","use":"Errors on a single control: a wrong password, an invalid field. Always with a message.","sleepy":"A slow 2px sway.","playful":"A crisp 5px shake."},{"name":"startle","category":"attention","cat":"Jumps at a cucumber.","use":"Warnings that need a look now: a conflict, an expiring session.","sleepy":"Lifts 8px and settles.","playful":"Jumps 18px with stretch and squash."},{"name":"purr","category":"attention","cat":"A contented purr.","use":"Something is working on your behalf: a syncing icon, a merge in progress.","sleepy":"A faint tremble.","playful":"A clear buzz."},{"name":"knead","category":"attention","cat":"Kneads a soft blanket.","use":"Rhythmic background work: a drop zone accepting files, a busy avatar.","sleepy":"A slow left-right press.","playful":"Two deeper presses."},{"name":"bask","category":"attention","cat":"Basks in a sunbeam.","use":"Soft highlight of a surface: the card a link points to, a focused search result.","sleepy":"A 4px mauve halo swells and fades.","playful":"A 9px halo, twice."},{"name":"meow","category":"attention","cat":"A meow you can see.","use":"Locating something on screen: a newly enabled button, a feature you just turned on.","sleepy":"One ring expands to 130% and fades.","playful":"Two rings to 170%."},{"name":"bat","category":"attention","cat":"Bats at a dangling string.","use":"A playful wobble for an item that was just moved or nudged.","sleepy":"A small decaying wobble.","playful":"A wide wobble that decays four times."},{"name":"pre-pounce","category":"attention","cat":"The hip wiggle before a pounce.","use":"Anticipation right before something happens: a countdown ending, a drag about to drop.","sleepy":"A slight shuffle and crouch.","playful":"A full wiggle, crouch and hop."},{"name":"nod","category":"feedback","cat":"A small approving nod.","use":"Success on an element already on screen: a saved field, a confirmed row.","sleepy":"Dips 2px and returns.","playful":"Dips 5px and bounces back."},{"name":"head-shake","category":"feedback","cat":"A head shake: not that.","use":"Refusal: pressing a locked action, dropping an unsupported file. Say why in words.","sleepy":"A small turn left and right.","playful":"A clear no, four beats."},{"name":"scratch","category":"feedback","cat":"Draws a scratch mark.","use":"Drawing strokes: a check mark, an underline, a signature, a chart line. Give shapes pathLength=\"100\".","sleepy":"Draws over 900ms, easing in.","playful":"Draws over 800ms and overshoots slightly."},{"name":"hop","category":"feedback","cat":"A small hop.","use":"A value changed: a CounterLabel going up, a cart count, a vote.","sleepy":"Lifts 3px.","playful":"Lifts 7px and grows 14%."},{"name":"warm-spot","category":"feedback","cat":"A warm spot on the sofa.","use":"Showing where a change landed: a row just edited, a field just autofilled.","sleepy":"An amber wash fades over 1.4 seconds.","playful":"The same wash, faster."},{"name":"heartbeat","category":"feedback","cat":"A heartbeat under the fur.","use":"An icon that needs a gentle nudge while something is pending: a bell with unread items, a merge icon while merging. Never a pulsing dot or a live badge. Loops by default.","sleepy":"A double beat every 2 seconds.","playful":"A stronger double beat every 0.7 seconds."},{"name":"breathe","category":"ambient","cat":"Breathing while asleep.","use":"A resting illustration or a hero object that should feel alive.","sleepy":"Grows 1.5% over 4 seconds and back.","playful":"Grows 5% every 1.4 seconds."},{"name":"daydream","category":"ambient","cat":"Daydreaming, floating.","use":"Floating decorations in empty states and onboarding.","sleepy":"Floats 4px over 4 seconds.","playful":"Bobs 9px every 1.4 seconds."},{"name":"meander","category":"ambient","cat":"Meanders around the room.","use":"A decoration that wanders sideways behind content.","sleepy":"Drifts 5px either way over 6 seconds.","playful":"Wanders 11px every 2.6 seconds."},{"name":"hammock","category":"ambient","cat":"Swings in a hammock.","use":"Things hanging from a top edge: a tag, a lantern, a hanging sign.","sleepy":"Swings 2 degrees over 6 seconds.","playful":"Swings 9 degrees every 2.6 seconds."},{"name":"firefly","category":"ambient","cat":"Watches fireflies.","use":"Small dots and lights in an illustration.","sleepy":"Glows unevenly over 4 seconds.","playful":"Flickers every 1.4 seconds."},{"name":"moth","category":"ambient","cat":"Chases a moth in circles.","use":"A small object orbiting a point.","sleepy":"Circles a 6px orbit over 6 seconds.","playful":"Circles a 13px orbit every 2.6 seconds."},{"name":"turn-around","category":"ambient","cat":"Turns around before lying down.","use":"Slow, constant rotation of a decorative shape.","sleepy":"One turn every 6 seconds.","playful":"One turn every 2.6 seconds."},{"name":"chase","category":"loading","cat":"Chases its own tail.","use":"Rotation for spinners. Prefer the Spinner component.","sleepy":"One turn every 1.6 seconds with a steady arc.","playful":"One turn every 0.84 seconds, the arc stretching and shrinking."},{"name":"snore","category":"loading","cat":"Snores softly.","use":"Pulsing placeholders. Prefer Skeleton effect=\"snore\".","sleepy":"Dims to 50% over 4 seconds.","playful":"Dims every 1.4 seconds."},{"name":"prowl","category":"loading","cat":"Prowls along the windowsill.","use":"Indeterminate progress. Prefer ProgressBar indeterminate.","sleepy":"A segment crosses in 2.4 seconds.","playful":"A springy segment crosses in 0.84 seconds."},{"name":"yarn-roll","category":"loading","cat":"Rolls a ball of yarn.","use":"A large, friendly waiting state: an upload page, a first-run setup.","sleepy":"Rolls 14px either way over 6 seconds.","playful":"Rolls 34px with full turns every 2.6 seconds."},{"name":"dialog","category":"choreography","cat":"Comes to sit beside you.","use":"Dialogs opening. Pair with backdrop.","sleepy":"Uses rise: a blur-clear drift up.","playful":"Uses pounce: a bounce from half size."},{"name":"dialog-out","category":"choreography","cat":"Wanders back to bed.","use":"Dialogs closing. Pair with backdrop-out.","sleepy":"Uses lie-down.","playful":"Uses tuck with a wind-up."},{"name":"backdrop","category":"choreography","cat":"The room dims for a nap.","use":"The scrim behind a Dialog or sheet.","sleepy":"Fades in over 400ms.","playful":"Fades in over 380ms."},{"name":"backdrop-out","category":"choreography","cat":"The lights come back on.","use":"The scrim leaving.","sleepy":"Fades out over 320ms.","playful":"Fades out over 240ms."},{"name":"menu","category":"choreography","cat":"Reaches out a paw.","use":"Menus and popovers. Set --pm-m-origin to the anchor corner. ActionMenu overlays already follow the kind.","sleepy":"Fades in from 98% and 3px higher.","playful":"Springs from 75% at its corner."},{"name":"menu-out","category":"choreography","cat":"Pulls the paw back.","use":"Menus and popovers closing.","sleepy":"The reverse, over 320ms.","playful":"The reverse, over 240ms."},{"name":"toast","category":"choreography","cat":"Strolls into the room.","use":"Toasts and snackbars arriving.","sleepy":"Uses rise.","playful":"Uses slink-right with a spring."},{"name":"toast-out","category":"choreography","cat":"Strolls back out.","use":"Toasts leaving.","sleepy":"Uses doze.","playful":"Uses slink-out-right."},{"name":"sheet","category":"choreography","cat":"Slides across the floorboards.","use":"Side sheets and drawers from the end edge.","sleepy":"Glides in on the move curve.","playful":"Springs in past its edge."},{"name":"sheet-out","category":"choreography","cat":"Slides back out.","use":"Side sheets closing.","sleepy":"Glides out over 320ms.","playful":"Winds up and leaves over 240ms."},{"name":"page","category":"choreography","cat":"Walks into a new room.","use":"Route and page changes; also used by motion.transition().","sleepy":"Rises 12px out of a blur over 900ms.","playful":"Rises 27px with a spring over 800ms."},{"name":"page-out","category":"choreography","cat":"Leaves the old room.","use":"The outgoing page.","sleepy":"Uses doze.","playful":"Uses doze with a wind-up."},{"name":"row","category":"choreography","cat":"Joins the line at the food bowl.","use":"A row inserted into a list or table.","sleepy":"Settles 4px down from 99%.","playful":"Springs down from 88%."},{"name":"row-out","category":"choreography","cat":"Leaves the line.","use":"A row removed. Use Presence with collapse to close the gap.","sleepy":"Uses tuck.","playful":"Uses tuck with a wind-up."},{"name":"tab-next","category":"choreography","cat":"Pads forward.","use":"A tab panel replaced by one to its right.","sleepy":"Slides 8px in from the end side.","playful":"Slides 18px and springs."},{"name":"tab-prev","category":"choreography","cat":"Pads back.","use":"A tab panel replaced by one to its left.","sleepy":"Slides 8px in from the start side.","playful":"Slides 18px and springs."},{"name":"success","category":"choreography","cat":"Looks pleased with itself.","use":"Success on any visible element, one class for both kinds.","sleepy":"Uses nod.","playful":"Uses perk-up."},{"name":"error","category":"choreography","cat":"Flattens its ears.","use":"Errors on any visible element.","sleepy":"Uses hiss at sleepy strength.","playful":"Uses hiss at playful strength."},{"name":"notify","category":"choreography","cat":"Hears the can opener.","use":"Something new arrived on a visible element.","sleepy":"Uses ear-twitch once.","playful":"Uses ear-twitch twice."},{"name":"lift","category":"hover","cat":"Stands up to be petted.","use":"Interactive cards and tiles on hover and focus. Not for dense controls.","sleepy":"Lifts 1px and deepens the shadow.","playful":"Lifts 4px with a spring."},{"name":"squish","category":"hover","cat":"A squishy paw pad.","use":"Press feedback on large tappable surfaces: cards, tiles, big targets.","sleepy":"Presses to 98.5%.","playful":"Presses to 94% and springs back."},{"name":"stalk","category":"hover","cat":"Stalks forward.","use":"A trailing arrow or chevron that leans toward where the link goes.","sleepy":"The last icon moves 3px.","playful":"The last icon springs 6px."},{"name":"underline","category":"hover","cat":"Draws a line with a claw.","use":"Links in prose or navigation that draw their underline on hover.","sleepy":"Draws over 400ms.","playful":"Draws with a small spring."},{"name":"chevron","category":"hover","cat":"Turns its head.","use":"Disclosure chevrons. Rotates when an ancestor has aria-expanded=\"true\".","sleepy":"Turns over 400ms.","playful":"Turns with a spring."},{"name":"highlight","category":"hover","cat":"Marks its territory.","use":"A marker sweep behind words that matter in a sentence.","sleepy":"Sweeps an amber wash over 900ms.","playful":"Springs the sweep over 800ms."}];
  var CATEGORY = {};
  CATALOG.forEach(function (m) { CATEGORY[m.name] = m.category; });

  function prefersReduced() {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // The kind that applies to an element: the closest data-motion, else sleepy.
  function kindOf(el) {
    var scope = el && el.closest ? el.closest("[data-motion]") : null;
    var k = scope ? scope.getAttribute("data-motion") : document.documentElement.getAttribute("data-motion");
    return k === "playful" ? "playful" : "sleepy";
  }

  function reducedFor(el) {
    if (prefersReduced()) return true;
    return !!(el && el.closest ? el.closest("[data-motion-reduce]") : document.documentElement.hasAttribute("data-motion-reduce"));
  }

  // Playful falls back to sleepy; sleepy falls back to still (fades only).
  function effectiveKind(kind, reduced) {
    if (!reduced) return kind;
    return kind === "playful" ? "sleepy" : "still";
  }

  function useReducedMotion() {
    var s = useState(prefersReduced);
    useEffect(function () {
      if (typeof window.matchMedia !== "function") return undefined;
      var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      function onChange() { s[1](mq.matches); }
      if (mq.addEventListener) mq.addEventListener("change", onChange); else mq.addListener(onChange);
      return function () {
        if (mq.removeEventListener) mq.removeEventListener("change", onChange); else mq.removeListener(onChange);
      };
    }, []);
    var ctx = useContext(MotionContext);
    return s[0] || !!(ctx && ctx.reduce);
  }

  function useMotionKind(explicit) {
    var ctx = useContext(MotionContext);
    if (explicit) return explicit;
    if (ctx && ctx.kind) return ctx.kind;
    return document.documentElement.getAttribute("data-motion") === "playful" ? "playful" : "sleepy";
  }

  // The kind a component should animate with right now, after reduced motion.
  function useEffectiveKind(explicit) {
    return effectiveKind(useMotionKind(explicit), useReducedMotion());
  }

  function MotionScope(props) {
    var parent = useContext(MotionContext);
    var kind = props.kind || (parent && parent.kind) || "sleepy";
    var reduce = props.reduce != null ? !!props.reduce : !!(parent && parent.reduce);
    var value = React.useMemo(function () { return { kind: kind, reduce: reduce }; }, [kind, reduce]);
    var contents = props.contents !== false && !props.className && !props.style;
    return h(MotionContext.Provider, { value: value },
      h(props.as || "div", {
        "data-motion": kind,
        "data-motion-reduce": props.reduce ? "" : undefined,
        className: props.className,
        style: contents ? { display: "contents" } : props.style
      }, props.children)
    );
  }

  function msVar(v) { return v == null ? undefined : (typeof v === "number" ? v + "ms" : v); }

  function motionStyle(props, base) {
    var st = Object.assign({}, base);
    if (props.index != null) st["--pm-m-i"] = props.index;
    if (props.delay != null) st["--pm-m-delay"] = msVar(props.delay);
    if (props.duration != null) st["--pm-m-duration"] = msVar(props.duration);
    if (props.easing != null) st["--pm-m-easing"] = props.easing;
    return st;
  }

  function restart(el) {
    if (!el) return;
    var list = el.getAnimations ? el.getAnimations({ subtree: true }) : [];
    if (list.length) {
      list.forEach(function (a) { a.cancel(); a.play(); });
      return;
    }
    var cls = el.className;
    el.className = "";
    void el.offsetWidth;
    el.className = cls;
  }

  function useInView(ref, opts) {
    var s = useState(false);
    var once = !opts || opts.once !== false;
    useEffect(function () {
      var el = ref.current;
      if (!el || typeof IntersectionObserver === "undefined") { s[1](true); return undefined; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { s[1](true); if (once) io.disconnect(); }
          else if (!once) s[1](false);
        });
      }, { rootMargin: (opts && opts.rootMargin) || "0px 0px -10% 0px", threshold: (opts && opts.threshold) || 0.1 });
      io.observe(el);
      return function () { io.disconnect(); };
    }, [ref, once]);
    return s[0];
  }

  // Plays one catalog animation on an element.
  function Motion(props) {
    var ref = useRef(null);
    var trigger = props.trigger || "mount";
    var inView = useInView(ref, { once: props.once !== false });
    var first = useRef(true);
    useLayoutEffect(function () {
      if (first.current) { first.current = false; return; }
      if (props.replay !== undefined) restart(ref.current);
    }, [props.replay]);
    var setRef = useCallback(function (node) {
      ref.current = node;
      if (typeof props.innerRef === "function") props.innerRef(node);
      else if (props.innerRef) props.innerRef.current = node;
    }, [props.innerRef]);
    var playing = trigger === "manual" ? props.play !== false : true;
    var waiting = trigger === "inView" && !inView;
    var rest = omit(props, ["name", "as", "trigger", "play", "replay", "delay", "duration", "easing", "index", "loop", "kind", "onDone", "className", "style", "children", "once", "innerRef", "scroll", "paused"]);
    return h(props.as || "div", Object.assign({
      ref: setRef,
      "data-motion": props.kind,
      className: cx(
        playing && "pm-m",
        playing && props.name && "pm-m-" + props.name,
        playing && props.loop && "pm-m-loop",
        playing && trigger === "hover" && "pm-m-hover",
        playing && (waiting || props.paused) && "pm-m-paused",
        playing && props.scroll && "pm-m-scroll",
        props.className
      ),
      style: motionStyle(props, props.style),
      onAnimationEnd: function (e) {
        if (e.target === e.currentTarget && props.onDone) props.onDone(e);
        if (rest.onAnimationEnd) rest.onAnimationEnd(e);
      }
    }, omit(rest, ["onAnimationEnd"])), props.children);
  }

  // Keeps children mounted until their exit animation ends.
  function Presence(props) {
    var show = !!props.show;
    var s = useState(show ? "enter" : "gone");
    var phase = s[0];
    var ref = useRef(null);
    var heightRef = useRef(null);
    useEffect(function () {
      if (show && phase !== "enter") s[1]("enter");
      if (!show && phase === "enter") s[1]("exit");
    }, [show]);
    useEffect(function () {
      if (phase !== "exit") return undefined;
      var el = ref.current;
      var kind = el ? effectiveKind(kindOf(el), reducedFor(el)) : "sleepy";
      if (props.collapse && el && el.animate) {
        var hgt = el.offsetHeight;
        var cs = getComputedStyle(el);
        heightRef.current = el.animate([
          { height: hgt + "px", marginTop: cs.marginTop, marginBottom: cs.marginBottom },
          { height: "0px", marginTop: "0px", marginBottom: "0px" }
        ], { duration: kind === "playful" ? 320 : kind === "still" ? 1 : 420, delay: kind === "still" ? 0 : 120, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      }
      var t = setTimeout(done, 2000);
      function done() {
        clearTimeout(t);
        s[1]("gone");
        if (props.onExited) props.onExited();
      }
      el && el.addEventListener("animationend", function onEnd(e) {
        if (e.target !== el) return;
        el.removeEventListener("animationend", onEnd);
        if (heightRef.current && heightRef.current.playState === "running") heightRef.current.finished.then(done, done);
        else done();
      });
      return function () { clearTimeout(t); };
    }, [phase]);
    if (phase === "gone") return null;
    var extra = omit(props, ["show", "enter", "exit", "collapse", "as", "className", "style", "kind", "delay", "duration", "index", "onExited", "children"]);
    return h(Motion, Object.assign(extra, {
      innerRef: ref,
      as: props.as,
      name: phase === "enter" ? (props.enter || "rise") : (props.exit || "lie-down"),
      key: phase,
      className: props.className,
      style: Object.assign(props.collapse ? { overflow: phase === "exit" ? "hidden" : undefined } : {}, props.style),
      kind: props.kind,
      delay: phase === "enter" ? props.delay : undefined,
      duration: props.duration,
      index: props.index
    }), props.children);
  }

  // Wraps each child in a Motion with an increasing stagger index.
  function Stagger(props) {
    var items = React.Children.toArray(props.children);
    var start = props.start || 0;
    var trigger = props.trigger || "mount";
    return h(props.as || "div", { className: props.className, style: props.style, "data-motion": props.kind, role: props.role },
      items.map(function (child, i) {
        return h(Motion, {
          key: child.key != null ? child.key : i,
          as: props.itemAs || "div",
          name: props.name || "rise",
          index: start + Math.min(i, 12),
          trigger: trigger,
          replay: props.replay,
          className: props.itemClassName,
          style: props.step != null ? { "--pm-m-stagger": msVar(props.step) } : undefined
        }, child);
      })
    );
  }

  // Crossfades between children when swapKey changes: Copy becomes Copied.
  function Swap(props) {
    var key = props.swapKey;
    var s = useState([{ key: key, node: props.children, phase: "idle" }]);
    var layers = s[0];
    var last = useRef(key);
    useEffect(function () {
      if (key === last.current) {
        s[1](function (ls) { return ls.map(function (l) { return l.key === key ? Object.assign({}, l, { node: props.children }) : l; }); });
        return;
      }
      last.current = key;
      if (props.cue) Sound.play(props.cue);
      s[1](function (ls) {
        return ls.filter(function (l) { return l.phase !== "exit"; }).map(function (l) { return Object.assign({}, l, { phase: "exit" }); })
          .concat([{ key: key, node: props.children, phase: "enter" }]);
      });
    }, [key, props.children]);
    return h(props.as || "span", { className: cx("pm-swap", props.className), "aria-live": props["aria-live"] },
      layers.map(function (l) {
        if (l.phase === "idle") return h("span", { key: String(l.key) }, l.node);
        return h(Motion, {
          key: String(l.key) + l.phase,
          as: "span",
          name: l.phase === "enter" ? (props.enter || "rise") : (props.exit || "hop-up"),
          duration: l.phase === "enter" ? props.duration : undefined,
          "aria-hidden": l.phase === "exit" ? "true" : undefined,
          onDone: l.phase === "exit" ? function () { s[1](function (ls) { return ls.filter(function (x) { return x !== l; }); }); } : undefined
        }, l.node);
      })
    );
  }

  // Animates height to and from auto.
  function Collapse(props) {
    var ref = useRef(null);
    useEffect(function () {
      if (!ref.current) return;
      if (props.open) ref.current.removeAttribute("inert"); else ref.current.setAttribute("inert", "");
    }, [props.open]);
    return h("div", { ref: ref, id: props.id, className: cx("pm-collapse", props.className), "data-open": props.open ? "true" : "false" },
      h("div", { className: "pm-collapse-inner" }, props.children));
  }

  function Spinner(props) {
    var size = props.size === "small" ? 16 : props.size === "large" ? 64 : typeof props.size === "number" ? props.size : 32;
    return h("span", { className: cx("pm-spinner", props.className), role: "status", "data-motion": props.kind, style: props.style },
      h("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", focusable: "false" },
        h("circle", { className: "pm-spinner-track", cx: 8, cy: 8, r: 7, strokeWidth: 2 }),
        h("circle", { className: "pm-spinner-arc", cx: 8, cy: 8, r: 7, strokeWidth: 2, pathLength: 100 })
      ),
      h("span", { className: "pm-sr-only" }, props.label || "Loading")
    );
  }

  function LoadingDots(props) {
    var snooze = props.variant === "snooze";
    return h("span", { className: cx("pm-dots", snooze && "pm-dots-snooze", props.className), role: "status", "data-motion": props.kind, style: props.style },
      h("i", { "aria-hidden": "true" }), h("i", { "aria-hidden": "true" }), h("i", { "aria-hidden": "true" }),
      h("span", { className: "pm-sr-only" }, props.label || (snooze ? "Waiting" : "Loading"))
    );
  }

  function Skeleton(props) {
    var variant = props.variant || "text";
    var effect = props.effect || "sunbeam";
    function one(i, width) {
      return h("span", {
        key: i,
        className: cx("pm-skeleton", "pm-skeleton-" + variant, props.className),
        "data-effect": effect,
        "aria-hidden": "true",
        style: Object.assign({ width: width != null ? width : props.width, height: props.height }, props.style)
      });
    }
    if (variant === "text" && props.lines > 1) {
      var rows = [];
      for (var i = 0; i < props.lines; i++) rows.push(one(i, i === props.lines - 1 ? "60%" : "100%"));
      return h("span", { className: "pm-skeleton-lines", "aria-hidden": "true", style: { width: props.width } }, rows);
    }
    return one(0);
  }

  function ProgressBar(props) {
    var indeterminate = props.value == null;
    var value = indeterminate ? 0 : Math.max(0, Math.min(100, props.value));
    var ref = useRef(null);
    var done = useRef(value === 100);
    useEffect(function () {
      var was = done.current;
      done.current = value === 100;
      if (done.current && !was && props.cue !== null) Sound.play(props.cue || "success", { el: ref.current });
    }, [value]);
    return h("div", {
      ref: ref,
      className: cx("pm-progress", indeterminate && "pm-progress-indeterminate", props.size === "small" && "pm-progress-sm", props.size === "large" && "pm-progress-lg", props.tone === "success" && "pm-progress-success", props.className),
      role: "progressbar",
      "aria-label": props["aria-label"],
      "aria-valuemin": indeterminate ? undefined : 0,
      "aria-valuemax": indeterminate ? undefined : 100,
      "aria-valuenow": indeterminate ? undefined : Math.round(value),
      "data-motion": props.kind,
      style: props.style
    }, h("span", { className: "pm-progress-bar", style: indeterminate ? undefined : { width: value + "%" } }));
  }

  // Spring and ease functions shared by CountUp, Burst and tilt.
  function easeSleepy(p) { return 1 - Math.pow(1 - p, 5); }
  // The same spring as easing-playful-spring: damping 0.55, settled at p = 1.
  function easeSpring(p) {
    var zeta = 0.55, omega = 12, t = p * 0.781;
    var wd = omega * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
  }

  function formatNumber(n, props) {
    var decimals = props.decimals || 0;
    var text = props.format ? props.format(n) : n.toLocaleString(props.locale || "en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return (props.prefix || "") + text + (props.suffix || "");
  }

  var NUM_SEP = /[,.'\u00a0\u202f]/;

  function numberPieces(text) {
    var out = [], run = "";
    text.split("").forEach(function (ch, i) {
      if (NUM_SEP.test(ch)) {
        if (run) out.push(run);
        run = "";
        out.push(h("span", { key: "s" + i, className: "pm-num-sep" }, ch));
      } else {
        run += ch;
      }
    });
    if (run) out.push(run);
    return out;
  }

  function CountUp(props) {
    var kind = useEffectiveKind(props.kind);
    var to = Number(props.to) || 0;
    var from = props.from != null ? Number(props.from) : 0;
    var s = useState(kind === "still" ? to : from);
    var prev = useRef(from);
    var ref = useRef(null);
    var inView = useInView(ref);
    var go = props.trigger === "inView" ? inView : props.play !== false;
    var rolled = useState(false);
    var counted = useRef(null);
    useEffect(function () {
      if (!go || props.mode !== "roll") return undefined;
      var raf = requestAnimationFrame(function () { raf = requestAnimationFrame(function () { rolled[1](true); }); });
      return function () { cancelAnimationFrame(raf); };
    }, [go]);
    useEffect(function () {
      if (!go) return undefined;
      var start = prev.current;
      prev.current = to;
      // The first count of a page load and live updates stay silent; a total someone just changed lands.
      var lands = counted.current !== null && counted.current !== to && Sound.gestureWithin(1000);
      counted.current = to;
      function land() { if (lands) Sound.play("land", { el: ref.current }); }
      var dur = props.duration || (kind === "playful" ? 800 : 900);
      if (kind === "still" || props.mode === "roll") {
        s[1](to);
        var landing = setTimeout(land, kind === "still" ? 0 : dur);
        return function () { clearTimeout(landing); };
      }
      var t0 = null, raf = 0;
      var decimals = props.decimals || 0;
      function tick(t) {
        if (t0 == null) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        var e = kind === "playful" ? easeSpring(p) : easeSleepy(p);
        var v = start + (to - start) * e;
        var f = Math.pow(10, decimals);
        s[1](p >= 1 ? to : Math.round(v * f) / f);
        if (p < 1) raf = requestAnimationFrame(tick);
        else land();
      }
      raf = requestAnimationFrame(tick);
      return function () { cancelAnimationFrame(raf); };
    }, [to, go, kind]);
    var finalText = formatNumber(to, props);
    if (props.mode === "roll") {
      var shown = finalText;
      var fromDigits = String(Math.abs(Math.round(from))).split("").reverse();
      var digitIndex = 0;
      var digitCount = shown.replace(/[^0-9]/g, "").length;
      return h("span", { ref: ref, className: cx("pm-roll", props.className), "data-motion": props.kind },
        h("span", { className: "pm-sr-only" }, finalText),
        h("span", { "aria-hidden": "true", style: { display: "inline-flex" } }, shown.split("").map(function (ch, i) {
          if (!/[0-9]/.test(ch)) return h("span", { key: "c" + i, className: NUM_SEP.test(ch) ? "pm-num-sep" : undefined }, ch);
          var idx = digitCount - 1 - digitIndex++;
          var d = rolled[0] || kind === "still" ? Number(ch) : Number(fromDigits[idx] || 0);
          return h("span", { key: "d" + (shown.length - i), className: "pm-roll-digit" },
            h("span", { className: "pm-roll-col", style: { "--d": d, "--pm-m-i": idx } },
              [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return h("span", { key: n }, n); })));
        }))
      );
    }
    return h("span", { ref: ref, className: cx("pm-countup", kind === "still" && "pm-m pm-m-wake", props.className) },
      h("span", { className: "pm-sr-only" }, finalText),
      h("span", { "aria-hidden": "true" }, numberPieces(formatNumber(s[0], props)))
    );
  }

  function Typewriter(props) {
    var kind = useEffectiveKind(props.kind);
    var text = String(props.text || "");
    var s = useState(kind === "still" ? text.length : 0);
    var ref = useRef(null);
    var inView = useInView(ref);
    var go = props.trigger === "inView" ? inView : props.play !== false;
    useEffect(function () {
      if (!go) return undefined;
      if (kind === "still") { s[1](text.length); if (props.onDone) props.onDone(); return undefined; }
      s[1](0);
      var i = 0, timer = 0;
      var base = props.speed || (kind === "playful" ? 28 : 62);
      function next() {
        i += 1;
        s[1](i);
        if (i >= text.length) { if (props.onDone) props.onDone(); return; }
        var ch = text.charAt(i - 1);
        var pause = /[.,;:!?]/.test(ch) ? base * (kind === "playful" ? 4 : 6) : 0;
        var jitter = kind === "playful" ? Math.random() * base : 0;
        timer = setTimeout(next, base + pause + jitter);
      }
      timer = setTimeout(next, props.delay || 0);
      return function () { clearTimeout(timer); };
    }, [text, go, kind, props.replay]);
    var done = s[0] >= text.length;
    return h(props.as || "span", { ref: ref, className: cx("pm-typewriter", kind === "still" && "pm-m pm-m-wake", props.className), "data-motion": props.kind },
      h("span", { className: "pm-sr-only" }, text),
      h("span", { "aria-hidden": "true" }, text.slice(0, s[0])),
      props.caret === false || (done && props.caret !== "always") ? null : h("span", { className: "pm-caret", "aria-hidden": "true" })
    );
  }

  var TANGLE = "abcdefghijklmnopqrstuvwxyz0123456789";

  // Reveals text by word or letter, or untangles it from scrambled letters.
  function TextReveal(props) {
    var kind = useEffectiveKind(props.kind);
    var text = String(props.text || "");
    var by = props.by || "word";
    var ref = useRef(null);
    var inView = useInView(ref);
    var go = props.trigger === "inView" ? inView : props.play !== false;
    var s = useState(text);
    useEffect(function () {
      if (props.effect !== "tangle" || !go) return undefined;
      if (kind === "still") { s[1](text); return undefined; }
      var step = props.step || (kind === "playful" ? 22 : 48);
      var t0 = null, raf = 0;
      function tick(t) {
        if (t0 == null) t0 = t;
        var settled = Math.floor((t - t0) / step);
        var out = "";
        for (var i = 0; i < text.length; i++) {
          var c = text.charAt(i);
          out += i < settled || c === " " ? c : TANGLE.charAt(Math.floor(Math.random() * TANGLE.length));
        }
        s[1](out);
        if (settled < text.length) raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
      return function () { cancelAnimationFrame(raf); };
    }, [text, go, kind, props.effect, props.replay]);
    var Tag = props.as || "span";
    if (props.effect === "tangle") {
      return h(Tag, { ref: ref, className: cx("pm-text-reveal", props.className), style: Object.assign({ fontVariantNumeric: "tabular-nums" }, props.style) },
        h("span", { className: "pm-sr-only" }, text),
        h("span", { "aria-hidden": "true" }, s[0]));
    }
    var pieces = by === "letter" ? text.split("") : text.split(/(\s+)/);
    var n = 0;
    return h(Tag, { ref: ref, className: cx("pm-text-reveal", props.className), style: props.style, "data-motion": props.kind },
      h("span", { className: "pm-sr-only" }, text),
      h("span", { "aria-hidden": "true" }, pieces.map(function (p, i) {
        if (/^\s+$/.test(p)) return p;
        var idx = n++;
        return h(Motion, {
          key: i + "-" + props.replay,
          as: "span",
          name: props.name || "rise",
          index: idx,
          paused: !go,
          className: "pm-text-piece",
          style: props.step != null ? { "--pm-m-stagger": msVar(props.step) } : undefined
        }, p);
      }))
    );
  }

  // Celebration particles: circles, squircles and short bars in the role colours. No emoji.
  var BURST_COLORS = ["--bgColor-accent-emphasis", "--bgColor-done-emphasis", "--bgColor-info-emphasis", "--bgColor-success-emphasis", "--bgColor-attention-emphasis", "--bgColor-severe-emphasis"];

  function burstAt(layer, x, y, opts) {
    var o = opts || {};
    var kind = o.kind || "sleepy";
    if (kind === "still") return Promise.resolve();
    var variant = o.variant || (kind === "playful" ? "confetti" : "motes");
    var playful = kind === "playful";
    var count = o.count || (variant === "motes" ? 9 : variant === "ring" ? 10 : variant === "rain" ? 36 : 26);
    var colors = o.colors || BURST_COLORS;
    var spread = o.spread || (playful ? 120 : 56);
    var anims = [];
    var width = layer.clientWidth || window.innerWidth;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "pm-particle";
      var shape = variant === "motes" ? 0 : i % 3;
      var size = variant === "motes" ? 3 + Math.random() * 3 : 5 + Math.random() * 4;
      p.style.width = (shape === 2 ? size * 1.8 : size) + "px";
      p.style.height = (shape === 2 ? size * 0.55 : size) + "px";
      p.style.borderRadius = shape === 0 ? "999px" : "2px";
      p.style.background = "var(" + colors[i % colors.length] + ")";
      layer.appendChild(p);
      var frames, timing;
      if (variant === "motes") {
        var mx = (Math.random() - 0.5) * spread;
        var my = -(30 + Math.random() * spread);
        frames = [
          { transform: "translate(" + x + "px," + y + "px) scale(0.4)", opacity: 0 },
          { transform: "translate(" + (x + mx * 0.4) + "px," + (y + my * 0.35) + "px) scale(1)", opacity: 0.9, offset: 0.3 },
          { transform: "translate(" + (x + mx) + "px," + (y + my) + "px) scale(0.8)", opacity: 0 }
        ];
        timing = { duration: (playful ? 900 : 1800) + Math.random() * 900, delay: Math.random() * (playful ? 120 : 400), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" };
      } else if (variant === "ring") {
        var a = (i / count) * Math.PI * 2;
        var r = spread * (playful ? 0.7 : 0.55);
        frames = [
          { transform: "translate(" + x + "px," + y + "px) scale(0.3)", opacity: 0 },
          { transform: "translate(" + (x + Math.cos(a) * r * 0.8) + "px," + (y + Math.sin(a) * r * 0.8) + "px) scale(1)", opacity: 1, offset: 0.45 },
          { transform: "translate(" + (x + Math.cos(a) * r) + "px," + (y + Math.sin(a) * r) + "px) scale(0.6)", opacity: 0 }
        ];
        timing = { duration: playful ? 700 : 1200, easing: playful ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" };
      } else if (variant === "rain") {
        var sx = Math.random() * width;
        var fall = (layer.clientHeight || window.innerHeight) + 40;
        var drift = (Math.random() - 0.5) * 80;
        var rot = (Math.random() - 0.5) * (playful ? 720 : 180);
        frames = [
          { transform: "translate(" + sx + "px,-20px) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + (sx + drift) + "px," + fall + "px) rotate(" + rot + "deg)", opacity: 0.9 }
        ];
        timing = { duration: (playful ? 1400 : 3200) + Math.random() * 1200, delay: Math.random() * (playful ? 500 : 1200), easing: playful ? "cubic-bezier(0.5, 0, 0.9, 0.5)" : "linear", fill: "both" };
      } else {
        var ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
        var v = spread * (0.6 + Math.random() * 0.6);
        var dx = Math.cos(ang) * v, dy = Math.sin(ang) * v;
        var spin = (Math.random() - 0.5) * (playful ? 900 : 240);
        frames = [
          { transform: "translate(" + x + "px," + y + "px) rotate(0deg) scale(0.6)", opacity: 1 },
          { transform: "translate(" + (x + dx) + "px," + (y + dy) + "px) rotate(" + spin * 0.5 + "deg) scale(1)", opacity: 1, offset: 0.35, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" },
          { transform: "translate(" + (x + dx * 1.3) + "px," + (y + dy + spread * (playful ? 1.1 : 0.5)) + "px) rotate(" + spin + "deg) scale(0.9)", opacity: 0 }
        ];
        timing = { duration: (playful ? 1100 : 1700) + Math.random() * 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" };
      }
      if (p.animate) {
        var an = p.animate(frames, timing);
        anims.push(an.finished.then(function (el) { return function () { el.remove(); }; }(p), function (el) { return function () { el.remove(); }; }(p)));
      } else {
        p.remove();
      }
    }
    return Promise.all(anims);
  }

  // Fires a burst from an element's centre, a point, or the whole viewport for rain.
  function burst(target, opts) {
    var o = Object.assign({}, opts);
    var el = target && target.nodeType === 1 ? target : null;
    var kind = effectiveKind(o.kind || kindOf(el), reducedFor(el));
    if (o.cue !== null) Sound.play(o.cue || "celebrate", { el: el });
    var layer = document.createElement("div");
    layer.className = "pm-burst-layer pm-burst-layer-fixed";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    var x, y;
    if (el) {
      var r = el.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top + r.height / 2;
    } else if (target && typeof target.x === "number") {
      x = target.x; y = target.y;
    } else {
      x = window.innerWidth / 2; y = window.innerHeight / 2;
    }
    return burstAt(layer, x, y, Object.assign(o, { kind: kind })).then(function () { layer.remove(); });
  }

  function Burst(props) {
    var ref = useRef(null);
    var layerRef = useRef(null);
    var first = useRef(true);
    var kind = useEffectiveKind(props.kind);
    useEffect(function () {
      if (first.current) { first.current = false; if (!props.onMount) return; }
      if (!props.fire && !props.onMount) return;
      var host = ref.current, layer = layerRef.current;
      if (!host || !layer) return;
      if (props.cue !== null) Sound.play(props.cue || "celebrate", { el: host });
      var x = host.clientWidth * (props.originX != null ? props.originX : 0.5);
      var y = host.clientHeight * (props.originY != null ? props.originY : 0.5);
      burstAt(layer, x, y, { kind: kind, variant: props.variant, count: props.count, spread: props.spread });
    }, [props.fire]);
    return h(props.as || "span", { ref: ref, className: cx("pm-burst", props.className), style: Object.assign({ display: props.as ? undefined : "inline-block" }, props.style) },
      props.children,
      h("span", { ref: layerRef, className: "pm-burst-layer", "aria-hidden": "true" })
    );
  }

  function useBurst(opts) {
    var ref = useRef(null);
    var fire = useCallback(function (more) { return burst(ref.current, Object.assign({}, opts, more)); }, [opts]);
    return [ref, fire];
  }

  // Plays a catalog animation on an element; resolves when it ends.
  function play(el, name, opts) {
    var o = opts || {};
    if (!el) return Promise.resolve();
    var keep = o.keep != null ? o.keep : CATEGORY[name] === "exit" || /-out$/.test(name);
    CATALOG.forEach(function (m) { el.classList.remove("pm-m-" + m.name); });
    if (o.kind) el.setAttribute("data-motion", o.kind);
    if (o.delay != null) el.style.setProperty("--pm-m-delay", msVar(o.delay));
    if (o.duration != null) el.style.setProperty("--pm-m-duration", msVar(o.duration));
    if (o.index != null) el.style.setProperty("--pm-m-i", o.index);
    el.classList.remove("pm-m");
    void el.offsetWidth;
    el.classList.add("pm-m", "pm-m-" + name);
    return new Promise(function (resolve) {
      var t = setTimeout(finish, o.timeout || 4000);
      function finish() {
        clearTimeout(t);
        el.removeEventListener("animationend", onEnd);
        if (!keep) el.classList.remove("pm-m", "pm-m-" + name);
        resolve(el);
      }
      function onEnd(e) { if (e.target === el) finish(); }
      el.addEventListener("animationend", onEnd);
    });
  }

  function useMotion() {
    var ref = useRef(null);
    var run = useCallback(function (name, opts) { return play(ref.current, name, opts); }, []);
    return [ref, run];
  }

  // FLIP: measures keyed children, runs a change, then glides each from its old place to its new one.
  function flipKids(container) {
    return container ? Array.prototype.slice.call(container.querySelectorAll("[data-flip-key]")) : [];
  }

  function snapshot(container) {
    var map = {};
    flipKids(container).forEach(function (el) {
      if (el.getAnimations) el.getAnimations().forEach(function (a) { if (a.id === "pm-flip") a.cancel(); });
      map[el.getAttribute("data-flip-key")] = el.getBoundingClientRect();
    });
    return map;
  }

  function flipRun(container, before, after, opts) {
    var o = opts || {};
    var kind = effectiveKind(o.kind || kindOf(container), reducedFor(container));
    if (kind === "still" || !container) return;
    var spring = getComputedStyle(container).getPropertyValue("--easing-playful-spring").trim();
    var easing = kind === "playful" ? (spring || "cubic-bezier(0.34, 1.56, 0.64, 1)") : "cubic-bezier(0.65, 0, 0.35, 1)";
    var duration = o.duration || (kind === "playful" ? 560 : 600);
    flipKids(container).forEach(function (el) {
      if (!el.animate) return;
      var key = el.getAttribute("data-flip-key");
      var old = before[key], now = after[key];
      if (!now) return;
      if (!old) {
        if (o.enter !== false) el.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { id: "pm-flip", duration: duration, easing: easing });
        return;
      }
      var dx = old.left - now.left, dy = old.top - now.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      el.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { id: "pm-flip", duration: duration, easing: easing });
    });
  }

  function flip(container, mutate, opts) {
    var before = snapshot(container);
    return Promise.resolve(mutate()).then(function () { flipRun(container, before, snapshot(container), opts); });
  }

  // Keyed children (data-flip-key) glide to their new place after every render that moves them.
  function useFlip(ref, opts) {
    var last = useRef(null);
    useLayoutEffect(function () {
      var now = snapshot(ref.current);
      if (last.current) flipRun(ref.current, last.current, now, opts);
      last.current = now;
    });
  }

  // Lean-in: tilts toward the pointer. Curious: drifts toward the pointer.
  function usePointerMotion(ref, mode, opts) {
    var kind = useEffectiveKind(opts && opts.kind);
    useEffect(function () {
      var el = ref.current;
      if (!el || kind === "still") return undefined;
      var max = (opts && opts.max) || (mode === "tilt" ? (kind === "playful" ? 10 : 3) : (kind === "playful" ? 10 : 3));
      var ease = kind === "playful" ? "cubic-bezier(0.34, 1.56, 0.64, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transition = "transform " + (kind === "playful" ? 380 : 600) + "ms " + ease;
      function move(e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = mode === "tilt"
          ? "perspective(700px) rotateX(" + (-py * max * 2).toFixed(2) + "deg) rotateY(" + (px * max * 2).toFixed(2) + "deg)"
          : "translate(" + (px * max * 2).toFixed(2) + "px," + (py * max * 2).toFixed(2) + "px)";
      }
      function leave() { el.style.transform = ""; }
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return function () {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.style.transform = "";
        el.style.transition = "";
      };
    }, [ref, kind, mode]);
  }
  function useTilt(ref, opts) { usePointerMotion(ref, "tilt", opts); }
  function useMagnet(ref, opts) { usePointerMotion(ref, "magnet", opts); }

  // Wraps a DOM change in a View Transition that follows the motion kind.
  function transition(update, opts) {
    var o = opts || {};
    var root = document.documentElement;
    var kind = effectiveKind(o.kind || kindOf(root), reducedFor(root));
    if (!document.startViewTransition || kind === "still") {
      return Promise.resolve(update());
    }
    var prev = root.getAttribute("data-motion");
    root.classList.add("pm-vt");
    if (o.kind) root.setAttribute("data-motion", o.kind);
    var vt = document.startViewTransition(update);
    return vt.finished.then(cleanup, cleanup);
    function cleanup() {
      root.classList.remove("pm-vt");
      if (o.kind) { if (prev == null) root.removeAttribute("data-motion"); else root.setAttribute("data-motion", prev); }
    }
  }

  var motion = {
    catalog: CATALOG,
    names: CATALOG.map(function (m) { return m.name; }),
    play: play,
    burst: burst,
    flip: flip,
    transition: transition,
    kindOf: kindOf,
    reduced: reducedFor,
    effectiveKind: effectiveKind
  };

  window.Purrimer = Object.assign(window.Purrimer || {}, {
    Button: Button,
    IconButton: IconButton,
    Icon: Icon,
    ActionList: ActionList,
    ActionMenu: ActionMenu,
    UnderlineNav: UnderlineNav,
    SegmentedControl: SegmentedControl,
    Tabs: Tabs,
    TextField: TextField,
    Textarea: Textarea,
    Select: Select,
    Checkbox: Checkbox,
    Radio: Radio,
    Toggle: Toggle,
    Label: Label,
    Chip: Chip,
    CounterLabel: CounterLabel,
    StateLabel: StateLabel,
    Banner: Banner,
    Timeline: Timeline,
    Avatar: Avatar,
    AvatarStack: AvatarStack,
    Card: Card,
    Dialog: Dialog,
    Motion: Motion,
    MotionScope: MotionScope,
    Presence: Presence,
    Stagger: Stagger,
    Swap: Swap,
    Collapse: Collapse,
    Spinner: Spinner,
    LoadingDots: LoadingDots,
    Skeleton: Skeleton,
    ProgressBar: ProgressBar,
    CountUp: CountUp,
    Typewriter: Typewriter,
    TextReveal: TextReveal,
    Burst: Burst,
    useMotion: useMotion,
    useMotionKind: useMotionKind,
    useReducedMotion: useReducedMotion,
    useInView: useInView,
    useFlip: useFlip,
    useTilt: useTilt,
    useMagnet: useMagnet,
    useBurst: useBurst,
    motion: motion
  });
})();

// Qt Widgets, ported to Purrimer. Each component mirrors a QWidget class; names drop the Q.
(function () {
  "use strict";
  var React = window.React;
  var P = window.Purrimer;
  var Sound = P.sound;
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var useMemo = React.useMemo;
  var useLayoutEffect = React.useLayoutEffect;
  var Icon = P.Icon;
  var Button = P.Button;
  var IconButton = P.IconButton;
  var Dialog = P.Dialog;
  var counter = 0;
  var useId = React.useId || function () {
    var r = useRef(null);
    if (r.current == null) r.current = "pmq-" + (++counter);
    return r.current;
  };

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) out.push(arguments[i]);
    return out.join(" ");
  }

  function omit(obj, keys) {
    var out = {};
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && keys.indexOf(k) === -1) out[k] = obj[k];
    }
    return out;
  }

  function visual(v, size) {
    if (!v) return null;
    if (typeof v === "string") return h(Icon, { name: v, size: size || 16 });
    return v;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function num(v, d) {
    return v == null || isNaN(v) ? d : Number(v);
  }

  // Value state that follows a prop when given and keeps its own otherwise.
  function useControlled(value, initial, onChange) {
    var s = useState(initial);
    var controlled = value !== undefined;
    var current = controlled ? value : s[0];
    function set(next) {
      if (!controlled) s[1](next);
      if (onChange) onChange(next);
    }
    return [current, set];
  }

  // Calls close on a mousedown outside ref or on Escape while active.
  function useDismiss(ref, active, close) {
    var latest = useRef(close);
    latest.current = close;
    useEffect(function () {
      if (!active) return undefined;
      function onDown(e) { if (ref.current && !ref.current.contains(e.target)) latest.current("outside"); }
      function onKey(e) { if (e.key === "Escape") latest.current("escape"); }
      document.addEventListener("mousedown", onDown);
      document.addEventListener("keydown", onKey);
      return function () {
        document.removeEventListener("mousedown", onDown);
        document.removeEventListener("keydown", onKey);
      };
    }, [active]);
  }

  // Press-and-hold auto-repeat, as on QAbstractButton with autoRepeat.
  function useRepeat(fn) {
    var latest = useRef(fn);
    latest.current = fn;
    var timer = useRef(null);
    function stop() {
      if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    }
    useEffect(function () { return stop; }, []);
    return {
      onPointerDown: function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        latest.current();
        var delay = 400;
        function tick() {
          latest.current();
          delay = Math.max(40, delay * 0.7);
          timer.current = setTimeout(tick, delay);
        }
        timer.current = setTimeout(tick, delay);
      },
      onPointerUp: stop,
      onPointerLeave: stop,
      onPointerCancel: stop
    };
  }

  // Label, control and caption in the TextField layout. Non-input controls are named by aria-labelledby.
  function Field(props, id, control, forInput) {
    return h("div", { className: cx("pm-field", props.className), style: props.style },
      props.label ? (forInput
        ? h("label", { className: "pm-field-label", htmlFor: id, id: id + "-label" }, props.label)
        : h("span", { className: "pm-field-label", id: id + "-label" }, props.label)) : null,
      control,
      props.caption ? h("div", { className: "pm-field-caption", id: id + "-caption" }, props.caption) : null
    );
  }

  function labelling(props, id) {
    return {
      "aria-labelledby": props.label ? id + "-label" : undefined,
      "aria-label": props.label ? undefined : props["aria-label"],
      "aria-describedby": props.caption ? id + "-caption" : undefined
    };
  }

  // A shortcut string such as "Ctrl+Shift+K" as keycaps.
  function Keys(props) {
    var chords = String(props.value || "").split(/,\s*/).filter(Boolean);
    return h("span", { className: cx("pm-keys", props.className) },
      chords.map(function (chord, ci) {
        var parts = chord === "+" ? ["+"] : chord.split("+").map(function (k, i, all) { return k === "" && i === all.length - 1 ? "+" : k; }).filter(function (k) { return k !== ""; });
        return h("span", { key: ci, className: "pm-keys-chord" }, parts.map(function (k, i) {
          return h("kbd", { key: i, className: "pm-kbd" }, k);
        }));
      })
    );
  }

  // QMenu. The popup surface used by Menu, MenuBar and ToolButton.
  function menuFocusables(list) {
    return list ? Array.prototype.slice.call(list.querySelectorAll(":scope > li[data-mi]:not([aria-disabled='true'])")) : [];
  }

  function MenuList(props) {
    var items = props.items || [];
    var list = useRef(null);
    var subState = useState(-1);
    var openSub = subState[0];
    var hover = useRef(null);
    var reserve = items.some(function (it) { return it.checkable || it.icon || it.leadingVisual; });

    useEffect(function () {
      if (props.autoFocus && list.current) {
        var f = menuFocusables(list.current);
        var target = props.autoFocus === "last" ? f[f.length - 1] : f[0];
        if (target) target.focus();
      }
    }, []);
    useEffect(function () { return function () { clearTimeout(hover.current); }; }, []);

    // An open submenu joins its parent as one outline: the submenu sits flush on the parent's right
    // edge, the shared edge is erased, and concave fillets round the inside corners.
    var subRef = useRef(null);
    var geoState = useState(null);
    var geo = geoState[0];
    useLayoutEffect(function () {
      var ul = list.current;
      var host = ul && ul.parentElement;
      var sub = subRef.current;
      if (openSub < 0 || !sub || !host) { geoState[1](null); return undefined; }
      var li = ul.querySelector(":scope > li[data-mi='" + openSub + "']");
      if (!li) return undefined;
      var r = parseFloat(getComputedStyle(host).getPropertyValue("--borderRadius-medium")) || 10;
      var cw = host.clientWidth;
      var PB = host.clientHeight + 1;
      // Align the submenu's first row with the opening row: its border and list padding sit above it.
      var top = li.offsetTop - ul.scrollTop - 9;
      if (top < r - 1) top = -1;
      sub.style.minHeight = "";
      var SB = top + sub.offsetHeight;
      var minH = null, bottom;
      if (SB <= PB - r) bottom = "sub";
      else if (SB >= PB + r) bottom = "parent";
      else if (SB <= PB) { minH = PB - top; bottom = "flush"; }
      else { minH = PB + r - top; bottom = "parent"; }
      if (minH != null) SB = top + minH;
      host.classList.add("pm-qmenu-joined");
      if (top === -1) host.style.borderTopRightRadius = "0";
      if (bottom !== "sub") host.style.borderBottomRightRadius = "0";
      geoState[1]({ top: top, cw: cw, PB: PB, SB: SB, minH: minH, bottom: bottom, r: r });
      return function () {
        host.classList.remove("pm-qmenu-joined");
        host.style.borderTopRightRadius = "";
        host.style.borderBottomRightRadius = "";
      };
    }, [openSub]);

    function activate(it, i) {
      if (it.disabled) return;
      if (it.items) { subState[1](i); return; }
      if (it.onSelect) it.onSelect(it);
      if (props.onSelect) props.onSelect(it, i);
    }
    function move(from, dir) {
      var f = menuFocusables(list.current);
      if (!f.length) return;
      var idx = f.indexOf(from);
      var next = dir === "first" ? f[0] : dir === "last" ? f[f.length - 1] : f[(idx + dir + f.length) % f.length];
      next.focus();
    }
    function onKeyDown(e, it, i) {
      var k = e.key;
      if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); e.stopPropagation(); move(e.currentTarget, k === "ArrowDown" ? 1 : -1); }
      else if (k === "Home" || k === "End") { e.preventDefault(); e.stopPropagation(); move(e.currentTarget, k === "Home" ? "first" : "last"); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); e.stopPropagation(); activate(it, i); }
      else if (k === "ArrowRight") {
        e.preventDefault(); e.stopPropagation();
        if (it.items && !it.disabled) subState[1](i);
        else if (props.onNavigate) props.onNavigate(1);
      } else if (k === "ArrowLeft") {
        e.preventDefault(); e.stopPropagation();
        if (props.onBack) props.onBack();
        else if (props.onNavigate) props.onNavigate(-1);
      } else if (k === "Escape") {
        e.preventDefault(); e.stopPropagation();
        if (props.onBack) props.onBack(); else if (props.onClose) props.onClose("escape");
      } else if (k === "Tab") {
        if (props.onClose) props.onClose("tab");
      }
    }

    var ul = h("ul", { ref: list, role: "menu", "aria-label": props["aria-label"], className: "pm-alist pm-qmenu-list" },
      items.map(function (it, i) {
        if (it.divider || it.separator) return h("li", { key: i, role: "separator", className: "pm-alist-divider" });
        if (it.group) return h("li", { key: i, role: "presentation", className: "pm-alist-group" }, it.group);
        var role = it.checkable ? (it.radio ? "menuitemradio" : "menuitemcheckbox") : "menuitem";
        var lead = it.icon || it.leadingVisual;
        return h("li", {
          key: i,
          "data-mi": i,
          role: role,
          tabIndex: -1,
          "aria-checked": it.checkable ? (it.checked ? "true" : "false") : undefined,
          "aria-disabled": it.disabled ? "true" : undefined,
          "aria-haspopup": it.items ? "menu" : undefined,
          "aria-expanded": it.items ? (openSub === i ? "true" : "false") : undefined,
          className: cx("pm-alist-item pm-qmenu-item", it.variant === "danger" && "pm-alist-danger", openSub === i && "pm-qmenu-item-open"),
          onClick: function (e) { e.stopPropagation(); activate(it, i); },
          onKeyDown: function (e) { onKeyDown(e, it, i); },
          onMouseEnter: function (e) {
            if (!it.disabled) e.currentTarget.focus();
            clearTimeout(hover.current);
            hover.current = setTimeout(function () { subState[1](it.items && !it.disabled ? i : -1); }, it.items ? 120 : 200);
          }
        },
          reserve ? h("span", { className: cx("pm-alist-leading", it.checkable && "pm-alist-check") },
            it.checkable ? (it.checked ? h(Icon, { name: it.radio ? "dot-fill" : "check" }) : null) : visual(lead)) : null,
          h("span", { className: "pm-alist-content" }, it.label, it.description ? h("span", { className: "pm-alist-desc" }, it.description) : null),
          it.shortcut ? h("span", { className: "pm-alist-trailing pm-qmenu-shortcut" }, h(Keys, { value: it.shortcut })) : null,
          it.items ? h("span", { className: "pm-alist-trailing" }, h(Icon, { name: "chevron-right" })) : (it.trailingVisual ? h("span", { className: "pm-alist-trailing" }, visual(it.trailingVisual)) : null)
        );
      })
    );
    var subItem = openSub >= 0 ? items[openSub] : null;
    if (!subItem || !subItem.items) return ul;
    var pieces = [];
    if (geo) {
      pieces.push(h("span", { key: "bridge", className: "pm-qmenu-bridge", "aria-hidden": "true", style: { left: geo.cw, top: geo.top + 1, height: Math.max(0, Math.min(geo.PB, geo.SB) - 1 - (geo.top + 1)) } }));
      if (geo.top !== -1) pieces.push(h("span", { key: "ft", className: "pm-fillet pm-fillet-tr", "aria-hidden": "true", style: { left: geo.cw, top: geo.top + 1 - geo.r } }));
      if (geo.bottom === "sub") pieces.push(h("span", { key: "fb", className: "pm-fillet pm-fillet-br", "aria-hidden": "true", style: { left: geo.cw, top: geo.SB - 1 } }));
      if (geo.bottom === "parent") pieces.push(h("span", { key: "fp", className: "pm-fillet pm-fillet-bl", "aria-hidden": "true", style: { left: geo.cw + 1 - geo.r, top: geo.PB - 1 } }));
    }
    var subStyle = geo
      ? { top: geo.top, minHeight: geo.minH != null ? geo.minH : undefined, borderTopLeftRadius: 0, borderBottomLeftRadius: geo.bottom === "parent" ? undefined : 0 }
      : { visibility: "hidden" };
    return h(React.Fragment, null,
      ul,
      h("div", { ref: subRef, className: "pm-overlay pm-qmenu pm-qmenu-sub", style: subStyle, onClick: function (e) { e.stopPropagation(); } },
        h(MenuList, {
          key: openSub,
          items: subItem.items,
          autoFocus: true,
          "aria-label": typeof subItem.label === "string" ? subItem.label : undefined,
          onSelect: function (sub, si) { if (props.onSelect) props.onSelect(sub, si); },
          onBack: function () {
            var at = openSub;
            subState[1](-1);
            var me = list.current && list.current.querySelector(":scope > li[data-mi='" + at + "']");
            if (me) me.focus();
          },
          onClose: props.onClose
        })),
      pieces);
  }

  function Menu(props) {
    var root = useRef(null);
    useDismiss(root, !props.inline && !!props.onClose, function (why) { if (props.onClose) props.onClose(why); });
    var style = props.inline ? undefined : (props.x != null ? { position: "fixed", left: props.x, top: props.y, zIndex: 200 } : undefined);
    return h("div", { ref: root, className: cx("pm-overlay pm-qmenu", props.inline && "pm-qmenu-inline", props.className), style: Object.assign({}, style, props.style) },
      h(MenuList, {
        items: props.items,
        autoFocus: props.autoFocus !== false && !props.inline,
        "aria-label": props["aria-label"],
        onSelect: function (it, i) {
          if (props.onSelect) props.onSelect(it, i);
          if (props.onClose && props.closeOnSelect !== false) props.onClose("select");
        },
        onClose: props.onClose
      })
    );
  }

  // QToolButton.
  function ToolButton(props) {
    var style = props.buttonStyle || (props.icon ? "iconOnly" : "textOnly");
    var checkable = !!props.checkable;
    var c = useControlled(props.checked, !!props.defaultChecked, props.onToggle);
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var root = useRef(null);
    var hold = useRef(null);
    var mode = props.popupMode || "menuButton";
    var hasMenu = !!(props.menu && props.menu.length);
    var size = props.size || "medium";
    useDismiss(root, open, function () { openState[1](false); });

    function trigger() {
      if (checkable) c[1](!c[0]);
      if (props.onClick) props.onClick();
    }
    var label = props.label;
    var mainEvents = {};
    if (hasMenu && mode === "instant") {
      mainEvents.onClick = function () { openState[1](!open); };
    } else if (hasMenu && mode === "delayed") {
      mainEvents.onPointerDown = function () {
        hold.current = setTimeout(function () { hold.current = "opened"; openState[1](true); }, 600);
      };
      mainEvents.onPointerUp = function () { if (hold.current !== "opened") { clearTimeout(hold.current); hold.current = null; } };
      mainEvents.onClick = function () {
        if (hold.current === "opened") { hold.current = null; return; }
        trigger();
      };
      mainEvents.onKeyDown = function (e) { if (e.key === "ArrowDown") { e.preventDefault(); openState[1](true); } };
    } else {
      mainEvents.onClick = trigger;
    }
    var main = h("button", Object.assign({
      type: "button",
      className: cx(
        "pm-tbtn",
        "pm-tbtn-" + style,
        props.autoRaise === false && "pm-tbtn-raised",
        size !== "medium" && "pm-tbtn-" + size,
        checkable && c[0] && "pm-tbtn-checked",
        hasMenu && mode === "menuButton" && "pm-tbtn-split-main",
        open && "pm-tbtn-open"
      ),
      "aria-pressed": checkable ? (c[0] ? "true" : "false") : undefined,
      "aria-haspopup": hasMenu && mode !== "menuButton" ? "menu" : undefined,
      "aria-expanded": hasMenu && mode !== "menuButton" ? (open ? "true" : "false") : undefined,
      "aria-label": style === "iconOnly" ? (props["aria-label"] || label) : props["aria-label"],
      title: props.toolTip,
      disabled: props.disabled
    }, mainEvents),
      props.arrow ? h(Icon, { name: "triangle-" + props.arrow }) : (style !== "textOnly" ? visual(props.icon, style === "textUnderIcon" ? 24 : 16) : null),
      style !== "iconOnly" ? h("span", { className: "pm-tbtn-text" }, label) : null,
      hasMenu && mode !== "menuButton" ? h("span", { className: "pm-tbtn-indicator", "aria-hidden": "true" }, h(Icon, { name: "triangle-down", size: 12 })) : null
    );
    return h("span", { ref: root, className: cx("pm-tbtn-root", hasMenu && mode === "menuButton" && "pm-tbtn-split", props.className) },
      main,
      hasMenu && mode === "menuButton" ? h("button", {
        type: "button",
        className: cx("pm-tbtn pm-tbtn-arrow", props.autoRaise === false && "pm-tbtn-raised", size !== "medium" && "pm-tbtn-" + size, open && "pm-tbtn-open"),
        "aria-label": (typeof label === "string" ? label + " " : "") + "options",
        "aria-haspopup": "menu",
        "aria-expanded": open ? "true" : "false",
        disabled: props.disabled,
        onClick: function () { openState[1](!open); }
      }, h(Icon, { name: "triangle-down", size: 12 })) : null,
      open ? h("div", { className: "pm-overlay pm-qmenu pm-tbtn-menu" },
        h(MenuList, {
          items: props.menu,
          autoFocus: !props.defaultOpen,
          onSelect: function (it, i) {
            if (props.onMenuSelect) props.onMenuSelect(it, i);
            openState[1](false);
          },
          onClose: function () { openState[1](false); }
        })) : null
    );
  }

  // QCommandLinkButton.
  function CommandLinkButton(props) {
    var rest = omit(props, ["title", "description", "icon", "className", "children"]);
    return h("button", Object.assign({ type: "button", className: cx("pm-cmdlink", props.className) }, rest),
      h("span", { className: "pm-cmdlink-icon" }, visual(props.icon || "arrow-right")),
      h("span", { className: "pm-cmdlink-text" },
        h("span", { className: "pm-cmdlink-title" }, props.title || props.children),
        props.description ? h("span", { className: "pm-cmdlink-desc" }, props.description) : null
      )
    );
  }

  // QDialogButtonBox standard buttons, in Qt's names, with Purrimer's sentence-case labels.
  var STANDARD_BUTTONS = {
    ok: ["OK", "accept"], open: ["Open", "accept"], save: ["Save", "accept"], saveAll: ["Save all", "accept"],
    retry: ["Retry", "accept"], ignore: ["Ignore", "accept"], cancel: ["Cancel", "reject"], close: ["Close", "reject"],
    abort: ["Abort", "reject"], discard: ["Discard", "destructive"], apply: ["Apply", "apply"], reset: ["Reset", "reset"],
    restoreDefaults: ["Restore defaults", "reset"], help: ["Help", "help"], yes: ["Yes", "yes"], yesToAll: ["Yes to all", "yes"],
    no: ["No", "no"], noToAll: ["No to all", "no"]
  };
  // Left group, then the right group in reading order; the accepting button lands last.
  var ROLE_ORDER = { help: 0, reset: 1, destructive: 2, no: 3, reject: 4, apply: 5, action: 6, yes: 7, accept: 8 };

  function normalizeButton(b, i) {
    if (typeof b === "string") {
      var std = STANDARD_BUTTONS[b] || [b, "action"];
      return { key: b, name: b, label: std[0], role: std[1] };
    }
    return Object.assign({ key: b.name || b.label || i, name: b.name || b.label, role: b.role || "action" }, b);
  }

  function DialogButtonBox(props) {
    var buttons = (props.buttons || ["ok", "cancel"]).map(normalizeButton);
    var primary = props.defaultButton;
    if (primary === undefined) {
      var firstAccept = buttons.filter(function (b) { return b.role === "accept" || b.role === "yes"; })[0];
      primary = firstAccept ? firstAccept.name : null;
    }
    var sorted = buttons.slice().sort(function (a, b) { return ROLE_ORDER[a.role] - ROLE_ORDER[b.role]; });
    function render(b) {
      var variant = b.variant || (b.name === primary ? "primary" : b.role === "destructive" ? "danger" : "default");
      return h(Button, {
        key: b.key,
        variant: variant,
        size: props.size,
        disabled: b.disabled,
        type: b.name === primary && props.submit ? "submit" : "button",
        onClick: function () {
          if (b.onClick) b.onClick();
          if (props.onClicked) props.onClicked(b.name, b.role);
          if ((b.role === "accept" || b.role === "yes") && props.onAccepted) props.onAccepted(b.name);
          if ((b.role === "reject" || b.role === "no") && props.onRejected) props.onRejected(b.name);
        }
      }, b.label);
    }
    var left = sorted.filter(function (b) { return b.role === "help" || b.role === "reset"; });
    var right = sorted.filter(function (b) { return b.role !== "help" && b.role !== "reset"; });
    return h("div", {
      role: "group",
      "aria-label": props["aria-label"],
      className: cx("pm-dbb", props.orientation === "vertical" && "pm-dbb-vertical", props.centerButtons && "pm-dbb-center", props.className)
    },
      left.length ? h("div", { className: "pm-dbb-group" }, left.map(render)) : null,
      h("div", { className: "pm-dbb-group pm-dbb-main" }, right.map(render))
    );
  }

  // QSpinBox and QDoubleSpinBox.
  function SpinBox(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var min = num(props.min, 0);
    var max = num(props.max, 99);
    var step = num(props.step, 1);
    var dec = num(props.decimals, 0);
    var c = useControlled(props.value, num(props.defaultValue, min), props.onChange);
    var value = c[0];
    var draft = useState(null);
    var prefix = props.prefix || "";
    var suffix = props.suffix || "";

    function fixed(v) { return dec > 0 ? Number(v).toFixed(dec) : String(Math.round(v)); }
    function norm(v) {
      if (isNaN(v)) return value;
      if (props.wrapping) {
        if (v > max) v = min + (v - max - step);
        else if (v < min) v = max - (min - v - step);
      }
      var f = Math.pow(10, dec);
      return clamp(Math.round(v * f) / f, min, max);
    }
    function commit(v) {
      draft[1](null);
      var n = norm(v);
      if (n !== value) c[1](n);
    }
    function parse(t) {
      var s = String(t).trim();
      if (prefix && s.indexOf(prefix) === 0) s = s.slice(prefix.length);
      if (suffix && s.slice(-suffix.length) === suffix) s = s.slice(0, -suffix.length);
      return parseFloat(s.replace(",", "."));
    }
    function stepBy(n) {
      var from = draft[0] != null ? parse(draft[0]) : value;
      var next = norm(from + n * step);
      if (next !== value) Sound.step(next, min, max, step, { seen: next !== min && next !== max });
      commit(from + n * step);
    }
    var up = useRepeat(function () { stepBy(1); });
    var down = useRepeat(function () { stepBy(-1); });
    var text = draft[0] != null ? draft[0] : (props.specialValueText && value === min ? props.specialValueText : prefix + fixed(value) + suffix);
    var size = props.size || "medium";
    var locked = props.disabled || props.readOnly;

    var control = h("div", { className: cx("pm-spin", size !== "medium" && "pm-spin-" + size) },
      h("input", Object.assign({
        id: id,
        type: "text",
        inputMode: dec > 0 ? "decimal" : "numeric",
        role: "spinbutton",
        autoComplete: "off",
        className: cx("pm-input pm-spin-input", size === "small" && "pm-input-sm", size === "large" && "pm-input-lg"),
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-valuenow": value,
        "aria-valuetext": text,
        "aria-invalid": props["aria-invalid"],
        "aria-describedby": props.caption ? id + "-caption" : undefined,
        "aria-label": props.label ? undefined : props["aria-label"],
        name: props.name,
        value: text,
        disabled: props.disabled,
        readOnly: props.readOnly,
        onChange: function (e) { draft[1](e.target.value); },
        onBlur: function () { if (draft[0] != null) commit(parse(draft[0])); },
        onKeyDown: function (e) {
          if (locked) return;
          var k = e.key;
          if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); stepBy(k === "ArrowUp" ? 1 : -1); }
          else if (k === "PageUp" || k === "PageDown") { e.preventDefault(); stepBy(k === "PageUp" ? 10 : -10); }
          else if (k === "Enter" && draft[0] != null) commit(parse(draft[0]));
          else if (k === "Escape" && draft[0] != null) draft[1](null);
        }
      })),
      h("span", { className: "pm-spin-buttons", "aria-hidden": "true" },
        h("button", Object.assign({ type: "button", tabIndex: -1, className: "pm-spin-btn", disabled: locked || (!props.wrapping && value >= max) }, up), h(Icon, { name: "chevron-up", size: 12 })),
        h("button", Object.assign({ type: "button", tabIndex: -1, className: "pm-spin-btn", disabled: locked || (!props.wrapping && value <= min) }, down), h(Icon, { name: "chevron-down", size: 12 }))
      )
    );
    return Field(props, id, control, true);
  }

  // Shared keyboard stepping for QAbstractSlider subclasses.
  function sliderKeys(e, value, o) {
    var k = e.key;
    var next = null;
    if (k === "ArrowUp" || k === "ArrowRight") next = value + o.step;
    else if (k === "ArrowDown" || k === "ArrowLeft") next = value - o.step;
    else if (k === "PageUp") next = value + o.page;
    else if (k === "PageDown") next = value - o.page;
    else if (k === "Home") next = o.min;
    else if (k === "End") next = o.max;
    if (next == null) return null;
    e.preventDefault();
    return next;
  }

  function roundTo(v, min, step) {
    var n = Math.round((v - min) / step) * step + min;
    var d = (String(step).split(".")[1] || "").length;
    return Number(n.toFixed(d));
  }

  // QSlider.
  function Slider(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var min = num(props.min, 0);
    var max = num(props.max, 99);
    var step = num(props.step, 1);
    var page = num(props.pageStep, Math.max(step, Math.round((max - min) / 10)));
    var vertical = props.orientation === "vertical";
    var c = useControlled(props.value, num(props.defaultValue, min), props.onChange);
    var value = c[0];
    var track = useRef(null);
    var drag = useState(false);
    var ticks = props.tickPosition && props.tickPosition !== "none";
    var interval = num(props.tickInterval, page);

    function set(v) {
      var n = clamp(roundTo(v, min, step), min, max);
      if (n === value) return;
      // Past 20 steps only the ends sound, the same limit the touch Slider ticks by.
      if (n === min || n === max || (max - min) / step <= 20) Sound.step(n, min, max, step);
      c[1](n);
    }
    function fromPointer(e) {
      var r = track.current.getBoundingClientRect();
      var f = vertical ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      return min + clamp(f, 0, 1) * (max - min);
    }
    var pct = max > min ? (value - min) / (max - min) * 100 : 0;
    var marks = [];
    if (ticks && interval > 0) {
      for (var t = min; t <= max + 1e-9; t += interval) marks.push((t - min) / (max - min) * 100);
    }
    function tickRow(side) {
      if (!ticks) return null;
      if (props.tickPosition !== "both" && props.tickPosition !== side) return null;
      return h("div", { className: "pm-slider-ticks pm-slider-ticks-" + side, "aria-hidden": "true" },
        marks.map(function (m, i) { return h("span", { key: i, className: "pm-slider-tick", style: vertical ? { bottom: m + "%" } : { left: m + "%" } }); }));
    }
    var control = h("div", {
      className: cx("pm-slider", vertical && "pm-slider-vertical", drag[0] && "pm-slider-dragging", props.disabled && "pm-slider-disabled"),
      style: vertical ? { height: props.length || 160 } : (props.length ? { width: props.length } : undefined),
      onPointerDown: function (e) {
        if (props.disabled || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag[1](true);
        set(fromPointer(e));
        var thumb = e.currentTarget.querySelector(".pm-slider-thumb");
        if (thumb) thumb.focus();
      },
      onPointerMove: function (e) { if (drag[0]) set(fromPointer(e)); },
      onPointerUp: function () {
        if (!drag[0]) return;
        drag[1](false);
        if (props.onRelease) props.onRelease(value);
      }
    },
      tickRow(vertical ? "left" : "above"),
      h("div", { className: "pm-slider-track", ref: track },
        h("div", { className: "pm-slider-fill", style: vertical ? { height: pct + "%" } : { width: pct + "%" } }),
        h("div", Object.assign({
          className: "pm-slider-thumb",
          role: "slider",
          tabIndex: props.disabled ? -1 : 0,
          "aria-valuemin": min,
          "aria-valuemax": max,
          "aria-valuenow": value,
          "aria-valuetext": props.valueText ? props.valueText(value) : undefined,
          "aria-orientation": vertical ? "vertical" : "horizontal",
          "aria-disabled": props.disabled ? "true" : undefined,
          style: vertical ? { bottom: pct + "%" } : { left: pct + "%" },
          onKeyDown: function (e) {
            if (props.disabled) return;
            var n = sliderKeys(e, value, { step: step, page: page, min: min, max: max });
            if (n != null) set(n);
          }
        }, labelling(props, id)))
      ),
      tickRow(vertical ? "right" : "below")
    );
    return Field(props, id, control, false);
  }

  function polar(cx0, cy0, r, deg) {
    var rad = deg * Math.PI / 180;
    return [cx0 + r * Math.sin(rad), cy0 - r * Math.cos(rad)];
  }
  function arc(cx0, cy0, r, a0, a1) {
    if (a1 - a0 >= 359.99) a1 = a0 + 359.99;
    var p0 = polar(cx0, cy0, r, a0), p1 = polar(cx0, cy0, r, a1);
    return "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + "A" + r + " " + r + " 0 " + (a1 - a0 > 180 ? 1 : 0) + " 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2);
  }

  // QDial.
  function Dial(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var min = num(props.min, 0);
    var max = num(props.max, 99);
    var step = num(props.step, 1);
    var page = num(props.pageStep, Math.max(step, Math.round((max - min) / 10)));
    var size = props.size || 64;
    var wrap = !!props.wrapping;
    var span = wrap ? 360 : 300;
    var start = wrap ? 0 : -150;
    var c = useControlled(props.value, num(props.defaultValue, min), props.onChange);
    var value = c[0];
    var drag = useRef(false);
    function set(v) {
      var n = clamp(roundTo(v, min, step), min, max);
      if (n !== value) c[1](n);
    }
    function fromPointer(e, el) {
      var r = el.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      if (!wrap) {
        if (deg < -150 || deg > 150) return deg < 0 ? (value - min < (max - min) / 2 ? min : max) : (value - min > (max - min) / 2 ? max : min);
        return min + (deg + 150) / 300 * (max - min);
      }
      return min + ((deg + 360) % 360) / 360 * (max - min);
    }
    var f = max > min ? (value - min) / (max - min) : 0;
    var angle = start + f * span;
    var mid = size / 2;
    var r = mid - 6;
    var notches = [];
    if (props.notchesVisible) {
      var ntarget = num(props.notchTarget, 3.7);
      var count = Math.max(2, Math.min(60, Math.round((2 * Math.PI * r * span / 360) / (ntarget * 4))));
      for (var i = 0; i <= count; i++) {
        if (wrap && i === count) break;
        var a = start + span * i / count;
        var p0 = polar(mid, mid, r + 3, a), p1 = polar(mid, mid, r + 6, a);
        notches.push(h("line", { key: i, x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], className: "pm-dial-notch" }));
      }
    }
    var knob = polar(mid, mid, r - 9, angle);
    var control = h("div", Object.assign({
      className: cx("pm-dial", props.disabled && "pm-dial-disabled"),
      role: "slider",
      tabIndex: props.disabled ? -1 : 0,
      "aria-valuemin": min,
      "aria-valuemax": max,
      "aria-valuenow": value,
      "aria-disabled": props.disabled ? "true" : undefined,
      style: { width: size, height: size },
      onKeyDown: function (e) {
        if (props.disabled) return;
        var n = sliderKeys(e, value, { step: step, page: page, min: min, max: max });
        if (n != null) set(wrap ? (n > max ? min : n < min ? max : n) : n);
      },
      onPointerDown: function (e) {
        if (props.disabled || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = true;
        set(fromPointer(e, e.currentTarget));
      },
      onPointerMove: function (e) { if (drag.current) set(fromPointer(e, e.currentTarget)); },
      onPointerUp: function () { drag.current = false; }
    }, labelling(props, id)),
      h("svg", { width: size, height: size, viewBox: "0 0 " + size + " " + size, "aria-hidden": "true", focusable: "false" },
        notches,
        h("circle", { cx: mid, cy: mid, r: r - 3, className: "pm-dial-face" }),
        h("path", { d: arc(mid, mid, r, start, start + span), className: "pm-dial-track" }),
        f > 0 ? h("path", { d: arc(mid, mid, r, start, angle), className: "pm-dial-value" }) : null,
        h("circle", { cx: knob[0], cy: knob[1], r: Math.max(3, size / 18), className: "pm-dial-knob" })
      )
    );
    return Field(props, id, control, false);
  }

  // QScrollBar.
  function ScrollBar(props) {
    var min = num(props.min, 0);
    var max = num(props.max, 99);
    var step = num(props.step, 1);
    var page = num(props.pageStep, 10);
    var horizontal = props.orientation === "horizontal";
    var length = props.length || 160;
    var c = useControlled(props.value, num(props.defaultValue, min), props.onChange);
    var value = c[0];
    var track = useRef(null);
    var drag = useRef(null);
    var showArrows = props.arrows !== false;
    function set(v) {
      var n = clamp(Math.round(v), min, max);
      if (n !== value) c[1](n);
    }
    var range = max - min;
    var size = range + page > 0 ? page / (range + page) : 1;
    var pos = range > 0 ? (value - min) / range : 0;
    var thumbPct = Math.max(size * 100, 8);
    var offsetPct = pos * (100 - thumbPct);
    var back = useRepeat(function () { set(valueRef.current - step); });
    var fwd = useRepeat(function () { set(valueRef.current + step); });
    var valueRef = useRef(value);
    valueRef.current = value;

    return h("div", {
      className: cx("pm-scrollbar", horizontal ? "pm-scrollbar-h" : "pm-scrollbar-v", props.className),
      role: "scrollbar",
      tabIndex: props.disabled ? -1 : 0,
      "aria-orientation": horizontal ? "horizontal" : "vertical",
      "aria-valuemin": min,
      "aria-valuemax": max,
      "aria-valuenow": value,
      "aria-controls": props["aria-controls"],
      "aria-label": props["aria-label"],
      style: horizontal ? { width: length } : { height: length },
      onKeyDown: function (e) {
        var n = sliderKeys(e, value, { step: step, page: page, min: min, max: max });
        if (n != null) set(horizontal ? n : (e.key === "ArrowUp" ? value - step : e.key === "ArrowDown" ? value + step : e.key === "PageUp" ? value - page : e.key === "PageDown" ? value + page : n));
      }
    },
      showArrows ? h("button", Object.assign({ type: "button", tabIndex: -1, "aria-hidden": "true", className: "pm-scrollbar-arrow" }, back), h(Icon, { name: horizontal ? "triangle-left" : "triangle-up", size: 12 })) : null,
      h("div", {
        ref: track,
        className: "pm-scrollbar-track",
        onPointerDown: function (e) {
          if (e.target !== e.currentTarget || e.button !== 0) return;
          var r = track.current.getBoundingClientRect();
          var at = horizontal ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
          set(value + (at * 100 < offsetPct ? -page : page));
        }
      },
        h("div", {
          className: "pm-scrollbar-thumb",
          style: horizontal ? { left: offsetPct + "%", width: thumbPct + "%" } : { top: offsetPct + "%", height: thumbPct + "%" },
          onPointerDown: function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { at: horizontal ? e.clientX : e.clientY, from: value };
          },
          onPointerMove: function (e) {
            if (!drag.current) return;
            var r = track.current.getBoundingClientRect();
            var px = (horizontal ? r.width : r.height) * (1 - thumbPct / 100);
            var d = (horizontal ? e.clientX : e.clientY) - drag.current.at;
            set(drag.current.from + (px > 0 ? d / px * range : 0));
          },
          onPointerUp: function () { drag.current = null; }
        })
      ),
      showArrows ? h("button", Object.assign({ type: "button", tabIndex: -1, "aria-hidden": "true", className: "pm-scrollbar-arrow" }, fwd), h(Icon, { name: horizontal ? "triangle-right" : "triangle-down", size: 12 })) : null
    );
  }

  var KEY_NAMES = { " ": "Space", ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right", Escape: "Esc", Delete: "Del", Insert: "Ins", PageUp: "PgUp", PageDown: "PgDown" };
  var MODIFIERS = ["Control", "Shift", "Alt", "Meta", "AltGraph", "CapsLock", "OS", "Fn"];

  function chordFor(e) {
    if (MODIFIERS.indexOf(e.key) !== -1) return null;
    var parts = [];
    if (e.ctrlKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");
    if (e.metaKey) parts.push("Meta");
    var k = KEY_NAMES[e.key] || (e.key.length === 1 ? e.key.toUpperCase() : e.key);
    parts.push(k);
    return parts.join("+");
  }

  // QKeySequenceEdit. Records up to maxKeys chords and finishes after a second without input.
  function KeySequenceEdit(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var maxKeys = num(props.maxKeys, 4);
    var c = useControlled(props.value, props.defaultValue || "", props.onChange);
    var rec = useState(null);
    var timer = useRef(null);
    var recording = rec[0] != null;
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    function finish(chords) {
      clearTimeout(timer.current);
      rec[1](null);
      var v = chords.join(", ");
      if (v !== c[0]) c[1](v);
      if (props.onEditingFinished) props.onEditingFinished(v);
    }
    function onKeyDown(e) {
      if (props.disabled) return;
      if (e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (recording) finish(rec[0]);
        return;
      }
      var chord = chordFor(e);
      e.preventDefault();
      if (!chord) return;
      var chords = (rec[0] || []).concat([chord]);
      if (chords.length >= maxKeys) { finish(chords); return; }
      rec[1](chords);
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { finish(chords); }, 1000);
    }
    var shown = recording ? rec[0].join(", ") : c[0];
    var control = h("div", { className: cx("pm-kse", recording && "pm-kse-recording", props.disabled && "pm-kse-disabled") },
      h("div", Object.assign({
        className: "pm-input pm-kse-input",
        role: "textbox",
        "aria-readonly": "true",
        tabIndex: props.disabled ? -1 : 0,
        "aria-disabled": props.disabled ? "true" : undefined,
        onKeyDown: onKeyDown,
        onFocus: function () { if (!props.disabled) rec[1](null); },
        onBlur: function () { if (recording) finish(rec[0]); }
      }, labelling(props, id)),
        shown ? h(Keys, { value: shown }) : h("span", { className: "pm-kse-placeholder" }, recording ? "Press a shortcut" : (props.placeholder || "Press a shortcut")),
        recording ? h("span", { className: "pm-kse-dot", "aria-hidden": "true" }) : null
      ),
      props.clearButton !== false && c[0] && !props.disabled ? h(IconButton, { icon: "x", size: "small", variant: "invisible", "aria-label": "Clear shortcut", className: "pm-kse-clear", onClick: function () { c[1](""); } }) : null
    );
    return Field(props, id, control, false);
  }

  // QComboBox with setEditable(true) and its QCompleter.
  function ComboBox(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var options = (props.options || []).map(function (o) { return typeof o === "string" ? { value: o, label: o } : { value: String(o.value), label: o.label != null ? String(o.label) : String(o.value), disabled: !!o.disabled }; });
    var c = useControlled(props.value, props.defaultValue != null ? props.defaultValue : "", props.onChange);
    var textState = useState(null);
    var text = textState[0] != null ? textState[0] : c[0];
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var allState = useState(!!props.defaultOpen && !props.defaultValue);
    var activeState = useState(-1);
    var active = activeState[0];
    var root = useRef(null);
    var input = useRef(null);
    var list = useRef(null);
    var mode = props.filterMode || "startsWith";
    var q = String(text).toLowerCase();
    var shown = allState[0] || !q ? options : options.filter(function (o) {
      var l = o.label.toLowerCase();
      return mode === "contains" ? l.indexOf(q) !== -1 : l.indexOf(q) === 0;
    });
    function close() { openState[1](false); allState[1](false); activeState[1](-1); }
    function commit(v) {
      textState[1](null);
      if (v !== c[0]) c[1](v);
      close();
    }
    function onText(v) {
      textState[1](v);
      allState[1](false);
      openState[1](true);
      activeState[1](-1);
      if (props.onInputChange) props.onInputChange(v);
    }
    function pick(o) {
      if (!o || o.disabled) return;
      if (o.value !== c[0]) Sound.play("check", { seen: true });
      commit(o.value);
      if (input.current) input.current.focus();
    }
    function step(dir) {
      if (!shown.length) return;
      var i = active;
      for (var n = 0; n < shown.length; n++) {
        i = (i + dir + shown.length) % shown.length;
        if (!shown[i].disabled) { activeState[1](i); return; }
      }
    }
    useDismiss(root, open, function (why) {
      if (why === "outside") { if (textState[0] != null) commit(props.allowCustom === false ? c[0] : textState[0]); else close(); }
      else close();
    });
    useEffect(function () {
      if (!open || active < 0 || !list.current) return;
      var el = list.current.querySelector('[data-i="' + active + '"]');
      // Scroll the listbox only; scrollIntoView would also scroll the page.
      if (el) {
        var lb = list.current, top = el.offsetTop, bottom = top + el.offsetHeight;
        if (top < lb.scrollTop) lb.scrollTop = top;
        else if (bottom > lb.scrollTop + lb.clientHeight) lb.scrollTop = bottom - lb.clientHeight;
      }
    }, [open, active]);

    function highlight(label) {
      if (!q || allState[0]) return label;
      var at = label.toLowerCase().indexOf(q);
      if (at < 0) return label;
      return [label.slice(0, at), h("span", { key: "m", className: "pm-combo-match" }, label.slice(at, at + q.length)), label.slice(at + q.length)];
    }
    var listId = id + "-list";
    var control = h("div", { ref: root, className: cx("pm-select-wrap pm-combo", open && shown.length && "pm-select-open") },
      h("input", {
        ref: input,
        id: id,
        type: "text",
        className: "pm-select pm-combo-input",
        role: "combobox",
        autoComplete: "off",
        "aria-autocomplete": "list",
        "aria-expanded": open && shown.length ? "true" : "false",
        "aria-controls": listId,
        "aria-activedescendant": open && active >= 0 ? id + "-opt-" + active : undefined,
        "aria-describedby": props.caption ? id + "-caption" : undefined,
        "aria-label": props.label ? undefined : props["aria-label"],
        placeholder: props.placeholder,
        name: props.name,
        disabled: props.disabled,
        value: text,
        onChange: function (e) { onText(e.target.value); },
        onKeyDown: function (e) {
          var k = e.key;
          if (k === "ArrowDown" || k === "ArrowUp") {
            e.preventDefault();
            if (!open) { openState[1](true); allState[1](textState[0] == null); }
            step(k === "ArrowDown" ? 1 : -1);
          } else if (k === "Enter") {
            if (open && active >= 0) { e.preventDefault(); pick(shown[active]); }
            else commit(props.allowCustom === false ? (shown[0] ? shown[0].value : c[0]) : text);
          } else if (k === "Escape") {
            if (open) { e.preventDefault(); close(); }
            else if (textState[0] != null) textState[1](null);
          } else if (k === "Tab" && open) {
            close();
          }
        },
        onBlur: function (e) {
          if (root.current && root.current.contains(e.relatedTarget)) return;
          if (textState[0] != null) commit(props.allowCustom === false ? c[0] : textState[0]);
          else if (open) close();
        }
      }),
      h("button", {
        type: "button",
        tabIndex: -1,
        className: "pm-combo-toggle",
        "aria-label": "Show options",
        disabled: props.disabled,
        onMouseDown: function (e) { e.preventDefault(); },
        onClick: function () {
          if (open) close();
          else { openState[1](true); allState[1](true); }
          if (input.current) input.current.focus();
        }
      }, h(Icon, { name: "chevron-down" })),
      open && shown.length ? h("ul", { ref: list, id: listId, role: "listbox", className: "pm-select-list", "aria-label": props.label || props["aria-label"] },
        shown.map(function (o, i) {
          var selected = o.value === c[0];
          return h("li", {
            key: o.value + ":" + i,
            id: id + "-opt-" + i,
            "data-i": i,
            role: "option",
            "aria-selected": selected ? "true" : "false",
            "aria-disabled": o.disabled ? "true" : undefined,
            className: cx("pm-select-option", i === active && "pm-select-option-active"),
            onMouseDown: function (e) { e.preventDefault(); },
            onMouseMove: function () { if (i !== active && !o.disabled) activeState[1](i); },
            onClick: function () { pick(o); }
          },
            h("span", { className: "pm-select-check" }, selected ? h(Icon, { name: "check" }) : null),
            h("span", { className: "pm-select-option-label" }, highlight(o.label))
          );
        })) : null
    );
    return Field(props, id, control, true);
  }

  var GENERIC_FAMILIES = ["serif", "sans-serif", "monospace", "cursive", "system-ui", "ui-monospace", "ui-sans-serif", "ui-serif"];
  var DEFAULT_FONTS = [
    { family: "Mona Sans" }, { family: "Quicksand" }, { family: "Playwrite GB S" },
    { family: "Mona Sans Mono", monospace: true }, { family: "JetBrains Mono", monospace: true },
    { family: "Arial" }, { family: "Georgia" }, { family: "Helvetica" }, { family: "Segoe UI" },
    { family: "Times New Roman" }, { family: "Verdana" }, { family: "Consolas", monospace: true },
    { family: "Courier New", monospace: true }, { family: "system-ui" }, { family: "serif" },
    { family: "sans-serif" }, { family: "monospace", monospace: true }
  ];

  function fontStack(family) {
    return GENERIC_FAMILIES.indexOf(family) !== -1 ? family : "\"" + family + "\", " + (/mono/i.test(family) ? "monospace" : "sans-serif");
  }

  // QFontComboBox: a Select whose options are drawn in their own face.
  function FontComboBox(props) {
    var fonts = (props.fonts || DEFAULT_FONTS).map(function (f) { return typeof f === "string" ? { family: f, monospace: /mono/i.test(f) } : f; });
    if (props.fontFilter === "monospace") fonts = fonts.filter(function (f) { return f.monospace; });
    if (props.fontFilter === "proportional") fonts = fonts.filter(function (f) { return !f.monospace; });
    return h(P.Select, {
      label: props.label,
      "aria-label": props["aria-label"],
      caption: props.caption,
      value: props.value,
      defaultValue: props.defaultValue != null ? props.defaultValue : (fonts[0] && fonts[0].family),
      disabled: props.disabled,
      name: props.name,
      defaultOpen: props.defaultOpen,
      className: cx("pm-fontcombo", props.className),
      onChange: function (e) { if (props.onChange) props.onChange(e.value); },
      options: fonts.map(function (f) {
        return { value: f.family, label: h("span", { style: { fontFamily: fontStack(f.family) } }, f.family) };
      })
    });
  }

  // QCalendarWidget.
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function sameDay(a, b) { return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) {
    var x = new Date(d);
    var day = x.getDate();
    x.setDate(1);
    x.setMonth(x.getMonth() + n);
    x.setDate(Math.min(day, daysIn(x.getFullYear(), x.getMonth())));
    return x;
  }
  function daysIn(y, m) { return new Date(y, m + 1, 0).getDate(); }
  function isoWeek(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y0) / 86400000 + 1) / 7);
  }
  function inRange(d, min, max) { return (!min || d >= startOfDay(min)) && (!max || d <= startOfDay(max)); }

  function CalendarWidget(props) {
    var locale = props.locale;
    var first = num(props.firstDayOfWeek, 1);
    var c = useControlled(props.selectedDate, props.defaultSelectedDate ? startOfDay(props.defaultSelectedDate) : startOfDay(new Date()), props.onChange);
    var selected = c[0] ? startOfDay(c[0]) : null;
    var focusState = useState(selected || startOfDay(new Date()));
    var focus = focusState[0];
    var grid = useRef(null);
    var moveFocus = useRef(false);
    var today = startOfDay(new Date());
    var y = focus.getFullYear(), m = focus.getMonth();
    var monthStart = new Date(y, m, 1);
    var offset = (monthStart.getDay() - first + 7) % 7;
    var gridStart = addDays(monthStart, -offset);
    var weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
    var longDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(monthStart);
    var names = [];
    for (var i = 0; i < 7; i++) names.push(weekday.format(addDays(gridStart, i)));

    useEffect(function () {
      if (props.selectedDate) focusState[1](startOfDay(props.selectedDate));
    }, [props.selectedDate ? startOfDay(props.selectedDate).getTime() : 0]);
    useEffect(function () {
      if (!moveFocus.current || !grid.current) return;
      moveFocus.current = false;
      var el = grid.current.querySelector("[data-day='" + focus.getTime() + "']");
      if (el) el.focus();
    });

    function go(d) {
      if (!inRange(d, props.min, props.max)) return;
      moveFocus.current = true;
      focusState[1](d);
    }
    function choose(d) {
      if (!inRange(d, props.min, props.max)) return;
      focusState[1](d);
      c[1](d);
      if (props.onActivated) props.onActivated(d);
    }
    function onKeyDown(e) {
      var k = e.key, d = null;
      if (k === "ArrowLeft") d = addDays(focus, -1);
      else if (k === "ArrowRight") d = addDays(focus, 1);
      else if (k === "ArrowUp") d = addDays(focus, -7);
      else if (k === "ArrowDown") d = addDays(focus, 7);
      else if (k === "PageUp") d = addMonths(focus, e.shiftKey ? -12 : -1);
      else if (k === "PageDown") d = addMonths(focus, e.shiftKey ? 12 : 1);
      else if (k === "Home") d = addDays(focus, -((focus.getDay() - first + 7) % 7));
      else if (k === "End") d = addDays(focus, 6 - ((focus.getDay() - first + 7) % 7));
      else if (k === "Enter" || k === " ") { e.preventDefault(); choose(focus); return; }
      if (d) { e.preventDefault(); go(d); }
    }
    var rows = [];
    for (var w = 0; w < 6; w++) {
      var cells = [];
      var rowStart = addDays(gridStart, w * 7);
      if (props.showWeekNumbers) cells.push(h("span", { key: "wk", role: "rowheader", className: "pm-cal-week" }, isoWeek(addDays(rowStart, (4 - first + 7) % 7))));
      for (var dI = 0; dI < 7; dI++) {
        (function (d) {
          var outside = d.getMonth() !== m;
          var disabled = !inRange(d, props.min, props.max);
          var isSel = sameDay(d, selected);
          cells.push(h("span", { key: dI, role: "gridcell", "aria-selected": isSel ? "true" : "false" },
            h("button", {
              type: "button",
              "data-day": d.getTime(),
              tabIndex: sameDay(d, focus) ? 0 : -1,
              disabled: disabled,
              "aria-label": longDay.format(d),
              "aria-current": sameDay(d, today) ? "date" : undefined,
              className: cx("pm-cal-day", outside && "pm-cal-outside", isSel && "pm-cal-selected", sameDay(d, today) && "pm-cal-today"),
              onClick: function () { choose(d); }
            }, d.getDate())));
        })(addDays(rowStart, dI));
      }
      rows.push(h("div", { key: w, role: "row", className: "pm-cal-row" }, cells));
    }
    return h("div", { className: cx("pm-cal", props.gridVisible && "pm-cal-grid", props.showWeekNumbers && "pm-cal-weeks", props.className) },
      props.navigationBarVisible === false ? null : h("div", { className: "pm-cal-nav" },
        h(IconButton, { icon: "chevron-left", variant: "invisible", size: "small", "aria-label": "Previous month", onClick: function () { focusState[1](addMonths(focus, -1)); } }),
        h("span", { className: "pm-cal-title", "aria-live": "polite" }, title),
        h(IconButton, { icon: "chevron-right", variant: "invisible", size: "small", "aria-label": "Next month", onClick: function () { focusState[1](addMonths(focus, 1)); } })
      ),
      h("div", { ref: grid, role: "grid", "aria-label": title, className: "pm-cal-body", onKeyDown: onKeyDown },
        h("div", { role: "row", className: "pm-cal-row pm-cal-head" },
          props.showWeekNumbers ? h("span", { role: "columnheader", className: "pm-cal-week", "aria-label": "Week" }, "Wk") : null,
          names.map(function (n, i) { return h("span", { key: i, role: "columnheader", className: "pm-cal-dow" }, n); })),
        rows)
    );
  }

  // QDateEdit, QTimeEdit and QDateTimeEdit, with sections stepped by arrow keys.
  var SECTION_DEF = {
    year: { len: 4, min: 1, max: 9999 },
    month: { len: 2, min: 1, max: 12 },
    day: { len: 2, min: 1, max: 31 },
    hour: { len: 2, min: 0, max: 23 },
    minute: { len: 2, min: 0, max: 59 },
    second: { len: 2, min: 0, max: 59 }
  };
  var SECTION_NAME = { year: "Year", month: "Month", day: "Day", hour: "Hours", minute: "Minutes", second: "Seconds" };

  function sectionsFor(mode, order, seconds) {
    var date = [];
    var sep = order === "dmy" ? "." : order === "mdy" ? "/" : "-";
    var seq = order === "dmy" ? ["day", "month", "year"] : order === "mdy" ? ["month", "day", "year"] : ["year", "month", "day"];
    seq.forEach(function (s, i) { date.push(s); if (i < 2) date.push(sep); });
    var time = ["hour", ":", "minute"];
    if (seconds) time.push(":", "second");
    if (mode === "date") return date;
    if (mode === "time") return time;
    return date.concat([" "], time);
  }

  function getPart(d, s) {
    if (s === "year") return d.getFullYear();
    if (s === "month") return d.getMonth() + 1;
    if (s === "day") return d.getDate();
    if (s === "hour") return d.getHours();
    if (s === "minute") return d.getMinutes();
    return d.getSeconds();
  }
  function setPart(d, s, v) {
    var x = new Date(d);
    if (s === "year") { x.setDate(1); x.setFullYear(v); x.setDate(Math.min(d.getDate(), daysIn(v, d.getMonth()))); }
    else if (s === "month") { x.setDate(1); x.setMonth(v - 1); x.setDate(Math.min(d.getDate(), daysIn(x.getFullYear(), v - 1))); }
    else if (s === "day") x.setDate(Math.min(v, daysIn(x.getFullYear(), x.getMonth())));
    else if (s === "hour") x.setHours(v);
    else if (s === "minute") x.setMinutes(v);
    else x.setSeconds(v);
    return x;
  }

  function DateTimeEdit(props) {
    var autoId = useId();
    var id = props.id || autoId;
    var mode = props.mode || "datetime";
    var order = props.format || "ymd";
    var sections = sectionsFor(mode, order, props.seconds);
    var fields = sections.filter(function (s) { return SECTION_DEF[s]; });
    var c = useControlled(props.value, props.defaultValue ? new Date(props.defaultValue) : new Date(), props.onChange);
    var value = c[0] ? new Date(c[0]) : new Date();
    var activeState = useState(0);
    var active = activeState[0];
    var typed = useRef("");
    var box = useRef(null);
    var root = useRef(null);
    var popState = useState(!!props.defaultOpen);
    var pop = popState[0];
    var hasDate = mode !== "time";
    useDismiss(root, pop, function () { popState[1](false); });

    function limit(d) {
      if (props.min && d < new Date(props.min)) return new Date(props.min);
      if (props.max && d > new Date(props.max)) return new Date(props.max);
      return d;
    }
    function apply(d) {
      var n = limit(d);
      if (n.getTime() !== value.getTime()) c[1](n);
    }
    function stepSection(s, dir) {
      var def = SECTION_DEF[s];
      var max = s === "day" ? daysIn(value.getFullYear(), value.getMonth()) : def.max;
      var v = getPart(value, s) + dir;
      if (v > max) v = props.wrapping ? def.min : max;
      if (v < def.min) v = props.wrapping ? max : def.min;
      apply(setPart(value, s, v));
    }
    function focusSection(i) {
      typed.current = "";
      activeState[1](i);
      var el = box.current && box.current.querySelector("[data-sec='" + i + "']");
      if (el) el.focus();
    }
    function onKeyDown(e, i) {
      if (props.disabled || props.readOnly) return;
      var s = fields[i], k = e.key, def = SECTION_DEF[s];
      if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); typed.current = ""; stepSection(s, k === "ArrowUp" ? 1 : -1); }
      else if (k === "PageUp" || k === "PageDown") { e.preventDefault(); typed.current = ""; stepSection(s, k === "PageUp" ? 10 : -10); }
      else if (k === "ArrowLeft" && i > 0) { e.preventDefault(); focusSection(i - 1); }
      else if (k === "ArrowRight" && i < fields.length - 1) { e.preventDefault(); focusSection(i + 1); }
      else if (k === "Backspace") { e.preventDefault(); typed.current = ""; }
      else if (/^[0-9]$/.test(k)) {
        e.preventDefault();
        typed.current = (typed.current + k).slice(-def.len);
        var v = parseInt(typed.current, 10);
        var max = s === "day" ? daysIn(value.getFullYear(), value.getMonth()) : def.max;
        if (typed.current.length === def.len || v * 10 > max) {
          apply(setPart(value, s, clamp(v, def.min, max)));
          typed.current = "";
          if (i < fields.length - 1) focusSection(i + 1);
        } else if (s !== "year") {
          apply(setPart(value, s, clamp(v, def.min, max)));
        }
      } else if (k === "ArrowDown" && e.altKey && hasDate) { e.preventDefault(); popState[1](true); }
    }
    var fi = -1;
    var control = h("div", { ref: root, className: cx("pm-dte", pop && "pm-dte-open", props.disabled && "pm-dte-disabled") },
      h("div", Object.assign({
        ref: box,
        role: "group",
        className: cx("pm-input pm-dte-box", props.size === "small" && "pm-input-sm", props.size === "large" && "pm-input-lg")
      }, labelling(props, id)),
        sections.map(function (s, si) {
          if (!SECTION_DEF[s]) return h("span", { key: si, className: "pm-dte-sep", "aria-hidden": "true" }, s);
          fi++;
          var i = fi;
          var v = getPart(value, s);
          var def = SECTION_DEF[s];
          return h("span", {
            key: si,
            "data-sec": i,
            role: "spinbutton",
            tabIndex: props.disabled ? -1 : (i === active ? 0 : -1),
            "aria-label": SECTION_NAME[s],
            "aria-valuemin": def.min,
            "aria-valuemax": s === "day" ? daysIn(value.getFullYear(), value.getMonth()) : def.max,
            "aria-valuenow": v,
            className: "pm-dte-sec",
            onFocus: function () { if (active !== i) { typed.current = ""; activeState[1](i); } },
            onKeyDown: function (e) { onKeyDown(e, i); },
            onMouseDown: function () { typed.current = ""; }
          }, String(v).padStart(def.len, "0"));
        })
      ),
      hasDate && props.calendarPopup !== false ? h(IconButton, {
        icon: "calendar",
        variant: "invisible",
        size: "small",
        className: "pm-dte-cal",
        "aria-label": "Choose date",
        "aria-expanded": pop ? "true" : "false",
        disabled: props.disabled || props.readOnly,
        onClick: function () { popState[1](!pop); }
      }) : null,
      pop ? h("div", { className: "pm-overlay pm-dte-pop" },
        h(CalendarWidget, {
          selectedDate: startOfDay(value),
          min: props.min,
          max: props.max,
          firstDayOfWeek: props.firstDayOfWeek,
          locale: props.locale,
          onChange: function (d) {
            var n = new Date(value);
            n.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
            apply(n);
            popState[1](false);
            focusSection(0);
          }
        })) : null
    );
    return Field(props, id, control, false);
  }

  // QLCDNumber, drawn as seven-segment glyphs.
  var SEGMENTS = {
    "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
    "A": "abcefg", "B": "cdefg", "C": "adef", "D": "bcdeg", "E": "adefg", "F": "aefg", "H": "bcefg", "L": "def", "O": "abcdef",
    "P": "abefg", "R": "eg", "S": "afgcd", "U": "bcdef", "Y": "bcdfg", "N": "ceg", "-": "g", "_": "d", " ": ""
  };
  function hseg(x1, x2, y, t) { return [[x1, y], [x1 + t / 2, y - t / 2], [x2 - t / 2, y - t / 2], [x2, y], [x2 - t / 2, y + t / 2], [x1 + t / 2, y + t / 2]]; }
  function vseg(x, y1, y2, t) { return [[x, y1], [x + t / 2, y1 + t / 2], [x + t / 2, y2 - t / 2], [x, y2], [x - t / 2, y2 - t / 2], [x - t / 2, y1 + t / 2]]; }
  var SEG_SHAPES = (function () {
    var t = 10, g = 2, L = 8, R = 52, T = 8, M = 50, B = 92;
    return {
      a: hseg(L + g, R - g, T, t), g: hseg(L + g, R - g, M, t), d: hseg(L + g, R - g, B, t),
      f: vseg(L, T + g, M - g, t), b: vseg(R, T + g, M - g, t), e: vseg(L, M + g, B - g, t), c: vseg(R, M + g, B - g, t)
    };
  })();
  function pts(p) { return p.map(function (q) { return q[0] + "," + q[1]; }).join(" "); }

  function LCDNumber(props) {
    var digits = num(props.digitCount, 5);
    var mode = props.mode || "dec";
    var style = props.segmentStyle || "filled";
    var height = props.height || 40;
    var raw = props.value == null ? "" : props.value;
    var text;
    if (typeof raw === "number") {
      if (mode === "hex") text = Math.round(raw).toString(16);
      else if (mode === "oct") text = Math.round(raw).toString(8);
      else if (mode === "bin") text = Math.round(raw).toString(2);
      else text = String(raw);
    } else {
      text = String(raw);
    }
    text = text.toUpperCase();
    var cells = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === "." && cells.length) { cells[cells.length - 1].dot = true; continue; }
      if (ch === ":") { cells.push({ colon: true }); continue; }
      cells.push({ ch: ch });
    }
    var overflow = cells.filter(function (cl) { return !cl.colon; }).length > digits;
    if (overflow) {
      cells = [];
      for (var o = 0; o < digits; o++) cells.push({ ch: "-" });
      if (props.onOverflow) props.onOverflow();
    }
    while (cells.filter(function (cl) { return !cl.colon; }).length < digits) cells.unshift({ ch: " " });
    var x = 0;
    var parts = [];
    cells.forEach(function (cell, ci) {
      if (cell.colon) {
        parts.push(h("g", { key: ci, transform: "translate(" + x + " 0)" },
          h("circle", { cx: 10, cy: 32, r: 5, className: "pm-lcd-on" }), h("circle", { cx: 10, cy: 68, r: 5, className: "pm-lcd-on" })));
        x += 20;
        return;
      }
      var lit = SEGMENTS[cell.ch] != null ? SEGMENTS[cell.ch] : "g";
      parts.push(h("g", { key: ci, transform: "translate(" + x + " 0)" },
        ["a", "b", "c", "d", "e", "f", "g"].map(function (s) {
          var on = lit.indexOf(s) !== -1;
          if (!on && style === "flat") return null;
          return h("polygon", { key: s, points: pts(SEG_SHAPES[s]), className: on ? (style === "outline" ? "pm-lcd-outline" : "pm-lcd-on") : "pm-lcd-off" });
        }),
        props.smallDecimalPoint === false && !cell.dot ? null : h("circle", { cx: 60, cy: 92, r: 5, className: cell.dot ? "pm-lcd-on" : (style === "flat" ? "pm-lcd-none" : "pm-lcd-off") })
      ));
      x += 68;
    });
    var w = x;
    return h("div", {
      className: cx("pm-lcd", props.className),
      role: "img",
      "aria-label": props["aria-label"] ? props["aria-label"] + ": " + text : text,
      style: Object.assign({ height: height }, props.style)
    },
      h("svg", { viewBox: "-4 0 " + (w + 4) + " 100", height: height - 16, width: (w + 4) / 100 * (height - 16), "aria-hidden": "true", focusable: "false" },
        h("g", { transform: "skewX(-6) translate(10 0)" }, parts))
    );
  }

  // QFrame.
  function Frame(props) {
    var shape = props.shape || "styledPanel";
    var shadow = props.shadow || "plain";
    if (shape === "hLine" || shape === "vLine") {
      return h("div", {
        role: "separator",
        "aria-orientation": shape === "vLine" ? "vertical" : "horizontal",
        className: cx("pm-frame-line", shape === "vLine" ? "pm-frame-vline" : "pm-frame-hline", shadow === "sunken" && "pm-frame-line-sunken", props.className),
        style: props.style
      });
    }
    var rest = omit(props, ["shape", "shadow", "padding", "className", "style", "children"]);
    return h("div", Object.assign({
      className: cx("pm-frame", "pm-frame-" + shape, "pm-frame-" + shadow, props.className),
      style: Object.assign({ padding: props.padding != null ? props.padding : (shape === "noFrame" ? 0 : undefined) }, props.style)
    }, rest), props.children);
  }

  // QGroupBox.
  function GroupBox(props) {
    var c = useControlled(props.checked, props.defaultChecked !== false, props.onToggle);
    var on = !props.checkable || c[0];
    var titleId = useId();
    return h("fieldset", {
      className: cx("pm-groupbox", props.flat && "pm-groupbox-flat", props.alignment && "pm-groupbox-" + props.alignment, !on && "pm-groupbox-off", props.className),
      disabled: props.disabled || !on,
      style: props.style
    },
      h("legend", { className: "pm-groupbox-title", id: titleId },
        props.checkable
          ? h("label", { className: "pm-groupbox-check" },
              h("input", { type: "checkbox", className: "pm-checkbox", checked: c[0], disabled: props.disabled, onChange: function (e) { c[1](e.target.checked); } }),
              h("span", null, props.title))
          : props.title),
      h("div", { className: "pm-groupbox-body" }, props.children)
    );
  }

  // QToolBox: one page always open.
  function ToolBox(props) {
    var items = props.items || [];
    var base = useId();
    var c = useControlled(props.currentIndex, num(props.defaultIndex, 0), props.onCurrentChanged);
    var root = useRef(null);
    function onKeyDown(e, i) {
      var k = e.key;
      if (k !== "ArrowDown" && k !== "ArrowUp" && k !== "Home" && k !== "End") return;
      e.preventDefault();
      var tabs = root.current.querySelectorAll(":scope > .pm-toolbox-page > .pm-toolbox-tab:not(:disabled)");
      var list = Array.prototype.slice.call(tabs);
      var at = list.indexOf(e.currentTarget);
      var next = k === "Home" ? list[0] : k === "End" ? list[list.length - 1] : list[(at + (k === "ArrowDown" ? 1 : -1) + list.length) % list.length];
      if (next) next.focus();
    }
    return h("div", { ref: root, className: cx("pm-toolbox", props.className), style: props.style },
      items.map(function (it, i) {
        var open = i === c[0];
        return h("div", { key: i, className: cx("pm-toolbox-page", open && "pm-toolbox-page-open") },
          h("button", {
            type: "button",
            id: base + "-tab-" + i,
            className: "pm-toolbox-tab",
            "aria-expanded": open ? "true" : "false",
            "aria-controls": base + "-panel-" + i,
            disabled: it.disabled,
            onClick: function () { if (!open) c[1](i); },
            onKeyDown: function (e) { onKeyDown(e, i); }
          },
            h("span", { className: "pm-toolbox-chevron", "aria-hidden": "true" }, h(Icon, { name: "chevron-right" })),
            it.icon ? visual(it.icon) : null,
            h("span", { className: "pm-toolbox-label" }, it.label),
            it.count != null ? h("span", { className: "pm-counter" }, it.count) : null),
          h(P.Collapse, { open: open, id: base + "-panel-" + i },
            h("div", { role: "region", "aria-labelledby": base + "-tab-" + i, className: "pm-toolbox-content" }, it.content))
        );
      })
    );
  }

  // QStackedWidget.
  function StackedWidget(props) {
    var pages = React.Children.toArray(props.children);
    var idx = clamp(num(props.currentIndex, 0), 0, Math.max(0, pages.length - 1));
    if (props.animated !== false && P.Swap) {
      return h(P.Swap, { swapKey: idx, enter: props.enter, exit: props.exit, className: cx("pm-stacked", props.className) }, pages[idx] || null);
    }
    return h("div", { className: cx("pm-stacked", props.className) }, pages[idx] || null);
  }

  // QScrollArea.
  var POLICY = { asNeeded: "auto", alwaysOn: "scroll", alwaysOff: "hidden" };
  function ScrollArea(props) {
    return h("div", {
      className: cx("pm-scrollarea", props.frame !== false && "pm-scrollarea-frame", props.className),
      tabIndex: 0,
      role: "region",
      "aria-label": props["aria-label"],
      style: Object.assign({
        height: props.height,
        maxHeight: props.maxHeight,
        width: props.width,
        overflowX: POLICY[props.horizontalScrollBarPolicy || "asNeeded"],
        overflowY: POLICY[props.verticalScrollBarPolicy || "asNeeded"]
      }, props.style)
    }, h("div", { className: cx("pm-scrollarea-content", props.widgetResizable === false && "pm-scrollarea-fixed") }, props.children));
  }

  // QSplitter.
  function Splitter(props) {
    var panes = React.Children.toArray(props.children).filter(Boolean);
    var n = panes.length;
    var vertical = props.orientation === "vertical";
    var initial = (props.defaultSizes && props.defaultSizes.length === n ? props.defaultSizes : panes.map(function () { return 1; }));
    var total0 = initial.reduce(function (a, b) { return a + b; }, 0) || 1;
    var c = useControlled(props.sizes, initial.map(function (s) { return s / total0; }), props.onSplitterMoved);
    var sizes = c[0] && c[0].length === n ? c[0] : panes.map(function () { return 1 / n; });
    var root = useRef(null);
    var drag = useRef(null);
    var minPx = num(props.minSize, 48);
    var handleSize = num(props.handleWidth, 8);

    function totalPx() {
      var r = root.current.getBoundingClientRect();
      return (vertical ? r.height : r.width) - handleSize * (n - 1);
    }
    function resize(i, deltaFrac) {
      var minF = minPx / Math.max(1, totalPx());
      var a = sizes[i] + deltaFrac, b = sizes[i + 1] - deltaFrac;
      if (a < minF) { b -= minF - a; a = minF; }
      if (b < minF) { a -= minF - b; b = minF; }
      if (a < minF || b < minF) return;
      var next = sizes.slice();
      next[i] = a;
      next[i + 1] = b;
      c[1](next);
    }
    var children = [];
    panes.forEach(function (pane, i) {
      children.push(h("div", { key: "p" + i, className: "pm-splitter-pane", style: { flex: sizes[i] + " 1 0px" } }, pane));
      if (i < n - 1) {
        children.push(h("div", {
          key: "h" + i,
          className: "pm-splitter-handle",
          role: "separator",
          tabIndex: 0,
          "aria-orientation": vertical ? "horizontal" : "vertical",
          "aria-valuenow": Math.round(sizes[i] * 100),
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-label": props.handleLabel || "Resize",
          style: vertical ? { height: handleSize } : { width: handleSize },
          onPointerDown: function (e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { i: i, at: vertical ? e.clientY : e.clientX, from: sizes.slice() };
          },
          onPointerMove: function (e) {
            var d = drag.current;
            if (!d) return;
            var px = (vertical ? e.clientY : e.clientX) - d.at;
            var minF = minPx / Math.max(1, totalPx());
            var delta = px / Math.max(1, totalPx());
            var a = d.from[d.i] + delta, b = d.from[d.i + 1] - delta;
            if (a < minF) { b -= minF - a; a = minF; }
            if (b < minF) { a -= minF - b; b = minF; }
            var next = d.from.slice();
            next[d.i] = a;
            next[d.i + 1] = b;
            c[1](next);
          },
          onPointerUp: function () { drag.current = null; },
          onKeyDown: function (e) {
            var dec = vertical ? "ArrowUp" : "ArrowLeft", inc = vertical ? "ArrowDown" : "ArrowRight";
            if (e.key !== dec && e.key !== inc) return;
            e.preventDefault();
            resize(i, (e.key === inc ? 1 : -1) * (e.shiftKey ? 0.1 : 0.02));
          }
        }, h("span", { className: "pm-splitter-grip", "aria-hidden": "true" })));
      }
    });
    return h("div", { ref: root, className: cx("pm-splitter", vertical ? "pm-splitter-v" : "pm-splitter-h", props.className), style: Object.assign({ height: props.height }, props.style) }, children);
  }

  // QTabBar and QTabWidget in document mode: closable, movable and addable tabs.
  function TabBar(props) {
    var base = useId();
    var controlledList = !!(props.onTabCloseRequested || props.onTabMoved);
    var listState = useState(function () { return (props.tabs || []).map(function (t, i) { return Object.assign({ _k: i }, t); }); });
    var tabs = controlledList ? (props.tabs || []).map(function (t, i) { return Object.assign({ _k: t.key != null ? t.key : i }, t); }) : listState[0];
    var c = useControlled(props.currentIndex, num(props.defaultIndex, 0), props.onCurrentChanged);
    var cur = clamp(c[0], 0, Math.max(0, tabs.length - 1));
    var strip = useRef(null);
    var drag = useRef(null);
    var closable = !!props.tabsClosable;

    function focusTab(i) {
      var el = strip.current && strip.current.querySelector("[data-tab='" + i + "']");
      if (el) el.focus();
    }
    function close(i) {
      if (props.onTabCloseRequested) { props.onTabCloseRequested(i); return; }
      var next = tabs.slice();
      next.splice(i, 1);
      listState[1](next);
      if (i < cur || (i === cur && cur === next.length)) c[1](Math.max(0, cur - 1));
    }
    function moveTab(from, to) {
      if (to < 0 || to >= tabs.length || from === to) return;
      if (props.onTabMoved) props.onTabMoved(from, to);
      else {
        var next = tabs.slice();
        var t = next.splice(from, 1)[0];
        next.splice(to, 0, t);
        listState[1](next);
      }
      if (cur === from) c[1](to);
      else if (from < cur && to >= cur) c[1](cur - 1);
      else if (from > cur && to <= cur) c[1](cur + 1);
    }
    function onKeyDown(e, i) {
      var k = e.key;
      if ((k === "ArrowRight" || k === "ArrowLeft") && e.ctrlKey && e.shiftKey && props.movable) {
        e.preventDefault();
        var to = i + (k === "ArrowRight" ? 1 : -1);
        moveTab(i, to);
        setTimeout(function () { focusTab(to); }, 0);
        return;
      }
      var nextI = null;
      if (k === "ArrowRight") nextI = (i + 1) % tabs.length;
      else if (k === "ArrowLeft") nextI = (i - 1 + tabs.length) % tabs.length;
      else if (k === "Home") nextI = 0;
      else if (k === "End") nextI = tabs.length - 1;
      else if ((k === "Delete" || (k === "w" && e.ctrlKey)) && (closable || tabs[i].closable)) { e.preventDefault(); close(i); return; }
      if (nextI != null) { e.preventDefault(); c[1](nextI); focusTab(nextI); }
    }
    var panel = tabs[cur] && tabs[cur].content !== undefined;
    return h("div", { className: cx("pm-tabwidget", panel && "pm-tabwidget-panel", props.className), style: props.style },
      h("div", { className: "pm-tabbar" },
        h("div", { ref: strip, role: "tablist", "aria-label": props["aria-label"], className: "pm-tabbar-tabs" },
          tabs.map(function (t, i) {
            var sel = i === cur;
            var canClose = t.closable != null ? t.closable : closable;
            return h("div", {
              key: t._k,
              className: cx("pm-tabbar-tab", sel && "pm-tabbar-tab-current", drag.current && drag.current.i === i && "pm-tabbar-tab-dragging"),
              "data-idx": i,
              onPointerDown: function (e) {
                if (!props.movable || e.button !== 0 || e.target.closest(".pm-tabbar-close")) return;
                drag.current = { i: i, x: e.clientX, moved: false };
                e.currentTarget.setPointerCapture(e.pointerId);
              },
              onPointerMove: function (e) {
                var d = drag.current;
                if (!d) return;
                if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
                if (!d.moved) return;
                var els = strip.current.querySelectorAll(".pm-tabbar-tab");
                for (var j = 0; j < els.length; j++) {
                  var r = els[j].getBoundingClientRect();
                  if (j !== d.i && e.clientX > r.left && e.clientX < r.right) {
                    var mid = r.left + r.width / 2;
                    if ((j > d.i && e.clientX > mid) || (j < d.i && e.clientX < mid)) { moveTab(d.i, j); d.i = j; d.x = e.clientX; }
                    break;
                  }
                }
              },
              onPointerUp: function () { drag.current = null; }
            },
              h("button", {
                type: "button",
                role: "tab",
                "data-tab": i,
                id: base + "-tab-" + i,
                "aria-selected": sel ? "true" : "false",
                "aria-controls": panel ? base + "-panel" : undefined,
                tabIndex: sel ? 0 : -1,
                disabled: t.disabled,
                className: "pm-tabbar-btn",
                onClick: function () { c[1](i); },
                onMouseDown: function (e) { if (e.button === 1 && canClose) { e.preventDefault(); close(i); } },
                onKeyDown: function (e) { onKeyDown(e, i); }
              },
                t.icon ? visual(t.icon) : null,
                h("span", { className: "pm-tabbar-label" }, t.label),
                t.modified ? h("span", { className: "pm-tabbar-modified", role: "img", "aria-label": "Unsaved changes" }) : null),
              canClose ? h("button", {
                type: "button",
                tabIndex: -1,
                className: "pm-tabbar-close",
                "aria-label": "Close " + (typeof t.label === "string" ? t.label : "tab"),
                onClick: function () { close(i); }
              }, h(Icon, { name: "x", size: 12 })) : null
            );
          })
        ),
        props.onAddRequested ? h(IconButton, { icon: "plus", size: "small", variant: "invisible", "aria-label": props.addLabel || "New tab", className: "pm-tabbar-add", onClick: props.onAddRequested }) : null,
        props.cornerWidget ? h("div", { className: "pm-tabbar-corner" }, props.cornerWidget) : null
      ),
      panel ? h("div", { role: "tabpanel", id: base + "-panel", "aria-labelledby": base + "-tab-" + cur, className: "pm-tabbar-panel", tabIndex: 0 }, tabs[cur].content) : null
    );
  }

  // QToolTip, and QWhatsThis as the whatsThis variant.
  function ToolTip(props) {
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var timer = useRef(null);
    var root = useRef(null);
    var tipId = useId();
    var placement = props.placement || "top";
    var whats = !!props.whatsThis;
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    useDismiss(root, open && whats && !props.defaultOpen, function () { openState[1](false); });
    useEffect(function () {
      if (!open || whats) return undefined;
      function onKey(e) { if (e.key === "Escape") openState[1](false); }
      document.addEventListener("keydown", onKey);
      return function () { document.removeEventListener("keydown", onKey); };
    }, [open, whats]);
    function show(now) {
      if (props.disabled) return;
      clearTimeout(timer.current);
      if (now) openState[1](true);
      else timer.current = setTimeout(function () { openState[1](true); }, num(props.delay, 500));
    }
    function hide() {
      clearTimeout(timer.current);
      if (!props.defaultOpen) openState[1](false);
    }
    var child = React.Children.only(props.children);
    var trigger = React.cloneElement(child, {
      "aria-describedby": cx(child.props["aria-describedby"], open && !whats ? tipId : null) || undefined,
      "aria-expanded": whats ? (open ? "true" : "false") : child.props["aria-expanded"],
      "aria-controls": whats && open ? tipId : child.props["aria-controls"],
      onClick: whats ? function (e) { if (child.props.onClick) child.props.onClick(e); openState[1](!open); } : child.props.onClick
    });
    var events = whats ? {} : {
      onMouseEnter: function () { show(false); },
      onMouseLeave: hide,
      onFocus: function () { show(true); },
      onBlur: hide
    };
    return h("span", Object.assign({ ref: root, className: cx("pm-tip-anchor", props.className) }, events),
      trigger,
      open ? h("span", {
        id: tipId,
        role: whats ? "note" : "tooltip",
        className: cx(whats ? "pm-whatsthis" : "pm-tooltip", "pm-tip-" + placement)
      }, props.text) : null
    );
  }

  // QSizeGrip.
  function SizeGrip(props) {
    var drag = useRef(null);
    return h("span", {
      className: cx("pm-sizegrip", props.className),
      role: "separator",
      "aria-label": props["aria-label"] || "Resize",
      tabIndex: props.onResize ? 0 : -1,
      onPointerDown: function (e) {
        if (!props.onResize || e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY };
        if (props.onResizeStart) props.onResizeStart();
      },
      onPointerMove: function (e) {
        if (!drag.current) return;
        props.onResize(e.clientX - drag.current.x, e.clientY - drag.current.y);
      },
      onPointerUp: function () { drag.current = null; },
      onKeyDown: function (e) {
        if (!props.onResize) return;
        var s = e.shiftKey ? 40 : 8;
        var d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
        if (!d) return;
        e.preventDefault();
        if (props.onResizeStart) props.onResizeStart();
        props.onResize(d[0], d[1]);
      }
    },
      h("svg", { width: 12, height: 12, viewBox: "0 0 12 12", "aria-hidden": "true", focusable: "false" },
        [[10, 2], [10, 6], [6, 6], [10, 10], [6, 10], [2, 10]].map(function (p, i) { return h("circle", { key: i, cx: p[0], cy: p[1], r: 1.1 }); }))
    );
  }

  // QRubberBand, with a drag-select area around it.
  function RubberBand(props) {
    var area = useRef(null);
    var drag = useRef(null);
    var rectState = useState(null);
    var rect = props.geometry || rectState[0];
    var line = props.shape === "line";
    function keysIn(r) {
      if (!area.current) return [];
      var a = area.current.getBoundingClientRect();
      var out = [];
      area.current.querySelectorAll("[data-rubber-key]").forEach(function (el) {
        var b = el.getBoundingClientRect();
        var bx = b.left - a.left, by = b.top - a.top;
        if (bx < r.x + r.width && bx + b.width > r.x && by < r.y + r.height && by + b.height > r.y) out.push(el.getAttribute("data-rubber-key"));
      });
      return out;
    }
    function rectFrom(e) {
      var a = area.current.getBoundingClientRect();
      var x = clamp(e.clientX - a.left, 0, a.width), y = clamp(e.clientY - a.top, 0, a.height);
      var d = drag.current;
      if (line) return { x: Math.min(d.x, x), y: d.y - 1, width: Math.abs(x - d.x), height: 2 };
      return { x: Math.min(d.x, x), y: Math.min(d.y, y), width: Math.abs(x - d.x), height: Math.abs(y - d.y) };
    }
    return h("div", {
      ref: area,
      className: cx("pm-rubber-area", props.className),
      style: Object.assign({ height: props.height }, props.style),
      onPointerDown: function (e) {
        if (props.geometry || e.button !== 0) return;
        var a = area.current.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX - a.left, y: e.clientY - a.top };
        rectState[1](null);
      },
      onPointerMove: function (e) {
        if (!drag.current) return;
        var r = rectFrom(e);
        if (r.width < 3 && r.height < 3) return;
        rectState[1](r);
        if (props.onSelectionChange) props.onSelectionChange(r, keysIn(r));
      },
      onPointerUp: function (e) {
        if (!drag.current) return;
        var r = rectFrom(e);
        drag.current = null;
        rectState[1](null);
        if (props.onSelectionEnd && (r.width >= 3 || r.height >= 3)) props.onSelectionEnd(r, keysIn(r));
      }
    },
      props.children,
      rect ? h("div", {
        className: cx("pm-rubberband", line && "pm-rubberband-line"),
        "aria-hidden": "true",
        style: { left: rect.x, top: rect.y, width: rect.width, height: line ? undefined : rect.height }
      }) : null
    );
  }

  // Selection rules shared by the item views, after QAbstractItemView::SelectionMode.
  function nextSelection(mode, current, i, e, anchor) {
    if (mode === "none") return current;
    if (mode === "single") return [i];
    if (mode === "multi") return current.indexOf(i) !== -1 ? current.filter(function (x) { return x !== i; }) : current.concat([i]);
    if (e && e.shiftKey && anchor != null) {
      var out = [];
      for (var k = Math.min(anchor, i); k <= Math.max(anchor, i); k++) out.push(k);
      return e.ctrlKey || e.metaKey ? current.concat(out.filter(function (x) { return current.indexOf(x) === -1; })) : out;
    }
    if (e && (e.ctrlKey || e.metaKey)) return current.indexOf(i) !== -1 ? current.filter(function (x) { return x !== i; }) : current.concat([i]);
    return [i];
  }

  // QListView and QListWidget, in list or icon mode.
  function ListView(props) {
    var items = (props.items || []).map(function (it) { return typeof it === "string" ? { label: it } : it; });
    var mode = props.selectionMode || "single";
    var iconMode = props.viewMode === "icon";
    var sel = useControlled(props.selected, props.defaultSelected || [], props.onSelectionChanged);
    var checks = useState(function () { return items.map(function (it) { return !!it.checked; }); });
    var focusState = useState(sel[0][0] != null ? sel[0][0] : 0);
    var focus = clamp(focusState[0], 0, Math.max(0, items.length - 1));
    var anchor = useRef(sel[0][0] != null ? sel[0][0] : null);
    var root = useRef(null);
    function isChecked(i) { return items[i].checked != null && props.onItemChanged ? !!items[i].checked : !!checks[0][i]; }
    function toggleCheck(i) {
      var v = !isChecked(i);
      var next = checks[0].slice();
      next[i] = v;
      checks[1](next);
      if (props.onItemChanged) props.onItemChanged(i, v);
    }
    function select(i, e) {
      if (items[i].disabled) return;
      var next = nextSelection(mode, sel[0], i, e, anchor.current);
      if (!(e && e.shiftKey)) anchor.current = i;
      sel[1](next);
    }
    function moveTo(i, e) {
      i = clamp(i, 0, items.length - 1);
      focusState[1](i);
      var el = root.current && root.current.querySelector("[data-row='" + i + "']");
      if (el) el.focus();
      if (mode === "single" || (mode === "extended" && !(e && e.ctrlKey))) select(i, e && e.shiftKey ? e : null);
    }
    function columns() {
      if (!iconMode || !root.current) return 1;
      var first = root.current.querySelector("[data-row]");
      if (!first) return 1;
      var top = first.offsetTop, n = 0;
      root.current.querySelectorAll("[data-row]").forEach(function (el) { if (el.offsetTop === top) n++; });
      return Math.max(1, n);
    }
    function onKeyDown(e, i) {
      var k = e.key, cols = columns();
      if (k === "ArrowDown") { e.preventDefault(); moveTo(i + cols, e); }
      else if (k === "ArrowUp") { e.preventDefault(); moveTo(i - cols, e); }
      else if (k === "ArrowRight" && iconMode) { e.preventDefault(); moveTo(i + 1, e); }
      else if (k === "ArrowLeft" && iconMode) { e.preventDefault(); moveTo(i - 1, e); }
      else if (k === "Home") { e.preventDefault(); moveTo(0, e); }
      else if (k === "End") { e.preventDefault(); moveTo(items.length - 1, e); }
      else if (k === " ") {
        e.preventDefault();
        if (items[i].checkable) toggleCheck(i);
        else select(i, mode === "extended" ? { ctrlKey: true } : null);
      } else if (k === "Enter") {
        e.preventDefault();
        if (props.onActivated) props.onActivated(i, items[i]);
      } else if (k === "a" && (e.ctrlKey || e.metaKey) && (mode === "multi" || mode === "extended")) {
        e.preventDefault();
        sel[1](items.map(function (_, j) { return j; }).filter(function (j) { return !items[j].disabled; }));
      }
    }
    return h("div", {
      ref: root,
      role: "listbox",
      "aria-label": props["aria-label"],
      "aria-multiselectable": mode === "multi" || mode === "extended" ? "true" : undefined,
      "aria-orientation": iconMode ? undefined : "vertical",
      className: cx("pm-listview", iconMode && "pm-listview-icons", props.alternatingRowColors && "pm-listview-alt", props.frame === false && "pm-listview-noframe", props.className),
      style: Object.assign({ height: props.height, maxHeight: props.maxHeight }, props.style)
    },
      items.length === 0 && props.emptyText ? h("div", { className: "pm-listview-empty" }, props.emptyText) : null,
      items.map(function (it, i) {
        var isSel = sel[0].indexOf(i) !== -1;
        return h("div", {
          key: it.key != null ? it.key : i,
          "data-row": i,
          role: "option",
          tabIndex: i === focus ? 0 : -1,
          "aria-selected": mode === "none" ? undefined : (isSel ? "true" : "false"),
          "aria-checked": it.checkable ? (isChecked(i) ? "true" : "false") : undefined,
          "aria-disabled": it.disabled ? "true" : undefined,
          className: cx("pm-lv-item", isSel && "pm-lv-selected", it.muted && "pm-lv-muted"),
          onClick: function (e) { focusState[1](i); select(i, e); },
          onDoubleClick: function () { if (!it.disabled && props.onActivated) props.onActivated(i, it); },
          onKeyDown: function (e) { onKeyDown(e, i); }
        },
          it.checkable ? h("input", {
            type: "checkbox",
            tabIndex: -1,
            className: "pm-checkbox pm-lv-check",
            checked: isChecked(i),
            disabled: it.disabled,
            "aria-hidden": "true",
            onClick: function (e) { e.stopPropagation(); },
            onChange: function () { toggleCheck(i); }
          }) : null,
          it.icon ? h("span", { className: "pm-lv-icon" }, visual(it.icon, iconMode ? 24 : 16)) : null,
          h("span", { className: "pm-lv-text" },
            h("span", { className: "pm-lv-label" }, it.label),
            it.description && !iconMode ? h("span", { className: "pm-lv-desc" }, it.description) : null),
          it.trailing && !iconMode ? h("span", { className: "pm-lv-trailing" }, it.trailing) : null
        );
      })
    );
  }

  // QTreeView and QTreeWidget, with optional columns.
  function nodeId(node, path) { return node.id != null ? String(node.id) : path; }

  function TreeView(props) {
    var nodes = props.nodes || [];
    var columns = props.columns || null;
    var exp = useControlled(props.expanded, props.defaultExpanded || [], props.onExpandedChange);
    var sel = useControlled(props.selected, props.defaultSelected != null ? props.defaultSelected : null, props.onSelect ? function (v) { props.onSelect(v, findNode(v)); } : undefined);
    var focusState = useState(null);
    var root = useRef(null);
    var indent = num(props.indentation, 16);
    var rows = [];
    var byId = {};
    (function walk(list, level, parentPath, parentId) {
      list.forEach(function (node, i) {
        var path = parentPath ? parentPath + "." + i : String(i);
        var id = nodeId(node, path);
        var kids = node.children && node.children.length ? node.children : null;
        var open = !!kids && exp[0].indexOf(id) !== -1;
        byId[id] = node;
        rows.push({ node: node, id: id, level: level, kids: kids, open: open, parent: parentId, pos: i + 1, size: list.length });
        if (open) walk(kids, level + 1, path, id);
      });
    })(nodes, 1, "", null);
    function findNode(id) { return byId[id]; }
    var focusId = focusState[0] != null && byId[focusState[0]] ? focusState[0] : (sel[0] != null && byId[sel[0]] ? sel[0] : (rows[0] && rows[0].id));

    function toggle(id, open) {
      var has = exp[0].indexOf(id) !== -1;
      if (open === has) return;
      exp[1](has ? exp[0].filter(function (x) { return x !== id; }) : exp[0].concat([id]));
    }
    function focusRow(id) {
      focusState[1](id);
      var el = root.current && root.current.querySelector("[data-node='" + CSS.escape(id) + "']");
      if (el) el.focus();
    }
    function onKeyDown(e, r, idx) {
      var k = e.key;
      if (k === "ArrowDown" && idx < rows.length - 1) { e.preventDefault(); focusRow(rows[idx + 1].id); }
      else if (k === "ArrowUp" && idx > 0) { e.preventDefault(); focusRow(rows[idx - 1].id); }
      else if (k === "Home") { e.preventDefault(); focusRow(rows[0].id); }
      else if (k === "End") { e.preventDefault(); focusRow(rows[rows.length - 1].id); }
      else if (k === "ArrowRight") {
        e.preventDefault();
        if (r.kids && !r.open) toggle(r.id, true);
        else if (r.open) focusRow(rows[idx + 1].id);
      } else if (k === "ArrowLeft") {
        e.preventDefault();
        if (r.open) toggle(r.id, false);
        else if (r.parent != null) focusRow(r.parent);
      } else if (k === " ") { e.preventDefault(); if (props.selectionMode !== "none") sel[1](r.id); }
      else if (k === "Enter") { e.preventDefault(); if (props.selectionMode !== "none") sel[1](r.id); if (props.onActivated) props.onActivated(r.id, r.node); }
    }
    var template = columns ? columns.map(function (col, i) { return col.width != null ? (typeof col.width === "number" ? col.width + "px" : col.width) : (i === 0 ? "minmax(160px, 1fr)" : "minmax(80px, auto)"); }).join(" ") : "1fr";
    return h("div", {
      ref: root,
      role: columns ? "treegrid" : "tree",
      "aria-label": props["aria-label"],
      className: cx("pm-treeview", props.alternatingRowColors && "pm-treeview-alt", props.frame === false && "pm-treeview-noframe", props.className),
      style: Object.assign({ height: props.height, maxHeight: props.maxHeight, "--pm-tv-cols": template }, props.style)
    },
      columns && props.headerHidden !== true ? h("div", { role: "row", className: "pm-tv-row pm-tv-header" },
        columns.map(function (col, i) { return h("div", { key: i, role: "columnheader", className: "pm-tv-cell", style: { textAlign: col.align } }, col.label); })) : null,
      rows.map(function (r, idx) {
        var isSel = sel[0] === r.id;
        var cells = [
          h("div", { key: "c0", role: columns ? "gridcell" : undefined, className: "pm-tv-cell pm-tv-main", style: { paddingLeft: (r.level - 1) * indent + 4 } },
            props.rootIsDecorated === false && r.level === 1 ? null : h("span", {
              className: cx("pm-tv-disclosure", r.open && "pm-tv-open"),
              "aria-hidden": "true",
              onClick: function (e) { e.stopPropagation(); if (r.kids) toggle(r.id, !r.open); }
            }, r.kids ? h(Icon, { name: "chevron-right" }) : null),
            r.node.icon ? h("span", { className: "pm-tv-icon" }, visual(typeof r.node.icon === "function" ? r.node.icon(r.open) : r.node.icon)) : null,
            h("span", { className: "pm-tv-label" }, r.node.label))
        ];
        if (columns) {
          for (var ci = 1; ci < columns.length; ci++) {
            var v = r.node.columns ? r.node.columns[ci - 1] : null;
            cells.push(h("div", { key: "c" + ci, role: "gridcell", className: "pm-tv-cell pm-tv-extra", style: { textAlign: columns[ci].align } }, v));
          }
        }
        return h("div", {
          key: r.id,
          "data-node": r.id,
          role: columns ? "row" : "treeitem",
          tabIndex: r.id === focusId ? 0 : -1,
          "aria-level": r.level,
          "aria-setsize": r.size,
          "aria-posinset": r.pos,
          "aria-expanded": r.kids ? (r.open ? "true" : "false") : undefined,
          "aria-selected": props.selectionMode === "none" ? undefined : (isSel ? "true" : "false"),
          "aria-disabled": r.node.disabled ? "true" : undefined,
          className: cx("pm-tv-row", isSel && "pm-tv-selected", r.node.disabled && "pm-tv-disabled"),
          onClick: function () { if (r.node.disabled) return; focusState[1](r.id); if (props.selectionMode !== "none") sel[1](r.id); },
          onDoubleClick: function () {
            if (r.node.disabled) return;
            if (r.kids && props.expandsOnDoubleClick !== false) toggle(r.id, !r.open);
            if (props.onActivated) props.onActivated(r.id, r.node);
          },
          onKeyDown: function (e) { onKeyDown(e, r, idx); }
        }, cells);
      })
    );
  }

  // QTableView and QTableWidget.
  function cellValue(row, col, ci) {
    if (Array.isArray(row)) return row[ci];
    return row[col.key];
  }
  function compare(a, b) {
    if (a == null) return b == null ? 0 : -1;
    if (b == null) return 1;
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (a instanceof Date && b instanceof Date) return a - b;
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
  }

  function TableView(props) {
    var columns = props.columns || [];
    var source = props.rows || [];
    var editsState = useState({});
    var edits = editsState[0];
    var sortState = useControlled(props.sort, props.defaultSort || null, props.onSortChange);
    var sort = sortState[0];
    var behavior = props.selectionBehavior || "rows";
    var mode = props.selectionMode || (behavior === "rows" ? "extended" : "single");
    var sel = useControlled(props.selectedRows, props.defaultSelectedRows || [], props.onSelectionChanged);
    var curState = useState({ r: 0, c: 0 });
    var cur = curState[0];
    var editState = useState(null);
    var editing = editState[0];
    var anchor = useRef(null);
    var table = useRef(null);
    var sortable = props.sortingEnabled;

    function val(ri, col, ci) {
      var k = ri + ":" + (col.key != null ? col.key : ci);
      return Object.prototype.hasOwnProperty.call(edits, k) ? edits[k] : cellValue(source[ri], col, ci);
    }
    var order = source.map(function (_, i) { return i; });
    if (sort && sort.key != null) {
      var sci = -1;
      columns.forEach(function (col, i) { if (col.key === sort.key) sci = i; });
      if (sci >= 0) {
        order.sort(function (a, b) {
          var d = compare(val(a, columns[sci], sci), val(b, columns[sci], sci));
          return sort.order === "desc" ? -d : d;
        });
      }
    }
    function focusCell(r, c) {
      r = clamp(r, 0, order.length - 1);
      c = clamp(c, 0, columns.length - 1);
      curState[1]({ r: r, c: c });
      setTimeout(function () {
        var el = table.current && table.current.querySelector("[data-cell='" + r + ":" + c + "']");
        if (el) el.focus();
      }, 0);
      return r;
    }
    function selectRow(vr, e) {
      if (mode === "none") return;
      var ri = order[vr];
      var next = nextSelection(mode, sel[0], ri, e, anchor.current != null ? anchor.current : null);
      if (e && e.shiftKey && anchor.current != null) {
        var a = order.indexOf(anchor.current);
        var out = [];
        for (var k = Math.min(a, vr); k <= Math.max(a, vr); k++) out.push(order[k]);
        next = out;
      }
      if (!(e && e.shiftKey)) anchor.current = ri;
      sel[1](next);
    }
    function startEdit(vr, ci) {
      var col = columns[ci];
      if (!props.editable || col.editable === false || col.render) return;
      editState[1]({ r: vr, c: ci, text: String(val(order[vr], col, ci) == null ? "" : val(order[vr], col, ci)) });
    }
    function commitEdit() {
      if (!editing) return;
      var ri = order[editing.r], col = columns[editing.c];
      var old = val(ri, col, editing.c);
      var v = typeof old === "number" && editing.text.trim() !== "" && !isNaN(Number(editing.text)) ? Number(editing.text) : editing.text;
      if (props.onCellChanged) props.onCellChanged(ri, col.key != null ? col.key : editing.c, v);
      else {
        var next = Object.assign({}, edits);
        next[ri + ":" + (col.key != null ? col.key : editing.c)] = v;
        editsState[1](next);
      }
      var r = editing.r, c = editing.c;
      editState[1](null);
      focusCell(r, c);
    }
    function onKeyDown(e, vr, ci) {
      if (editing) return;
      var k = e.key, r = null, c = ci;
      if (k === "ArrowDown") r = vr + 1;
      else if (k === "ArrowUp") r = vr - 1;
      else if (k === "ArrowRight") { r = vr; c = ci + 1; }
      else if (k === "ArrowLeft") { r = vr; c = ci - 1; }
      else if (k === "Home") { r = e.ctrlKey ? 0 : vr; c = 0; }
      else if (k === "End") { r = e.ctrlKey ? order.length - 1 : vr; c = columns.length - 1; }
      else if (k === "PageDown") r = vr + 10;
      else if (k === "PageUp") r = vr - 10;
      else if (k === " ") { e.preventDefault(); selectRow(vr, mode === "extended" ? { ctrlKey: true } : null); return; }
      else if (k === "Enter" || k === "F2") {
        e.preventDefault();
        if (props.editable) startEdit(vr, ci);
        else if (props.onActivated) props.onActivated(order[vr], source[order[vr]]);
        return;
      } else if (k === "a" && (e.ctrlKey || e.metaKey) && mode === "extended") {
        e.preventDefault();
        sel[1](order.slice());
        return;
      }
      if (r == null) return;
      e.preventDefault();
      var nr = focusCell(r, c);
      if (behavior === "rows" && nr !== vr && !(e.ctrlKey && !e.shiftKey)) selectRow(nr, e.shiftKey ? e : null);
    }
    function headerClick(col) {
      if (!(col.sortable != null ? col.sortable : sortable)) return;
      var next = sort && sort.key === col.key ? { key: col.key, order: sort.order === "asc" ? "desc" : "asc" } : { key: col.key, order: "asc" };
      sortState[1](next);
    }
    return h("div", {
      className: cx("pm-tableview", props.showGrid !== false && "pm-tableview-grid", props.alternatingRowColors && "pm-tableview-alt", props.className),
      style: Object.assign({ height: props.height, maxHeight: props.maxHeight }, props.style)
    },
      h("table", { ref: table, role: "grid", "aria-label": props["aria-label"], "aria-multiselectable": mode === "extended" || mode === "multi" ? "true" : undefined, "aria-rowcount": source.length + 1 },
        h("colgroup", null,
          props.verticalHeader ? h("col", { style: { width: 44 } }) : null,
          columns.map(function (col, i) { return h("col", { key: i, style: { width: col.width } }); })),
        props.horizontalHeader === false ? null : h("thead", null, h("tr", null,
          props.verticalHeader ? h("th", { className: "pm-tv-corner", "aria-hidden": "true" }) : null,
          columns.map(function (col, i) {
            var isSort = sort && sort.key === col.key;
            var canSort = col.sortable != null ? col.sortable : sortable;
            return h("th", {
              key: i,
              scope: "col",
              "aria-sort": isSort ? (sort.order === "asc" ? "ascending" : "descending") : undefined,
              style: { textAlign: col.align }
            }, canSort
              ? h("button", { type: "button", className: cx("pm-th-sort", col.align === "right" && "pm-th-right"), onClick: function () { headerClick(col); } },
                  h("span", null, col.label),
                  h("span", { className: cx("pm-th-indicator", isSort && "pm-th-active"), "aria-hidden": "true" }, h(Icon, { name: isSort && sort.order === "desc" ? "sort-desc" : "sort-asc" })))
              : col.label);
          }))),
        h("tbody", null,
          order.length === 0 && props.emptyText ? h("tr", null, h("td", { colSpan: columns.length + (props.verticalHeader ? 1 : 0), className: "pm-tv-empty" }, props.emptyText)) : null,
          order.map(function (ri, vr) {
            var rowSel = sel[0].indexOf(ri) !== -1;
            var row = source[ri];
            return h("tr", {
              key: row && row.key != null ? row.key : ri,
              "aria-selected": mode === "none" || behavior !== "rows" ? undefined : (rowSel ? "true" : "false"),
              className: cx(rowSel && behavior === "rows" && "pm-tr-selected")
            },
              props.verticalHeader ? h("th", { scope: "row", className: "pm-tv-rowhead" }, vr + 1) : null,
              columns.map(function (col, ci) {
                var isCur = cur.r === vr && cur.c === ci;
                var isEdit = editing && editing.r === vr && editing.c === ci;
                var v = val(ri, col, ci);
                var content = col.render ? col.render(row, ri, v) : (v instanceof Date ? v.toLocaleDateString() : v);
                return h("td", {
                  key: ci,
                  role: "gridcell",
                  "data-cell": vr + ":" + ci,
                  tabIndex: isCur ? 0 : -1,
                  "aria-selected": behavior === "items" && mode !== "none" ? (isCur ? "true" : "false") : undefined,
                  className: cx(isCur && "pm-td-current", behavior === "items" && isCur && "pm-td-selected", col.align === "right" && "pm-td-num"),
                  style: { textAlign: col.align },
                  onClick: function (e) {
                    curState[1]({ r: vr, c: ci });
                    if (behavior === "rows") selectRow(vr, e);
                  },
                  onDoubleClick: function () {
                    if (props.editable) startEdit(vr, ci);
                    else if (props.onActivated) props.onActivated(ri, row);
                  },
                  onKeyDown: function (e) { onKeyDown(e, vr, ci); }
                }, isEdit ? h("input", {
                  className: "pm-input pm-input-sm pm-td-editor",
                  autoFocus: true,
                  value: editing.text,
                  "aria-label": typeof col.label === "string" ? col.label : "Edit cell",
                  onChange: function (e) { editState[1](Object.assign({}, editing, { text: e.target.value })); },
                  onKeyDown: function (e) {
                    if (e.key === "Enter") { e.preventDefault(); commitEdit(); }
                    else if (e.key === "Escape") { e.preventDefault(); var r = editing.r, c = editing.c; editState[1](null); focusCell(r, c); }
                  },
                  onBlur: commitEdit
                }) : content);
              })
            );
          })
        )
      )
    );
  }

  // QColumnView.
  function ColumnView(props) {
    var nodes = props.nodes || [];
    var c = useControlled(props.path, props.defaultPath || [], props.onPathChange);
    var path = c[0];
    var root = useRef(null);
    var width = num(props.columnWidth, 200);
    var columns = [{ list: nodes, prefix: "" }];
    var trail = [];
    var leaf = null;
    for (var d = 0; d < path.length; d++) {
      var list = columns[d].list;
      var idx = -1;
      list.forEach(function (n, i) { if (nodeId(n, columns[d].prefix + i) === path[d]) idx = i; });
      if (idx < 0) break;
      var node = list[idx];
      trail.push(node);
      if (node.children && node.children.length) columns.push({ list: node.children, prefix: columns[d].prefix + idx + "." });
      else { leaf = node; break; }
    }
    useEffect(function () {
      if (root.current) root.current.scrollLeft = root.current.scrollWidth;
    }, [path.join("/")]);
    function choose(depth, id, node, focusNext) {
      var next = path.slice(0, depth).concat([id]);
      c[1](next);
      if (props.onSelect) props.onSelect(node, next);
      if (focusNext) {
        setTimeout(function () {
          var col = root.current && root.current.querySelector("[data-col='" + (depth + 1) + "'] [data-cv]");
          if (col) col.focus();
        }, 0);
      }
    }
    function onKeyDown(e, depth, i, list) {
      var k = e.key;
      var items = root.current.querySelectorAll("[data-col='" + depth + "'] [data-cv]");
      if (k === "ArrowDown" || k === "ArrowUp") {
        e.preventDefault();
        var ni = clamp(i + (k === "ArrowDown" ? 1 : -1), 0, list.length - 1);
        choose(depth, nodeId(list[ni], columns[depth].prefix + ni), list[ni], false);
        if (items[ni]) items[ni].focus();
      } else if (k === "ArrowRight") {
        e.preventDefault();
        var n = list[i];
        if (n.children && n.children.length) {
          var first = n.children[0];
          choose(depth, nodeId(n, columns[depth].prefix + i), n, false);
          var next = path.slice(0, depth).concat([nodeId(n, columns[depth].prefix + i), nodeId(first, columns[depth].prefix + i + ".0")]);
          c[1](next);
          setTimeout(function () {
            var el = root.current && root.current.querySelector("[data-col='" + (depth + 1) + "'] [data-cv]");
            if (el) el.focus();
          }, 0);
        }
      } else if (k === "ArrowLeft" && depth > 0) {
        e.preventDefault();
        c[1](path.slice(0, depth));
        var prev = root.current.querySelector("[data-col='" + (depth - 1) + "'] [data-cv][aria-selected='true']");
        if (prev) prev.focus();
      } else if (k === "Enter" && props.onActivated) {
        props.onActivated(list[i], path);
      }
    }
    return h("div", { ref: root, className: cx("pm-columnview", props.className), style: Object.assign({ height: props.height || 260 }, props.style), role: "group", "aria-label": props["aria-label"] },
      columns.map(function (col, depth) {
        return h("div", { key: depth, "data-col": depth, role: "listbox", "aria-label": depth === 0 ? (props["aria-label"] || "Items") : (typeof trail[depth - 1].label === "string" ? trail[depth - 1].label : "Items"), className: "pm-cv-column", style: { width: width, flex: "0 0 " + width + "px" } },
          col.list.map(function (n, i) {
            var id = nodeId(n, col.prefix + i);
            var on = path[depth] === id;
            var hasKids = n.children && n.children.length;
            var tabbable = on || (path[depth] == null && i === 0);
            return h("div", {
              key: id,
              "data-cv": i,
              role: "option",
              tabIndex: tabbable ? 0 : -1,
              "aria-selected": on ? "true" : "false",
              className: cx("pm-cv-item", on && "pm-cv-selected", on && depth < path.length - 1 && "pm-cv-trail"),
              onClick: function () { choose(depth, id, n, false); },
              onDoubleClick: function () { if (props.onActivated) props.onActivated(n, path); },
              onKeyDown: function (e) { onKeyDown(e, depth, i, col.list); }
            },
              n.icon ? h("span", { className: "pm-cv-icon" }, visual(n.icon)) : null,
              h("span", { className: "pm-cv-label" }, n.label),
              hasKids ? h("span", { className: "pm-cv-arrow", "aria-hidden": "true" }, h(Icon, { name: "chevron-right" })) : null
            );
          })
        );
      }),
      leaf && props.preview ? h("div", { className: "pm-cv-preview", style: { minWidth: width } }, props.preview(leaf, path)) : null
    );
  }

  // QUndoView.
  function UndoView(props) {
    var commands = props.commands || [];
    var c = useControlled(props.index, num(props.defaultIndex, commands.length), props.onIndexChanged);
    var idx = clamp(c[0], 0, commands.length);
    var items = [props.emptyLabel || "Original state"].concat(commands).map(function (label, i) {
      return {
        key: i,
        label: label,
        icon: i === 0 ? "history" : undefined,
        muted: i > idx,
        trailing: props.cleanIndex === i ? h(P.Label, { size: "small", variant: "success" }, "Saved") : null
      };
    });
    return h(ListView, {
      items: items,
      "aria-label": props["aria-label"] || "Undo history",
      selectionMode: "single",
      selected: [idx],
      height: props.height,
      maxHeight: props.maxHeight,
      className: cx("pm-undoview", props.className),
      onSelectionChanged: function (s) { if (s.length && s[0] !== idx) c[1](s[0]); }
    });
  }

  // Splits "&File" into its label and mnemonic letter.
  function mnemonic(label) {
    if (typeof label !== "string") return { text: label, key: null, parts: [label] };
    var at = label.indexOf("&");
    if (at < 0 || at === label.length - 1) return { text: label, key: null, parts: [label] };
    var ch = label[at + 1];
    return { text: label.slice(0, at) + label.slice(at + 1), key: ch.toLowerCase(), parts: [label.slice(0, at), h("span", { key: "m", className: "pm-mnemonic" }, ch), label.slice(at + 2)] };
  }

  // QMenuBar.
  function MenuBar(props) {
    var menus = props.menus || [];
    var openState = useState(props.defaultOpenIndex != null ? props.defaultOpenIndex : -1);
    var open = openState[0];
    var focusState = useState(props.defaultOpenIndex || 0);
    var altState = useState(false);
    var root = useRef(null);
    var parsed = menus.map(function (m) { return mnemonic(m.label); });
    useDismiss(root, open >= 0, function (why) {
      var was = open;
      openState[1](-1);
      if (why === "escape") focusTop(was);
    });
    useEffect(function () {
      function down(e) {
        if (e.key === "Alt") altState[1](true);
        else if (e.altKey && !e.ctrlKey && !e.metaKey) {
          var k = e.key.toLowerCase();
          for (var i = 0; i < parsed.length; i++) {
            if (parsed[i].key === k) { e.preventDefault(); focusState[1](i); openState[1](i); return; }
          }
        }
      }
      function up(e) { if (e.key === "Alt") altState[1](false); }
      function blur() { altState[1](false); }
      window.addEventListener("keydown", down);
      window.addEventListener("keyup", up);
      window.addEventListener("blur", blur);
      return function () {
        window.removeEventListener("keydown", down);
        window.removeEventListener("keyup", up);
        window.removeEventListener("blur", blur);
      };
    }, [menus.length]);
    function focusTop(i) {
      var el = root.current && root.current.querySelector("[data-top='" + i + "']");
      if (el) el.focus();
    }
    function go(i, keepOpen) {
      var n = (i + menus.length) % menus.length;
      focusState[1](n);
      if (keepOpen) openState[1](n);
      focusTop(n);
    }
    return h("div", { ref: root, role: "menubar", "aria-label": props["aria-label"] || "Menu bar", className: cx("pm-menubar", altState[0] && "pm-menubar-alt", props.className) },
      menus.map(function (m, i) {
        var isOpen = open === i;
        return h("div", { key: i, className: cx("pm-menubar-entry", isOpen && "pm-menubar-entry-open") },
          h("button", {
            type: "button",
            role: "menuitem",
            "data-top": i,
            tabIndex: i === focusState[0] ? 0 : -1,
            "aria-haspopup": "menu",
            "aria-expanded": isOpen ? "true" : "false",
            disabled: m.disabled,
            className: cx("pm-menubar-item", isOpen && "pm-menubar-item-open"),
            onClick: function () { focusState[1](i); openState[1](isOpen ? -1 : i); },
            onMouseEnter: function () { if (open >= 0 && open !== i) { focusState[1](i); openState[1](i); } },
            onKeyDown: function (e) {
              var k = e.key;
              if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); go(i + (k === "ArrowRight" ? 1 : -1), open >= 0); }
              else if (k === "ArrowDown" || k === "Enter" || k === " ") { e.preventDefault(); openState[1](i); }
              else if (k === "ArrowUp") { e.preventDefault(); openState[1](i); }
            }
          }, parsed[i].parts),
          isOpen ? h("div", { className: "pm-overlay pm-qmenu pm-menubar-menu" },
            h(MenuList, {
              items: m.items,
              autoFocus: props.defaultOpenIndex == null,
              "aria-label": parsed[i].text,
              onSelect: function (it, ii) {
                if (props.onSelect) props.onSelect(it, i, ii);
                openState[1](-1);
                focusTop(i);
              },
              onNavigate: function (dir) { go(i + dir, true); },
              onClose: function (why) { openState[1](-1); if (why !== "tab") focusTop(i); }
            })) : null
        );
      }),
      props.cornerWidget ? h("div", { className: "pm-menubar-corner" }, props.cornerWidget) : null
    );
  }

  // QToolBar.
  function ToolBar(props) {
    var items = props.items || [];
    var vertical = props.orientation === "vertical";
    var root = useRef(null);
    var style = props.toolButtonStyle || "iconOnly";
    function onKeyDown(e) {
      var prev = vertical ? "ArrowUp" : "ArrowLeft", next = vertical ? "ArrowDown" : "ArrowRight";
      if (e.key !== prev && e.key !== next && e.key !== "Home" && e.key !== "End") return;
      if (e.target.tagName === "INPUT" || e.target.getAttribute("role") === "combobox") return;
      var list = Array.prototype.slice.call(root.current.querySelectorAll(":scope > .pm-toolbar-items > * button:not(:disabled):not([tabindex='-1']), :scope > .pm-toolbar-items > button:not(:disabled)"));
      var at = list.indexOf(document.activeElement);
      if (at < 0) return;
      e.preventDefault();
      var to = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (at + (e.key === next ? 1 : -1) + list.length) % list.length;
      list[to].focus();
    }
    return h("div", {
      ref: root,
      role: "toolbar",
      "aria-label": props["aria-label"],
      "aria-orientation": vertical ? "vertical" : "horizontal",
      className: cx("pm-toolbar", vertical && "pm-toolbar-vertical", props.floating && "pm-toolbar-floating", props.className),
      onKeyDown: onKeyDown,
      style: props.style
    },
      props.movable ? h("span", { className: "pm-toolbar-handle", "aria-hidden": "true" }, h(Icon, { name: "grabber" })) : null,
      h("div", { className: "pm-toolbar-items" },
        items.map(function (it, i) {
          if (it.separator) return h("span", { key: i, role: "separator", "aria-orientation": vertical ? "horizontal" : "vertical", className: "pm-toolbar-sep" });
          if (it.widget) return h("span", { key: it.key || i, className: "pm-toolbar-widget" }, it.widget);
          if (it.spacer) return h("span", { key: i, className: "pm-toolbar-spacer" });
          return h(ToolButton, Object.assign({ key: it.key || i, buttonStyle: it.buttonStyle || style, size: props.size }, it));
        }),
        props.children)
    );
  }

  // QStatusBar.
  function StatusBar(props) {
    return h("div", { className: cx("pm-statusbar", props.className), style: props.style },
      h("span", { className: "pm-statusbar-message", role: "status", "aria-live": "polite" }, props.message || ""),
      props.children ? h("span", { className: "pm-statusbar-widgets" }, props.children) : null,
      h("span", { className: "pm-statusbar-spacer" }),
      props.permanent ? h("span", { className: "pm-statusbar-permanent" }, props.permanent) : null,
      props.sizeGrip ? h(SizeGrip, { onResize: props.onResize, onResizeStart: props.onResizeStart }) : null
    );
  }

  // QDockWidget.
  function DockWidget(props) {
    var vis = useControlled(props.visible, true, props.onVisibilityChanged);
    var fl = useControlled(props.floating, !!props.defaultFloating, props.onFloatChanged);
    var titleId = useId();
    if (!vis[0]) return null;
    var closable = props.closable !== false;
    var floatable = props.floatable !== false;
    return h("section", {
      "aria-labelledby": titleId,
      className: cx("pm-dock", fl[0] && "pm-dock-floating", props.className),
      style: props.style
    },
      props.titleBarHidden ? null : h("header", { className: "pm-dock-title" },
        props.icon ? visual(props.icon) : null,
        h("h3", { id: titleId, className: "pm-dock-heading" }, props.title),
        props.actions || null,
        floatable ? h(IconButton, { icon: fl[0] ? "screen-normal" : "screen-full", size: "small", variant: "invisible", "aria-label": fl[0] ? "Dock" : "Float", "aria-pressed": fl[0] ? "true" : "false", onClick: function () { fl[1](!fl[0]); } }) : null,
        closable ? h(IconButton, { icon: "x", size: "small", variant: "invisible", "aria-label": "Close " + (typeof props.title === "string" ? props.title : "panel"), onClick: function () { vis[1](false); if (props.onClose) props.onClose(); } }) : null
      ),
      h("div", { className: "pm-dock-body" }, props.children)
    );
  }

  // QMainWindow: menu bar, toolbars, docks around a central widget, status bar.
  function MainWindow(props) {
    var center = props.bottomDock
      ? h(Splitter, { orientation: "vertical", defaultSizes: props.bottomDockSize ? [1 - props.bottomDockSize, props.bottomDockSize] : [0.7, 0.3] },
          h("div", { className: "pm-mw-central" }, props.central),
          props.bottomDock)
      : h("div", { className: "pm-mw-central" }, props.central);
    var panes = [];
    var weights = [];
    if (props.leftDock) { panes.push(props.leftDock); weights.push(props.leftDockSize || 0.24); }
    panes.push(center);
    weights.push(1);
    if (props.rightDock) { panes.push(props.rightDock); weights.push(props.rightDockSize || 0.24); }
    var mid = 1 - weights.reduce(function (a, b, i) { return a + (panes[i] === center ? 0 : b); }, 0);
    weights = weights.map(function (w, i) { return panes[i] === center ? mid : w; });
    return h("div", { className: cx("pm-mainwindow", props.className), style: Object.assign({ height: props.height || 480 }, props.style) },
      props.windowTitle ? h("div", { className: "pm-mw-titlebar" }, props.windowIcon ? visual(props.windowIcon) : null, h("span", { className: "pm-mw-title" }, props.windowTitle)) : null,
      props.menuBar ? h("div", { className: "pm-mw-menubar" }, props.menuBar) : null,
      props.toolBars ? h("div", { className: "pm-mw-toolbars" }, props.toolBars) : null,
      h("div", { className: "pm-mw-body" },
        panes.length > 1 ? h(Splitter, { defaultSizes: weights }, panes) : center),
      props.statusBar ? h("div", { className: "pm-mw-status" }, props.statusBar) : null
    );
  }

  // QMdiArea and QMdiSubWindow.
  function MdiArea(props) {
    var areaRef = useRef(null);
    var winsState = useState(function () {
      return (props.windows || []).map(function (w, i) {
        return Object.assign({ x: 24 + i * 28, y: 20 + i * 28, width: 280, height: 180 }, w, { id: w.id != null ? String(w.id) : String(i), state: w.minimized ? "min" : w.maximized ? "max" : "normal" });
      });
    });
    var wins = winsState[0];
    var orderState = useState(wins.map(function (w) { return w.id; }));
    var order = orderState[0];
    var active = order[order.length - 1];
    var tabbed = props.viewMode === "tabbed";
    var drag = useRef(null);

    function update(id, patch) {
      winsState[1](function (list) { return list.map(function (w) { return w.id === id ? Object.assign({}, w, typeof patch === "function" ? patch(w) : patch) : w; }); });
    }
    function activate(id) {
      if (order[order.length - 1] === id) return;
      orderState[1](order.filter(function (x) { return x !== id; }).concat([id]));
      if (props.onSubWindowActivated) props.onSubWindowActivated(id);
    }
    function close(id) {
      if (props.onClose) props.onClose(id);
      winsState[1](wins.filter(function (w) { return w.id !== id; }));
      orderState[1](order.filter(function (x) { return x !== id; }));
    }
    function bounds() {
      var r = areaRef.current.getBoundingClientRect();
      return { w: r.width, h: r.height };
    }
    function cascade() {
      var b = bounds();
      var list = wins.filter(function (w) { return w.state !== "min"; });
      winsState[1](wins.map(function (w) {
        var i = list.indexOf(w);
        if (i < 0) return w;
        return Object.assign({}, w, { state: "normal", x: 12 + i * 28, y: 12 + i * 28, width: Math.max(220, b.w * 0.6), height: Math.max(140, b.h * 0.6) });
      }));
    }
    function tile() {
      var b = bounds();
      var list = wins.filter(function (w) { return w.state !== "min"; });
      var cols = Math.ceil(Math.sqrt(list.length)) || 1;
      var rows = Math.ceil(list.length / cols) || 1;
      var cw = b.w / cols, ch = b.h / rows;
      winsState[1](wins.map(function (w) {
        var i = list.indexOf(w);
        if (i < 0) return w;
        return Object.assign({}, w, { state: "normal", x: (i % cols) * cw + 4, y: Math.floor(i / cols) * ch + 4, width: cw - 8, height: ch - 8 });
      }));
    }
    var minimized = wins.filter(function (w) { return w.state === "min"; });

    if (tabbed) {
      return h("div", { className: cx("pm-mdi pm-mdi-tabbed", props.className), style: { height: props.height || 360 } },
        h(TabBar, {
          tabs: wins.map(function (w) { return { key: w.id, label: w.title, icon: w.icon, content: w.content, closable: true }; }),
          currentIndex: Math.max(0, wins.map(function (w) { return w.id; }).indexOf(active)),
          onCurrentChanged: function (i) { if (wins[i]) activate(wins[i].id); },
          onTabCloseRequested: function (i) { close(wins[i].id); },
          "aria-label": props["aria-label"] || "Documents"
        }));
    }
    return h("div", { className: cx("pm-mdi-wrap", props.className) },
      props.controls ? h("div", { className: "pm-mdi-controls" },
        h(Button, { size: "small", leadingVisual: "duplicate", onClick: cascade }, "Cascade"),
        h(Button, { size: "small", leadingVisual: "apps", onClick: tile }, "Tile")) : null,
      h("div", { ref: areaRef, className: "pm-mdi", role: "group", "aria-label": props["aria-label"] || "Documents", style: { height: props.height || 360 } },
        wins.map(function (w) {
          if (w.state === "min") return null;
          var max = w.state === "max";
          var z = order.indexOf(w.id) + 1;
          return h("section", {
            key: w.id,
            role: "dialog",
            "aria-label": typeof w.title === "string" ? w.title : undefined,
            className: cx("pm-mdi-win", w.id === active && "pm-mdi-active", max && "pm-mdi-max"),
            style: max ? { zIndex: z } : { left: w.x, top: w.y, width: w.width, height: w.height, zIndex: z },
            onPointerDownCapture: function () { activate(w.id); }
          },
            h("header", {
              className: "pm-mdi-title",
              onPointerDown: function (e) {
                if (max || e.button !== 0 || e.target.closest("button")) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { id: w.id, x: e.clientX - w.x, y: e.clientY - w.y };
              },
              onPointerMove: function (e) {
                var d = drag.current;
                if (!d || d.id !== w.id) return;
                var b = bounds();
                update(w.id, { x: clamp(e.clientX - d.x, -w.width + 60, b.w - 60), y: clamp(e.clientY - d.y, 0, b.h - 32) });
              },
              onPointerUp: function () { drag.current = null; },
              onDoubleClick: function (e) { if (!e.target.closest("button")) update(w.id, { state: max ? "normal" : "max" }); }
            },
              w.icon ? visual(w.icon) : null,
              h("span", { className: "pm-mdi-name" }, w.title),
              h(IconButton, { icon: "dash", size: "small", variant: "invisible", "aria-label": "Minimise", onClick: function () { update(w.id, { state: "min" }); } }),
              h(IconButton, { icon: max ? "screen-normal" : "screen-full", size: "small", variant: "invisible", "aria-label": max ? "Restore" : "Maximise", onClick: function () { update(w.id, { state: max ? "normal" : "max" }); } }),
              h(IconButton, { icon: "x", size: "small", variant: "invisible", "aria-label": "Close", onClick: function () { close(w.id); } })
            ),
            h("div", { className: "pm-mdi-body" }, w.content),
            max ? null : h(SizeGrip, {
              className: "pm-mdi-grip",
              onResizeStart: function () { drag.current = { id: w.id, w: w.width, h: w.height }; },
              onResize: function (dx, dy) {
                var d = drag.current;
                if (!d || d.id !== w.id || d.w == null) return;
                update(w.id, { width: Math.max(180, d.w + dx), height: Math.max(110, d.h + dy) });
              }
            })
          );
        }),
        minimized.length ? h("div", { className: "pm-mdi-shelf" }, minimized.map(function (w) {
          return h("button", { key: w.id, type: "button", className: "pm-mdi-mini", onClick: function () { update(w.id, { state: "normal" }); activate(w.id); } },
            w.icon ? visual(w.icon) : null, h("span", null, w.title), h(Icon, { name: "screen-full", size: 12 }));
        })) : null
      )
    );
  }

  // QMessageBox.
  var MSG_ICON = {
    information: { icon: "info", tone: "info", title: "Note" },
    warning: { icon: "alert", tone: "attention", title: "Warning" },
    critical: { icon: "stop", tone: "danger", title: "Error" },
    question: { icon: "question", tone: "accent", title: "Question" }
  };

  function MessageBox(props) {
    var kind = MSG_ICON[props.icon] || null;
    var details = useState(false);
    var check = useState(!!props.checkBoxChecked);
    var buttons = props.buttons || ["ok"];
    var title = props.title || props.text;
    var main = props.title ? props.text : null;
    function done(name) {
      if (props.onButton) props.onButton(name, { checkBoxChecked: check[0] });
    }
    var escape = props.escapeButton || buttons.filter(function (b) { var n = normalizeButton(b); return n.role === "reject" || n.role === "no"; }).map(function (b) { return normalizeButton(b).name; })[0];
    return h(Dialog, {
      inline: props.inline,
      title: title,
      width: props.width || "small",
      className: cx("pm-msgbox-dialog", props.className),
      onClose: props.onClose || (escape ? function () { done(escape); } : undefined),
      footer: h(DialogButtonBox, { buttons: buttons, defaultButton: props.defaultButton, onClicked: done })
    },
      h("div", { className: "pm-msgbox", role: props.icon === "critical" || props.icon === "warning" ? "alert" : undefined },
        kind ? h("span", { className: "pm-msgbox-icon pm-msgbox-icon-" + kind.tone }, h(Icon, { name: kind.icon, size: 24, "aria-label": kind.title })) : null,
        h("div", { className: "pm-msgbox-text" },
          main ? h("p", { className: "pm-msgbox-main" }, main) : null,
          props.informativeText ? h("p", { className: "pm-msgbox-info" }, props.informativeText) : null,
          props.children,
          props.checkBox ? h(P.Checkbox, { label: props.checkBox, checked: check[0], onChange: function (e) { check[1](e.target.checked); if (props.onCheckBoxChange) props.onCheckBoxChange(e.target.checked); } }) : null,
          props.detailedText ? h("div", { className: "pm-msgbox-details" },
            h(Button, { size: "small", variant: "invisible", trailingVisual: details[0] ? "chevron-up" : "chevron-down", "aria-expanded": details[0] ? "true" : "false", onClick: function () { details[1](!details[0]); } }, details[0] ? "Hide details" : "Show details"),
            h(P.Collapse, { open: details[0] }, h("pre", { className: "pm-msgbox-pre" }, props.detailedText))) : null
        )
      )
    );
  }

  // QInputDialog.
  function InputDialog(props) {
    var mode = props.inputMode || "text";
    var initial = props.value != null ? props.value : props.defaultValue != null ? props.defaultValue : (mode === "int" || mode === "double" ? num(props.min, 0) : mode === "item" ? (props.items && props.items[0]) || "" : "");
    var v = useState(initial);
    var field;
    var common = { label: props.label || "Value", autoFocus: !props.inline };
    if (mode === "int" || mode === "double") {
      field = h(SpinBox, Object.assign({}, common, { value: v[0], onChange: v[1], min: props.min, max: props.max, step: props.step, decimals: mode === "double" ? num(props.decimals, 2) : 0, prefix: props.prefix, suffix: props.suffix }));
    } else if (mode === "item") {
      field = props.editable
        ? h(ComboBox, Object.assign({}, common, { options: props.items || [], value: v[0], onChange: v[1] }))
        : h(P.Select, { label: common.label, options: props.items || [], value: v[0], onChange: function (e) { v[1](e.value); } });
    } else if (props.multiline) {
      field = h(P.Textarea, Object.assign({}, common, { value: v[0], rows: 4, onChange: function (e) { v[1](e.target.value); } }));
    } else {
      field = h(P.TextField, Object.assign({}, common, { value: v[0], type: props.textEchoMode === "password" ? "password" : "text", placeholder: props.placeholder, onChange: function (e) { v[1](e.target.value); } }));
    }
    function accept() { if (props.onAccept) props.onAccept(v[0]); }
    return h(Dialog, {
      inline: props.inline,
      title: props.title || "Enter a value",
      width: "small",
      className: props.className,
      onClose: props.onReject,
      footer: h(DialogButtonBox, {
        buttons: [{ name: "cancel", label: props.cancelLabel || "Cancel", role: "reject" }, { name: "ok", label: props.okLabel || "OK", role: "accept" }],
        onClicked: function (n) { if (n === "ok") accept(); else if (props.onReject) props.onReject(); }
      })
    },
      h("form", { className: "pm-inputdialog", onSubmit: function (e) { e.preventDefault(); accept(); } },
        props.text ? h("p", { className: "pm-muted" }, props.text) : null,
        field)
    );
  }

  // QProgressDialog. maximum 0 means busy, as in Qt.
  function ProgressDialog(props) {
    var min = num(props.minimum, 0);
    var max = num(props.maximum, 100);
    var value = num(props.value, min);
    var busy = max === min;
    var shown = useState(!props.minimumDuration);
    useEffect(function () {
      if (!props.minimumDuration) return undefined;
      var t = setTimeout(function () { shown[1](true); }, props.minimumDuration);
      return function () { clearTimeout(t); };
    }, []);
    var finished = !busy && value >= max;
    if (!shown[0] || (finished && props.autoClose !== false)) return null;
    var pct = busy ? undefined : clamp((value - min) / (max - min) * 100, 0, 100);
    return h(Dialog, {
      inline: props.inline,
      title: props.title || "Working",
      width: "small",
      className: props.className,
      footer: props.cancelButtonText === null ? null : h(Button, { onClick: props.onCancel }, props.cancelButtonText || "Cancel")
    },
      h("div", { className: "pm-progressdialog" },
        props.labelText ? h("p", null, props.labelText) : null,
        h(P.ProgressBar, { value: pct, "aria-label": typeof props.labelText === "string" ? props.labelText : "Progress" }),
        busy ? null : h("span", { className: "pm-progressdialog-pct" }, Math.round(pct) + "%"))
    );
  }

  // QErrorMessage: queues messages and remembers the ones not to show again.
  function ErrorMessage(props) {
    var queue = useState(function () { return [].concat(props.messages || (props.message ? [props.message] : [])); });
    var suppressed = useState([]);
    var again = useState(true);
    var last = useRef(props.message);
    useEffect(function () {
      if (props.message && props.message !== last.current) queue[1](queue[0].concat([props.message]));
      last.current = props.message;
    }, [props.message]);
    var pending = queue[0].filter(function (m) { return suppressed[0].indexOf(m) === -1; });
    if (!pending.length) return null;
    var current = pending[0];
    function ok() {
      if (!again[0]) suppressed[1](suppressed[0].concat([current]));
      var rest = queue[0].slice(queue[0].indexOf(current) + 1);
      queue[1](rest);
      again[1](true);
      if (!rest.filter(function (m) { return m !== current && suppressed[0].indexOf(m) === -1; }).length && props.onClose) props.onClose();
    }
    return h(Dialog, {
      inline: props.inline,
      title: props.title || "Something went wrong",
      subtitle: pending.length > 1 ? (pending.length - 1) + " more after this" : undefined,
      width: "small",
      className: props.className,
      onClose: ok,
      footer: h(Button, { variant: "primary", onClick: ok }, "OK")
    },
      h("div", { className: "pm-msgbox" },
        h("span", { className: "pm-msgbox-icon pm-msgbox-icon-attention" }, h(Icon, { name: "alert", size: 24 })),
        h("div", { className: "pm-msgbox-text" },
          h("p", { className: "pm-msgbox-main" }, current),
          h(P.Checkbox, { label: "Show this message again", checked: again[0], onChange: function (e) { again[1](e.target.checked); } })))
    );
  }

  // Colour maths for ColorDialog.
  function hexToRgb(hex) {
    var s = String(hex || "").trim().replace("#", "");
    if (s.length === 3 || s.length === 4) s = s.split("").map(function (c) { return c + c; }).join("");
    if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) return null;
    return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16), a: s.length === 8 ? parseInt(s.slice(6, 8), 16) / 255 : 1 };
  }
  function cssToRgb(str) {
    var hex = hexToRgb(str);
    if (hex) return hex;
    var m = /rgba?\(([^)]+)\)/.exec(str || "");
    if (!m) return null;
    var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p[3] != null ? p[3] : 1 };
  }
  function rgbToHex(c, alpha) {
    function x(n) { return ("0" + Math.round(clamp(n, 0, 255)).toString(16)).slice(-2); }
    return "#" + x(c.r) + x(c.g) + x(c.b) + (alpha && c.a < 1 ? x(c.a * 255) : "");
  }
  function rgbToHsv(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, hh = 0;
    if (d) {
      if (mx === r) hh = ((g - b) / d) % 6;
      else if (mx === g) hh = (b - r) / d + 2;
      else hh = (r - g) / d + 4;
      hh = (hh * 60 + 360) % 360;
    }
    return { h: hh, s: mx ? d / mx : 0, v: mx, a: c.a };
  }
  function hsvToRgb(c) {
    var f = function (n) { var k = (n + c.h / 60) % 6; return c.v - c.v * c.s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255, a: c.a };
  }

  var THEME_SWATCHES = ["bgColor-accent-emphasis", "bgColor-success-emphasis", "bgColor-attention-emphasis", "bgColor-severe-emphasis", "bgColor-danger-emphasis", "bgColor-done-emphasis", "bgColor-info-emphasis", "fgColor-default", "fgColor-muted", "bgColor-muted", "bgColor-default"];

  function useThemeSwatches(ref) {
    var s = useState([]);
    useEffect(function () {
      var el = ref.current || document.documentElement;
      var cs = getComputedStyle(el);
      s[1](THEME_SWATCHES.map(function (name) {
        var rgb = cssToRgb(cs.getPropertyValue("--" + name).trim());
        return rgb ? { name: name, hex: rgbToHex(rgb) } : null;
      }).filter(Boolean));
    }, []);
    return s[0];
  }

  // A 2D drag surface used by ColorDialog's saturation and value square.
  function usePad(onMove) {
    var active = useRef(false);
    function at(e) {
      var r = e.currentTarget.getBoundingClientRect();
      onMove(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1));
    }
    return {
      onPointerDown: function (e) { if (e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); active.current = true; at(e); e.currentTarget.focus(); },
      onPointerMove: function (e) { if (active.current) at(e); },
      onPointerUp: function () { active.current = false; }
    };
  }

  // QColorDialog.
  function ColorDialog(props) {
    var root = useRef(null);
    var start = hexToRgb(props.value || props.defaultValue || "#8839ef") || { r: 136, g: 57, b: 239, a: 1 };
    var hsvState = useState(rgbToHsv(start));
    var hsv = hsvState[0];
    var original = useRef(rgbToHex(start, props.showAlpha));
    var custom = useState(props.customColors || []);
    var hexDraft = useState(null);
    var swatches = useThemeSwatches(root);
    var rgb = hsvToRgb(hsv);
    var hex = rgbToHex(rgb, props.showAlpha);
    function set(next) {
      hsvState[1](next);
      hexDraft[1](null);
      if (props.onChange) props.onChange(rgbToHex(hsvToRgb(next), props.showAlpha));
    }
    function setRgb(patch) { set(rgbToHsv(Object.assign({}, rgb, patch))); }
    var pad = usePad(function (x, y) { set(Object.assign({}, hsv, { s: x, v: 1 - y })); });
    var hueColor = rgbToHex(hsvToRgb({ h: hsv.h, s: 1, v: 1, a: 1 }));
    function spin(label, value, max, onChange, suffix) {
      return h(SpinBox, { label: label, size: "small", value: Math.round(value), min: 0, max: max, suffix: suffix, onChange: onChange });
    }
    var body = h("div", { ref: root, className: "pm-colordlg" },
      h("div", { className: "pm-colordlg-pickers" },
        h("div", Object.assign({
          className: "pm-colordlg-sv",
          role: "slider",
          tabIndex: 0,
          "aria-label": "Saturation and brightness",
          "aria-valuetext": "Saturation " + Math.round(hsv.s * 100) + "%, brightness " + Math.round(hsv.v * 100) + "%",
          style: { backgroundColor: hueColor },
          onKeyDown: function (e) {
            var d = e.shiftKey ? 0.1 : 0.02;
            var m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }[e.key];
            if (!m) return;
            e.preventDefault();
            set(Object.assign({}, hsv, { s: clamp(hsv.s + m[0], 0, 1), v: clamp(hsv.v + m[1], 0, 1) }));
          }
        }, pad), h("span", { className: "pm-colordlg-marker", style: { left: hsv.s * 100 + "%", top: (1 - hsv.v) * 100 + "%", background: rgbToHex(rgb) } })),
        h("div", { className: "pm-colordlg-hue" }, h(Slider, { "aria-label": "Hue", min: 0, max: 359, value: Math.round(hsv.h), onChange: function (v) { set(Object.assign({}, hsv, { h: v })); } })),
        props.showAlpha ? h("div", { className: "pm-colordlg-alpha", style: { "--pm-alpha-color": rgbToHex(rgb) } }, h(Slider, { "aria-label": "Opacity", min: 0, max: 100, value: Math.round(hsv.a * 100), onChange: function (v) { set(Object.assign({}, hsv, { a: v / 100 })); } })) : null
      ),
      h("div", { className: "pm-colordlg-side" },
        h("div", { className: "pm-colordlg-compare", role: "img", "aria-label": "Current colour " + original.current + ", new colour " + hex },
          h("span", { style: { background: original.current } }), h("span", { style: { background: hex } })),
        h(P.TextField, {
          label: "Hex",
          size: "small",
          value: hexDraft[0] != null ? hexDraft[0] : hex,
          onChange: function (e) {
            hexDraft[1](e.target.value);
            var c = hexToRgb(e.target.value);
            if (c) { hsvState[1](rgbToHsv(c)); if (props.onChange) props.onChange(rgbToHex(c, props.showAlpha)); }
          },
          onBlur: function () { hexDraft[1](null); }
        }),
        h("div", { className: "pm-colordlg-grid" },
          spin("Red", rgb.r, 255, function (v) { setRgb({ r: v }); }),
          spin("Hue", hsv.h, 359, function (v) { set(Object.assign({}, hsv, { h: v })); }),
          spin("Green", rgb.g, 255, function (v) { setRgb({ g: v }); }),
          spin("Sat", hsv.s * 100, 100, function (v) { set(Object.assign({}, hsv, { s: v / 100 })); }, "%"),
          spin("Blue", rgb.b, 255, function (v) { setRgb({ b: v }); }),
          spin("Val", hsv.v * 100, 100, function (v) { set(Object.assign({}, hsv, { v: v / 100 })); }, "%"),
          props.showAlpha ? spin("Alpha", hsv.a * 100, 100, function (v) { set(Object.assign({}, hsv, { a: v / 100 })); }, "%") : null)
      ),
      h("div", { className: "pm-colordlg-swatches" },
        h("span", { className: "pm-field-label" }, "Theme colours"),
        h("div", { className: "pm-colordlg-row" }, swatches.map(function (s) {
          return h("button", { key: s.name, type: "button", className: cx("pm-swatch", s.hex === rgbToHex(rgb) && "pm-swatch-on"), style: { background: s.hex }, "aria-label": s.name + " " + s.hex, title: s.name, onClick: function () { var c = hexToRgb(s.hex); c.a = hsv.a; set(rgbToHsv(c)); } });
        })),
        h("span", { className: "pm-field-label" }, "Custom colours"),
        h("div", { className: "pm-colordlg-row" },
          custom[0].map(function (cHex, i) {
            return h("button", { key: i, type: "button", className: "pm-swatch", style: { background: cHex }, "aria-label": "Custom colour " + cHex, onClick: function () { var c = hexToRgb(cHex); if (c) set(rgbToHsv(c)); } });
          }),
          h(Button, { size: "small", leadingVisual: "plus", onClick: function () { custom[1](custom[0].concat([hex]).slice(-12)); } }, "Add to custom colours"))
      )
    );
    if (props.noButtons) return h("div", { className: cx("pm-colordlg-embed", props.className) }, body);
    return h(Dialog, {
      inline: props.inline,
      title: props.title || "Choose a colour",
      width: "large",
      className: props.className,
      onClose: props.onReject,
      footer: h(DialogButtonBox, { buttons: ["cancel", "ok"], onClicked: function (n) { if (n === "ok") { if (props.onAccept) props.onAccept(hex); } else if (props.onReject) props.onReject(); } })
    }, body);
  }

  // QFontDialog.
  var FONT_STYLES = [
    { name: "Light", weight: 300 }, { name: "Regular", weight: 400 }, { name: "Medium", weight: 500 }, { name: "Semibold", weight: 600 }, { name: "Bold", weight: 700 },
    { name: "Light italic", weight: 300, italic: true }, { name: "Italic", weight: 400, italic: true }, { name: "Bold italic", weight: 700, italic: true }
  ];
  var FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64, 72];

  function FontDialog(props) {
    var families = (props.families || DEFAULT_FONTS.map(function (f) { return f.family; }));
    var init = Object.assign({ family: families[0], style: "Regular", size: 14, underline: false, strikeout: false }, props.value || props.defaultValue);
    var f = useState(init);
    var font = f[0];
    var filter = useState("");
    var sizeDraft = useState(null);
    function set(patch) {
      var next = Object.assign({}, font, patch);
      f[1](next);
      if (props.onChange) props.onChange(next);
    }
    var shownFamilies = families.filter(function (n) { return n.toLowerCase().indexOf(filter[0].toLowerCase()) !== -1; });
    var style = FONT_STYLES.filter(function (s) { return s.name === font.style; })[0] || FONT_STYLES[1];
    var famIdx = shownFamilies.indexOf(font.family);
    var styleIdx = FONT_STYLES.indexOf(style);
    var sizeIdx = FONT_SIZES.indexOf(font.size);
    var body = h("div", { className: "pm-fontdlg" },
      h("div", { className: "pm-fontdlg-col" },
        h(P.TextField, { label: "Family", size: "small", value: filter[0], placeholder: font.family, leadingVisual: "search", onChange: function (e) { filter[1](e.target.value); } }),
        h(ListView, {
          "aria-label": "Font family",
          height: 196,
          items: shownFamilies.map(function (n) { return { key: n, label: h("span", { style: { fontFamily: fontStack(n) } }, n) }; }),
          selected: famIdx >= 0 ? [famIdx] : [],
          onSelectionChanged: function (s) { if (s.length) set({ family: shownFamilies[s[0]] }); }
        })),
      h("div", { className: "pm-fontdlg-col" },
        h("span", { className: "pm-field-label" }, "Style"),
        h(ListView, {
          "aria-label": "Font style",
          height: 196,
          items: FONT_STYLES.map(function (s) { return { key: s.name, label: h("span", { style: { fontWeight: s.weight, fontStyle: s.italic ? "italic" : "normal" } }, s.name) }; }),
          selected: [styleIdx],
          onSelectionChanged: function (s) { if (s.length) set({ style: FONT_STYLES[s[0]].name }); }
        })),
      h("div", { className: "pm-fontdlg-col pm-fontdlg-size" },
        h(P.TextField, {
          label: "Size",
          size: "small",
          inputMode: "numeric",
          value: sizeDraft[0] != null ? sizeDraft[0] : String(font.size),
          onChange: function (e) { sizeDraft[1](e.target.value); var n = parseFloat(e.target.value); if (n > 0 && n <= 400) set({ size: n }); },
          onBlur: function () { sizeDraft[1](null); }
        }),
        h(ListView, {
          "aria-label": "Font size",
          height: 196,
          items: FONT_SIZES.map(function (s) { return { key: s, label: String(s) }; }),
          selected: sizeIdx >= 0 ? [sizeIdx] : [],
          onSelectionChanged: function (s) { if (s.length) { sizeDraft[1](null); set({ size: FONT_SIZES[s[0]] }); } }
        })),
      h("div", { className: "pm-fontdlg-bottom" },
        h(GroupBox, { title: "Effects" },
          h(P.Checkbox, { label: "Underline", checked: !!font.underline, onChange: function (e) { set({ underline: e.target.checked }); } }),
          h(P.Checkbox, { label: "Strikeout", checked: !!font.strikeout, onChange: function (e) { set({ strikeout: e.target.checked }); } })),
        h(GroupBox, { title: "Sample", className: "pm-fontdlg-sample-box" },
          h("div", {
            className: "pm-fontdlg-sample",
            style: {
              fontFamily: fontStack(font.family),
              fontSize: Math.min(font.size, 48) + "px",
              fontWeight: style.weight,
              fontStyle: style.italic ? "italic" : "normal",
              textDecoration: [font.underline && "underline", font.strikeout && "line-through"].filter(Boolean).join(" ") || "none"
            }
          }, props.sampleText || "AaBbYyZz")))
    );
    if (props.noButtons) return h("div", { className: cx("pm-fontdlg-embed", props.className) }, body);
    return h(Dialog, {
      inline: props.inline,
      title: props.title || "Choose a font",
      width: "large",
      className: props.className,
      onClose: props.onReject,
      footer: h(DialogButtonBox, { buttons: ["cancel", "ok"], onClicked: function (n) { if (n === "ok") { if (props.onAccept) props.onAccept(font); } else if (props.onReject) props.onReject(); } })
    }, body);
  }

  // QFileDialog, browsing a tree the consumer provides.
  function formatBytes(n) {
    if (n == null) return "";
    if (n < 1024) return n + " B";
    var u = ["KB", "MB", "GB", "TB"], i = -1;
    do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
    return (n < 10 ? n.toFixed(1) : Math.round(n)) + " " + u[i];
  }
  function filterRegex(filter) {
    var m = /\(([^)]*)\)/.exec(filter || "");
    var pats = (m ? m[1] : filter || "*").split(/\s+/).filter(Boolean);
    if (!pats.length || pats.indexOf("*") !== -1) return null;
    return new RegExp("^(" + pats.map(function (p) { return p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, "."); }).join("|") + ")$", "i");
  }
  function fileIcon(name) {
    if (/\.(png|jpe?g|gif|webp|svg|bmp)$/i.test(name)) return "file-media";
    if (/\.(zip|tar|gz|7z|rar)$/i.test(name)) return "file-zip";
    if (/\.(js|ts|py|rs|go|c|cpp|h|java|kt|lua|json|toml|ya?ml|html|css|sh)$/i.test(name)) return "file-code";
    return "file";
  }

  function FileDialog(props) {
    var mode = props.fileMode || "open";
    var dirsOnly = mode === "directory";
    var multi = mode === "openMultiple";
    var save = mode === "save";
    var root = props.files || [];
    var startPath = typeof props.directory === "string" ? props.directory.split("/").filter(Boolean) : (props.directory || []);
    var cwdState = useState(startPath);
    var cwd = cwdState[0];
    var hist = useRef({ back: [], fwd: [] });
    var selState = useState([]);
    var nameState = useState(props.defaultFileName || "");
    var filters = props.nameFilters || ["All files (*)"];
    var filterState = useState(Math.max(0, filters.indexOf(props.selectedNameFilter)));
    var viewState = useState(props.viewMode === "list" ? 1 : 0);

    function dirAt(path) {
      var list = root;
      for (var i = 0; i < path.length; i++) {
        var d = list.filter(function (e) { return e.type === "dir" && e.name === path[i]; })[0];
        if (!d) return null;
        list = d.children || [];
      }
      return list;
    }
    var entries = dirAt(cwd) || [];
    var rx = filterRegex(filters[filterState[0]]);
    var shown = entries.filter(function (e) {
      if (e.hidden && !props.showHidden) return false;
      if (e.type === "dir") return true;
      if (dirsOnly) return false;
      return !rx || rx.test(e.name);
    }).sort(function (a, b) { return a.type === b.type ? compare(a.name, b.name) : a.type === "dir" ? -1 : 1; });

    function nav(path, record) {
      if (record !== false) { hist.current.back.push(cwd); hist.current.fwd = []; }
      cwdState[1](path);
      selState[1]([]);
      if (props.onDirectoryEntered) props.onDirectoryEntered("/" + path.join("/"));
    }
    function full(name) { return "/" + cwd.concat(name ? [name] : []).join("/"); }
    function accept(list) {
      var out;
      if (dirsOnly) out = [full(list && list[0] && list[0].type === "dir" ? list[0].name : null)];
      else if (save) {
        var n = nameState[0].trim();
        if (!n) return;
        if (props.defaultSuffix && n.indexOf(".") < 0) n += "." + props.defaultSuffix.replace(/^\./, "");
        out = [full(n)];
      } else {
        var files = (list || []).filter(function (e) { return e.type !== "dir"; });
        if (!files.length && nameState[0]) files = nameState[0].split(/"\s*"|,\s*/).map(function (s) { return { name: s.replace(/"/g, "").trim() }; }).filter(function (e) { return e.name; });
        if (!files.length) return;
        out = files.map(function (e) { return full(e.name); });
      }
      if (props.onAccept) props.onAccept(out);
    }
    function activate(e) {
      if (e.type === "dir") nav(cwd.concat([e.name]));
      else accept([e]);
    }
    var selected = selState[0].map(function (i) { return shown[i]; }).filter(Boolean);
    var places = root.filter(function (e) { return e.type === "dir"; });
    var acceptLabel = props.acceptLabel || (save ? "Save" : dirsOnly ? "Choose" : "Open");
    var canAccept = save ? !!nameState[0].trim() : dirsOnly ? true : (selected.some(function (e) { return e.type !== "dir"; }) || !!nameState[0].trim());

    var columns = [
      { key: "name", label: "Name", render: function (e) { return h("span", { className: "pm-fd-name" }, h(Icon, { name: e.type === "dir" ? "file-directory-fill" : fileIcon(e.name) }), h("span", null, e.name)); } },
      { key: "size", label: "Size", width: 88, align: "right", render: function (e) { return e.type === "dir" ? (e.children ? e.children.length + " items" : "") : formatBytes(e.size); } },
      { key: "modified", label: "Modified", width: 120, render: function (e) { return e.modified ? new Date(e.modified).toLocaleDateString() : ""; } }
    ];
    var body = h("div", { className: "pm-filedlg" },
      h("div", { className: "pm-filedlg-bar" },
        h(IconButton, { icon: "arrow-left", size: "small", variant: "invisible", "aria-label": "Back", disabled: !hist.current.back.length, onClick: function () { var p = hist.current.back.pop(); hist.current.fwd.push(cwd); nav(p, false); } }),
        h(IconButton, { icon: "arrow-right", size: "small", variant: "invisible", "aria-label": "Forward", disabled: !hist.current.fwd.length, onClick: function () { var p = hist.current.fwd.pop(); hist.current.back.push(cwd); nav(p, false); } }),
        h(IconButton, { icon: "arrow-up", size: "small", variant: "invisible", "aria-label": "Parent folder", disabled: !cwd.length, onClick: function () { nav(cwd.slice(0, -1)); } }),
        h("nav", { className: "pm-filedlg-crumbs", "aria-label": "Folder path" },
          h("button", { type: "button", className: "pm-crumb", onClick: function () { nav([]); }, "aria-current": cwd.length ? undefined : "location" }, props.rootLabel || "Home"),
          cwd.map(function (seg, i) {
            return [h(Icon, { key: "s" + i, name: "chevron-right", size: 12 }), h("button", { key: i, type: "button", className: "pm-crumb", "aria-current": i === cwd.length - 1 ? "location" : undefined, onClick: function () { nav(cwd.slice(0, i + 1)); } }, seg)];
          })),
        h(P.SegmentedControl, { "aria-label": "View", size: "small", selectedIndex: viewState[0], onChange: viewState[1], items: [{ label: "Details", icon: "rows", iconOnly: true }, { label: "List", icon: "apps", iconOnly: true }] })
      ),
      h("div", { className: "pm-filedlg-main" },
        h("nav", { className: "pm-filedlg-places", "aria-label": "Places" },
          h("button", { type: "button", className: cx("pm-place", !cwd.length && "pm-place-on"), onClick: function () { nav([]); } }, h(Icon, { name: "home" }), props.rootLabel || "Home"),
          places.map(function (p) {
            return h("button", { key: p.name, type: "button", className: cx("pm-place", cwd[0] === p.name && "pm-place-on"), onClick: function () { nav([p.name]); } }, h(Icon, { name: "file-directory" }), p.name);
          })),
        viewState[0] === 0
          ? h(TableView, {
              "aria-label": "Files",
              columns: columns,
              rows: shown,
              showGrid: false,
              height: 232,
              selectionMode: multi ? "extended" : "single",
              selectedRows: selState[0],
              emptyText: "This folder is empty.",
              onSelectionChanged: function (s) {
                selState[1](s);
                var files = s.map(function (i) { return shown[i]; }).filter(function (e) { return e && (e.type !== "dir" || dirsOnly); });
                if (files.length && !save) nameState[1](files.length > 1 ? files.map(function (e) { return "\"" + e.name + "\""; }).join(" ") : files[0].name);
                else if (files.length && save && files[0].type !== "dir") nameState[1](files[0].name);
              },
              onActivated: function (ri) { activate(shown[ri]); },
              className: "pm-filedlg-table"
            })
          : h(ListView, {
              "aria-label": "Files",
              viewMode: "icon",
              height: 232,
              selectionMode: multi ? "extended" : "single",
              items: shown.map(function (e) { return { key: e.name, label: e.name, icon: e.type === "dir" ? "file-directory-fill" : fileIcon(e.name) }; }),
              selected: selState[0],
              emptyText: "This folder is empty.",
              onSelectionChanged: function (s) {
                selState[1](s);
                var files = s.map(function (i) { return shown[i]; }).filter(function (e) { return e && e.type !== "dir"; });
                if (files.length) nameState[1](files.map(function (e) { return e.name; }).join(", "));
              },
              onActivated: function (i) { activate(shown[i]); }
            })
      ),
      h("div", { className: "pm-filedlg-fields" },
        dirsOnly ? h("p", { className: "pm-muted pm-filedlg-dir" }, "Folder: ", h("strong", null, full(selected[0] && selected[0].type === "dir" ? selected[0].name : null))) : h(P.TextField, { label: save ? "Save as" : multi ? "File names" : "File name", size: "small", value: nameState[0], onChange: function (e) { nameState[1](e.target.value); }, onKeyDown: function (e) { if (e.key === "Enter") accept(selected); } }),
        dirsOnly ? null : h(P.Select, { label: "Type", options: filters.map(function (fl, i) { return { value: String(i), label: fl }; }), value: String(filterState[0]), onChange: function (e) { filterState[1](Number(e.value)); } }))
    );
    return h(Dialog, {
      inline: props.inline,
      title: props.title || (save ? "Save as" : dirsOnly ? "Choose a folder" : multi ? "Open files" : "Open a file"),
      width: "large",
      className: cx("pm-filedlg-dialog", props.className),
      onClose: props.onReject,
      footer: h(DialogButtonBox, {
        buttons: ["cancel", { name: "accept", label: acceptLabel, role: "accept", disabled: !canAccept }],
        onClicked: function (n) { if (n === "accept") accept(selected); else if (props.onReject) props.onReject(); }
      })
    }, body);
  }

  // QWizard, modern style with a step list.
  function Wizard(props) {
    var pages = props.pages || [];
    var c = useControlled(props.currentIndex, num(props.defaultIndex, 0), props.onCurrentChanged);
    var i = clamp(c[0], 0, Math.max(0, pages.length - 1));
    var page = pages[i] || {};
    var last = i === pages.length - 1;
    var complete = page.isComplete !== false;
    var steps = props.wizardStyle !== "classic";
    var footer = h("div", { className: "pm-wizard-footer" },
      h("div", { className: "pm-wizard-footer-left" },
        props.onHelp ? h(Button, { variant: "invisible", leadingVisual: "question", onClick: props.onHelp }, "Help") : null,
        h(Button, { onClick: props.onCancel }, props.cancelLabel || "Cancel")),
      h("div", { className: "pm-wizard-footer-right" },
        h(Button, { disabled: i === 0, leadingVisual: "chevron-left", onClick: function () { c[1](i - 1); } }, props.backLabel || "Back"),
        last
          ? h(Button, { variant: "primary", disabled: !complete, onClick: props.onFinish }, props.finishLabel || "Finish")
          : h(Button, { variant: "primary", disabled: !complete, trailingVisual: "chevron-right", onClick: function () { c[1](i + 1); } }, props.nextLabel || "Next"))
    );
    return h(Dialog, {
      inline: props.inline,
      title: props.title,
      subtitle: "Step " + (i + 1) + " of " + pages.length,
      width: "large",
      className: cx("pm-wizard-dialog", props.className),
      onClose: props.onCancel,
      footer: footer
    },
      h("div", { className: cx("pm-wizard", steps && "pm-wizard-steps-on") },
        steps ? h("ol", { className: "pm-wizard-steps", "aria-label": "Steps" },
          pages.map(function (p, pi) {
            var state = pi < i ? "done" : pi === i ? "current" : "todo";
            return h("li", { key: pi, className: "pm-wizard-step pm-wizard-step-" + state, "aria-current": pi === i ? "step" : undefined },
              h("span", { className: "pm-wizard-num", "aria-hidden": "true" }, state === "done" ? h(Icon, { name: "check", size: 12 }) : pi + 1),
              h("span", { className: "pm-wizard-step-label" }, p.title));
          })) : null,
        h("div", { className: "pm-wizard-page" },
          h(StackedWidget, { currentIndex: i },
            pages.map(function (p, pi) {
              return h("div", { key: pi, className: "pm-wizard-page-inner" },
                h("h3", { className: "pm-wizard-title" }, p.title),
                p.subtitle ? h("p", { className: "pm-wizard-subtitle" }, p.subtitle) : null,
                h("div", { className: "pm-wizard-content" }, p.content));
            })))
      )
    );
  }

  // QSplashScreen.
  var SPLASH_ALIGN = { bottomLeft: "left", bottomCenter: "center", bottomRight: "right" };
  function SplashScreen(props) {
    var card = h("div", { className: cx("pm-splash", props.className), role: "status", "aria-live": "polite", style: { width: props.width || 420 } },
      props.logo ? h("div", { className: "pm-splash-logo" }, props.logo) : null,
      props.script ? h("span", { className: "pm-splash-script" }, props.script) : null,
      h("h2", { className: "pm-splash-title" }, props.title),
      props.subtitle ? h("p", { className: "pm-splash-subtitle" }, props.subtitle) : null,
      h("div", { className: "pm-splash-foot", style: { textAlign: SPLASH_ALIGN[props.alignment || "bottomLeft"] } },
        props.progress !== undefined && props.progress !== null
          ? h(P.ProgressBar, { size: "small", cue: null, value: props.progress === true ? undefined : props.progress, "aria-label": typeof props.message === "string" ? props.message : "Loading" })
          : null,
        props.message ? h("span", { className: "pm-splash-message" }, props.spinner ? h(P.Spinner, { size: "small", label: "Loading" }) : null, props.message) : null)
    );
    if (props.inline) return card;
    return h("div", { className: "pm-splash-layer" }, card);
  }

  // Syntax rules for CodeEditor. Each rule is [token type, sticky regex]; the first match at a position wins.
  function words(list) { return new RegExp("\\b(?:" + list.split(" ").join("|") + ")\\b", "y"); }
  var R_NUM = /\b(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[a-zA-Z_]*\b/y;
  var R_DQ = /"(?:\\[\s\S]|[^"\\\n])*"?/y;
  var R_SQ = /'(?:\\[\s\S]|[^'\\\n])*'?/y;
  var R_BT = /`(?:\\[\s\S]|[^`\\])*`?/y;
  var R_LINE_SLASH = /\/\/[^\n]*/y;
  var R_BLOCK = /\/\*[\s\S]*?(?:\*\/|$)/y;
  var R_HASH = /#[^\n]*/y;
  var R_FN = /[A-Za-z_$][\w$]*(?=\s*\()/y;
  var R_TYPE = /\b[A-Z][A-Za-z0-9_]*\b/y;
  var R_IDENT = /[A-Za-z_$][\w$]*/y;
  var R_OP = /[+\-*\/%=&|^!<>?:~.,;@]+/y;
  var R_PUNCT = /[{}()[\]]/y;

  var JS_KW = "async await break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield as interface type enum implements private protected public readonly declare namespace abstract keyof satisfies";
  var LANGS = {
    javascript: {
      comment: "//",
      rules: [["comment", R_LINE_SLASH], ["comment", R_BLOCK], ["string", R_BT], ["string", R_DQ], ["string", R_SQ], ["constant", words("true false null undefined NaN Infinity")], ["keyword", words(JS_KW)], ["number", R_NUM], ["function", R_FN], ["type", R_TYPE]]
    },
    rust: {
      comment: "//",
      rules: [["comment", R_LINE_SLASH], ["comment", R_BLOCK], ["string", /b?r#*"[\s\S]*?"#*/y], ["string", R_DQ], ["string", /'(?:\\.|[^'\\\n])'/y], ["property", /'[a-z_]\w*/y], ["constant", words("true false None Some Ok Err Self")], ["keyword", words("as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self static struct super trait type unsafe use where while")], ["type", words("i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str String Vec Option Result Box")], ["property", /[a-z_]\w*!/y], ["number", R_NUM], ["function", R_FN], ["type", R_TYPE], ["property", /#!?\[[^\]\n]*\]/y]]
    },
    python: {
      comment: "#",
      rules: [["comment", R_HASH], ["string", /(?:[rbfu]{0,2})"""[\s\S]*?(?:"""|$)/y], ["string", /(?:[rbfu]{0,2})'''[\s\S]*?(?:'''|$)/y], ["string", /[rbfu]{0,2}"(?:\\.|[^"\\\n])*"?/y], ["string", /[rbfu]{0,2}'(?:\\.|[^'\\\n])*'?/y], ["constant", words("True False None")], ["keyword", words("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case self")], ["property", /@[\w.]+/y], ["number", R_NUM], ["function", R_FN], ["type", R_TYPE]]
    },
    go: {
      comment: "//",
      rules: [["comment", R_LINE_SLASH], ["comment", R_BLOCK], ["string", R_BT], ["string", R_DQ], ["string", R_SQ], ["constant", words("true false nil iota")], ["keyword", words("break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var")], ["type", words("int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 float32 float64 string bool byte rune error any")], ["number", R_NUM], ["function", R_FN], ["type", R_TYPE]]
    },
    c: {
      comment: "//",
      rules: [["comment", R_LINE_SLASH], ["comment", R_BLOCK], ["property", /#\s*\w+/y], ["string", R_DQ], ["string", R_SQ], ["constant", words("true false NULL nullptr")], ["keyword", words("auto break case catch class const constexpr continue default delete do else enum explicit extern for friend goto if inline namespace new noexcept operator override private protected public register return sizeof static struct switch template this throw try typedef typename union using virtual volatile while final import package extends implements interface instanceof super synchronized val var fun when object")], ["type", words("void int char short long float double signed unsigned bool size_t auto string")], ["number", R_NUM], ["function", R_FN], ["type", R_TYPE]]
    },
    lua: {
      comment: "--",
      rules: [["comment", /--\[\[[\s\S]*?(?:\]\]|$)/y], ["comment", /--[^\n]*/y], ["string", /\[\[[\s\S]*?(?:\]\]|$)/y], ["string", R_DQ], ["string", R_SQ], ["constant", words("true false nil")], ["keyword", words("and break do else elseif end for function goto if in local not or repeat return then until while self")], ["number", R_NUM], ["function", R_FN], ["type", R_TYPE]]
    },
    shell: {
      comment: "#",
      rules: [["comment", R_HASH], ["string", R_DQ], ["string", R_SQ], ["property", /\$\{?[\w@#?$!*-]+\}?/y], ["keyword", words("if then else elif fi for in do done while until case esac function return local export source alias unset set shift exit")], ["property", /(?:^|\s)-{1,2}[\w-]+/y], ["number", R_NUM], ["function", /^\s*[\w.-]+(?=\s|$)/my]]
    },
    json: {
      comment: null,
      rules: [["property", /"(?:\\.|[^"\\\n])*"(?=\s*:)/y], ["string", R_DQ], ["constant", words("true false null")], ["number", /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y]]
    },
    css: {
      comment: null,
      rules: [["comment", R_BLOCK], ["string", R_DQ], ["string", R_SQ], ["keyword", /@[\w-]+/y], ["property", /--[\w-]+|[\w-]+(?=\s*:(?!:))/y], ["number", /#[0-9a-fA-F]{3,8}\b/y], ["number", /-?\d*\.?\d+(?:px|rem|em|%|vh|vw|ms|s|deg|fr|ch)?\b/y], ["function", /[\w-]+(?=\()/y], ["type", /[.#][\w-]+/y]]
    },
    html: {
      comment: null,
      rules: [["comment", /<\x21--[\s\S]*?(?:-->|$)/y], ["keyword", /<\/?[\w-]+|\/?>/y], ["string", R_DQ], ["string", R_SQ], ["property", /[\w-:@]+(?==)/y], ["constant", /&[\w#]+;/y]]
    },
    toml: {
      comment: "#",
      rules: [["comment", R_HASH], ["type", /^\s*\[{1,2}[^\]\n]*\]{1,2}/my], ["string", /"""[\s\S]*?(?:"""|$)/y], ["string", R_DQ], ["string", R_SQ], ["property", /^\s*[\w.-]+(?=\s*=)/my], ["constant", words("true false")], ["number", R_NUM]]
    },
    yaml: {
      comment: "#",
      rules: [["comment", R_HASH], ["string", R_DQ], ["string", R_SQ], ["property", /^\s*-?\s*[\w.-]+(?=\s*:)/my], ["constant", words("true false null yes no")], ["number", R_NUM], ["keyword", /^---$/my]]
    },
    sql: {
      comment: "--",
      rules: [["comment", /--[^\n]*/y], ["comment", R_BLOCK], ["string", R_SQ], ["string", R_DQ], ["keyword", /\b(?:select|from|where|and|or|not|insert|into|values|update|set|delete|create|table|alter|drop|index|join|left|right|inner|outer|on|group|by|order|having|limit|offset|as|distinct|union|all|null|is|in|like|between|primary|key|references|default|returning|with|case|when|then|else|end)\b/iy], ["number", R_NUM], ["function", R_FN]]
    },
    diff: {
      comment: null,
      rules: [["inserted", /^\+[^\n]*/my], ["deleted", /^-[^\n]*/my], ["keyword", /^@@[^\n]*/my], ["comment", /^(?:diff|index|---|\+\+\+)[^\n]*/my]]
    },
    plain: { comment: null, rules: [] }
  };
  var LANG_ALIAS = { js: "javascript", jsx: "javascript", ts: "javascript", tsx: "javascript", typescript: "javascript", rs: "rust", py: "python", golang: "go", cpp: "c", "c++": "c", h: "c", hpp: "c", java: "c", kotlin: "c", kt: "c", csharp: "c", cs: "c", bash: "shell", sh: "shell", zsh: "shell", xml: "html", svg: "html", yml: "yaml", text: "plain", txt: "plain" };
  var ALIAS_LABEL = { ts: "TypeScript", tsx: "TypeScript", typescript: "TypeScript", jsx: "JavaScript", cpp: "C++", "c++": "C++", hpp: "C++", java: "Java", kotlin: "Kotlin", kt: "Kotlin", csharp: "C#", cs: "C#", c: "C", h: "C", bash: "Bash", zsh: "Zsh", xml: "XML", svg: "SVG" };
  var LANG_LABEL = { javascript: "JavaScript", rust: "Rust", python: "Python", go: "Go", c: "C-family", lua: "Lua", shell: "Shell", json: "JSON", css: "CSS", html: "HTML", toml: "TOML", yaml: "YAML", sql: "SQL", diff: "Diff", plain: "Plain text" };

  function langOf(name) {
    var k = String(name || "plain").toLowerCase();
    k = LANG_ALIAS[k] || k;
    return LANGS[k] ? k : "plain";
  }

  // Splits text into lines of [type, text] tokens.
  function highlight(text, lang) {
    var rules = LANGS[lang].rules;
    var tokens = [];
    var plain = "";
    var i = 0, n = text.length;
    function flush() { if (plain) { tokens.push([null, plain]); plain = ""; } }
    while (i < n) {
      var hit = null;
      for (var r = 0; r < rules.length; r++) {
        var re = rules[r][1];
        re.lastIndex = i;
        var m = re.exec(text);
        if (m && m[0].length) { hit = [rules[r][0], m[0]]; break; }
      }
      if (hit) {
        flush();
        tokens.push(hit);
        i += hit[1].length;
        continue;
      }
      R_IDENT.lastIndex = i;
      var id = rules.length ? R_IDENT.exec(text) : null;
      if (id) { plain += id[0]; i += id[0].length; continue; }
      if (rules.length) {
        R_OP.lastIndex = i;
        var op = R_OP.exec(text);
        if (op) { flush(); tokens.push(["operator", op[0]]); i += op[0].length; continue; }
        R_PUNCT.lastIndex = i;
        var pu = R_PUNCT.exec(text);
        if (pu) { flush(); tokens.push(["punct", pu[0]]); i += 1; continue; }
      }
      plain += text[i];
      i++;
    }
    flush();
    var lines = [[]];
    tokens.forEach(function (t) {
      var parts = t[1].split("\n");
      parts.forEach(function (part, pi) {
        if (pi > 0) lines.push([]);
        if (part) lines[lines.length - 1].push([t[0], part]);
      });
    });
    return lines;
  }

  function lineOf(text, pos) {
    var n = 0;
    for (var i = 0; i < pos && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
    return n;
  }

  // Replaces a range through the browser's editing path so native undo keeps working.
  function replaceRange(ta, start, end, text, selStart, selEnd) {
    ta.focus();
    ta.setSelectionRange(start, end);
    var ok = false;
    try { ok = document.execCommand("insertText", false, text); } catch (e) { ok = false; }
    if (!ok) {
      ta.setRangeText(text, start, end, "end");
      ta.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (selStart != null) ta.setSelectionRange(selStart, selEnd != null ? selEnd : selStart);
  }

  // QPlainTextEdit set up as Qt's Code Editor example: line numbers, current line, highlighting.
  function CodeEditor(props) {
    var lang = langOf(props.language);
    var tab = num(props.tabSize, 4);
    var indentUnit = props.insertSpaces === false ? "\t" : new Array(tab + 1).join(" ");
    var c = useControlled(props.value, props.defaultValue != null ? String(props.defaultValue) : "", props.onChange);
    var text = c[0] == null ? "" : String(c[0]);
    var wrapState = useState(!!props.wrap);
    var wrap = props.onWrapChange ? !!props.wrap : wrapState[0];
    var curState = useState(-1);
    var copied = useState(false);
    var ta = useRef(null);
    var escArmed = useRef(false);
    var labelId = useId();
    var readOnly = !!props.readOnly;
    var lines = useMemo(function () { return highlight(text, lang); }, [text, lang]);
    var start = num(props.startLineNumber, 1);
    var digits = String(start + lines.length - 1).length;
    var marked = {};
    (props.highlightLines || []).forEach(function (l) { marked[l] = true; });
    var showNumbers = props.lineNumbers !== false;

    useEffect(function () {
      if (!copied[0]) return undefined;
      var t = setTimeout(function () { copied[1](false); }, 1600);
      return function () { clearTimeout(t); };
    }, [copied[0]]);

    function syncLine() {
      var el = ta.current;
      if (!el || readOnly) return;
      curState[1](el.selectionStart === el.selectionEnd || lineOf(text, el.selectionStart) === lineOf(text, el.selectionEnd) ? lineOf(el.value, el.selectionStart) : -1);
    }
    function copy() {
      function done() { copied[1](true); }
      function fallback() {
        var el = ta.current;
        if (el) { el.focus(); el.select(); }
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
        else fallback();
      } catch (e) { fallback(); }
    }
    function setWrap(v) {
      if (props.onWrapChange) props.onWrapChange(v);
      else wrapState[1](v);
    }
    function lineBounds(v, a, b) {
      var ls = v.lastIndexOf("\n", a - 1) + 1;
      var le = v.indexOf("\n", b > a && v[b - 1] === "\n" ? b - 1 : b);
      if (le < 0) le = v.length;
      return [ls, le];
    }
    function onKeyDown(e) {
      var el = ta.current;
      if (readOnly) return;
      var v = el.value, a = el.selectionStart, b = el.selectionEnd, k = e.key;
      if (k === "Escape") { escArmed.current = true; return; }
      if (k === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey) {
        if (escArmed.current) { escArmed.current = false; return; }
        e.preventDefault();
        var multi = v.slice(a, b).indexOf("\n") !== -1;
        if (!e.shiftKey && !multi) {
          var col = a - (v.lastIndexOf("\n", a - 1) + 1);
          var ins = indentUnit === "\t" ? "\t" : new Array(tab - (col % tab) + 1).join(" ");
          replaceRange(el, a, b, ins);
          return;
        }
        var lb = lineBounds(v, a, b);
        var block = v.slice(lb[0], lb[1]).split("\n");
        var out = block.map(function (line) {
          if (!e.shiftKey) return line.length ? indentUnit + line : line;
          if (line[0] === "\t") return line.slice(1);
          var sp = /^ */.exec(line)[0].length;
          return line.slice(Math.min(sp, tab));
        }).join("\n");
        replaceRange(el, lb[0], lb[1], out, lb[0], lb[0] + out.length);
        return;
      }
      escArmed.current = false;
      if (k === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        var ls = v.lastIndexOf("\n", a - 1) + 1;
        var indent = /^[ \t]*/.exec(v.slice(ls, a))[0];
        var before = v.slice(ls, a).replace(/\s+$/, "");
        var after = v.slice(b, b + 1);
        var opens = /[{[(]$/.test(before) || (lang === "python" && /:$/.test(before)) || (lang === "lua" && /\b(?:then|do|function\b.*\))$/.test(before));
        var closes = opens && /[}\])]/.test(after);
        if (opens && closes) {
          var mid = "\n" + indent + indentUnit;
          replaceRange(el, a, b, mid + "\n" + indent, a + mid.length);
        } else {
          replaceRange(el, a, b, "\n" + indent + (opens ? indentUnit : ""));
        }
        return;
      }
      if (k === "/" && (e.ctrlKey || e.metaKey) && LANGS[lang].comment) {
        e.preventDefault();
        var mark = LANGS[lang].comment;
        var lb2 = lineBounds(v, a, b);
        var rows = v.slice(lb2[0], lb2[1]).split("\n");
        var commented = rows.filter(function (l) { return l.trim(); }).every(function (l) { return l.trim().indexOf(mark) === 0; });
        var out2 = rows.map(function (l) {
          if (!l.trim()) return l;
          var ind = /^[ \t]*/.exec(l)[0];
          if (commented) return ind + l.slice(ind.length + mark.length).replace(/^ /, "");
          return ind + mark + " " + l.slice(ind.length);
        }).join("\n");
        replaceRange(el, lb2[0], lb2[1], out2, lb2[0], lb2[0] + out2.length);
      }
    }

    var gutterCh = Math.max(2, digits) + 1;
    var body = h("div", {
      className: cx("pm-code-scroll", wrap && "pm-code-wrap"),
      style: { height: props.height, maxHeight: props.maxHeight, "--pm-code-gutter": showNumbers ? gutterCh + "ch" : "0px" }
    },
      h("div", { className: "pm-code-canvas" },
        h("pre", { className: "pm-code-lines", "aria-hidden": "true" },
          lines.map(function (toks, li) {
            var n = start + li;
            var kind = toks[0] && (toks[0][0] === "inserted" || toks[0][0] === "deleted") ? toks[0][0] : null;
            return h("div", { key: li, className: cx("pm-code-line", kind && "pm-code-" + kind, li === curState[0] && "pm-code-current", marked[n] && "pm-code-marked") },
              showNumbers ? h("span", { className: "pm-code-num" }, n) : null,
              h("span", { className: "pm-code-text" },
                toks.length ? toks.map(function (t, ti) { return t[0] ? h("span", { key: ti, className: "pm-tok-" + t[0] }, t[1]) : t[1]; }) : "​"));
          })),
        h("textarea", {
          ref: ta,
          className: "pm-code-input",
          value: text,
          readOnly: readOnly,
          spellCheck: false,
          autoCapitalize: "off",
          autoComplete: "off",
          autoCorrect: "off",
          wrap: wrap ? "soft" : "off",
          placeholder: props.placeholder,
          "aria-label": props["aria-label"] || (props.filename ? props.filename : "Code"),
          "aria-describedby": readOnly ? undefined : labelId + "-hint",
          "aria-multiline": "true",
          style: { tabSize: tab },
          onChange: function (e) { c[1](e.target.value); },
          onKeyDown: onKeyDown,
          onKeyUp: syncLine,
          onClick: syncLine,
          onSelect: syncLine,
          onFocus: syncLine,
          onBlur: function () { curState[1](-1); escArmed.current = false; }
        })
      )
    );
    var header = props.header === false ? null : h("div", { className: "pm-code-head" },
      props.filename ? h("span", { className: "pm-code-file" }, h(Icon, { name: "file-code" }), h("span", null, props.filename)) : null,
      h(P.Label, { size: "small" }, ALIAS_LABEL[String(props.language || "").toLowerCase()] || LANG_LABEL[lang]),
      readOnly ? h(P.Label, { size: "small", variant: "default" }, "Read-only") : null,
      h("span", { className: "pm-code-head-spacer" }),
      props.actions || null,
      props.wrapToggle !== false ? h(ToolButton, { icon: "rows", label: "Wrap lines", size: "small", checkable: true, checked: wrap, onToggle: setWrap }) : null,
      props.copyButton !== false ? h(ToolButton, { icon: copied[0] ? "check" : "copy", label: copied[0] ? "Copied" : "Copy code", size: "small", onClick: copy }) : null
    );
    return h("div", { className: cx("pm-code-editor", readOnly && "pm-code-readonly", props.className), style: props.style },
      header,
      body,
      readOnly ? null : h("span", { id: labelId + "-hint", className: "pm-code-hint" }, "Tab indents. Press Escape, then Tab, to move focus out of the editor.")
    );
  }

  window.Purrimer = Object.assign(window.Purrimer || {}, {
    CodeEditor: CodeEditor,
    SpinBox: SpinBox,
    DateTimeEdit: DateTimeEdit,
    Slider: Slider,
    Dial: Dial,
    ScrollBar: ScrollBar,
    KeySequenceEdit: KeySequenceEdit,
    ComboBox: ComboBox,
    FontComboBox: FontComboBox,
    CalendarWidget: CalendarWidget,
    LCDNumber: LCDNumber,
    ToolButton: ToolButton,
    CommandLinkButton: CommandLinkButton,
    DialogButtonBox: DialogButtonBox,
    Menu: Menu,
    MenuBar: MenuBar,
    ToolBar: ToolBar,
    StatusBar: StatusBar,
    SizeGrip: SizeGrip,
    DockWidget: DockWidget,
    MainWindow: MainWindow,
    MdiArea: MdiArea,
    Frame: Frame,
    GroupBox: GroupBox,
    ToolBox: ToolBox,
    StackedWidget: StackedWidget,
    ScrollArea: ScrollArea,
    Splitter: Splitter,
    TabBar: TabBar,
    ListView: ListView,
    TreeView: TreeView,
    TableView: TableView,
    ColumnView: ColumnView,
    UndoView: UndoView,
    ToolTip: ToolTip,
    RubberBand: RubberBand,
    MessageBox: MessageBox,
    InputDialog: InputDialog,
    ProgressDialog: ProgressDialog,
    ErrorMessage: ErrorMessage,
    ColorDialog: ColorDialog,
    FontDialog: FontDialog,
    FileDialog: FileDialog,
    Wizard: Wizard,
    SplashScreen: SplashScreen,
    Keys: Keys,
    qtStandardButtons: Object.keys(STANDARD_BUTTONS)
  });
})();

// Mobile and home-screen widgets. Touch-first components; each sets data-density="touch" on its own root.
(function () {
  "use strict";
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var P = window.Purrimer;
  var Sound = P.sound;
  var idCounter = 0;

  function useStableId() {
    if (React.useId) return React.useId();
    var r = useRef(null);
    if (r.current === null) r.current = "pm-mb-" + (++idCounter);
    return r.current;
  }

  function cx() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) out.push(arguments[i]);
    }
    return out.join(" ");
  }

  // Renders an icon given as a name, an element or nothing.
  function visual(v, size) {
    if (v == null || v === false) return null;
    if (typeof v === "string") return h(P.Icon, { name: v, size: size || 24 });
    return v;
  }

  function useControlled(value, defaultValue, onChange) {
    var s = useState(defaultValue);
    var controlled = value !== undefined;
    function set(v) {
      if (!controlled) s[1](v);
      if (onChange) onChange(v);
    }
    return [controlled ? value : s[0], set];
  }

  // Keeps an overlay mounted while its exit animation runs: "open", "closing" or "closed".
  function usePhase(open, exitMs) {
    var s = useState(open ? "open" : "closed");
    var setPhase = s[1];
    useEffect(function () {
      if (open) {
        setPhase("open");
        return undefined;
      }
      setPhase(function (p) { return p === "open" ? "closing" : p; });
      var t = setTimeout(function () {
        setPhase(function (p) { return p === "closing" ? "closed" : p; });
      }, exitMs);
      return function () { clearTimeout(t); };
    }, [open]);
    return s[0];
  }

  function useLatest(v) {
    var r = useRef(v);
    r.current = v;
    return r;
  }

  function useMediaQuery(query) {
    var s = useState(function () {
      return typeof window !== "undefined" && window.matchMedia ? window.matchMedia(query).matches : false;
    });
    var set = s[1];
    useEffect(function () {
      if (!window.matchMedia) return undefined;
      var mq = window.matchMedia(query);
      function on() { set(mq.matches); }
      on();
      if (mq.addEventListener) mq.addEventListener("change", on);
      else mq.addListener(on);
      return function () {
        if (mq.removeEventListener) mq.removeEventListener("change", on);
        else mq.removeListener(on);
      };
    }, [query]);
    return s[0];
  }

  // Below Primer's md breakpoint (768px) Purrimer uses the mobile layout.
  function useIsMobile() {
    return useMediaQuery("(max-width: 767px)");
  }

  function useIsTouch() {
    return useMediaQuery("(pointer: coarse)");
  }

  // Gesture timings. HOLD_DELAY matches the duration-hold token.
  var HOLD_DELAY = 400;
  var MOVE_SLOP = 10;
  var HIT_SLOP = 24;
  var SWIPE_COMMIT = 0.4;
  var PULL_ARM = 64;
  var PULL_HOLD = 48;
  var PULL_MAX = 112;

  // A short haptic tick where the platform supports it, with its sound when the moment has one.
  function buzz(cue, opts) {
    try {
      if (navigator.vibrate) navigator.vibrate(8);
    } catch (e) {
      // Some browsers throw when vibration is blocked; the gesture still works without it.
    }
    if (cue) Sound.play(cue, opts);
  }

  function firstFocusable(el) {
    return el ? el.querySelector("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])") : null;
  }

  // iOS Safari only applies :active to touched elements once the page has a touch listener.
  if (typeof document !== "undefined" && !window.__purrimerTouchActive) {
    window.__purrimerTouchActive = true;
    document.addEventListener("touchstart", function () {}, { passive: true });
  }

  function touchIconButton(icon, label, onClick, key) {
    return h(P.IconButton, {
      key: key,
      variant: "invisible",
      "aria-label": label,
      icon: typeof icon === "string" ? h(P.Icon, { name: icon, size: 24 }) : icon,
      onClick: onClick
    });
  }

  function SignalGlyph() {
    return h("svg", { width: 18, height: 12, viewBox: "0 0 18 12", "aria-hidden": "true", focusable: "false" },
      h("rect", { x: 0, y: 8, width: 3, height: 4, rx: 1, fill: "currentColor" }),
      h("rect", { x: 5, y: 6, width: 3, height: 6, rx: 1, fill: "currentColor" }),
      h("rect", { x: 10, y: 3, width: 3, height: 9, rx: 1, fill: "currentColor" }),
      h("rect", { x: 15, y: 0, width: 3, height: 12, rx: 1, fill: "currentColor" })
    );
  }

  function BatteryGlyph() {
    return h("svg", { width: 27, height: 12, viewBox: "0 0 27 12", "aria-hidden": "true", focusable: "false" },
      h("rect", { x: 0.5, y: 0.5, width: 23, height: 11, rx: 3.5, fill: "none", stroke: "currentColor", strokeOpacity: 0.45 }),
      h("rect", { x: 2, y: 2, width: 17, height: 8, rx: 2, fill: "currentColor" }),
      h("rect", { x: 25, y: 4, width: 2, height: 4, rx: 1, fill: "currentColor", fillOpacity: 0.45 })
    );
  }

  // A phone-sized viewport for mockups and previews. Overlays (BottomSheet, Snackbar) stay inside it.
  function MobileFrame(props) {
    var style = Object.assign({ width: props.width || 390, height: props.height || 844 }, props.style);
    return h("div", {
      className: cx("pm-mframe", props.statusBar === false && "pm-mframe-bare", props.className),
      "data-density": "touch",
      style: style,
      role: props["aria-label"] ? "region" : undefined,
      "aria-label": props["aria-label"]
    },
      props.statusBar === false ? null : h("div", { className: "pm-mframe-status", "aria-hidden": "true" },
        h("span", { className: "pm-mframe-time" }, props.time || "9:41"),
        h("span", { className: "pm-mframe-glyphs" }, h(SignalGlyph), h(BatteryGlyph))
      ),
      h("div", { className: "pm-mframe-screen" }, h(DensityContext.Provider, { value: "touch" }, props.children)),
      props.homeIndicator === false ? null : h("div", { className: "pm-mframe-home", "aria-hidden": "true" })
    );
  }

  // The layout of one mobile screen: app bar, scrolling body, FAB, bottom navigation and overlays.
  // onRefresh (returning a promise) turns on pull to refresh at the top of the body.
  function MobileScreen(props) {
    var bodyRef = useRef(null);
    var pullState = useState(0);
    var pull = pullState[0];
    var setPullState = pullState[1];
    var dragState = useState(false);
    var refreshState = useState(false);
    var refreshing = refreshState[0];
    var pullRef = useRef(0);
    var refreshingRef = useRef(false);
    var armedRef = useRef(false);
    var rootRef = useRef(null);
    var onRefresh = useLatest(props.onRefresh);
    var canRefresh = !!props.onRefresh;

    function setPull(v) {
      pullRef.current = v;
      setPullState(v);
    }

    useEffect(function () {
      var el = bodyRef.current;
      if (!el || !canRefresh) return undefined;
      var startY = null;
      function onStart(e) {
        startY = el.scrollTop <= 0 && !refreshingRef.current && e.touches.length === 1 ? e.touches[0].clientY : null;
      }
      function onMove(e) {
        if (startY === null) return;
        var d = e.touches[0].clientY - startY;
        if (d <= 0 || el.scrollTop > 0) {
          if (pullRef.current) setPull(0);
          return;
        }
        // The page must not scroll or bounce while the indicator is pulled.
        e.preventDefault();
        dragState[1](true);
        var v = Math.min(PULL_MAX, d * 0.5);
        if ((v >= PULL_ARM) !== armedRef.current) {
          armedRef.current = v >= PULL_ARM;
          if (armedRef.current) buzz("armed");
        }
        setPull(v);
      }
      function onEnd() {
        if (startY === null) return;
        startY = null;
        dragState[1](false);
        if (pullRef.current < PULL_ARM) {
          armedRef.current = false;
          setPull(0);
          return;
        }
        refreshingRef.current = true;
        refreshState[1](true);
        armedRef.current = false;
        setPull(PULL_HOLD);
        Promise.resolve(onRefresh.current ? onRefresh.current() : null).then(done, done);
      }
      function done() {
        refreshingRef.current = false;
        refreshState[1](false);
        setPull(0);
      }
      el.addEventListener("touchstart", onStart, { passive: true });
      el.addEventListener("touchmove", onMove, { passive: false });
      el.addEventListener("touchend", onEnd);
      el.addEventListener("touchcancel", onEnd);
      return function () {
        el.removeEventListener("touchstart", onStart);
        el.removeEventListener("touchmove", onMove);
        el.removeEventListener("touchend", onEnd);
        el.removeEventListener("touchcancel", onEnd);
      };
    }, [canRefresh]);

    // Scroll-linked chrome: the body's scroll drives --pm-scroll-p (0 to 1 over the first 48px) and two classes,
    // written straight to the root so scrolling never re-renders the screen.
    useEffect(function () {
      var el = bodyRef.current;
      var root = rootRef.current;
      if (!el || !root) return undefined;
      var last = el.scrollTop;
      var frame = 0;
      function apply() {
        frame = 0;
        var y = Math.max(0, el.scrollTop);
        root.style.setProperty("--pm-scroll-p", Math.min(1, y / 48).toFixed(3));
        root.classList.toggle("pm-mscreen-scrolled", y > 1);
        if (y > last + 4) root.classList.add("pm-mscreen-down");
        else if (y < last - 4 || y <= 0) root.classList.remove("pm-mscreen-down");
        last = y;
      }
      function onScroll() {
        if (!frame) frame = requestAnimationFrame(apply);
      }
      apply();
      el.addEventListener("scroll", onScroll, { passive: true });
      return function () {
        el.removeEventListener("scroll", onScroll);
        if (frame) cancelAnimationFrame(frame);
      };
    }, []);

    var armed = pull >= PULL_ARM;
    var indicator = canRefresh ? h("div", {
      className: cx("pm-ptr", dragState[0] && "pm-ptr-dragging"),
      style: { height: pull + "px" }
    },
      h("span", { className: cx("pm-ptr-icon", armed && "pm-ptr-armed", refreshing && "pm-ptr-refreshing"), "aria-hidden": "true" },
        h(P.Icon, { name: refreshing ? "sync" : "arrow-down", size: 16 })
      ),
      h("span", { className: "pm-mb-sr", role: "status" }, refreshing ? "Refreshing" : "")
    ) : null;

    return h("div", {
      ref: rootRef,
      className: cx(
        "pm-mscreen",
        props.bottomNav && "pm-mscreen-has-nav",
        props.surface === "inset" && "pm-mscreen-inset",
        props.className
      ),
      "data-density": "touch",
      style: props.style
    },
      h(DensityContext.Provider, { value: "touch" },
        props.appBar || null,
        h("main", { ref: bodyRef, className: cx("pm-mscreen-body", canRefresh && "pm-mscreen-pullable") }, indicator, props.children),
        props.footer || null,
        props.fab ? h("div", { className: "pm-mscreen-fab" }, props.fab) : null,
        props.bottomNav || null,
        props.overlays || null
      )
    );
  }

  function AppBar(props) {
    var large = props.size === "large";
    var leading = props.leading;
    if (leading == null && props.onBack) {
      leading = touchIconButton("chevron-left", props.backLabel || "Back", props.onBack);
    }
    var actions = props.actions;
    if (Array.isArray(actions)) {
      actions = actions.slice(0, 3).map(function (a, i) {
        if (React.isValidElement(a)) return React.cloneElement(a, { key: i });
        return touchIconButton(a.icon, a.label, a.onClick, i);
      });
    }
    var heading = h("div", { className: "pm-appbar-heading" },
      h("h1", { className: "pm-appbar-title" }, props.title),
      props.subtitle ? h("p", { className: "pm-appbar-subtitle" }, props.subtitle) : null
    );
    return h("header", {
      className: cx("pm-appbar", large && "pm-appbar-large", props.bordered === false && "pm-appbar-flat", props.className),
      "data-density": "touch",
      style: props.style
    },
      // A large bar keeps a top row only for a back or menu button; otherwise its actions sit beside the title.
      !large || leading ? h("div", { className: "pm-appbar-row" },
        leading ? h("div", { className: "pm-appbar-leading" }, leading) : null,
        large ? h("div", { className: "pm-appbar-spacer" }) : heading,
        actions ? h("div", { className: "pm-appbar-actions" }, actions) : null
      ) : null,
      large ? h("div", { className: "pm-appbar-largeRow" },
        heading,
        !leading && actions ? h("div", { className: "pm-appbar-actions" }, actions) : null
      ) : null
    );
  }

  function BottomNav(props) {
    var items = (props.items || []).slice(0, 5);
    function keyOf(it, i) { return it.key != null ? it.key : i; }
    var first = items.length ? keyOf(items[0], 0) : 0;
    var c = useControlled(props.value, props.defaultValue != null ? props.defaultValue : first, props.onChange);
    var showLabels = !!props.showLabels;
    var scrubState = useState(-1);
    var scrub = scrubState[0];
    var setScrub = scrubState[1];
    var gesture = useRef(null);
    var suppressClick = useRef(false);
    var navRef = useRef(null);
    var current = -1;
    items.forEach(function (it, i) { if (keyOf(it, i) === c[0]) current = i; });

    function indexAt(x) {
      var r = navRef.current.getBoundingClientRect();
      var i = Math.floor(((x - r.left) / r.width) * items.length);
      return Math.max(0, Math.min(items.length - 1, i));
    }

    function select(i, sounded) {
      var it = items[i];
      if (!it) return;
      if (i !== current) buzz(sounded ? null : "segment", { step: i, seen: true });
      c[1](keyOf(it, i));
    }

    // Press anywhere on the bar and slide: the marker follows the finger and the tab under it opens on release.
    function onPointerDown(e) {
      if (e.button > 0 || !items.length) return;
      suppressClick.current = false;
      gesture.current = { x: e.clientX, id: e.pointerId, active: false, at: -1 };
    }

    function onPointerMove(e) {
      var g = gesture.current;
      if (!g || g.id !== e.pointerId) return;
      if (!g.active) {
        if (Math.abs(e.clientX - g.x) < MOVE_SLOP) return;
        g.active = true;
        try {
          navRef.current.setPointerCapture(e.pointerId);
        } catch (err) {
          // Without capture the scrub ends when the finger leaves the bar.
        }
      }
      var i = indexAt(e.clientX);
      if (i !== g.at) {
        if (g.at !== -1) {
          buzz("segment", { step: i, seen: true });
          g.sounded = i;
        }
        g.at = i;
        setScrub(i);
      }
    }

    function onPointerUp(e) {
      var g = gesture.current;
      if (!g || g.id !== e.pointerId) return;
      gesture.current = null;
      if (!g.active) return;
      suppressClick.current = true;
      setScrub(-1);
      var it = items[g.at];
      if (it && it.href && g.at !== current) {
        window.location.assign(it.href);
        return;
      }
      if (it && it.onClick) it.onClick();
      select(g.at, g.sounded === g.at);
    }

    function onPointerCancel(e) {
      var g = gesture.current;
      if (!g || g.id !== e.pointerId) return;
      gesture.current = null;
      setScrub(-1);
    }

    function onClickCapture(e) {
      if (!suppressClick.current) return;
      suppressClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    }

    var marked = scrub !== -1 ? scrub : current;
    return h("nav", {
      ref: navRef,
      className: cx("pm-bnav", showLabels && "pm-bnav-labelled", scrub !== -1 && "pm-bnav-scrubbing", props.className),
      "aria-label": props["aria-label"] || "Main",
      "data-density": "touch",
      style: Object.assign({ "--pm-bnav-n": items.length || 1, "--pm-bnav-i": marked < 0 ? 0 : marked }, props.style),
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onPointerCancel: onPointerCancel,
      onClickCapture: onClickCapture
    },
      marked >= 0 ? h("span", { className: "pm-bnav-bar", "aria-hidden": "true" }) : null,
      items.map(function (it, i) {
        var k = keyOf(it, i);
        var active = i === current;
        var badge = it.badge;
        var hasBadge = badge != null && badge !== false && badge !== 0;
        var tag = it.href ? "a" : "button";
        return h(tag, {
          key: k,
          type: tag === "button" ? "button" : undefined,
          href: it.href,
          className: cx("pm-bnav-item", i === scrub && "pm-bnav-item-scrub"),
          "aria-current": active ? "page" : undefined,
          onClick: function (e) {
            if (it.onClick) it.onClick(e);
            select(i);
          }
        },
          h("span", { className: "pm-bnav-indicator" },
            visual(active && it.activeIcon ? it.activeIcon : it.icon, 24),
            // Keyed by its value, so a new count remounts the badge and plays the bump.
            hasBadge ? h("span", { key: String(badge), className: cx("pm-bnav-badge", badge === true && "pm-bnav-badge-dot"), "aria-hidden": "true" }, badge === true ? null : badge) : null
          ),
          // Hidden labels stay in the accessibility tree as the item's name.
          h("span", { className: showLabels ? "pm-bnav-label" : "pm-mb-sr" }, it.label),
          hasBadge ? h("span", { className: "pm-mb-sr" }, badge === true ? ", new" : ", " + badge + " new") : null
        );
      })
    );
  }

  function BottomSheet(props) {
    var open = !!props.open;
    var phase = usePhase(open, 320);
    var dragState = useState(null);
    var dy = dragState[0];
    var setDy = dragState[1];
    var sheetRef = useRef(null);
    var startRef = useRef(null);
    var lastFocus = useRef(null);
    var titleId = useStableId();
    var dismissible = props.dismissible !== false;
    // The sheet rises above the on-screen keyboard.
    var keyboard = useKeyboardInset();

    useEffect(function () {
      if (phase === "open" && sheetRef.current) {
        lastFocus.current = document.activeElement;
        sheetRef.current.focus({ preventScroll: true });
      }
      if (phase === "closed" && lastFocus.current) {
        var el = lastFocus.current;
        lastFocus.current = null;
        if (el && el.focus && document.contains(el)) el.focus({ preventScroll: true });
      }
    }, [phase]);

    function close() {
      if (dismissible && props.onClose) props.onClose();
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    }

    function onPointerDown(e) {
      if (!dismissible || e.button > 0) return;
      startRef.current = { y: e.clientY, t: Date.now(), id: e.pointerId };
      if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
      setDy(0);
    }

    function onPointerMove(e) {
      var s = startRef.current;
      if (!s || s.id !== e.pointerId) return;
      var next = Math.max(0, e.clientY - s.y);
      if ((next > 96) !== !!s.armed) {
        s.armed = next > 96;
        if (s.armed) buzz("armed");
      }
      setDy(next);
    }

    function onPointerUp(e) {
      var s = startRef.current;
      if (!s) return;
      startRef.current = null;
      var moved = Math.max(0, e.clientY - s.y);
      var speed = moved / Math.max(1, Date.now() - s.t);
      setDy(null);
      if (moved > 96 || (moved > 24 && speed > 0.6)) close();
    }

    if (phase === "closed") return null;
    var size = props.size || "auto";
    var label = props.title ? undefined : props["aria-label"];
    return h("div", { className: cx("pm-sheet-layer", phase === "closing" && "pm-sheet-closing"), "data-density": "touch", style: keyboard ? { paddingBottom: keyboard + "px" } : undefined },
      h("div", {
        className: "pm-sheet-scrim",
        onClick: close,
        "aria-hidden": "true",
        // The scrim thins out as the sheet is dragged down.
        style: dy ? { opacity: Math.max(0, 1 - dy / ((sheetRef.current && sheetRef.current.offsetHeight) || 400)) } : undefined
      }),
      h("div", {
        ref: sheetRef,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": props.title ? titleId : undefined,
        "aria-label": label,
        tabIndex: -1,
        className: cx("pm-sheet", "pm-sheet-" + size, dy !== null && "pm-sheet-dragging", props.className),
        style: dy ? { translate: "0 " + dy + "px" } : undefined,
        onKeyDown: onKeyDown
      },
        h("div", {
          className: cx("pm-sheet-handle", dismissible && "pm-sheet-handle-drag"),
          onPointerDown: onPointerDown,
          onPointerMove: onPointerMove,
          onPointerUp: onPointerUp,
          onPointerCancel: onPointerUp
        },
          props.grabber !== false ? h("span", { className: "pm-sheet-grabber", "aria-hidden": "true" }) : null,
          props.title ? h("div", { className: "pm-sheet-head" },
            h("h2", { id: titleId, className: "pm-sheet-title" }, props.title),
            props.description ? h("p", { className: "pm-sheet-desc" }, props.description) : null
          ) : null
        ),
        h("div", { className: "pm-sheet-body" }, h(DensityContext.Provider, { value: "touch" }, props.children)),
        props.actions ? h("div", { className: "pm-sheet-actions" }, h(DensityContext.Provider, { value: "touch" }, props.actions)) : null
      )
    );
  }

  function Snackbar(props) {
    var open = !!props.open;
    var phase = usePhase(open, 320);
    var duration = props.duration == null ? 5000 : props.duration;
    var onClose = useLatest(props.onClose);
    var dxState = useState(0);
    var dx = dxState[0];
    var setDx = dxState[1];
    var heldState = useState(false);
    var held = heldState[0];
    var drag = useRef(null);
    useEffect(function () {
      // The timer pauses while a finger is on the Snackbar.
      if (!open || !duration || held) return undefined;
      var t = setTimeout(function () { if (onClose.current) onClose.current(); }, duration);
      return function () { clearTimeout(t); };
    }, [open, duration, held]);

    function dismiss() {
      if (onClose.current) onClose.current();
    }

    // Swipe sideways to dismiss; the Snackbar fades as it travels.
    function onPointerDown(e) {
      if (e.button > 0 || e.target.closest("button")) return;
      drag.current = { x: e.clientX, id: e.pointerId, w: e.currentTarget.offsetWidth };
      heldState[1](true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (err) {
        // Without capture the swipe ends when the finger leaves the Snackbar.
      }
    }

    function onPointerMove(e) {
      var d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      setDx(e.clientX - d.x);
    }

    function onPointerUp(e) {
      var d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      heldState[1](false);
      if (Math.abs(dx) > d.w * 0.3) {
        buzz("commit");
        dismiss();
      }
      setDx(0);
    }

    var w = drag.current ? drag.current.w : 320;
    var style = dx ? { translate: dx + "px 0", opacity: Math.max(0.2, 1 - Math.abs(dx) / w) } : undefined;
    var body = phase === "closed" ? null : h("div", {
      className: cx("pm-snackbar", phase === "closing" && "pm-snackbar-closing", drag.current && "pm-snackbar-dragging", props.className),
      style: style,
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onPointerCancel: onPointerUp
    },
      props.icon ? h("span", { className: "pm-snackbar-icon" }, visual(props.icon, 16)) : null,
      h("span", { className: "pm-snackbar-text" }, props.message || props.children),
      props.action ? h("button", {
        type: "button",
        className: "pm-snackbar-action",
        onClick: function () {
          if (props.action.cue) Sound.play(props.action.cue);
          if (props.action.onClick) props.action.onClick();
          dismiss();
        }
      }, props.action.label) : null,
      props.closable ? h("button", {
        type: "button",
        className: "pm-snackbar-close",
        "aria-label": "Dismiss",
        onClick: dismiss
      }, h(P.Icon, { name: "x", size: 16 })) : null
    );
    // The live region stays mounted so screen readers announce each new message.
    return h("div", { className: "pm-snackbar-region", role: "status", "aria-live": "polite", "data-density": "touch" }, body);
  }

  function ListSection(props) {
    var variant = props.variant === "plain" ? "plain" : "inset";
    return h("section", {
      className: cx("pm-msection", "pm-msection-" + variant, props.className),
      "aria-label": props.header ? undefined : props["aria-label"],
      style: props.style
    },
      props.header ? h("h2", { className: "pm-msection-header" }, props.header) : null,
      h("div", { className: "pm-mlist", role: "list" }, props.children),
      props.footer ? h("p", { className: "pm-msection-footer" }, props.footer) : null
    );
  }

  function SwipeBackground(props) {
    var a = props.action;
    return h("span", {
      className: cx(
        "pm-mitem-swipeBg",
        "pm-mitem-swipeBg-" + props.side,
        "pm-mitem-swipe-" + (a.tone || "accent"),
        props.armed && "pm-mitem-swipe-armed"
      ),
      "aria-hidden": "true"
    },
      h("span", { className: "pm-mitem-swipeMark" }, visual(a.icon, 24), h("span", null, a.label))
    );
  }

  function ListItem(props) {
    var interactive = !!(props.onClick || props.href);
    var tile = typeof props.leading === "string";
    var startAction = props.swipeStart || null;
    var endAction = props.swipeEnd || null;
    var swipeable = !!(startAction || endAction) && !props.disabled;
    var dxState = useState(0);
    var dx = dxState[0];
    var setDx = dxState[1];
    var draggingState = useState(false);
    var drag = useRef(null);
    var suppressClick = useRef(false);

    var leading = null;
    if (tile) {
      leading = h("span", { className: cx("pm-mitem-tile", "pm-mitem-tile-" + (props.leadingTone || "neutral")) }, h(P.Icon, { name: props.leading, size: 16 }));
    } else if (props.leading) {
      leading = h("span", { className: "pm-mitem-leading" }, props.leading);
    }

    function onPointerDown(e) {
      if (!swipeable || e.button > 0) return;
      suppressClick.current = false;
      drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, axis: null, w: e.currentTarget.offsetWidth, armed: false };
    }

    function onPointerMove(e) {
      var d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      var mx = e.clientX - d.x;
      var my = e.clientY - d.y;
      if (!d.axis) {
        if (Math.abs(mx) < MOVE_SLOP && Math.abs(my) < MOVE_SLOP) return;
        d.axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
        if (d.axis === "x") {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch (err) {
            // Without capture the swipe still tracks while the finger stays on the row.
          }
          draggingState[1](true);
        }
      }
      if (d.axis !== "x") return;
      var v = mx;
      if ((v > 0 && !startAction) || (v < 0 && !endAction)) v = 0;
      var limit = d.w * SWIPE_COMMIT;
      // Past the commit point the row follows the finger at a third of the speed.
      if (Math.abs(v) > limit) v = (v > 0 ? 1 : -1) * (limit + (Math.abs(v) - limit) * 0.35);
      var armed = Math.abs(v) >= limit;
      if (armed !== d.armed) {
        d.armed = armed;
        if (armed) buzz("armed");
      }
      setDx(v);
    }

    function onPointerUp(e) {
      var d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      if (d.axis !== "x") return;
      suppressClick.current = true;
      draggingState[1](false);
      var action = dx > 0 ? startAction : endAction;
      setDx(0);
      if (d.armed && action && action.onSwipe) {
        Sound.play("commit");
        action.onSwipe();
      }
    }

    function onClickCapture(e) {
      if (!suppressClick.current) return;
      suppressClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    }

    var showChevron = props.chevron != null ? props.chevron : interactive && !props.trailing;
    var tag = props.href ? "a" : props.onClick ? "button" : "div";
    var main = h(tag, {
      className: "pm-mitem-main",
      type: tag === "button" ? "button" : undefined,
      href: props.disabled ? undefined : props.href,
      onClick: props.disabled ? undefined : props.onClick,
      disabled: tag === "button" ? props.disabled : undefined,
      "aria-disabled": tag === "a" && props.disabled ? "true" : undefined,
      "aria-current": props.selected ? "true" : undefined
    },
      leading,
      h("span", { className: "pm-mitem-text" },
        props.overline ? h("span", { className: "pm-mitem-overline" }, props.overline) : null,
        h("span", { className: "pm-mitem-headline" }, props.headline),
        props.supporting ? h("span", { className: "pm-mitem-supporting" }, props.supporting) : null
      ),
      props.trailingText != null ? h("span", { className: "pm-mitem-trailingText" }, props.trailingText) : null,
      showChevron ? h("span", { className: "pm-mitem-chevron", "aria-hidden": "true" }, h(P.Icon, { name: "chevron-right", size: 16 })) : null
    );
    var trailing = props.trailing ? h("span", { className: "pm-mitem-trailing" }, props.trailing) : null;

    var content = swipeable ? h("span", {
      className: cx("pm-mitem-slide", draggingState[0] && "pm-mitem-sliding"),
      style: dx ? { transform: "translateX(" + dx + "px)" } : undefined,
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onPointerCancel: onPointerUp,
      onClickCapture: onClickCapture
    }, main, trailing) : null;

    var armedNow = drag.current ? drag.current.armed : false;
    // Each swipe action is also a button, for keyboards and screen readers; it shows when focused.
    var alternatives = swipeable ? [startAction, endAction].filter(Boolean).map(function (a, i) {
      return h("button", { key: i, type: "button", className: "pm-mitem-swipeAlt", onClick: a.onSwipe }, a.label);
    }) : null;

    return h("div", {
      role: "listitem",
      className: cx(
        "pm-mitem",
        tile && "pm-mitem-has-tile",
        leading && !tile && "pm-mitem-has-leading",
        props.supporting && "pm-mitem-twoLine",
        props.destructive && "pm-mitem-danger",
        props.disabled && "pm-mitem-disabled",
        swipeable && "pm-mitem-swipeable",
        props.className
      ),
      style: props.style
    },
      swipeable && dx > 0 ? h(SwipeBackground, { action: startAction, side: "start", armed: armedNow }) : null,
      swipeable && dx < 0 ? h(SwipeBackground, { action: endAction, side: "end", armed: armedNow }) : null,
      swipeable ? content : main,
      swipeable ? null : trailing,
      alternatives
    );
  }

  // The menu item closest to a point, if one is within HIT_SLOP of it.
  function itemAt(layer, x, y) {
    if (!layer) return -1;
    var nodes = layer.querySelectorAll("[data-hold-index]");
    var best = -1;
    var bestDist = Infinity;
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].disabled) continue;
      var r = nodes[i].getBoundingClientRect();
      var dx = Math.max(r.left - x, 0, x - r.right);
      var dy = Math.max(r.top - y, 0, y - r.bottom);
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = Number(nodes[i].getAttribute("data-hold-index"));
      }
    }
    return bestDist <= HIT_SLOP ? best : -1;
  }

  // Angles in degrees for an arc of n items fanning out from the trigger.
  function arcAngles(n, direction, align) {
    var from = direction === "down" ? 270 : 90;
    var to = direction === "down" ? (align === "end" ? 180 : 360) : (align === "end" ? 180 : 0);
    var out = [];
    for (var i = 0; i < n; i++) out.push(n === 1 ? from : from + (to - from) * (i / (n - 1)));
    return out;
  }

  // Press and hold a button, slide to an option and release to choose it. A tap still runs the button's own action.
  function HoldMenu(props) {
    var items = props.items || [];
    var layout = props.layout === "arc" ? "arc" : "stack";
    var direction = props.direction === "down" ? "down" : "up";
    var align = props.align === "start" ? "start" : "end";
    var delay = props.holdDelay == null ? HOLD_DELAY : props.holdDelay;
    var modeState = useState(null);
    var mode = modeState[0];
    // Pointer events can arrive before React re-renders, so the handlers read the mode from a ref.
    var modeRef = useRef(null);
    function setMode(next) {
      modeRef.current = next;
      modeState[1](next);
    }
    var activeState = useState(-1);
    var active = activeState[0];
    var setActive = activeState[1];
    var posState = useState(null);
    var pos = posState[0];
    var wrapRef = useRef(null);
    var layerRef = useRef(null);
    var menuRef = useRef(null);
    var gesture = useRef({ timer: 0, x: 0, y: 0, id: null, suppress: false });
    var live = useRef({});
    var win = useRef(null);
    if (!win.current) {
      win.current = {
        move: function (e) { live.current.move(e); },
        up: function (e) { live.current.up(e); },
        cancel: function (e) { live.current.cancel(e); }
      };
    }

    function listen(on) {
      var method = on ? "addEventListener" : "removeEventListener";
      window[method]("pointermove", win.current.move, true);
      window[method]("pointerup", win.current.up, true);
      window[method]("pointercancel", win.current.cancel, true);
    }
    var menuId = useStableId();
    var useLayout = React.useLayoutEffect || useEffect;

    function clearTimer() {
      if (gesture.current.timer) {
        clearTimeout(gesture.current.timer);
        gesture.current.timer = 0;
      }
    }

    useEffect(function () {
      return function () {
        clearTimer();
        listen(false);
      };
    }, []);

    function open(next) {
      setActive(-1);
      posState[1](null);
      setMode(next);
    }

    function close(refocus) {
      clearTimer();
      listen(false);
      setMode(null);
      setActive(-1);
      if (refocus) {
        var t = firstFocusable(wrapRef.current);
        if (t) t.focus({ preventScroll: true });
      }
    }

    function choose(i) {
      var it = items[i];
      if (!it || it.disabled) return;
      var held = modeRef.current === "held";
      close(true);
      // Under a held finger the option is hidden, so releasing on it ticks. A tapped option is a plain button.
      buzz(held ? "detent" : null);
      if (it.onSelect) it.onSelect();
      if (props.onSelect) props.onSelect(it, i);
    }

    // Place the menu against the trigger, measured inside the overlay layer so it works in a MobileFrame too.
    useLayout(function () {
      if (!mode || !layerRef.current || !wrapRef.current || !menuRef.current) return;
      var L = layerRef.current.getBoundingClientRect();
      var T = wrapRef.current.getBoundingClientRect();
      if (layout === "arc") {
        posState[1]({ left: T.left - L.left, top: T.top - L.top, width: T.width, height: T.height });
        return;
      }
      var mw = menuRef.current.offsetWidth;
      var mh = menuRef.current.offsetHeight;
      var left = align === "end" ? T.right - L.left - mw : T.left - L.left;
      var top = direction === "up" ? T.top - L.top - 12 - mh : T.bottom - L.top + 12;
      posState[1]({
        left: Math.max(8, Math.min(left, L.width - mw - 8)),
        top: Math.max(8, Math.min(top, L.height - mh - 8))
      });
    }, [mode]);

    useEffect(function () {
      if (mode !== "sticky" || !pos || !menuRef.current) return;
      var first = firstFocusable(menuRef.current);
      if (first) first.focus({ preventScroll: true });
    }, [mode, pos]);

    function onPointerDown(e) {
      if (e.button > 0 || modeRef.current || !items.length) return;
      var g = gesture.current;
      var el = e.currentTarget;
      g.suppress = false;
      g.x = e.clientX;
      g.y = e.clientY;
      g.id = e.pointerId;
      clearTimer();
      // From here the window follows the pointer, so moves and releases off the button still count.
      listen(true);
      g.timer = setTimeout(function () {
        g.timer = 0;
        g.suppress = true;
        try {
          el.setPointerCapture(g.id);
        } catch (err) {
          // Capture is a bonus here: the window listeners follow the finger either way.
        }
        buzz("hold");
        open("held");
      }, delay);
    }

    // Window listeners follow the press: before the hold completes they watch for a tap or a cancelling move,
    // and once the menu is open they track the option under the finger.
    live.current.move = function (e) {
      var g = gesture.current;
      if (g.id !== e.pointerId) return;
      if (g.timer) {
        // Moving before the hold completes means the finger is doing something else.
        if (Math.abs(e.clientX - g.x) > MOVE_SLOP || Math.abs(e.clientY - g.y) > MOVE_SLOP) {
          clearTimer();
          g.id = null;
          listen(false);
        }
        return;
      }
      if (modeRef.current === "held") setActive(itemAt(layerRef.current, e.clientX, e.clientY));
    };
    live.current.up = function (e) {
      var g = gesture.current;
      if (g.id !== e.pointerId) return;
      g.id = null;
      listen(false);
      if (g.timer) {
        // A tap: the button's own click goes through.
        clearTimer();
        return;
      }
      if (modeRef.current !== "held") return;
      var i = itemAt(layerRef.current, e.clientX, e.clientY);
      if (i !== -1) {
        choose(i);
        return;
      }
      var r = wrapRef.current.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        // Released on the trigger: keep the menu open for tapping.
        setMode("sticky");
        return;
      }
      close(false);
    };
    live.current.cancel = function (e) {
      if (gesture.current.id !== e.pointerId) return;
      gesture.current.id = null;
      listen(false);
      clearTimer();
      if (modeRef.current === "held") close(false);
    };

    // Right-click, a long press the browser reports, the Menu key and Shift+F10 all open the menu for tapping.
    function onContextMenu(e) {
      e.preventDefault();
      if (!modeRef.current && items.length) open("sticky");
    }

    function onClickCapture(e) {
      if (gesture.current.suppress) {
        gesture.current.suppress = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (props.tapOpens && !modeRef.current) {
        e.preventDefault();
        e.stopPropagation();
        open("sticky");
      }
    }

    function onTriggerKeyDown(e) {
      var key = direction === "up" ? "ArrowUp" : "ArrowDown";
      if (e.key === key && !modeRef.current && items.length) {
        e.preventDefault();
        open("sticky");
      }
    }

    function onMenuKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key === "Tab") {
        close(false);
        return;
      }
      var nodes = Array.prototype.slice.call(menuRef.current.querySelectorAll("[data-hold-index]:not([disabled])"));
      var at = nodes.indexOf(document.activeElement);
      // Item 0 sits next to the trigger, so the arrow pointing away from it moves outward.
      var outward = direction === "up" ? "ArrowUp" : "ArrowDown";
      var inward = direction === "up" ? "ArrowDown" : "ArrowUp";
      var step = e.key === outward || (layout === "arc" && e.key === (align === "end" ? "ArrowLeft" : "ArrowRight")) ? 1
        : e.key === inward || (layout === "arc" && e.key === (align === "end" ? "ArrowRight" : "ArrowLeft")) ? -1 : 0;
      if (!step || !nodes.length) return;
      e.preventDefault();
      nodes[(at + step + nodes.length) % nodes.length].focus();
    }

    var child = React.Children.only(props.children);
    var trigger = React.cloneElement(child, {
      "aria-haspopup": "menu",
      "aria-expanded": mode ? "true" : "false",
      "aria-controls": mode ? menuId : undefined
    });

    var angles = layout === "arc" ? arcAngles(items.length, direction, align) : null;
    var radius = props.radius || Math.max(96, 72 + items.length * 12);
    var menuStyle = pos
      ? (layout === "arc" ? { left: pos.left, top: pos.top, width: pos.width, height: pos.height } : { left: pos.left, top: pos.top })
      : { visibility: "hidden" };

    var menu = h("div", {
      ref: menuRef,
      id: menuId,
      role: "menu",
      "aria-label": props["aria-label"] || "More options",
      className: cx("pm-holdmenu", "pm-holdmenu-" + layout, "pm-holdmenu-" + direction, "pm-holdmenu-" + align),
      style: menuStyle,
      onKeyDown: onMenuKeyDown
    },
      items.map(function (it, i) {
        var a = angles ? angles[i] * Math.PI / 180 : 0;
        var style = angles
          ? { "--pm-hold-x": (Math.cos(a) * radius).toFixed(1) + "px", "--pm-hold-y": (-Math.sin(a) * radius).toFixed(1) + "px", "--pm-hold-i": i }
          : { "--pm-hold-i": i };
        return h("button", {
          key: it.key != null ? it.key : i,
          type: "button",
          role: "menuitem",
          tabIndex: -1,
          "data-hold-index": i,
          disabled: it.disabled,
          className: cx("pm-holdmenu-item", i === active && "pm-holdmenu-item-active", it.variant === "danger" && "pm-holdmenu-item-danger"),
          style: style,
          onClick: function () { choose(i); },
          onFocus: function () { setActive(i); }
        },
          h("span", { className: cx("pm-holdmenu-label", layout === "arc" && "pm-mb-sr") }, it.label),
          h("span", { className: "pm-holdmenu-icon" }, visual(it.icon, 24))
        );
      }),
      layout === "arc" ? h("span", {
        className: "pm-holdmenu-hint",
        "aria-hidden": "true",
        style: { "--pm-hold-r": radius + "px" }
      }, active >= 0 && items[active] ? items[active].label : (props.hint || "Slide to choose")) : null
    );

    return h(React.Fragment, null,
      h("span", {
        ref: wrapRef,
        className: cx("pm-hold", mode && "pm-hold-open", props.className),
        onPointerDown: onPointerDown,
        onContextMenu: onContextMenu,
        onClickCapture: onClickCapture,
        onKeyDown: onTriggerKeyDown
      }, trigger),
      mode ? h("div", { ref: layerRef, className: cx("pm-holdlayer", mode === "held" && "pm-holdlayer-held"), "data-density": "touch" },
        h("div", { className: "pm-holdlayer-scrim", onClick: function () { close(true); }, "aria-hidden": "true" }),
        menu
      ) : null
    );
  }

  function FAB(props) {
    var extended = !!(props.extended && props.label);
    var button = h("button", {
      type: "button",
      className: cx(
        "pm-fab",
        extended && "pm-fab-extended",
        props.variant === "default" && "pm-fab-default",
        props.size === "small" && "pm-fab-sm",
        props.className
      ),
      "aria-label": extended ? undefined : props.label,
      onClick: props.onClick,
      disabled: props.disabled,
      style: props.style
    },
      visual(props.icon || "plus", 24),
      extended ? h("span", { className: "pm-fab-label" }, props.label) : null
    );
    if (!props.actions || !props.actions.length || props.disabled) return button;
    // With actions, a tap runs onClick and a press and hold opens them; without onClick a tap opens them too.
    return h(HoldMenu, {
      items: props.actions,
      layout: props.actionsLayout,
      direction: "up",
      align: "end",
      tapOpens: !props.onClick,
      holdDelay: props.holdDelay,
      onSelect: props.onAction,
      "aria-label": props.actionsLabel || props.label + " options"
    }, button);
  }

  function SearchBar(props) {
    var c = useControlled(props.value, props.defaultValue || "", props.onChange);
    var focus = useState(false);
    var inputRef = useRef(null);
    var cancelMode = props.cancel || "focus";
    var showCancel = cancelMode === "always" || (cancelMode === "focus" && (focus[0] || c[0]));
    function keep(e) { e.preventDefault(); }
    return h("div", { className: cx("pm-search", props.className), role: "search", "data-density": "touch", style: props.style },
      h("label", { className: "pm-search-field" },
        h("span", { className: "pm-search-icon" }, h(P.Icon, { name: "search", size: 16 })),
        h("input", {
          ref: inputRef,
          type: "search",
          className: "pm-search-input",
          value: c[0],
          placeholder: props.placeholder || "Search",
          "aria-label": props["aria-label"] || props.placeholder || "Search",
          enterKeyHint: "search",
          autoComplete: "off",
          onChange: function (e) { c[1](e.target.value); },
          onFocus: function () { focus[1](true); },
          onBlur: function () { focus[1](false); },
          onKeyDown: function (e) {
            if (e.key === "Enter" && props.onSubmit) props.onSubmit(c[0]);
          }
        }),
        c[0] ? h("button", {
          type: "button",
          className: "pm-search-clear",
          "aria-label": "Clear search",
          onMouseDown: keep,
          onClick: function () {
            c[1]("");
            if (inputRef.current) inputRef.current.focus();
          }
        }, h(P.Icon, { name: "x-circle", size: 16 })) : null
      ),
      showCancel ? h("button", {
        type: "button",
        className: "pm-search-cancel",
        onMouseDown: keep,
        onClick: function () {
          c[1]("");
          if (inputRef.current) inputRef.current.blur();
          if (props.onCancel) props.onCancel();
        }
      }, props.cancelLabel || "Cancel") : null
    );
  }

  function ChipGroup(props) {
    var multiple = !!props.multiple;
    var options = props.options || [];
    var initial = props.defaultValue !== undefined ? props.defaultValue : (multiple ? [] : (options[0] ? options[0].value : null));
    var c = useControlled(props.value, initial, props.onChange);
    function isOn(v) {
      return multiple ? (c[0] || []).indexOf(v) !== -1 : c[0] === v;
    }
    function toggle(v) {
      if (multiple) {
        var next = (c[0] || []).slice();
        var i = next.indexOf(v);
        if (i === -1) next.push(v);
        else next.splice(i, 1);
        buzz(i === -1 ? "check" : "uncheck");
        c[1](next);
      } else if (c[0] === v) {
        if (props.allowEmpty) {
          buzz("uncheck");
          c[1](null);
        }
      } else {
        buzz("check");
        c[1](v);
      }
    }
    return h("div", {
      className: cx("pm-chipgroup", props.wrap && "pm-chipgroup-wrap", props.className),
      role: "group",
      "aria-label": props["aria-label"],
      "data-density": "touch",
      style: props.style
    },
      options.map(function (o) {
        var on = isOn(o.value);
        return h("button", {
          key: String(o.value),
          type: "button",
          className: "pm-fchip",
          "aria-pressed": on ? "true" : "false",
          disabled: o.disabled,
          onClick: function () { toggle(o.value); }
        },
          on ? h(P.Icon, { name: "check", size: 16 }) : visual(o.icon, 16),
          h("span", null, o.label),
          o.count != null ? h("span", { className: "pm-fchip-count" }, o.count) : null
        );
      })
    );
  }

  // A home-screen widget surface: iOS small, medium and large sizes (Android 2x2, 4x2 and 4x4).
  function Widget(props) {
    var size = props.size || "small";
    var tone = props.tone || "default";
    var tag = props.href ? "a" : props.onClick ? "button" : "div";
    var head = props.title || props.icon || props.headerTrailing;
    return h(tag, {
      className: cx(
        "pm-widget",
        "pm-widget-" + size,
        tone !== "default" && "pm-widget-" + tone,
        props.fluid && "pm-widget-fluid",
        tag !== "div" && "pm-widget-interactive",
        props.className
      ),
      href: props.href,
      onClick: props.onClick,
      type: tag === "button" ? "button" : undefined,
      role: tag === "div" && props["aria-label"] ? "group" : undefined,
      "aria-label": props["aria-label"],
      style: props.style
    },
      head ? h("span", { className: "pm-widget-head" },
        props.icon ? h("span", { className: "pm-widget-icon" }, visual(props.icon, 16)) : null,
        props.title ? h("span", { className: "pm-widget-title" }, props.title) : null,
        props.headerTrailing ? h("span", { className: "pm-widget-headTrailing" }, props.headerTrailing) : null
      ) : null,
      h("span", { className: "pm-widget-body" }, props.children),
      props.footer ? h("span", { className: "pm-widget-foot" }, props.footer) : null
    );
  }

  function widgetFrame(props, extra) {
    return Object.assign({
      size: props.size,
      title: props.title,
      icon: props.icon,
      tone: props.tone,
      href: props.href,
      onClick: props.onClick,
      fluid: props.fluid,
      footer: props.footer,
      headerTrailing: props.headerTrailing,
      "aria-label": props["aria-label"],
      style: props.style
    }, extra);
  }

  function Sparkline(props) {
    var data = props.data || [];
    if (data.length < 2) return null;
    var w = 100;
    var ht = 32;
    var min = Math.min.apply(null, data);
    var max = Math.max.apply(null, data);
    var span = max - min || 1;
    var pts = data.map(function (v, i) {
      var x = (i / (data.length - 1)) * w;
      var y = ht - 2 - ((v - min) / span) * (ht - 4);
      return x.toFixed(2) + "," + y.toFixed(2);
    }).join(" ");
    return h("svg", { className: "pm-spark", viewBox: "0 0 " + w + " " + ht, preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" },
      h("polyline", { points: pts, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" })
    );
  }

  var TREND_ICON = { up: "arrow-up", down: "arrow-down", flat: "dash" };
  var TREND_TONE = { up: "success", down: "danger", flat: "neutral" };

  function StatWidget(props) {
    var d = props.delta;
    var trend = d && TREND_ICON[d.trend] ? d.trend : "flat";
    var delta = d ? h("span", { className: cx("pm-wstat-delta", "pm-wstat-delta-" + (d.tone || TREND_TONE[trend])) },
      h(P.Icon, { name: TREND_ICON[trend], size: 12 }),
      h("span", null, d.value)
    ) : null;
    return h(Widget, widgetFrame(props, { className: cx("pm-wstat", props.className) }),
      props.label ? h("span", { className: "pm-wstat-label" }, props.label) : null,
      h("span", { className: "pm-wstat-value" },
        props.value,
        props.unit ? h("span", { className: "pm-wstat-unit" }, props.unit) : null
      ),
      delta,
      props.sparkline ? h("span", { className: "pm-wstat-spark" }, h(Sparkline, { data: props.sparkline })) : null,
      props.caption ? h("span", { className: "pm-wstat-caption" }, props.caption) : null
    );
  }

  var LIST_ROWS = { small: 3, medium: 3, large: 7 };

  function ListWidget(props) {
    var size = props.size || "medium";
    var all = props.items || [];
    var max = props.maxItems || LIST_ROWS[size] || 3;
    var items = all.slice(0, max);
    var more = all.length - items.length;
    var trailing = props.headerTrailing || (more > 0 ? more + " more" : null);
    return h(Widget, widgetFrame(props, { size: size, headerTrailing: trailing, className: cx("pm-wlist-widget", props.className) }),
      items.length ? h("span", { className: "pm-wlist", role: "list" },
        items.map(function (it, i) {
          var lead = it.leading || (it.done ? "check-circle" : null);
          return h("span", { key: it.key != null ? it.key : i, role: "listitem", className: cx("pm-wlist-row", it.done && "pm-wlist-done") },
            lead ? h("span", { className: "pm-wlist-lead" }, visual(lead, 16)) : null,
            h("span", { className: "pm-wlist-label" }, it.label),
            it.done ? h("span", { className: "pm-mb-sr" }, ", done") : null,
            it.meta ? h("span", { className: "pm-wlist-meta" }, it.meta) : null
          );
        })
      ) : h("span", { className: "pm-wlist-empty" }, props.emptyText || "Nothing here yet")
    );
  }

  function ProgressRing(props) {
    var stroke = 8;
    var box = 72;
    var r = (box - stroke) / 2;
    var circ = 2 * Math.PI * r;
    return h("svg", { className: "pm-wprog-ring", viewBox: "0 0 " + box + " " + box, "aria-hidden": "true", focusable: "false" },
      h("circle", { className: "pm-wprog-track", cx: box / 2, cy: box / 2, r: r, fill: "none", strokeWidth: stroke }),
      h("circle", {
        className: "pm-wprog-value",
        cx: box / 2,
        cy: box / 2,
        r: r,
        fill: "none",
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeDasharray: circ.toFixed(2),
        strokeDashoffset: (circ * (1 - props.fraction)).toFixed(2)
      })
    );
  }

  function ProgressWidget(props) {
    var max = props.max || 100;
    var fraction = Math.max(0, Math.min(1, (props.value || 0) / max));
    var pct = Math.round(fraction * 100);
    var valueText = props.valueText || pct + "%";
    var ring = props.display !== "bar";
    var meter = {
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": max,
      "aria-valuenow": props.value || 0,
      "aria-valuetext": valueText,
      "aria-label": props.label
    };
    var text = h("span", { className: "pm-wprog-text" },
      ring ? null : h("span", { className: "pm-wprog-big" }, valueText),
      props.label ? h("span", { className: "pm-wprog-label" }, props.label) : null,
      props.caption ? h("span", { className: "pm-wprog-caption" }, props.caption) : null
    );
    return h(Widget, widgetFrame(props, { className: cx("pm-wprog", ring ? "pm-wprog-ringMode" : "pm-wprog-barMode", props.className) }),
      ring
        ? h("span", Object.assign({ className: "pm-wprog-ringWrap" }, meter),
            h(ProgressRing, { fraction: fraction }),
            h("span", { className: "pm-wprog-center", "aria-hidden": "true" }, valueText))
        : null,
      text,
      ring ? null : h("span", Object.assign({ className: "pm-wprog-bar" }, meter),
        h("span", { className: "pm-wprog-fill", style: { width: pct + "%" } }))
    );
  }

  var ACTION_SLOTS = { small: 4, medium: 4, large: 8 };

  function ActionsWidget(props) {
    var size = props.size || "small";
    var actions = (props.actions || []).slice(0, ACTION_SLOTS[size] || 4);
    var frame = widgetFrame(props, { size: size, className: cx("pm-wactions", props.className) });
    frame.href = undefined;
    frame.onClick = undefined;
    return h(Widget, frame,
      h("span", { className: "pm-wactions-grid" },
        actions.map(function (a, i) {
          var tag = a.href ? "a" : "button";
          return h(tag, {
            key: i,
            type: tag === "button" ? "button" : undefined,
            href: a.href,
            className: "pm-wactions-btn",
            onClick: a.onClick,
            "aria-label": size === "small" ? a.label : undefined
          },
            visual(a.icon, 24),
            size === "small" ? null : h("span", { className: "pm-wactions-label" }, a.label)
          );
        })
      )
    );
  }

  // Touch scope. MobileFrame, MobileScreen, BottomSheet, MobileNavigator and TouchScope provide "touch",
  // and adaptive components (Slider, Select, Tabs and the rest) render their touch design inside it.
  var DensityContext = React.createContext(null);
  var useLayout = React.useLayoutEffect || useEffect;

  function useTouchDensity(density) {
    var ctx = React.useContext(DensityContext);
    if (density === "touch") return true;
    if (density === "default") return false;
    if (ctx) return ctx === "touch";
    return typeof document !== "undefined" && document.documentElement.getAttribute("data-density") === "touch";
  }

  function TouchScope(props) {
    return h(DensityContext.Provider, { value: "touch" },
      h("div", { className: cx("pm-touchscope", props.className), "data-density": "touch", style: props.style }, props.children)
    );
  }

  // Renders the touch design inside a touch scope and the desktop component everywhere else.
  function adaptive(desktop, touch, name) {
    function Adaptive(props) {
      var touchNow = useTouchDensity(props.density);
      if (!touchNow && desktop) return h(desktop, props);
      return h(touch, props);
    }
    Adaptive.displayName = name;
    return Adaptive;
  }

  function prefersReduced(el) {
    if (P.motion && P.motion.reduced) return !!P.motion.reduced(el || null);
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function motionKind(el) {
    if (P.motion && P.motion.kindOf) return P.motion.kindOf(el || null);
    var scope = el && el.closest ? el.closest("[data-motion]") : null;
    return scope && scope.getAttribute("data-motion") === "playful" ? "playful" : "sleepy";
  }

  function cssValue(el, name, fallback) {
    var v = el && window.getComputedStyle ? window.getComputedStyle(el).getPropertyValue(name).trim() : "";
    return v || fallback;
  }

  function cssTime(el, name, fallback) {
    var v = cssValue(el, name, "");
    var n = parseFloat(v);
    if (!v || isNaN(n)) return fallback;
    return /ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n;
  }

  // Duration and curve for whole-screen moves under the motion kind in force at el.
  function screenTiming(el) {
    if (prefersReduced(el)) {
      return { reduced: true, duration: cssTime(el, "--duration-reduced", 200), easing: cssValue(el, "--easing-standard", "ease") };
    }
    var playful = motionKind(el) === "playful";
    return {
      reduced: false,
      duration: playful ? cssTime(el, "--duration-playful-screen", 300) : cssTime(el, "--duration-sleepy-screen", 360),
      easing: playful ? cssValue(el, "--easing-playful-snap", "cubic-bezier(0.2, 0, 0, 1)") : cssValue(el, "--easing-sleepy-enter", "cubic-bezier(0.22, 1, 0.36, 1)")
    };
  }

  // Runs a Web Animation and resolves once it ends. The end state is held until the caller cancels it.
  function play(el, frames, opts, list) {
    if (!el || !el.animate) return Promise.resolve();
    var a = el.animate(frames, Object.assign({ fill: "forwards" }, opts));
    if (list) list.push(a);
    return a.finished.then(function () {}, function () {});
  }

  function cancelAll(list) {
    while (list.length) {
      try {
        list.pop().cancel();
      } catch (e) {
        // A finished or removed animation has nothing left to cancel.
      }
    }
  }

  var navIds = 0;
  var BACK_COMMIT = 0.35;
  var PARALLAX = 30;

  function navEntry(name, params) {
    navIds += 1;
    return { id: "pm-nav-" + navIds, name: name, params: params || {} };
  }

  var NavContext = React.createContext(null);

  function useNavigator() {
    return React.useContext(NavContext);
  }

  function sharedNodes(el) {
    return el ? Array.prototype.slice.call(el.querySelectorAll("[data-shared]")) : [];
  }

  function vtName(key) {
    return "pm-shared-" + String(key).replace(/[^A-Za-z0-9_-]/g, "-");
  }

  function focusScreen(el, fallback) {
    if (fallback && document.contains(fallback) && el && el.contains(fallback) && fallback.focus) {
      fallback.focus({ preventScroll: true });
      return;
    }
    if (!el) return;
    var heading = el.querySelector("h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
      return;
    }
    el.focus({ preventScroll: true });
  }

  // A stack of screens per tab: push and pop slide, tabs crossfade, an edge swipe goes back,
  // and marked elements travel between screens with the View Transitions API where the browser has it.
  function MobileNavigator(props) {
    var tabs = props.tabs && props.tabs.length ? props.tabs : null;
    var screens = props.screens || {};
    var stateRef = useRef(null);
    if (!stateRef.current) {
      var stacks = {};
      if (tabs) {
        tabs.forEach(function (t) { stacks[t.key] = [navEntry(t.screen || t.key, t.params)]; });
      } else {
        stacks.main = [navEntry(props.initialScreen, props.initialParams)];
      }
      var first = tabs ? (props.defaultTab != null ? props.defaultTab : tabs[0].key) : "main";
      stateRef.current = { tab: first, stacks: stacks, leaving: null, fading: null, transition: null };
    }
    var renderState = useState(0);
    var rerender = renderState[1];
    var rootRef = useRef(null);
    var edgeRef = useRef(null);
    var zoneRef = useRef(null);
    var els = useRef({});
    var tabEls = useRef({});
    var busy = useRef(false);
    var queue = useRef([]);
    var running = useRef([]);
    var gesture = useRef(null);
    var historyPop = useRef(null);
    var onNavigate = useLatest(props.onNavigate);
    var useHistory = !!props.history;
    var win = useRef(null);

    function commit(next) {
      stateRef.current = next;
      rerender(function (n) { return n + 1; });
    }

    function stackOf(s) {
      return s.stacks[s.tab];
    }

    function top() {
      var st = stackOf(stateRef.current);
      return st[st.length - 1];
    }

    function withStack(s, stack, extra) {
      var stacksNext = Object.assign({}, s.stacks);
      stacksNext[s.tab] = stack;
      return Object.assign({}, s, { stacks: stacksNext }, extra);
    }

    function canViewTransition(el) {
      return typeof document !== "undefined" && typeof document.startViewTransition === "function" &&
        window.ReactDOM && typeof window.ReactDOM.flushSync === "function" && !prefersReduced(el);
    }

    function measure(el) {
      var out = {};
      sharedNodes(el).forEach(function (n) { out[n.getAttribute("data-shared")] = n.getBoundingClientRect(); });
      return out;
    }

    function request(r) {
      if (busy.current) {
        queue.current.push(r);
        return;
      }
      run(r);
    }

    function done() {
      busy.current = false;
      var s = stateRef.current;
      if (onNavigate.current) onNavigate.current({ tab: tabs ? s.tab : undefined, screen: top().name, depth: stackOf(s).length });
      var next = queue.current.shift();
      if (next) run(next);
    }

    function run(r) {
      var s = stateRef.current;
      var stack = stackOf(s);
      var from = stack[stack.length - 1];
      var opts = r.opts || {};
      var root = rootRef.current;
      if (r.kind === "push" || r.kind === "replace") {
        if (!screens[r.name]) return;
        var to = navEntry(r.name, r.params);
        to.returnFocus = document.activeElement;
        var nextStack = r.kind === "push" ? stack.concat([to]) : stack.slice(0, -1).concat([to]);
        var type = opts.transition || (r.kind === "replace" ? "fade" : opts.shared ? "shared" : "push");
        if (r.kind === "push" && useHistory && window.history && !r.fromHistory) {
          try {
            window.history.pushState({ purrimerNav: to.id }, "");
          } catch (e) {
            // A sandboxed frame may refuse history; navigation still works without it.
          }
        }
        if (type === "shared" && canViewTransition(root)) {
          sharedTransition(from, to, withStack(s, nextStack, { transition: null }), false);
          return;
        }
        busy.current = true;
        commit(withStack(s, nextStack, {
          leaving: r.kind === "replace" ? { entry: from, tab: s.tab } : null,
          transition: { type: type, dir: "forward", from: from.id, to: to.id, rects: type === "shared" ? measure(els.current[from.id]) : null }
        }));
        return;
      }
      if (r.kind === "pop" || r.kind === "root") {
        if (stack.length < 2) return;
        if (useHistory && window.history && !r.fromHistory) {
          historyPop.current = r;
          window.history.go(r.kind === "root" ? -(stack.length - 1) : -1);
          return;
        }
        var under = r.kind === "root" ? stack[0] : stack[stack.length - 2];
        var rest = r.kind === "root" ? [stack[0]] : stack.slice(0, -1);
        var ptype = opts.transition || (opts.shared ? "shared" : "pop");
        if (ptype === "none") {
          busy.current = true;
          commit(withStack(s, rest, { leaving: null, transition: { type: "none", to: under.id, clear: opts.clear || [] } }));
          return;
        }
        if (ptype === "shared" && canViewTransition(root)) {
          sharedTransition(from, under, withStack(s, rest, { leaving: null, transition: null }), true);
          return;
        }
        busy.current = true;
        commit(withStack(s, rest, {
          leaving: { entry: from, tab: s.tab },
          transition: { type: ptype, dir: "back", from: from.id, to: under.id, returnFocus: from.returnFocus, rects: ptype === "shared" ? measure(els.current[from.id]) : null }
        }));
        return;
      }
      if (r.kind === "tab") {
        if (!tabs || !s.stacks[r.key]) return;
        if (r.key === s.tab) {
          if (stack.length > 1) {
            run({ kind: "root", opts: {} });
            return;
          }
          var body = els.current[from.id] && els.current[from.id].querySelector(".pm-mscreen-body");
          if (body && body.scrollTo) body.scrollTo({ top: 0, behavior: prefersReduced(root) ? "auto" : "smooth" });
          return;
        }
        busy.current = true;
        commit(Object.assign({}, s, { tab: r.key, fading: s.tab, transition: { type: "tab", fromTab: s.tab, toTab: r.key } }));
      }
    }

    function sharedTransition(fromEntry, toEntry, next, isPop) {
      var root = rootRef.current;
      var fromEl = els.current[fromEntry.id];
      var timing = screenTiming(root);
      var keys = {};
      var html = document.documentElement;
      busy.current = true;
      html.style.setProperty("--pm-vt-dur", timing.duration + "ms");
      html.style.setProperty("--pm-vt-ease", timing.easing);
      html.classList.add("pm-vt-nav", isPop ? "pm-vt-pop" : "pm-vt-push");
      root.classList.add("pm-nav-vt");
      sharedNodes(fromEl).forEach(function (n) {
        keys[n.getAttribute("data-shared")] = true;
        n.style.viewTransitionName = vtName(n.getAttribute("data-shared"));
      });
      var named = [];
      var vt;
      try {
        vt = document.startViewTransition(function () {
          sharedNodes(fromEl).forEach(function (n) { n.style.viewTransitionName = ""; });
          window.ReactDOM.flushSync(function () { commit(next); });
          sharedNodes(els.current[toEntry.id]).forEach(function (n) {
            if (!keys[n.getAttribute("data-shared")]) return;
            n.style.viewTransitionName = vtName(n.getAttribute("data-shared"));
            named.push(n);
          });
        });
      } catch (e) {
        vt = null;
      }
      function cleanup() {
        named.forEach(function (n) { n.style.viewTransitionName = ""; });
        sharedNodes(fromEl).forEach(function (n) { n.style.viewTransitionName = ""; });
        html.classList.remove("pm-vt-nav", "pm-vt-push", "pm-vt-pop");
        html.style.removeProperty("--pm-vt-dur");
        html.style.removeProperty("--pm-vt-ease");
        if (root) root.classList.remove("pm-nav-vt");
        focusScreen(els.current[toEntry.id], isPop ? fromEntry.returnFocus : null);
        done();
      }
      if (!vt) {
        commit(next);
        cleanup();
        return;
      }
      vt.finished.then(cleanup, cleanup);
    }

    // Each screen's view of the navigator.
    var apiRef = useRef(null);
    if (!apiRef.current) {
      apiRef.current = {
        push: function (name, params, opts) { request({ kind: "push", name: name, params: params, opts: opts }); },
        replace: function (name, params, opts) { request({ kind: "replace", name: name, params: params, opts: opts }); },
        pop: function (opts) { request({ kind: "pop", opts: opts }); },
        popToRoot: function (opts) { request({ kind: "root", opts: opts }); },
        switchTab: function (key) { request({ kind: "tab", key: key }); }
      };
    }
    var api = apiRef.current;

    useEffect(function () {
      if (!useHistory) return undefined;
      function onPop() {
        var pending = historyPop.current;
        historyPop.current = null;
        var st = stackOf(stateRef.current);
        if (st.length < 2) return;
        request({ kind: pending ? pending.kind : "pop", opts: pending ? pending.opts : {}, fromHistory: true });
      }
      window.addEventListener("popstate", onPop);
      return function () { window.removeEventListener("popstate", onPop); };
    }, [useHistory]);

    // Covered screens leave the accessibility tree and the tab order; the transition queued by the last change runs here.
    useLayout(function () {
      var s = stateRef.current;
      Object.keys(tabEls.current).forEach(function (key) {
        var el = tabEls.current[key];
        if (el) el.inert = key !== s.tab;
      });
      Object.keys(s.stacks).forEach(function (key) {
        var st = s.stacks[key];
        st.forEach(function (entry, i) {
          var el = els.current[entry.id];
          if (el) el.inert = i !== st.length - 1;
        });
      });
      var t = s.transition;
      if (!t) return;
      s.transition = null;
      animate(t);
    });

    function lift(el, on) {
      if (el) el.classList.toggle("pm-nav-screen-moving", on);
    }

    function dimOf(el) {
      return el ? el.querySelector(":scope > .pm-nav-dim") : null;
    }

    function animate(t) {
      var root = rootRef.current;
      var timing = screenTiming(root);
      var list = running.current;
      var o = { duration: timing.duration, easing: timing.easing };
      var A;
      var B;
      var jobs = [];
      if (t.type === "none") {
        (t.clear || []).forEach(function (id) {
          var el = els.current[id];
          if (!el) return;
          el.style.translate = "";
          el.style.visibility = "";
          el.style.opacity = "";
          lift(el, false);
          var d = dimOf(el);
          if (d) d.style.opacity = "";
        });
        focusScreen(els.current[t.to], null);
        done();
        return;
      }
      if (t.type === "tab") {
        var inTab = tabEls.current[t.toTab];
        var outTab = tabEls.current[t.fromTab];
        if (inTab) inTab.style.zIndex = "1";
        play(inTab, [{ opacity: 0 }, { opacity: 1 }], { duration: cssTime(root, "--duration-screen-fade", 200), easing: cssValue(root, "--easing-standard", "ease") }, list).then(function () {
          if (inTab) inTab.style.zIndex = "";
          if (outTab) outTab.style.zIndex = "";
          cancelAll(list);
          var s = stateRef.current;
          stateRef.current = Object.assign({}, s, { fading: null });
          rerender(function (n) { return n + 1; });
          var st = stackOf(stateRef.current);
          focusScreen(els.current[st[st.length - 1].id], null);
          done();
        });
        return;
      }
      var forward = t.dir !== "back";
      A = els.current[forward ? t.from : t.to];
      B = els.current[forward ? t.to : t.from];
      if (t.type === "fade" && stateRef.current.leaving) {
        // A replaced screen fades out on top of its successor.
        var gone = els.current[t.from];
        lift(gone, true);
        play(gone, [{ opacity: 1 }, { opacity: 0 }], o, list).then(function () {
          cancelAll(list);
          stateRef.current = Object.assign({}, stateRef.current, { leaving: null });
          rerender(function (n) { return n + 1; });
          focusScreen(els.current[t.to], null);
          done();
        });
        return;
      }
      if (A) A.style.visibility = "visible";
      lift(A, true);
      lift(B, true);
      if (timing.reduced || t.type === "shared" || t.type === "fade") {
        jobs.push(play(B, forward ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], timing.reduced ? { duration: timing.duration, easing: timing.easing } : o, list));
        if (t.type === "shared" && !timing.reduced && t.rects) {
          var moving = forward ? B : A;
          var still = forward ? A : B;
          sharedNodes(moving).forEach(function (n) {
            var r0 = t.rects[n.getAttribute("data-shared")];
            if (!r0) return;
            sharedNodes(still).forEach(function (o2) {
              if (o2.getAttribute("data-shared") === n.getAttribute("data-shared")) o2.style.opacity = "0";
            });
            var r1 = n.getBoundingClientRect();
            if (!r1.width || !r1.height) return;
            var dx = r0.left - r1.left;
            var dy = r0.top - r1.top;
            var sx = r0.width / r1.width;
            var sy = r0.height / r1.height;
            n.style.transformOrigin = "0 0";
            jobs.push(play(n, [{ transform: "translate(" + dx + "px, " + dy + "px) scale(" + sx + ", " + sy + ")" }, { transform: "none" }], o, list));
          });
        }
      } else {
        var w = root ? root.offsetWidth : 390;
        var inFrames = [{ translate: w + "px 0" }, { translate: "0 0" }];
        var underFrames = [{ translate: "0 0" }, { translate: "-" + PARALLAX + "% 0" }];
        jobs.push(play(B, forward ? inFrames : inFrames.slice().reverse(), o, list));
        jobs.push(play(A, forward ? underFrames : underFrames.slice().reverse(), o, list));
        jobs.push(play(dimOf(A), forward ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], o, list));
      }
      Promise.all(jobs).then(function () {
        if (A) A.style.visibility = "";
        lift(A, false);
        lift(B, false);
        sharedNodes(B).concat(sharedNodes(A)).forEach(function (n) {
          n.style.transformOrigin = "";
          n.style.opacity = "";
        });
        cancelAll(list);
        var s = stateRef.current;
        if (s.leaving) {
          stateRef.current = Object.assign({}, s, { leaving: null });
          rerender(function (n) { return n + 1; });
        }
        focusScreen(forward ? B : A, forward ? null : t.returnFocus);
        done();
      });
    }

    // Edge swipe back: a strip along the leading edge follows the finger; release past the threshold, or with a flick, goes back.
    if (!win.current) {
      win.current = {
        move: function (e) { if (gesture.current) gesture.current.move(e); },
        up: function (e) { if (gesture.current) gesture.current.up(e, false); },
        cancel: function (e) { if (gesture.current) gesture.current.up(e, true); }
      };
    }

    function listen(on) {
      var m = on ? "addEventListener" : "removeEventListener";
      window[m]("pointermove", win.current.move, true);
      window[m]("pointerup", win.current.up, true);
      window[m]("pointercancel", win.current.cancel, true);
    }

    useEffect(function () {
      return function () {
        listen(false);
        cancelAll(running.current);
      };
    }, []);

    function forwardTap(e) {
      var zone = zoneRef.current;
      if (!zone || !document.elementFromPoint) return;
      zone.style.pointerEvents = "none";
      var under = document.elementFromPoint(e.clientX, e.clientY);
      zone.style.pointerEvents = "";
      var target = under && under.closest ? under.closest("button, a[href], [role='button'], input, select, textarea, label") : null;
      if (!target || target.disabled) return;
      if (target.focus) target.focus({ preventScroll: true });
      if (target.click) target.click();
    }

    function onEdgeDown(e) {
      if (e.button > 0) return;
      var s = stateRef.current;
      var stack = stackOf(s);
      if (busy.current || stack.length < 2) return;
      var root = rootRef.current;
      var topEl = els.current[stack[stack.length - 1].id];
      var underEl = els.current[stack[stack.length - 2].id];
      if (!topEl || !underEl) return;
      var timing = screenTiming(root);
      var w = root.offsetWidth || 390;
      var g = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false, armed: false, dx: 0, w: w, samples: [], reduced: timing.reduced };
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        var dx = ev.clientX - g.x;
        var dy = ev.clientY - g.y;
        if (!g.active) {
          if (Math.abs(dx) < MOVE_SLOP && Math.abs(dy) < MOVE_SLOP) return;
          if (dx < MOVE_SLOP || Math.abs(dy) > Math.abs(dx)) {
            gesture.current = null;
            listen(false);
            return;
          }
          g.active = true;
          underEl.style.visibility = "visible";
          lift(topEl, true);
          lift(underEl, true);
          root.classList.add("pm-nav-swiping");
        }
        ev.preventDefault();
        g.samples.push({ x: ev.clientX, t: ev.timeStamp || Date.now() });
        if (g.samples.length > 6) g.samples.shift();
        apply(Math.max(0, dx));
      };
      g.up = function (ev, cancelled) {
        if (ev.pointerId !== g.id) return;
        gesture.current = null;
        listen(false);
        if (!g.active) {
          if (!cancelled) forwardTap(ev);
          return;
        }
        var v = 0;
        if (g.samples.length > 1) {
          var a = g.samples[0];
          var b = g.samples[g.samples.length - 1];
          v = (b.x - a.x) / Math.max(1, b.t - a.t);
        }
        var go = !cancelled && v > -0.2 && (g.armed || (v > 0.5 && g.dx > MOVE_SLOP * 2));
        settle(go);
      };
      function apply(dx) {
        g.dx = dx;
        var p = Math.min(1, dx / g.w);
        topEl.style.translate = dx + "px 0";
        underEl.style.translate = g.reduced ? "0 0" : (-PARALLAX * (1 - p)).toFixed(2) + "% 0";
        var d = dimOf(underEl);
        if (d) d.style.opacity = String(g.reduced ? 0 : 1 - p);
        var armed = dx >= g.w * BACK_COMMIT;
        var edge = edgeRef.current;
        if (edge) {
          edge.style.opacity = String(Math.min(1, dx / (g.w * BACK_COMMIT)));
          edge.style.translate = Math.min(dx * 0.25, 24) + "px -50%";
        }
        if (armed !== g.armed) {
          g.armed = armed;
          if (edge) edge.classList.toggle("pm-nav-edge-armed", armed);
          if (armed) buzz("armed");
        }
      }
      function settle(go) {
        busy.current = true;
        var list = running.current;
        var frac = go ? 1 - g.dx / g.w : g.dx / g.w;
        var dur = Math.max(140, Math.round(timing.duration * Math.max(0.35, frac)));
        var o = { duration: g.reduced ? timing.duration : dur, easing: timing.easing };
        var d = dimOf(underEl);
        var edge = edgeRef.current;
        var jobs = [];
        if (go && g.reduced) {
          jobs.push(play(topEl, [{ opacity: 1 }, { opacity: 0 }], o, list));
        } else {
          jobs.push(play(topEl, [{ translate: g.dx + "px 0" }, { translate: (go ? g.w : 0) + "px 0" }], o, list));
          if (!g.reduced) {
            jobs.push(play(underEl, [{ translate: underEl.style.translate }, { translate: go ? "0 0" : "-" + PARALLAX + "% 0" }], o, list));
            jobs.push(play(d, [{ opacity: d ? d.style.opacity : 1 }, { opacity: go ? 0 : 1 }], o, list));
          }
        }
        if (edge) jobs.push(play(edge, [{ opacity: edge.style.opacity || 0 }, { opacity: 0 }], { duration: 120, easing: "linear" }, list));
        Promise.all(jobs).then(function () {
          root.classList.remove("pm-nav-swiping");
          if (edge) {
            edge.style.opacity = "";
            edge.style.translate = "";
            edge.classList.remove("pm-nav-edge-armed");
          }
          if (go) {
            underEl.style.translate = "";
            if (d) d.style.opacity = "";
            cancelAll(list);
            busy.current = false;
            run({ kind: "pop", opts: { transition: "none", clear: [stack[stack.length - 2].id] } });
            return;
          }
          topEl.style.translate = "";
          underEl.style.translate = "";
          underEl.style.visibility = "";
          if (d) d.style.opacity = "";
          lift(topEl, false);
          lift(underEl, false);
          cancelAll(list);
          busy.current = false;
          var next = queue.current.shift();
          if (next) run(next);
        });
      }
      gesture.current = g;
      listen(true);
    }

    function onKeyDown(e) {
      if (e.altKey && e.key === "ArrowLeft" && stackOf(stateRef.current).length > 1) {
        e.preventDefault();
        api.pop();
      }
    }

    var s = stateRef.current;
    var tabKeys = tabs ? tabs.map(function (t) { return t.key; }) : ["main"];
    var depth = stackOf(s).length;

    function screenView(entry, tabKey, isTop, leaving) {
      var Screen = screens[entry.name];
      var ctx = Object.assign({}, api, {
        params: entry.params,
        screen: entry.name,
        tab: tabs ? s.tab : undefined,
        depth: s.stacks[tabKey].length,
        canGoBack: s.stacks[tabKey].length > 1,
        active: isTop && tabKey === s.tab && !leaving
      });
      return h("div", {
        key: entry.id,
        ref: function (el) {
          if (el) els.current[entry.id] = el;
          else delete els.current[entry.id];
        },
        className: cx("pm-nav-screen", !isTop && !leaving && "pm-nav-screen-covered", leaving && "pm-nav-screen-leaving"),
        "data-screen": entry.name,
        tabIndex: -1
      },
        h(NavContext.Provider, { value: ctx },
          Screen ? h(Screen, { nav: ctx, params: entry.params, active: ctx.active }) : null
        ),
        h("span", { className: "pm-nav-dim", "aria-hidden": "true" })
      );
    }

    var stage = tabKeys.map(function (key) {
      var stack = s.stacks[key];
      var leaving = s.leaving && s.leaving.tab === key ? s.leaving.entry : null;
      var shown = key === s.tab || key === s.fading;
      var views = stack.map(function (entry, i) { return screenView(entry, key, i === stack.length - 1, false); });
      if (leaving) views.push(screenView(leaving, key, false, true));
      return h("div", {
        key: key,
        ref: function (el) {
          if (el) tabEls.current[key] = el;
          else delete tabEls.current[key];
        },
        className: cx("pm-nav-tab", !shown && "pm-nav-tab-hidden")
      }, views);
    });

    var nav = null;
    if (tabs) {
      nav = typeof props.bottomNav === "function" ? props.bottomNav(Object.assign({}, api, { tab: s.tab })) : h(BottomNav, {
        items: tabs.map(function (t) {
          return { key: t.key, label: t.label, icon: t.icon, activeIcon: t.activeIcon, badge: t.badge };
        }),
        value: s.tab,
        onChange: api.switchTab,
        showLabels: props.showLabels,
        "aria-label": props["aria-label"]
      });
    }

    return h(DensityContext.Provider, { value: "touch" },
      h("div", {
        ref: rootRef,
        className: cx("pm-nav", tabs && "pm-nav-has-tabs", props.className),
        "data-density": "touch",
        style: props.style,
        onKeyDown: onKeyDown
      },
        h("div", { className: "pm-nav-stage" },
          stage,
          props.edgeSwipe !== false && depth > 1 ? h("span", {
            ref: zoneRef,
            className: "pm-nav-zone",
            "aria-hidden": "true",
            onPointerDown: onEdgeDown
          }) : null,
          h("span", { ref: edgeRef, className: "pm-nav-edge", "aria-hidden": "true" }, h(P.Icon, { name: "chevron-left", size: 24 }))
        ),
        nav
      )
    );
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  // A firmer tick for the ends of a range, so the last detent feels different from the ones before it.
  function buzzEnd() {
    try {
      if (navigator.vibrate) navigator.vibrate(16);
    } catch (e) {
      // Vibration can be blocked; the control still works without it.
    }
    Sound.play("end");
  }

  function decimalsOf(n) {
    var s = String(n);
    var i = s.indexOf(".");
    return i < 0 ? 0 : s.length - i - 1;
  }

  // Window listeners that follow one press from pointerdown to release, wherever the finger goes.
  function usePress() {
    var current = useRef(null);
    var win = useRef(null);
    if (!win.current) {
      win.current = {
        move: function (e) { if (current.current && current.current.move) current.current.move(e); },
        up: function (e) { if (current.current && current.current.up) current.current.up(e, false); },
        cancel: function (e) { if (current.current && current.current.up) current.current.up(e, true); }
      };
    }
    function listen(on) {
      var m = on ? "addEventListener" : "removeEventListener";
      window[m]("pointermove", win.current.move, true);
      window[m]("pointerup", win.current.up, true);
      window[m]("pointercancel", win.current.cancel, true);
    }
    useEffect(function () {
      return function () { listen(false); };
    }, []);
    return {
      start: function (g) {
        current.current = g;
        listen(true);
      },
      end: function () {
        current.current = null;
        listen(false);
      },
      get: function () { return current.current; }
    };
  }

  function useSuppressClick() {
    var flag = useRef(false);
    return {
      arm: function () { flag.current = true; },
      clear: function () { flag.current = false; },
      onClickCapture: function (e) {
        if (!flag.current) return;
        flag.current = false;
        e.preventDefault();
        e.stopPropagation();
      }
    };
  }

  // Lets a mouse drag a scroll-snap pager the way a finger swipes it; touch keeps the browser's own scrolling.
  function useMouseDragScroll(ref, pageOf) {
    var press = usePress();
    var click = useSuppressClick();
    function onPointerDown(e) {
      var el = ref.current;
      if (!el || e.pointerType !== "mouse" || e.button > 0) return;
      click.clear();
      var g = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, active: false };
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        var dx = ev.clientX - g.x;
        if (!g.active) {
          if (Math.abs(dx) < MOVE_SLOP) return;
          g.active = true;
          el.style.scrollSnapType = "none";
          el.classList.add("pm-dragscroll");
        }
        ev.preventDefault();
        el.scrollLeft = g.left - dx;
      };
      g.up = function (ev) {
        if (ev.pointerId !== g.id) return;
        press.end();
        if (!g.active) return;
        click.arm();
        el.classList.remove("pm-dragscroll");
        var target = pageOf(el, el.scrollLeft - g.left, g.left);
        el.style.scrollSnapType = "";
        if (el.scrollTo) el.scrollTo({ left: target, behavior: prefersReduced(el) ? "auto" : "smooth" });
      };
      press.start(g);
    }
    return { onPointerDown: onPointerDown, onClickCapture: click.onClickCapture };
  }

  var DETENT_MAX = 20;
  var MAGNET = 10;

  // Slider on touch: a squircle thumb that grows while pressed, a value bubble above the finger,
  // detents that tick as the thumb crosses them, and an optional second thumb for a range.
  function TouchSlider(props) {
    var allMarks = (props.marks || []).map(function (m) { return typeof m === "number" ? { value: m } : m; })
      .sort(function (a, b) { return a.value - b.value; });
    // With marks and no bounds, the first and last marks are the ends.
    var min = props.min != null ? props.min : allMarks.length ? allMarks[0].value : 0;
    var max = props.max != null ? props.max : allMarks.length ? allMarks[allMarks.length - 1].value : 100;
    var span = max - min || 1;
    var marks = allMarks.filter(function (m) { return m.value >= min && m.value <= max; });
    var step = props.step != null ? props.step : marks.length ? null : 1;
    var range = !!props.range;
    var initial = props.defaultValue != null ? props.defaultValue : range ? [min, max] : min;
    var c = useControlled(props.value, initial, props.onChange);
    var vals = range ? (c[0] || [min, max]).slice(0, 2) : [c[0] == null ? min : c[0]];
    var valsRef = useRef(vals);
    valsRef.current = vals;
    var dragState = useState([null, null]);
    var drag = dragState[0];
    var pressedState = useState(-1);
    var pressed = pressedState[0];
    var trackRef = useRef(null);
    var press = usePress();
    var labelId = useStableId();
    var onRelease = useLatest(props.onRelease);
    var decimals = step ? decimalsOf(step) : 0;
    var disabled = !!props.disabled;

    var detents = marks.length ? marks.map(function (m) { return m.value; }) : [];
    if (!detents.length && step && span / step <= DETENT_MAX) {
      for (var d = min; d <= max + step / 2; d += step) detents.push(+d.toFixed(decimals));
    }

    function snap(v) {
      v = clamp(v, min, max);
      if (step) return +(min + Math.round((v - min) / step) * step).toFixed(decimals);
      var best = marks[0].value;
      marks.forEach(function (m) { if (Math.abs(m.value - v) < Math.abs(best - v)) best = m.value; });
      return best;
    }

    function format(v) {
      if (props.valueText) return props.valueText(v);
      for (var i = 0; i < marks.length; i++) if (marks[i].value === v && marks[i].label) return marks[i].label;
      return v.toFixed(decimals);
    }

    function frac(v) {
      return (v - min) / span;
    }

    function limits(i, list) {
      if (!range) return [min, max];
      return i === 0 ? [min, list[1]] : [list[0], max];
    }

    function emit(i, v) {
      var list = valsRef.current.slice();
      if (list[i] === v) return;
      list[i] = v;
      valsRef.current = list;
      c[1](range ? list : v);
    }

    // A tick for every detent the value passed on its way, and the firmer one on arriving at an end.
    function tickBetween(from, to) {
      if (from === to) return;
      if (to === min || to === max) {
        buzzEnd();
        return;
      }
      for (var k = 0; k < detents.length; k++) {
        var dv = detents[k];
        if (dv !== from && (dv - from) * (dv - to) <= 0) {
          buzz("detent", { step: k });
          return;
        }
      }
    }

    function fracAt(x, rect) {
      return clamp((x - rect.left) / (rect.width || 1), 0, 1);
    }

    function setDrag(i, f) {
      dragState[1](function (prev) {
        var next = prev.slice();
        next[i] = f;
        return next;
      });
    }

    function onPointerDown(e) {
      if (disabled || e.button > 0) return;
      var rect = trackRef.current.getBoundingClientRect();
      var f = fracAt(e.clientX, rect);
      var thumb = e.target.closest ? e.target.closest("[data-thumb]") : null;
      var i = 0;
      if (thumb) i = Number(thumb.getAttribute("data-thumb"));
      else if (range) i = Math.abs(f - frac(vals[0])) <= Math.abs(f - frac(vals[1])) ? 0 : 1;
      if (range && !thumb && vals[0] === vals[1]) i = f < frac(vals[0]) ? 0 : 1;
      var g = { i: i, id: e.pointerId, x: e.clientX, y: e.clientY, rect: rect, active: !!thumb, last: vals[i] };
      if (thumb) pressedState[1](i);
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        if (!g.active) {
          var mx = Math.abs(ev.clientX - g.x);
          var my = Math.abs(ev.clientY - g.y);
          if (mx < MOVE_SLOP && my < MOVE_SLOP) return;
          if (my > mx) {
            press.end();
            return;
          }
          g.active = true;
          pressedState[1](g.i);
        }
        var lim = limits(g.i, valsRef.current);
        var raw = min + fracAt(ev.clientX, g.rect) * span;
        var v = clamp(snap(raw), lim[0], lim[1]);
        var shown = clamp(raw, lim[0], lim[1]);
        // Named marks pull the thumb in when the finger comes within a few pixels.
        for (var k = 0; k < marks.length; k++) {
          if (Math.abs(frac(marks[k].value) - frac(shown)) * g.rect.width <= MAGNET) shown = marks[k].value;
        }
        if (!step || shown === min || shown === max) shown = v;
        setDrag(g.i, frac(shown));
        if (v !== g.last) {
          tickBetween(g.last, v);
          g.last = v;
          emit(g.i, v);
        }
      };
      g.up = function (ev, cancelled) {
        if (ev.pointerId !== g.id) return;
        press.end();
        pressedState[1](-1);
        setDrag(g.i, null);
        if (!g.active && !cancelled) {
          var lim = limits(g.i, valsRef.current);
          var v = clamp(snap(min + fracAt(ev.clientX, g.rect) * span), lim[0], lim[1]);
          if (v !== valsRef.current[g.i]) {
            emit(g.i, v);
            g.last = v;
          }
        }
        if (onRelease.current && (g.active || !cancelled)) onRelease.current(range ? valsRef.current.slice() : valsRef.current[0]);
      };
      press.start(g);
    }

    function onKeyDown(i, e) {
      if (disabled) return;
      var v = vals[i];
      var lim = limits(i, vals);
      var big = props.pageStep || (step ? Math.max(step, Math.round(span / 10 / step) * step) : null);
      var next = null;
      var up = e.key === "ArrowRight" || e.key === "ArrowUp";
      var down = e.key === "ArrowLeft" || e.key === "ArrowDown";
      if (up || down) {
        if (step) next = v + (up ? step : -step);
        else {
          var at = detents.indexOf(v);
          if (at === -1) at = detents.indexOf(snap(v));
          next = detents[clamp(at + (up ? 1 : -1), 0, detents.length - 1)];
        }
      } else if (e.key === "PageUp" || e.key === "PageDown") {
        next = big ? v + (e.key === "PageUp" ? big : -big) : detents[clamp(detents.indexOf(v) + (e.key === "PageUp" ? 1 : -1), 0, detents.length - 1)];
      } else if (e.key === "Home") {
        next = lim[0];
      } else if (e.key === "End") {
        next = lim[1];
      }
      if (next == null) return;
      e.preventDefault();
      next = clamp(snap(next), lim[0], lim[1]);
      if (next !== v) {
        emit(i, next);
        if (onRelease.current) onRelease.current(range ? valsRef.current.slice() : next);
      }
    }

    var fr = vals.map(function (v, i) { return drag[i] != null ? drag[i] : frac(v); });
    var fillStart = range ? fr[0] : 0;
    var fillEnd = range ? fr[1] : fr[0];
    var label = props.label;
    var shownValue = range ? format(vals[0]) + " to " + format(vals[1]) : format(vals[0]);

    var thumbs = vals.map(function (v, i) {
      var lim = limits(i, vals);
      return h("span", {
        key: i,
        "data-thumb": i,
        role: "slider",
        tabIndex: disabled ? -1 : 0,
        className: cx("pm-tslider-thumb", pressed === i && "pm-tslider-thumb-pressed", drag[i] != null && "pm-tslider-thumb-dragging"),
        style: { left: (fr[i] * 100).toFixed(3) + "%" },
        "aria-valuemin": lim[0],
        "aria-valuemax": lim[1],
        "aria-valuenow": v,
        "aria-valuetext": format(v),
        "aria-orientation": "horizontal",
        "aria-disabled": disabled ? "true" : undefined,
        "aria-labelledby": label ? labelId : undefined,
        "aria-label": label ? (range ? (i === 0 ? "Minimum" : "Maximum") : undefined) : (range ? (i === 0 ? "Minimum " : "Maximum ") + (props["aria-label"] || "") : props["aria-label"]),
        onKeyDown: function (e) { onKeyDown(i, e); }
      },
        h("span", { className: "pm-tslider-knob", "aria-hidden": "true" }),
        h("span", { className: "pm-tslider-bubble", "aria-hidden": "true" }, format(v))
      );
    });

    return h("div", {
      className: cx("pm-tslider", range && "pm-tslider-range", disabled && "pm-tslider-disabled", pressed !== -1 && "pm-tslider-active", props.className),
      style: props.style,
      id: props.id
    },
      label || props.showValue !== false ? h("div", { className: "pm-tslider-head" },
        label ? h("span", { id: labelId, className: "pm-tslider-label" }, label) : h("span", null),
        props.showValue !== false ? h("span", { className: "pm-tslider-value", "aria-hidden": "true" }, shownValue) : null
      ) : null,
      h("div", { className: "pm-tslider-control", onPointerDown: onPointerDown },
        h("div", { ref: trackRef, className: "pm-tslider-track" },
          h("span", { className: "pm-tslider-rail", "aria-hidden": "true" },
            detents.map(function (dv) {
              var f = frac(dv);
              var inside = f >= fillStart - 0.0001 && f <= fillEnd + 0.0001;
              return h("span", { key: dv, className: cx("pm-tslider-tick", inside && "pm-tslider-tick-on"), style: { left: (f * 100).toFixed(3) + "%" } });
            }),
            h("span", {
              className: cx("pm-tslider-fill", (drag[0] != null || drag[1] != null) && "pm-tslider-fill-dragging"),
              style: { left: (fillStart * 100).toFixed(3) + "%", width: ((fillEnd - fillStart) * 100).toFixed(3) + "%" }
            })
          ),
          thumbs
        ),
        marks.some(function (m) { return m.label; }) ? h("div", { className: "pm-tslider-marks", "aria-hidden": "true" },
          marks.map(function (m) {
            return m.label ? h("span", {
              key: m.value,
              className: cx("pm-tslider-mark", vals.indexOf(m.value) !== -1 && "pm-tslider-mark-on"),
              style: { left: (frac(m.value) * 100).toFixed(3) + "%" }
            }, m.label) : null;
          })
        ) : null
      ),
      props.caption ? h("p", { className: "pm-tslider-caption" }, props.caption) : null
    );
  }

  function segItem(it) {
    return typeof it === "string" ? { label: it } : it;
  }

  // SegmentedControl on touch: the squircle thumb slides between segments and can be dragged across them.
  function TouchSegmentedControl(props) {
    var items = (props.items || []).map(segItem);
    var n = items.length || 1;
    var c = useControlled(props.selectedIndex, props.defaultSelectedIndex != null ? props.defaultSelectedIndex : 0, props.onChange);
    var sel = clamp(c[0] || 0, 0, n - 1);
    var selRef = useRef(sel);
    selRef.current = sel;
    var dragState = useState(null);
    var pressedState = useState(-1);
    var trackRef = useRef(null);
    var btns = useRef([]);
    var press = usePress();
    var click = useSuppressClick();

    function select(i, focus) {
      if (i === selRef.current) return;
      buzz("segment", { step: i });
      selRef.current = i;
      c[1](i);
      if (focus && btns.current[i]) btns.current[i].focus();
    }

    function onPointerDown(e) {
      if (e.button > 0 || !items.length) return;
      var btn = e.target.closest ? e.target.closest("[data-seg]") : null;
      if (!btn || btn.disabled) return;
      var idx = Number(btn.getAttribute("data-seg"));
      var rect = trackRef.current.getBoundingClientRect();
      click.clear();
      pressedState[1](idx);
      var g = { id: e.pointerId, x: e.clientX, y: e.clientY, onThumb: idx === selRef.current, active: false, moved: false, seg: idx, pos: idx, rect: rect };
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        var mx = Math.abs(ev.clientX - g.x);
        var my = Math.abs(ev.clientY - g.y);
        if (!g.active) {
          if (mx < MOVE_SLOP && my < MOVE_SLOP) return;
          g.moved = true;
          if (!g.onThumb || my > mx) {
            pressedState[1](-1);
            press.end();
            return;
          }
          g.active = true;
        }
        var w = (g.rect.width || n) / n;
        g.pos = clamp((ev.clientX - g.rect.left) / w - 0.5, 0, n - 1);
        var seg = Math.round(g.pos);
        if (seg !== g.seg && !(items[seg] && items[seg].disabled)) {
          buzz("segment", { step: seg });
          g.seg = seg;
        }
        pressedState[1](g.seg);
        dragState[1](g.pos);
      };
      g.up = function (ev, cancelled) {
        if (ev.pointerId !== g.id) return;
        press.end();
        pressedState[1](-1);
        if (g.active) {
          click.arm();
          dragState[1](null);
          if (!cancelled && g.seg !== selRef.current) {
            selRef.current = g.seg;
            c[1](g.seg);
          }
        }
      };
      press.start(g);
    }

    function onKeyDown(e) {
      var dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        select(e.key === "Home" ? 0 : n - 1, true);
        return;
      }
      if (!dir) return;
      e.preventDefault();
      var i = sel;
      for (var k = 0; k < n; k++) {
        i = (i + dir + n) % n;
        if (!items[i].disabled) break;
      }
      select(i, true);
    }

    var pos = dragState[0] != null ? dragState[0] : sel;
    var under = Math.round(pos);
    return h("div", {
      ref: trackRef,
      role: "radiogroup",
      "aria-label": props["aria-label"],
      className: cx("pm-tseg", props.size === "small" && "pm-tseg-sm", dragState[0] != null && "pm-tseg-dragging", (dragState[0] != null || pressedState[0] === sel) && "pm-tseg-holding", props.className),
      style: Object.assign({ "--pm-tseg-n": n, "--pm-tseg-pos": pos }, props.style),
      onPointerDown: onPointerDown,
      onClickCapture: click.onClickCapture,
      onKeyDown: onKeyDown
    },
      h("span", { className: "pm-tseg-thumb", "aria-hidden": "true" }),
      items.map(function (it, i) {
        var on = i === sel;
        return h("button", {
          key: i,
          ref: function (el) { btns.current[i] = el; },
          type: "button",
          role: "radio",
          "aria-checked": on ? "true" : "false",
          "aria-label": it.iconOnly ? it.label : undefined,
          tabIndex: on ? 0 : -1,
          disabled: it.disabled,
          "data-seg": i,
          className: cx("pm-tseg-btn", i === under && "pm-tseg-btn-current", pressedState[0] === i && "pm-tseg-btn-pressed"),
          onClick: function () { select(i, false); }
        },
          it.icon ? visual(it.icon, 16) : null,
          it.iconOnly ? null : h("span", { className: "pm-tseg-label" }, it.label)
        );
      })
    );
  }

  // Toggle on touch: tap to flip, or drag the knob across; it ticks when it changes sides.
  function TouchToggle(props) {
    var c = useControlled(props.checked, !!props.defaultChecked, props.onChange);
    var on = !!c[0];
    var onRef = useRef(on);
    onRef.current = on;
    var pressedState = useState(false);
    var dragState = useState(null);
    var trackRef = useRef(null);
    var press = usePress();
    var click = useSuppressClick();
    var disabled = !!props.disabled;

    function onPointerDown(e) {
      if (disabled || e.button > 0) return;
      click.clear();
      pressedState[1](true);
      var track = trackRef.current;
      var travel = track ? Math.max(1, track.offsetWidth - track.offsetHeight) : 20;
      var g = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false, start: onRef.current ? 1 : 0, side: onRef.current, travel: travel };
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        var dx = ev.clientX - g.x;
        var my = Math.abs(ev.clientY - g.y);
        if (!g.active) {
          if (Math.abs(dx) < MOVE_SLOP && my < MOVE_SLOP) return;
          if (my > Math.abs(dx)) {
            pressedState[1](false);
            press.end();
            return;
          }
          g.active = true;
        }
        var p = clamp(g.start + dx / g.travel, 0, 1);
        var side = p >= 0.5;
        if (side !== g.side) {
          g.side = side;
          buzz(side ? "toggle-on" : "toggle-off");
        }
        dragState[1](p);
      };
      g.up = function (ev, cancelled) {
        if (ev.pointerId !== g.id) return;
        press.end();
        pressedState[1](false);
        if (!g.active) return;
        click.arm();
        dragState[1](null);
        if (!cancelled && g.side !== onRef.current) {
          onRef.current = g.side;
          c[1](g.side);
        }
      };
      press.start(g);
    }

    function flip() {
      if (disabled) return;
      buzz(on ? "toggle-off" : "toggle-on");
      onRef.current = !on;
      c[1](!on);
    }

    var p = dragState[0] != null ? dragState[0] : on ? 1 : 0;
    var showOn = dragState[0] != null ? p >= 0.5 : on;
    var status = props.hideStatus ? null : h("span", { className: "pm-ttoggle-status", "aria-hidden": "true" }, on ? (props.onLabel || "On") : (props.offLabel || "Off"));
    return h("button", {
      type: "button",
      role: "switch",
      "aria-checked": on ? "true" : "false",
      "aria-label": props["aria-label"],
      "aria-labelledby": props["aria-labelledby"],
      disabled: disabled,
      id: props.id,
      className: cx("pm-ttoggle", props.size === "small" && "pm-ttoggle-sm", showOn && "pm-ttoggle-on", pressedState[0] && "pm-ttoggle-pressed", dragState[0] != null && "pm-ttoggle-dragging", props.className),
      style: Object.assign({ "--pm-ttoggle-p": p.toFixed(3) }, props.style),
      onPointerDown: onPointerDown,
      onClickCapture: click.onClickCapture,
      onClick: flip
    },
      status,
      h("span", { ref: trackRef, className: "pm-ttoggle-track", "aria-hidden": "true" },
        h("span", { className: "pm-ttoggle-glyph pm-ttoggle-glyph-on" }),
        h("span", { className: "pm-ttoggle-glyph pm-ttoggle-glyph-off" }),
        h("span", { className: "pm-ttoggle-knob" })
      )
    );
  }

  // Tabs on touch: the panels are a scroll-snap pager and the underline follows the scroll position.
  function TouchTabs(props) {
    var tabs = props.tabs || [];
    var n = tabs.length;
    var c = useControlled(props.index, props.defaultIndex || 0, props.onChange);
    var sel = clamp(c[0] || 0, 0, Math.max(0, n - 1));
    var selRef = useRef(sel);
    var pagerRef = useRef(null);
    var stripRef = useRef(null);
    var barRef = useRef(null);
    var tabEls = useRef([]);
    var panelEls = useRef([]);
    var target = useRef(null);
    var frame = useRef(0);
    var baseId = useStableId();
    var mouse = useMouseDragScroll(pagerRef, function (el, moved, startLeft) {
      var w = el.clientWidth || 1;
      var from = Math.round(startLeft / w);
      var to = Math.abs(moved) > w * 0.2 ? from + (moved > 0 ? 1 : -1) : from;
      return clamp(to, 0, n - 1) * w;
    });

    function place(f) {
      var bar = barRef.current;
      if (!bar || !n) return;
      f = clamp(f, 0, n - 1);
      var i = Math.floor(f);
      var t = f - i;
      var a = tabEls.current[i];
      var b = tabEls.current[Math.min(n - 1, i + 1)];
      if (!a || !b) return;
      var left = a.offsetLeft + (b.offsetLeft - a.offsetLeft) * t;
      var width = a.offsetWidth + (b.offsetWidth - a.offsetWidth) * t;
      bar.style.translate = left.toFixed(2) + "px 0";
      bar.style.width = width.toFixed(2) + "px";
    }

    function reveal(i) {
      var strip = stripRef.current;
      var tab = tabEls.current[i];
      if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
      var left = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
      if (strip.scrollTo) strip.scrollTo({ left: left, behavior: prefersReduced(strip) ? "auto" : "smooth" });
    }

    useLayout(function () {
      var pager = pagerRef.current;
      if (pager) pager.scrollLeft = sel * (pager.clientWidth || 0);
      place(sel);
    }, []);

    // A controlled index set from outside moves the pager there.
    useEffect(function () {
      if (sel === selRef.current) return;
      go(sel, false);
    }, [sel]);

    useEffect(function () {
      function onResize() {
        var pager = pagerRef.current;
        if (pager) pager.scrollLeft = selRef.current * (pager.clientWidth || 0);
        place(selRef.current);
      }
      window.addEventListener("resize", onResize);
      return function () {
        window.removeEventListener("resize", onResize);
        if (frame.current) cancelAnimationFrame(frame.current);
      };
    }, []);

    useLayout(function () {
      panelEls.current.forEach(function (el, i) { if (el) el.inert = i !== sel; });
    });

    function go(i, emit) {
      var pager = pagerRef.current;
      if (emit && i !== selRef.current) Sound.play("segment", { step: i });
      selRef.current = i;
      target.current = i;
      if (emit) c[1](i);
      reveal(i);
      if (!pager) return;
      var left = i * (pager.clientWidth || 0);
      if (pager.scrollTo) pager.scrollTo({ left: left, behavior: prefersReduced(pager) ? "auto" : "smooth" });
      else pager.scrollLeft = left;
      if (Math.abs(pager.scrollLeft - left) < 1) {
        target.current = null;
        place(i);
      }
    }

    function onScroll() {
      var pager = pagerRef.current;
      if (!pager) return;
      var f = pager.scrollLeft / (pager.clientWidth || 1);
      if (!frame.current) {
        frame.current = requestAnimationFrame(function () {
          frame.current = 0;
          place(pager.scrollLeft / (pager.clientWidth || 1));
        });
      }
      if (target.current != null) {
        if (Math.abs(f - target.current) < 0.02) target.current = null;
        return;
      }
      // A swipe selects the next tab as it passes the halfway point, with one tick.
      var near = clamp(Math.round(f), 0, n - 1);
      if (near !== selRef.current) {
        selRef.current = near;
        buzz("segment", { step: near });
        c[1](near);
        reveal(near);
      }
    }

    function onKeyDown(e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      var i = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : dir ? (sel + dir + n) % n : -1;
      if (i < 0) return;
      e.preventDefault();
      go(i, true);
      if (tabEls.current[i]) tabEls.current[i].focus();
    }

    return h("div", { className: cx("pm-ttabs", props.className), style: props.style },
      h("div", {
        ref: stripRef,
        role: "tablist",
        "aria-label": props["aria-label"],
        className: cx("pm-ttabs-strip", n <= 4 && "pm-ttabs-fill"),
        onKeyDown: onKeyDown
      },
        tabs.map(function (t, i) {
          return h("button", {
            key: i,
            ref: function (el) { tabEls.current[i] = el; },
            type: "button",
            role: "tab",
            id: baseId + "-tab-" + i,
            "aria-selected": i === sel ? "true" : "false",
            "aria-controls": baseId + "-panel-" + i,
            tabIndex: i === sel ? 0 : -1,
            className: "pm-ttabs-tab",
            onClick: function () { if (i !== selRef.current) go(i, true); }
          },
            t.icon ? visual(t.icon, 16) : null,
            h("span", null, t.label),
            t.count != null ? h("span", { className: "pm-ttabs-count" }, t.count) : null
          );
        }),
        h("span", { ref: barRef, className: "pm-ttabs-bar", "aria-hidden": "true" })
      ),
      h("div", {
        ref: pagerRef,
        className: "pm-ttabs-pager",
        style: props.height != null ? { height: props.height } : undefined,
        onScroll: onScroll,
        onPointerDown: mouse.onPointerDown,
        onClickCapture: mouse.onClickCapture
      },
        tabs.map(function (t, i) {
          return h("div", {
            key: i,
            ref: function (el) { panelEls.current[i] = el; },
            role: "tabpanel",
            id: baseId + "-panel-" + i,
            "aria-labelledby": baseId + "-tab-" + i,
            className: "pm-ttabs-panel"
          }, t.content);
        })
      )
    );
  }

  // Range and named marks exist only in the new design, so those always use it; it works with a mouse too.
  var DesktopSlider = P.Slider;
  function Slider(props) {
    var touchNow = useTouchDensity(props.density);
    return h(touchNow || props.range || props.marks || !DesktopSlider ? TouchSlider : DesktopSlider, props);
  }
  var SegmentedControl = adaptive(P.SegmentedControl, TouchSegmentedControl, "SegmentedControl");
  var Toggle = adaptive(P.Toggle, TouchToggle, "Toggle");
  var Tabs = adaptive(P.Tabs, TouchTabs, "Tabs");

  var WHEEL_ROW = 44;
  var WHEEL_VISIBLE = 5;

  function optionList(options, children) {
    if (options) {
      return options.map(function (o) {
        return typeof o === "string" ? { value: o, label: o } : { value: String(o.value), label: o.label != null ? o.label : String(o.value), disabled: !!o.disabled, family: o.family };
      });
    }
    var out = [];
    React.Children.forEach(children, function (c) {
      if (!c || c.type !== "option") return;
      var v = c.props.value != null ? String(c.props.value) : String(c.props.children);
      out.push({ value: v, label: c.props.children, disabled: !!c.props.disabled });
    });
    return out;
  }

  function WheelColumn(props) {
    var opts = props.options || [];
    var index = clamp(props.index || 0, 0, Math.max(0, opts.length - 1));
    var ref = useRef(null);
    var at = useRef(index);
    var settling = useRef(false);
    var onChange = useLatest(props.onChange);

    function scrollToIndex(i, smooth) {
      var el = ref.current;
      if (!el) return;
      settling.current = true;
      at.current = i;
      var top = i * WHEEL_ROW;
      if (smooth && el.scrollTo) el.scrollTo({ top: top, behavior: prefersReduced(el) ? "auto" : "smooth" });
      else el.scrollTop = top;
      if (!smooth || Math.abs(el.scrollTop - top) < 1) settling.current = false;
    }

    useLayout(function () {
      scrollToIndex(index, false);
    }, []);

    // A new index from outside (another column clamped it, or the value changed) moves the wheel there.
    useEffect(function () {
      if (index !== at.current) scrollToIndex(index, true);
    }, [index, opts.length]);

    function onScroll() {
      var el = ref.current;
      var i = clamp(Math.round(el.scrollTop / WHEEL_ROW), 0, opts.length - 1);
      if (settling.current) {
        if (Math.abs(el.scrollTop - at.current * WHEEL_ROW) < 2) settling.current = false;
        return;
      }
      if (i !== at.current) {
        at.current = i;
        if (i === 0 || i === opts.length - 1) buzzEnd();
        else buzz("detent", { step: Math.round(opts.length > 21 ? i / (opts.length - 1) * 20 : i) });
        if (onChange.current) onChange.current(i);
      }
    }

    function move(i) {
      i = clamp(i, 0, opts.length - 1);
      if (i === at.current) return;
      scrollToIndex(i, true);
      if (onChange.current) onChange.current(i);
    }

    function onKeyDown(e) {
      var map = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
      if (map[e.key] != null) {
        e.preventDefault();
        move(at.current + map[e.key]);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        move(e.key === "Home" ? 0 : opts.length - 1);
      }
    }

    var current = opts[index];
    return h("div", {
      ref: ref,
      className: "pm-wheel-col",
      style: props.width ? { flex: "0 0 " + props.width } : undefined,
      role: "spinbutton",
      tabIndex: 0,
      "aria-label": props.label,
      "aria-valuemin": 0,
      "aria-valuemax": Math.max(0, opts.length - 1),
      "aria-valuenow": index,
      "aria-valuetext": current ? String(current.text || current.label) : "",
      onScroll: onScroll,
      onKeyDown: onKeyDown
    },
      opts.map(function (o, i) {
        return h("div", {
          key: o.value,
          className: cx("pm-wheel-item", i === index && "pm-wheel-item-on", props.align && "pm-wheel-item-" + props.align),
          "aria-hidden": "true",
          onClick: function () { move(i); }
        }, o.label);
      })
    );
  }

  // Scroll-snap wheels, one per column; each ticks as an item passes the band and harder at its ends.
  function WheelPicker(props) {
    var columns = props.columns || [{ options: props.options, value: props.value, onChange: props.onChange, label: props["aria-label"] }];
    return h("div", {
      className: cx("pm-wheel", props.className),
      role: "group",
      "aria-label": props["aria-label"],
      style: Object.assign({ "--pm-wheel-row": WHEEL_ROW + "px", "--pm-wheel-rows": WHEEL_VISIBLE }, props.style)
    },
      h("span", { className: "pm-wheel-band", "aria-hidden": "true" }),
      columns.map(function (col, k) {
        var opts = optionList(col.options);
        var idx = -1;
        for (var i = 0; i < opts.length; i++) if (opts[i].value === String(col.value)) idx = i;
        return h(WheelColumn, {
          key: col.key || k,
          options: opts,
          index: idx < 0 ? 0 : idx,
          label: col.label,
          width: col.width,
          align: col.align,
          onChange: function (i) { if (col.onChange) col.onChange(opts[i].value, i); }
        });
      })
    );
  }

  // The field a picker opens from: a button that looks like an input.
  function PickerField(props) {
    var id = useStableId();
    var labelId = id + "-label";
    return h("div", { className: cx("pm-tpick", props.disabled && "pm-tpick-disabled", props.className), style: props.style },
      props.label ? h("span", { id: labelId, className: "pm-field-label pm-tpick-label" }, props.label, props.required ? h("span", { className: "pm-tpick-req", "aria-hidden": "true" }, "*") : null) : null,
      h("button", {
        type: "button",
        id: props.id,
        className: cx("pm-tpick-btn", props.invalid && "pm-tpick-invalid", props.open && "pm-tpick-open"),
        disabled: props.disabled,
        "aria-haspopup": "dialog",
        "aria-expanded": props.open ? "true" : "false",
        "aria-labelledby": props.label ? labelId + " " + id + "-value" : undefined,
        "aria-label": props.label ? undefined : props["aria-label"],
        "aria-describedby": props["aria-describedby"],
        "aria-invalid": props.invalid ? "true" : undefined,
        onClick: props.onOpen,
        onKeyDown: function (e) {
          if (e.altKey && e.key === "ArrowDown") {
            e.preventDefault();
            props.onOpen();
          }
        }
      },
        props.leading ? h("span", { className: "pm-tpick-lead" }, visual(props.leading, 16)) : null,
        h("span", { id: id + "-value", className: cx("pm-tpick-value", props.placeholder && "pm-tpick-placeholder"), style: props.valueStyle }, props.text),
        h("span", { className: "pm-tpick-icon", "aria-hidden": "true" }, h(P.Icon, { name: props.icon || "chevron-down", size: 16 }))
      ),
      props.caption ? h("p", { className: "pm-field-caption pm-tpick-caption" }, props.caption) : null,
      props.name ? h("input", { type: "hidden", name: props.name, value: props.value == null ? "" : props.value }) : null
    );
  }

  function OptionRows(props) {
    var listRef = useRef(null);
    useEffect(function () {
      if (!props.focusSelected || !listRef.current) return;
      var t = setTimeout(function () {
        var on = listRef.current && listRef.current.querySelector("[aria-selected='true']");
        if (on) {
          on.focus({ preventScroll: true });
          if (on.scrollIntoView) on.scrollIntoView({ block: "center" });
        }
      }, 0);
      return function () { clearTimeout(t); };
    }, [props.focusSelected]);
    return h("div", { ref: listRef, className: "pm-optrows", role: "listbox", "aria-label": props["aria-label"] },
      props.options.map(function (o) {
        var on = o.value === props.value;
        return h("button", {
          key: o.value,
          type: "button",
          role: "option",
          "aria-selected": on ? "true" : "false",
          disabled: o.disabled,
          className: cx("pm-optrow", on && "pm-optrow-on"),
          style: o.family ? { fontFamily: o.family } : undefined,
          onClick: function () { props.onPick(o); }
        },
          h("span", { className: "pm-optrow-label" }, o.label),
          on ? h("span", { className: "pm-optrow-check", "aria-hidden": "true" }, h(P.Icon, { name: "check", size: 16 })) : null
        );
      }),
      props.extra || null,
      !props.options.length && !props.extra ? h("p", { className: "pm-optrows-empty" }, props.emptyText || "Nothing matches") : null
    );
  }

  var SEARCH_AFTER = 10;

  // Select on touch: a field that opens a bottom sheet, either a list of options or a wheel.
  function TouchSelect(props) {
    var opts = optionList(props.options, props.children);
    var first = props.placeholder ? "" : opts[0] ? opts[0].value : "";
    var c = useControlled(props.value, props.defaultValue != null ? props.defaultValue : first, null);
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var queryState = useState("");
    var pendingState = useState(null);
    var current = null;
    opts.forEach(function (o) { if (o.value === c[0]) current = o; });
    var wheel = props.picker === "wheel";

    function emit(v) {
      if (v === c[0]) return;
      c[1](v);
      if (props.onChange) {
        var t = { value: v, name: props.name };
        props.onChange({ target: t, currentTarget: t, value: v });
      }
    }

    function show() {
      if (props.disabled) return;
      queryState[1]("");
      pendingState[1](c[0] || (opts[0] && opts[0].value));
      openState[1](true);
    }

    function close() {
      openState[1](false);
    }

    function pick(o) {
      buzz("check", { seen: true });
      emit(o.value);
      close();
    }

    var q = queryState[0].trim().toLowerCase();
    var shown = q ? opts.filter(function (o) { return String(o.label).toLowerCase().indexOf(q) !== -1; }) : opts;
    var title = props.label || props["aria-label"] || "Choose";
    var body = wheel
      ? h(WheelPicker, { "aria-label": title, options: opts.map(function (o) { return { value: o.value, label: o.label }; }), value: pendingState[0], onChange: function (v) { pendingState[1](v); } })
      : h(React.Fragment, null,
          opts.length > SEARCH_AFTER ? h(SearchBar, { value: queryState[0], onChange: queryState[1], cancel: "never", placeholder: "Search", "aria-label": "Search " + title }) : null,
          h(OptionRows, { options: shown, value: c[0], onPick: pick, focusSelected: open, "aria-label": title })
        );

    return h(React.Fragment, null,
      h(PickerField, {
        label: props.label,
        "aria-label": props["aria-label"],
        caption: props.caption,
        id: props.id,
        name: props.name,
        value: c[0],
        disabled: props.disabled,
        required: props.required,
        invalid: props["aria-invalid"] === true || props["aria-invalid"] === "true",
        "aria-describedby": props["aria-describedby"],
        className: props.className,
        open: open,
        onOpen: show,
        placeholder: !current,
        text: current ? current.label : (props.placeholder || "Choose")
      }),
      h(BottomSheet, {
        open: open,
        onClose: close,
        title: title,
        size: !wheel && opts.length > SEARCH_AFTER ? "full" : "auto",
        actions: wheel ? h(P.Button, { variant: "primary", onClick: function () { emit(pendingState[0]); close(); } }, props.doneLabel || "Done") : null
      }, body)
    );
  }

  // ComboBox on touch: a sheet with a search field over the options, and a row for the typed text when allowCustom.
  function TouchComboBox(props) {
    var opts = optionList(props.options);
    var c = useControlled(props.value, props.defaultValue != null ? props.defaultValue : "", props.onChange);
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var textState = useState("");
    var text = textState[0];

    function show() {
      if (props.disabled) return;
      textState[1]("");
      openState[1](true);
    }

    function setText(v) {
      textState[1](v);
      if (props.onInputChange) props.onInputChange(v);
    }

    function pick(v) {
      buzz("check", { seen: true });
      c[1](v);
      openState[1](false);
    }

    var q = text.trim().toLowerCase();
    var shown = opts.filter(function (o) {
      if (!q) return true;
      var l = String(o.label).toLowerCase();
      return props.filterMode === "startsWith" ? l.indexOf(q) === 0 : l.indexOf(q) !== -1;
    });
    var exact = shown.some(function (o) { return String(o.label).toLowerCase() === q; });
    var custom = props.allowCustom && q && !exact ? h("button", {
      type: "button",
      className: "pm-optrow pm-optrow-custom",
      onClick: function () { pick(text.trim()); }
    }, h("span", { className: "pm-optrow-lead", "aria-hidden": "true" }, h(P.Icon, { name: "plus", size: 16 })), h("span", { className: "pm-optrow-label" }, "Use “" + text.trim() + "”")) : null;
    var current = null;
    opts.forEach(function (o) { if (o.value === c[0]) current = o; });
    var title = props.label || props["aria-label"] || "Choose";

    return h(React.Fragment, null,
      h(PickerField, {
        label: props.label,
        "aria-label": props["aria-label"],
        caption: props.caption,
        id: props.id,
        name: props.name,
        value: c[0],
        disabled: props.disabled,
        className: props.className,
        style: props.style,
        open: open,
        onOpen: show,
        icon: "search",
        placeholder: !c[0],
        text: current ? current.label : c[0] || props.placeholder || "Choose or type"
      }),
      h(BottomSheet, { open: open, onClose: function () { openState[1](false); }, title: title, size: "full" },
        h(AutoFocusSearch, { value: text, onChange: setText, placeholder: props.placeholder || "Search", label: "Search " + title, onSubmit: function () {
          if (shown.length === 1) pick(shown[0].value);
          else if (props.allowCustom && q) pick(text.trim());
        } }),
        h(OptionRows, { options: shown, value: c[0], onPick: function (o) { pick(o.value); }, extra: custom, "aria-label": title, emptyText: props.allowCustom ? null : "Nothing matches" })
      )
    );
  }

  function AutoFocusSearch(props) {
    var ref = useRef(null);
    useEffect(function () {
      var t = setTimeout(function () {
        var input = ref.current && ref.current.querySelector("input");
        if (input) input.focus({ preventScroll: true });
      }, 60);
      return function () { clearTimeout(t); };
    }, []);
    return h("div", { ref: ref }, h(SearchBar, { value: props.value, onChange: props.onChange, onSubmit: props.onSubmit, cancel: "never", placeholder: props.placeholder, "aria-label": props.label }));
  }

  function TouchFontComboBox(props) {
    var fonts = (props.fonts || ["Mona Sans", "Mona Sans Mono", "Quicksand", "Playwrite GB S", "JetBrains Mono", "Georgia", "system-ui", "serif", "monospace"]).map(function (f) { return typeof f === "string" ? { family: f } : f; });
    var filter = props.fontFilter || "all";
    var list = fonts.filter(function (f) {
      if (filter === "monospace") return !!f.monospace || /mono/i.test(f.family);
      if (filter === "proportional") return !(f.monospace || /mono/i.test(f.family));
      return true;
    }).map(function (f) {
      var generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+)$/.test(f.family);
      return { value: f.family, label: f.family, family: generic ? f.family : "\"" + f.family + "\", var(--font-sans)" };
    });
    return h(TouchSelect, {
      label: props.label,
      "aria-label": props["aria-label"],
      caption: props.caption,
      id: props.id,
      name: props.name,
      disabled: props.disabled,
      defaultOpen: props.defaultOpen,
      className: props.className,
      options: list,
      value: props.value,
      defaultValue: props.defaultValue != null ? props.defaultValue : list[0] && list[0].value,
      onChange: function (e) { if (props.onChange) props.onChange(e.value); }
    });
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function daysIn(y, m) {
    return new Date(y, m + 1, 0).getDate();
  }

  function range(from, to, step, fmt) {
    var out = [];
    for (var i = from; i <= to; i += step || 1) out.push({ value: String(i), label: fmt ? fmt(i) : String(i) });
    return out;
  }

  function formatDate(d, mode, format, seconds) {
    if (!d) return "";
    var date = format === "dmy" ? pad2(d.getDate()) + "." + pad2(d.getMonth() + 1) + "." + d.getFullYear()
      : format === "mdy" ? pad2(d.getMonth() + 1) + "/" + pad2(d.getDate()) + "/" + d.getFullYear()
      : d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    var time = pad2(d.getHours()) + ":" + pad2(d.getMinutes()) + (seconds ? ":" + pad2(d.getSeconds()) : "");
    return mode === "time" ? time : mode === "datetime" ? date + " " + time : date;
  }

  // DateTimeEdit on touch: the field opens a sheet of wheels for the day, month and year, or the hours and minutes.
  function TouchDateTimeEdit(props) {
    var mode = props.mode || "date";
    var format = props.format || "ymd";
    var now = new Date();
    var c = useControlled(props.value, props.defaultValue || null, props.onChange);
    var openState = useState(!!props.defaultOpen);
    var open = openState[0];
    var draftState = useState(null);
    var draft = draftState[0] || c[0] || now;
    var locale = props.locale;
    var monthName = function (m) {
      try {
        return new Intl.DateTimeFormat(locale, { month: "short" }).format(new Date(2000, m, 1));
      } catch (e) {
        return String(m + 1);
      }
    };
    var y0 = props.min ? props.min.getFullYear() : now.getFullYear() - 100;
    var y1 = props.max ? props.max.getFullYear() : now.getFullYear() + 50;

    function limit(d) {
      if (props.min && d < props.min) return new Date(props.min.getTime());
      if (props.max && d > props.max) return new Date(props.max.getTime());
      return d;
    }

    function setPart(part, v) {
      var d = new Date(draft.getTime());
      var n = Number(v);
      if (part === "y" || part === "m") {
        var y = part === "y" ? n : d.getFullYear();
        var m = part === "m" ? n : d.getMonth();
        d.setDate(Math.min(d.getDate(), daysIn(y, m)));
        if (part === "y") d.setFullYear(n);
        else d.setMonth(n);
      } else if (part === "d") d.setDate(n);
      else if (part === "h") d.setHours(n);
      else if (part === "min") d.setMinutes(n);
      else if (part === "s") d.setSeconds(n);
      draftState[1](d);
    }

    var cols = [];
    if (mode !== "time") {
      var day = { key: "d", label: "Day", options: range(1, daysIn(draft.getFullYear(), draft.getMonth()), 1, pad2), value: String(draft.getDate()), onChange: function (v) { setPart("d", v); }, width: "64px" };
      var month = { key: "m", label: "Month", options: range(0, 11, 1, monthName), value: String(draft.getMonth()), onChange: function (v) { setPart("m", v); } };
      var year = { key: "y", label: "Year", options: range(y0, y1), value: String(draft.getFullYear()), onChange: function (v) { setPart("y", v); }, width: "88px" };
      cols = format === "dmy" ? [day, month, year] : format === "mdy" ? [month, day, year] : [year, month, day];
    }
    if (mode !== "date") {
      cols.push({ key: "h", label: "Hours", options: range(0, 23, 1, pad2), value: String(draft.getHours()), onChange: function (v) { setPart("h", v); }, width: "64px" });
      cols.push({ key: "min", label: "Minutes", options: range(0, 59, props.minuteStep || 1, pad2), value: String(draft.getMinutes() - draft.getMinutes() % (props.minuteStep || 1)), onChange: function (v) { setPart("min", v); }, width: "64px" });
      if (props.seconds) cols.push({ key: "s", label: "Seconds", options: range(0, 59, 1, pad2), value: String(draft.getSeconds()), onChange: function (v) { setPart("s", v); }, width: "64px" });
    }

    function show() {
      if (props.disabled || props.readOnly) return;
      draftState[1](new Date((c[0] || limit(now)).getTime()));
      openState[1](true);
    }

    var title = props.label || props["aria-label"] || (mode === "time" ? "Time" : "Date");
    return h(React.Fragment, null,
      h(PickerField, {
        label: props.label,
        "aria-label": props["aria-label"],
        caption: props.caption,
        id: props.id,
        disabled: props.disabled,
        className: props.className,
        style: props.style,
        open: open,
        onOpen: show,
        icon: mode === "time" ? "clock" : "calendar",
        placeholder: !c[0],
        valueStyle: { fontVariantNumeric: "tabular-nums" },
        text: c[0] ? formatDate(c[0], mode, format, props.seconds) : (props.placeholder || "Choose")
      }),
      h(BottomSheet, {
        open: open,
        onClose: function () { openState[1](false); },
        title: title,
        description: formatDate(draft, mode, format, props.seconds),
        actions: h(P.Button, { variant: "primary", onClick: function () {
          c[1](limit(new Date(draft.getTime())));
          openState[1](false);
        } }, props.doneLabel || "Done")
      }, h(WheelPicker, { "aria-label": title, columns: cols }))
    );
  }

  var REPEAT_FIRST = 360;
  var REPEAT_FAST = 40;

  // SpinBox on touch: a stepper with minus and plus around the figure; holding a button repeats and speeds up.
  function TouchSpinBox(props) {
    var min = props.min != null ? props.min : 0;
    var max = props.max != null ? props.max : 99;
    var step = props.step || 1;
    var decimals = props.decimals || 0;
    var c = useControlled(props.value, props.defaultValue != null ? props.defaultValue : min, props.onChange);
    var valRef = useRef(c[0]);
    valRef.current = c[0];
    var editState = useState(null);
    var timer = useRef(0);
    var heldRef = useRef(false);
    var id = useStableId();

    function fix(v) {
      return +v.toFixed(decimals);
    }

    function setValue(v, typed) {
      if (props.wrapping) {
        if (v > max) v = min;
        else if (v < min) v = max;
      }
      v = fix(clamp(v, min, max));
      if (v === valRef.current) return false;
      if (v === min || v === max) buzzEnd();
      else if (!typed) Sound.step(v, min, max, step, { seen: true });
      valRef.current = v;
      c[1](v);
      return true;
    }

    function stopRepeat() {
      if (timer.current) clearTimeout(timer.current);
      timer.current = 0;
    }

    useEffect(function () { return stopRepeat; }, []);

    function startRepeat(dir) {
      stopRepeat();
      heldRef.current = false;
      var delay = REPEAT_FIRST;
      var count = 0;
      function tick() {
        heldRef.current = true;
        count += 1;
        // After ten repeats each step moves ten times as far.
        var moved = setValue(valRef.current + dir * step * (count > 10 ? 10 : 1));
        if (!moved && !props.wrapping) return;
        delay = Math.max(REPEAT_FAST, delay * 0.8);
        timer.current = setTimeout(tick, delay);
      }
      timer.current = setTimeout(tick, HOLD_DELAY);
    }

    function stepper(dir) {
      var atEnd = !props.wrapping && (dir > 0 ? c[0] >= max : c[0] <= min);
      return h("button", {
        type: "button",
        className: "pm-tspin-btn",
        "aria-label": dir > 0 ? "Increase" : "Decrease",
        "aria-controls": id,
        disabled: props.disabled || props.readOnly || atEnd,
        onPointerDown: function (e) {
          if (e.button > 0) return;
          startRepeat(dir);
        },
        onPointerUp: stopRepeat,
        onPointerLeave: stopRepeat,
        onPointerCancel: stopRepeat,
        onContextMenu: function (e) { e.preventDefault(); },
        onClick: function () {
          if (heldRef.current) {
            heldRef.current = false;
            return;
          }
          setValue(valRef.current + dir * step);
        }
      }, h(P.Icon, { name: dir > 0 ? "plus" : "dash", size: 16 }));
    }

    var shown = c[0] === min && props.specialValueText ? props.specialValueText : (props.prefix || "") + c[0].toFixed(decimals) + (props.suffix || "");
    var editing = editState[0] != null;

    function commitEdit() {
      var raw = String(editState[0]).replace(",", ".").replace(/[^0-9.\-]/g, "");
      editState[1](null);
      var n = parseFloat(raw);
      if (!isNaN(n)) setValue(n, true);
    }

    return h("div", { className: cx("pm-tspin", props.className), style: props.style },
      props.label ? h("label", { className: "pm-field-label", htmlFor: id }, props.label) : null,
      h("div", { className: "pm-tspin-row" },
        stepper(-1),
        h("input", {
          id: id,
          className: "pm-tspin-input",
          role: "spinbutton",
          inputMode: decimals ? "decimal" : "numeric",
          enterKeyHint: "done",
          "aria-label": props.label ? undefined : props["aria-label"],
          "aria-valuemin": min,
          "aria-valuemax": max,
          "aria-valuenow": c[0],
          "aria-valuetext": shown,
          "aria-invalid": props["aria-invalid"],
          name: props.name,
          disabled: props.disabled,
          readOnly: props.readOnly,
          value: editing ? editState[0] : shown,
          onFocus: function () { if (!props.readOnly) editState[1](c[0].toFixed(decimals)); },
          onChange: function (e) { editState[1](e.target.value); },
          onBlur: commitEdit,
          onKeyDown: function (e) {
            if (e.key === "Enter") {
              commitEdit();
              e.currentTarget.blur();
            } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              editState[1](null);
              setValue(valRef.current + (e.key === "ArrowUp" ? step : -step));
            }
          }
        }),
        stepper(1)
      ),
      props.caption ? h("p", { className: "pm-field-caption" }, props.caption) : null
    );
  }

  var INPUT_MODES = { email: "email", tel: "tel", url: "url", number: "decimal", search: "search" };

  function setNativeValue(el, v) {
    var proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new window.Event("input", { bubbles: true }));
  }

  function fieldBits(props, id) {
    var captionId = props.caption ? id + "-caption" : null;
    var msgId = props.validationMessage ? id + "-msg" : null;
    return {
      describedBy: [props["aria-describedby"], captionId, msgId].filter(Boolean).join(" ") || undefined,
      label: props.label ? h("label", { className: "pm-field-label", htmlFor: id }, props.label, props.required ? h("span", { className: "pm-tpick-req", "aria-hidden": "true" }, "*") : null) : null,
      caption: props.caption ? h("p", { id: captionId, className: "pm-field-caption" }, props.caption) : null,
      message: props.validationMessage ? h("p", { id: msgId, className: cx("pm-field-validation", "pm-tfield-msg-" + (props.validationStatus || "error")) },
        h(P.Icon, { name: props.validationStatus === "success" ? "check-circle" : "alert", size: 16 }), h("span", null, props.validationMessage)) : null
    };
  }

  var FIELD_OWN = ["label", "caption", "validationStatus", "validationMessage", "leadingVisual", "size", "density", "clearable", "className", "style"];

  // TextField on touch: the right keyboard for the type, a clear button while there is text, and 16px text.
  function TouchTextField(props) {
    var autoId = useStableId();
    var id = props.id || autoId;
    P.useErrorCue(props.validationStatus, id);
    var inputRef = useRef(null);
    var filledState = useState(String(props.value != null ? props.value : props.defaultValue || "").length > 0);
    var focusState = useState(false);
    var bits = fieldBits(props, id);
    var rest = omitKeys(props, FIELD_OWN);
    var type = props.type || "text";
    var showClear = props.clearable !== false && !props.disabled && !props.readOnly && filledState[0] && (focusState[0] || props.clearable === "always");
    var input = h("input", Object.assign({}, rest, {
      ref: inputRef,
      id: id,
      type: type,
      className: cx("pm-input", "pm-tfield-input", props.leadingVisual && "pm-tfield-input-lead", showClear && "pm-tfield-input-clear"),
      inputMode: props.inputMode || INPUT_MODES[type],
      enterKeyHint: props.enterKeyHint || (type === "search" ? "search" : undefined),
      "aria-describedby": bits.describedBy,
      "aria-invalid": props.validationStatus === "error" ? "true" : props["aria-invalid"],
      onChange: function (e) {
        filledState[1](e.target.value.length > 0);
        if (props.onChange) props.onChange(e);
      },
      onFocus: function (e) {
        focusState[1](true);
        if (props.onFocus) props.onFocus(e);
      },
      onBlur: function (e) {
        focusState[1](false);
        if (props.onBlur) props.onBlur(e);
      }
    }));
    return h("div", { className: cx("pm-tfield", props.validationStatus && "pm-tfield-" + props.validationStatus, props.className), style: props.style },
      bits.label,
      h("div", { className: "pm-tfield-box" },
        props.leadingVisual ? h("span", { className: "pm-tfield-lead", "aria-hidden": "true" }, visual(props.leadingVisual, 16)) : null,
        input,
        showClear ? h("button", {
          type: "button",
          className: "pm-tfield-clear",
          "aria-label": "Clear " + (props.label || ""),
          onPointerDown: function (e) { e.preventDefault(); },
          onMouseDown: function (e) { e.preventDefault(); },
          onClick: function () {
            var el = inputRef.current;
            if (!el) return;
            setNativeValue(el, "");
            filledState[1](false);
            el.focus();
          }
        }, h(P.Icon, { name: "x-circle", size: 16 })) : null
      ),
      bits.message,
      bits.caption
    );
  }

  function omitKeys(obj, keys) {
    var out = {};
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && keys.indexOf(k) === -1) out[k] = obj[k];
    }
    return out;
  }

  // Textarea on touch: grows with its text from rows up to maxRows, then scrolls.
  function TouchTextarea(props) {
    var autoId = useStableId();
    var id = props.id || autoId;
    P.useErrorCue(props.validationStatus, id);
    var ref = useRef(null);
    var bits = fieldBits(props, id);
    var rest = omitKeys(props, FIELD_OWN.concat(["maxRows", "autoGrow"]));
    var rows = props.rows || 3;
    var maxRows = props.maxRows || 8;

    function grow() {
      var el = ref.current;
      if (!el || props.autoGrow === false) return;
      var cs = window.getComputedStyle(el);
      var line = parseFloat(cs.lineHeight) || 24;
      var extra = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
      el.style.height = "auto";
      var want = clamp(el.scrollHeight + (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0), line * rows + extra, line * maxRows + extra);
      el.style.height = want + "px";
      el.style.overflowY = el.scrollHeight > want ? "auto" : "hidden";
    }

    useLayout(grow);

    return h("div", { className: cx("pm-tfield", props.validationStatus && "pm-tfield-" + props.validationStatus, props.className), style: props.style },
      bits.label,
      h("textarea", Object.assign({}, rest, {
        ref: ref,
        id: id,
        rows: rows,
        className: cx("pm-textarea", "pm-tfield-area"),
        "aria-describedby": bits.describedBy,
        "aria-invalid": props.validationStatus === "error" ? "true" : props["aria-invalid"],
        onChange: function (e) {
          grow();
          if (props.onChange) props.onChange(e);
        },
        onInput: function (e) {
          grow();
          if (props.onInput) props.onInput(e);
        }
      })),
      bits.message,
      bits.caption
    );
  }

  // How far the on-screen keyboard covers the layout viewport, from visualViewport.
  function useKeyboardInset() {
    var s = useState(0);
    useEffect(function () {
      var vv = window.visualViewport;
      if (!vv) return undefined;
      var frame = 0;
      function measure() {
        frame = 0;
        s[1](Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
      }
      function on() {
        if (!frame) frame = requestAnimationFrame(measure);
      }
      vv.addEventListener("resize", on);
      vv.addEventListener("scroll", on);
      measure();
      return function () {
        vv.removeEventListener("resize", on);
        vv.removeEventListener("scroll", on);
        if (frame) cancelAnimationFrame(frame);
      };
    }, []);
    return s[0];
  }

  // A footer for the primary action that sits at the bottom of the screen and rides above the on-screen keyboard.
  function KeyboardFooter(props) {
    var inset = useKeyboardInset();
    var ref = useRef(null);
    useLayout(function () {
      var screen = ref.current && ref.current.closest(".pm-mscreen");
      if (screen) screen.style.setProperty("--pm-kb", inset + "px");
    }, [inset]);
    return h("div", {
      ref: ref,
      className: cx("pm-kbfooter", inset > 0 && "pm-kbfooter-raised", props.className),
      style: Object.assign({ translate: inset ? "0 " + -inset + "px" : undefined }, props.style),
      "data-density": "touch"
    }, props.children);
  }

  var Select = adaptive(P.Select, TouchSelect, "Select");
  var ComboBox = adaptive(P.ComboBox, TouchComboBox, "ComboBox");
  var FontComboBox = adaptive(P.FontComboBox, TouchFontComboBox, "FontComboBox");
  var DateTimeEdit = adaptive(P.DateTimeEdit, TouchDateTimeEdit, "DateTimeEdit");
  var SpinBox = adaptive(P.SpinBox, TouchSpinBox, "SpinBox");
  var TextField = adaptive(P.TextField, TouchTextField, "TextField");
  var Textarea = adaptive(P.Textarea, TouchTextarea, "Textarea");

  // A sheet drawn in place, for docs and previews (the inline prop of Dialog, MessageBox and Menu).
  function StaticSheet(props) {
    return h("div", {
      className: cx("pm-sheet", "pm-sheet-static", props.className),
      role: "dialog",
      "aria-label": typeof props.title === "string" ? props.title : props["aria-label"]
    },
      h("div", { className: "pm-sheet-handle" },
        h("span", { className: "pm-sheet-grabber", "aria-hidden": "true" }),
        props.title ? h("div", { className: "pm-sheet-head" },
          h("h2", { className: "pm-sheet-title" }, props.title),
          props.description ? h("p", { className: "pm-sheet-desc" }, props.description) : null
        ) : null
      ),
      h("div", { className: "pm-sheet-body" }, props.children),
      props.actions ? h("div", { className: "pm-sheet-actions" }, props.actions) : null
    );
  }

  function SheetOrStatic(props) {
    if (props.inline) return h(StaticSheet, props);
    return h(BottomSheet, props);
  }

  var STANDARD = {
    ok: ["OK", "accept"], open: ["Open", "accept"], save: ["Save", "accept"], saveAll: ["Save all", "accept"],
    retry: ["Retry", "accept"], ignore: ["Ignore", "accept"], cancel: ["Cancel", "reject"], close: ["Close", "reject"],
    abort: ["Abort", "reject"], discard: ["Discard", "destructive"], apply: ["Apply", "apply"], reset: ["Reset", "reset"],
    restoreDefaults: ["Restore defaults", "reset"], help: ["Help", "help"], yes: ["Yes", "yes"], yesToAll: ["Yes to all", "yes"],
    no: ["No", "no"], noToAll: ["No to all", "no"]
  };
  // Top to bottom in a sheet, in the desktop order: the accepting button comes last, nearest the thumb.
  var ROLE_ORDER = { help: 0, reset: 1, destructive: 2, action: 3, no: 4, reject: 5, apply: 6, yes: 7, accept: 8 };

  function normalizeButtons(buttons) {
    return (buttons || ["ok"]).map(function (b) {
      if (typeof b === "string") {
        var s = STANDARD[b] || [b, "action"];
        return { name: b, label: s[0], role: s[1] };
      }
      return Object.assign({ name: b.name || b.label, role: b.role || "action" }, b);
    });
  }

  // DialogButtonBox on touch: full-width buttons stacked with the accepting one last.
  function TouchDialogButtonBox(props) {
    var list = normalizeButtons(props.buttons);
    var def = props.defaultButton !== undefined ? props.defaultButton : (list.filter(function (b) { return b.role === "accept" || b.role === "yes"; })[0] || {}).name;
    var ordered = list.map(function (b, i) { return { b: b, i: i }; }).sort(function (x, y) {
      var dx = ROLE_ORDER[x.b.role] != null ? ROLE_ORDER[x.b.role] : 3;
      var dy = ROLE_ORDER[y.b.role] != null ? ROLE_ORDER[y.b.role] : 3;
      return dx - dy || x.i - y.i;
    });
    return h("div", { className: cx("pm-tbbox", props.className), role: "group", "aria-label": props["aria-label"] },
      ordered.map(function (o) {
        var b = o.b;
        var variant = b.variant || (b.role === "destructive" ? "danger" : b.name === def ? "primary" : "default");
        return h(P.Button, {
          key: b.name,
          block: true,
          variant: variant,
          disabled: b.disabled,
          type: props.submit && b.name === def ? "submit" : "button",
          onClick: function () {
            if (b.onClick) b.onClick();
            if (props.onClicked) props.onClicked(b.name, b.role);
            if ((b.role === "accept" || b.role === "yes") && props.onAccepted) props.onAccepted(b.name);
            if ((b.role === "reject" || b.role === "no") && props.onRejected) props.onRejected(b.name);
          }
        }, b.label);
      })
    );
  }

  var ALERT_ICONS = {
    information: ["info", "info"],
    warning: ["alert", "attention"],
    critical: ["stop", "danger"],
    question: ["question", "accent"]
  };

  function alertTitle(icon, title, tone) {
    if (!icon) return title;
    var known = ALERT_ICONS[icon];
    return h("span", { className: "pm-alert-title" },
      h("span", { className: cx("pm-alert-icon", "pm-alert-icon-" + (tone || (known ? known[1] : "accent"))), "aria-hidden": "true" }, visual(known ? known[0] : icon, 16)),
      h("span", null, title)
    );
  }

  // A short decision in a bottom sheet: a title with an optional status icon, a message and stacked buttons.
  function AlertSheet(props) {
    var actions = props.actions || (props.buttons ? h(TouchDialogButtonBox, {
      buttons: props.buttons,
      defaultButton: props.defaultButton,
      onClicked: props.onButton
    }) : null);
    return h(SheetOrStatic, {
      inline: props.inline,
      open: props.open !== false,
      onClose: props.onClose,
      dismissible: props.dismissible,
      title: alertTitle(props.icon, props.title, props.tone),
      "aria-label": typeof props.title === "string" ? props.title : props["aria-label"],
      description: props.description,
      actions: actions,
      className: cx("pm-alertsheet", props.className)
    }, props.children);
  }

  // Dialog on touch: the same content in a bottom sheet, its footer stacked under it.
  function TouchDialog(props) {
    return h(SheetOrStatic, {
      inline: props.inline,
      open: true,
      onClose: props.onClose,
      dismissible: !!props.onClose,
      title: props.title,
      description: props.subtitle,
      actions: props.footer,
      size: props.width === "large" ? "full" : "auto",
      className: cx("pm-tdialog", props.className)
    }, props.children);
  }

  function TouchMessageBox(props) {
    var checked = useState(!!props.checkBoxChecked);
    var details = useState(false);
    var title = props.title || props.text;
    function press(name) {
      if (props.onButton) props.onButton(name, { checkBoxChecked: checked[0] });
    }
    return h(AlertSheet, {
      inline: props.inline,
      icon: props.icon,
      title: title,
      description: props.title ? props.text : null,
      className: props.className,
      buttons: props.buttons || ["ok"],
      defaultButton: props.defaultButton,
      onButton: press,
      dismissible: !!(props.escapeButton || props.onClose),
      onClose: function () {
        if (props.escapeButton) press(props.escapeButton);
        else if (props.onClose) props.onClose();
      }
    },
      props.informativeText ? h("p", { className: "pm-alert-text" }, props.informativeText) : null,
      props.children || null,
      props.detailedText ? h("div", { className: "pm-alert-details" },
        h("button", { type: "button", className: "pm-alert-detailsBtn", "aria-expanded": details[0] ? "true" : "false", onClick: function () { details[1](!details[0]); } },
          h(P.Icon, { name: details[0] ? "chevron-up" : "chevron-down", size: 16 }), details[0] ? "Hide details" : "Show details"),
        details[0] ? h("pre", { className: "pm-alert-pre" }, props.detailedText) : null
      ) : null,
      props.checkBox ? h(P.Checkbox, {
        label: props.checkBox,
        checked: checked[0],
        onChange: function (e) {
          checked[1](e.target.checked);
          if (props.onCheckBoxChange) props.onCheckBoxChange(e.target.checked);
        }
      }) : null
    );
  }

  function TouchInputDialog(props) {
    var mode = props.inputMode || "text";
    var initial = props.defaultValue != null ? props.defaultValue : props.value != null ? props.value : mode === "int" || mode === "double" ? (props.min || 0) : mode === "item" ? (props.items || [])[0] : "";
    var v = useState(initial);
    var field;
    if (mode === "int" || mode === "double") {
      field = h(TouchSpinBox, { label: props.label, value: v[0], onChange: v[1], min: props.min, max: props.max, step: props.step, decimals: mode === "double" ? props.decimals || 2 : 0, prefix: props.prefix, suffix: props.suffix });
    } else if (mode === "item") {
      field = h(OptionRows, { options: optionList(props.items || []), value: v[0], onPick: function (o) { buzz("check", { seen: true }); v[1](o.value); }, "aria-label": props.label || "Choose" });
    } else if (props.multiline) {
      field = h(TouchTextarea, { label: props.label, value: v[0], placeholder: props.placeholder, onChange: function (e) { v[1](e.target.value); } });
    } else {
      field = h(TouchTextField, { label: props.label, value: v[0], placeholder: props.placeholder, type: props.textEchoMode === "password" ? "password" : "text", enterKeyHint: "done", autoFocus: true, onChange: function (e) { v[1](e.target.value); } });
    }
    return h(AlertSheet, {
      inline: props.inline,
      title: props.title || props.label || "Enter a value",
      description: props.text,
      className: props.className,
      onClose: props.onReject,
      dismissible: !!props.onReject,
      actions: h("div", { className: "pm-tbbox" },
        h(P.Button, { block: true, onClick: function () { if (props.onReject) props.onReject(); } }, props.cancelLabel || "Cancel"),
        h(P.Button, { block: true, variant: "primary", onClick: function () { if (props.onAccept) props.onAccept(mode === "int" || mode === "double" ? Number(v[0]) : v[0]); } }, props.okLabel || "OK")
      )
    }, field);
  }

  function TouchProgressDialog(props) {
    var lo = props.minimum || 0;
    var hi = props.maximum != null ? props.maximum : 100;
    var busy = hi === lo;
    var value = props.value != null ? props.value : lo;
    if (props.autoClose !== false && !busy && value >= hi) return null;
    var pct = busy ? undefined : Math.round(((value - lo) / (hi - lo)) * 100);
    return h(AlertSheet, {
      inline: props.inline,
      title: props.title || "Working",
      className: props.className,
      dismissible: false,
      actions: props.cancelButtonText === null ? null : h(P.Button, { block: true, onClick: props.onCancel }, props.cancelButtonText || "Cancel")
    },
      props.labelText ? h("p", { className: "pm-alert-text" }, props.labelText) : null,
      h(P.ProgressBar, { value: pct, "aria-label": typeof props.labelText === "string" ? props.labelText : "Progress" }),
      pct != null ? h("p", { className: "pm-alert-figure", "aria-hidden": "true" }, pct + "%") : null
    );
  }

  function TouchErrorMessage(props) {
    var list = props.messages || (props.message ? [props.message] : []);
    return h(AlertSheet, {
      inline: props.inline,
      icon: "critical",
      title: props.title || "Something went wrong",
      className: props.className,
      onClose: props.onClose,
      actions: h(P.Button, { block: true, variant: "primary", onClick: props.onClose }, "OK")
    }, list.map(function (m, i) { return h("p", { key: i, className: "pm-alert-text" }, m); }));
  }

  function ActionRows(props) {
    var lastGroup = null;
    var out = [];
    props.items.forEach(function (it, i) {
      if (it.divider) {
        out.push(h("hr", { key: "d" + i, className: "pm-asheet-divider" }));
        return;
      }
      if (it.group && it.group !== lastGroup) {
        lastGroup = it.group;
        out.push(h("p", { key: "g" + i, className: "pm-asheet-group" }, it.group));
      }
      var icon = it.icon || it.leadingVisual;
      var role = it.radio ? "menuitemradio" : it.checkable ? "menuitemcheckbox" : "menuitem";
      out.push(h("button", {
        key: i,
        type: "button",
        role: role,
        "aria-checked": it.checkable || it.radio ? (it.checked ? "true" : "false") : undefined,
        "aria-haspopup": it.items ? "menu" : undefined,
        disabled: it.disabled,
        className: cx("pm-asrow", it.variant === "danger" && "pm-asrow-danger", (it.selected || it.current) && "pm-asrow-on"),
        onClick: function () { props.onChoose(it, i); }
      },
        icon ? h("span", { className: "pm-asrow-icon" }, visual(icon, 16)) : props.hasIcons ? h("span", { className: "pm-asrow-icon" }) : null,
        h("span", { className: "pm-asrow-text" },
          h("span", { className: "pm-asrow-label" }, it.label),
          it.description ? h("span", { className: "pm-asrow-desc" }, it.description) : null
        ),
        it.checked || it.selected ? h("span", { className: "pm-asrow-trail", "aria-hidden": "true" }, h(P.Icon, { name: "check", size: 16 })) : null,
        it.items ? h("span", { className: "pm-asrow-trail", "aria-hidden": "true" }, h(P.Icon, { name: "chevron-right", size: 16 })) : null,
        !it.items && it.trailingVisual && typeof it.trailingVisual !== "string" ? h("span", { className: "pm-asrow-trail" }, it.trailingVisual) : null
      ));
    });
    return h("div", { className: "pm-asheet-rows", role: "menu", "aria-label": props["aria-label"] }, out);
  }

  // A menu in a bottom sheet: rows with icons and descriptions, submenus one level in, and a Cancel button in thumb reach.
  function ActionSheet(props) {
    var pathState = useState([]);
    var path = pathState[0];
    var items = props.items || [];
    var parent = null;
    path.forEach(function (i) {
      parent = items[i];
      items = (parent && parent.items) || [];
    });
    useEffect(function () {
      if (!props.open) pathState[1]([]);
    }, [props.open]);

    function choose(it, i) {
      if (it.disabled) return;
      if (it.items) {
        pathState[1](path.concat([i]));
        return;
      }
      buzz();
      if (it.onSelect) it.onSelect(it);
      if (props.onSelect) props.onSelect(it, i);
      if (props.closeOnSelect !== false && props.onClose) props.onClose("select");
    }

    var hasIcons = items.some(function (it) { return it.icon || it.leadingVisual; });
    var body = h(React.Fragment, null,
      parent ? h("button", { type: "button", className: "pm-asrow pm-asrow-back", onClick: function () { pathState[1](path.slice(0, -1)); } },
        h("span", { className: "pm-asrow-icon" }, h(P.Icon, { name: "chevron-left", size: 16 })),
        h("span", { className: "pm-asrow-text" }, h("span", { className: "pm-asrow-label" }, props.backLabel || "Back"))
      ) : null,
      h(ActionRows, { items: items, hasIcons: hasIcons, onChoose: choose, "aria-label": parent ? parent.label : props.title || props["aria-label"] })
    );
    return h(SheetOrStatic, {
      inline: props.inline,
      open: !!props.open,
      onClose: function () { if (props.onClose) props.onClose("outside"); },
      title: parent ? parent.label : props.title,
      "aria-label": props.title ? undefined : props["aria-label"] || "Options",
      description: parent ? null : props.description,
      className: cx("pm-asheet", props.className),
      actions: props.cancelLabel === false ? null : h(P.Button, { block: true, onClick: function () { if (props.onClose) props.onClose("cancel"); } }, props.cancelLabel || "Cancel")
    }, body);
  }

  // Menu on touch: an ActionSheet while it is rendered.
  function TouchMenu(props) {
    return h(ActionSheet, {
      open: true,
      inline: props.inline,
      items: props.items,
      title: props["aria-label"],
      closeOnSelect: props.closeOnSelect,
      className: props.className,
      onSelect: props.onSelect,
      onClose: function (reason) { if (props.onClose) props.onClose(reason === "cancel" ? "escape" : reason); }
    });
  }

  // ActionMenu on touch: the button opens an ActionSheet, or with touchMenu="hold" a HoldMenu.
  // A hold menu holds at most six options, so a longer menu stays a sheet.
  function TouchActionMenu(props) {
    var open = useState(!!props.defaultOpen);
    var items = props.items || [];
    var holdItems = items.filter(function (it) { return !it.divider; });
    if (props.touchMenu === "hold" && holdItems.length <= 6) {
      return h(HoldMenu, {
        layout: "stack",
        items: holdItems.map(function (it) {
          return { label: it.label, icon: it.leadingVisual || it.icon || "dot-fill", variant: it.variant, disabled: it.disabled, onSelect: it.onSelect };
        }),
        tapOpens: true,
        direction: props.direction || "down",
        align: props.align || "start",
        "aria-label": props.label,
        onSelect: function (it, i) { if (props.onSelect) props.onSelect(holdItems[i], items.indexOf(holdItems[i])); }
      }, h(P.Button, { variant: props.variant, leadingVisual: props.icon, trailingVisual: "triangle-down" }, props.label));
    }
    return h(React.Fragment, null,
      h(P.Button, {
        variant: props.variant,
        leadingVisual: props.icon,
        trailingVisual: "triangle-down",
        "aria-haspopup": "dialog",
        "aria-expanded": open[0] ? "true" : "false",
        onClick: function () { open[1](true); }
      }, props.label),
      h(ActionSheet, {
        open: open[0],
        title: props.label,
        items: items,
        closeOnSelect: props.closeOnSelect,
        onSelect: props.onSelect,
        onClose: function () { open[1](false); }
      })
    );
  }

  // ToolTip on touch: nothing hovers on a phone, so only the child renders. Put the words on screen or in an InfoButton.
  function TouchToolTip(props) {
    return props.children || null;
  }

  // An info button that opens a short explanation in a bottom sheet: the phone's answer to a tooltip.
  function InfoButton(props) {
    var open = useState(!!props.defaultOpen);
    var content = typeof props.children === "string" ? h("p", { className: "pm-alert-text" }, props.children) : props.children;
    return h(React.Fragment, null,
      h(P.IconButton, {
        variant: "invisible",
        className: cx("pm-infobtn", props.className),
        icon: h(P.Icon, { name: props.icon || "info", size: 16 }),
        "aria-label": props["aria-label"] || "About " + (typeof props.title === "string" ? props.title.toLowerCase() : "this"),
        "aria-haspopup": "dialog",
        onClick: function () { open[1](true); }
      }),
      h(BottomSheet, {
        open: open[0],
        onClose: function () { open[1](false); },
        title: props.title,
        "aria-label": typeof props.title === "string" ? undefined : props["aria-label"],
        actions: h(P.Button, { block: true, onClick: function () { open[1](false); } }, props.closeLabel || "Got it")
      }, content)
    );
  }

  var Dialog = adaptive(P.Dialog, TouchDialog, "Dialog");
  var MessageBox = adaptive(P.MessageBox, TouchMessageBox, "MessageBox");
  var InputDialog = adaptive(P.InputDialog, TouchInputDialog, "InputDialog");
  var ProgressDialog = adaptive(P.ProgressDialog, TouchProgressDialog, "ProgressDialog");
  var ErrorMessage = adaptive(P.ErrorMessage, TouchErrorMessage, "ErrorMessage");
  var DialogButtonBox = adaptive(P.DialogButtonBox, TouchDialogButtonBox, "DialogButtonBox");
  var Menu = adaptive(P.Menu, TouchMenu, "Menu");
  var ActionMenu = adaptive(P.ActionMenu, TouchActionMenu, "ActionMenu");
  var ToolTip = adaptive(P.ToolTip, TouchToolTip, "ToolTip");

  var DesktopBanner = P.Banner;
  var BANNER_COMMIT = 0.3;
  var BANNER_FLICK = 0.5;

  function flushNow(fn) {
    if (window.ReactDOM && window.ReactDOM.flushSync) window.ReactDOM.flushSync(fn);
    else fn();
  }

  function settleTime(el) {
    return prefersReduced(el) ? cssTime(el, "--duration-reduced", 200) : cssTime(el, "--pm-settle-dur", 360);
  }

  // Banner on touch: the desktop banner, which a finger can swipe sideways to dismiss when it has onDismiss.
  function TouchBanner(props) {
    var rest = omitKeys(props, ["density"]);
    var swipeable = typeof props.onDismiss === "function";
    var wrapRef = useRef(null);
    var cardRef = useRef(null);
    var press = usePress();
    var click = useSuppressClick();
    var anims = useRef([]);
    var gone = useRef(false);
    var timer = useRef(0);
    var sideState = useState(0);
    var armedState = useState(false);
    var onDismiss = useLatest(props.onDismiss);

    useEffect(function () {
      return function () {
        clearTimeout(timer.current);
        cancelAll(anims.current);
      };
    }, []);

    function dismiss(dir) {
      var wrap = wrapRef.current;
      var card = cardRef.current;
      gone.current = true;
      var reduced = prefersReduced(wrap);
      var out = reduced ? [{ opacity: 0 }] : [{ translate: dir * wrap.offsetWidth + "px 0", opacity: 0 }];
      card.style.transition = "none";
      play(card, out, {
        duration: reduced ? cssTime(wrap, "--duration-reduced", 200) : cssTime(wrap, "--duration-sleepy-exit", 200),
        easing: cssValue(wrap, "--easing-sleepy-exit", "ease-in")
      }, anims.current).then(function () {
        wrap.style.overflow = "hidden";
        return play(wrap, [{ height: wrap.offsetHeight + "px" }, { height: "0px" }], {
          duration: reduced ? 0 : cssTime(wrap, "--duration-base", 200),
          easing: cssValue(wrap, "--easing-standard", "ease")
        }, anims.current);
      }).then(function () {
        if (onDismiss.current) onDismiss.current();
      });
    }

    function onPointerDown(e) {
      if (!swipeable || gone.current || e.button > 0 || press.get()) return;
      click.clear();
      var g = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null, dx: 0, armed: false, w: wrapRef.current.offsetWidth, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        var mx = ev.clientX - g.x;
        var my = ev.clientY - g.y;
        if (!g.axis) {
          if (Math.abs(mx) < MOVE_SLOP && Math.abs(my) < MOVE_SLOP) return;
          g.axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
          if (g.axis === "y") {
            press.end();
            return;
          }
          clearTimeout(timer.current);
          cancelAll(anims.current);
        }
        var card = cardRef.current;
        var dt = ev.timeStamp - g.lastT;
        if (dt > 0) g.v = (ev.clientX - g.lastX) / dt;
        g.lastX = ev.clientX;
        g.lastT = ev.timeStamp;
        g.dx = mx;
        card.style.transition = "none";
        card.style.translate = mx + "px 0";
        card.style.opacity = String(1 - Math.min(1, Math.abs(mx) / g.w) * 0.6);
        var side = mx > 0 ? 1 : mx < 0 ? -1 : 0;
        if (side !== sideState[0]) sideState[1](side);
        var armed = Math.abs(mx) >= g.w * BANNER_COMMIT;
        if (armed !== g.armed) {
          g.armed = armed;
          armedState[1](armed);
          if (armed) buzz("armed");
        }
      };
      g.up = function (ev, cancelled) {
        if (ev.pointerId !== g.id) return;
        press.end();
        if (g.axis !== "x") return;
        click.arm();
        var flick = Math.abs(g.v) > BANNER_FLICK && (g.v > 0) === (g.dx > 0) && Math.abs(g.dx) > MOVE_SLOP * 2;
        if (!cancelled && (g.armed || flick)) {
          Sound.play("commit");
          dismiss(g.dx > 0 ? 1 : -1);
          return;
        }
        var card = cardRef.current;
        card.style.transition = "translate var(--pm-settle-dur, 360ms) var(--pm-settle-ease, ease), opacity var(--duration-fast, 80ms) var(--easing-standard, ease)";
        card.style.translate = "";
        card.style.opacity = "";
        armedState[1](false);
        timer.current = setTimeout(function () { sideState[1](0); }, settleTime(card));
      };
      press.start(g);
    }

    var side = sideState[0];
    return h("div", {
      ref: wrapRef,
      className: cx("pm-tbanner", swipeable && "pm-tbanner-swipeable"),
      "data-density": "touch",
      onPointerDown: swipeable ? onPointerDown : undefined,
      onClickCapture: swipeable ? click.onClickCapture : undefined
    },
      swipeable && side ? h("span", {
        className: cx("pm-tbanner-mark", side > 0 ? "pm-tbanner-mark-start" : "pm-tbanner-mark-end", armedState[0] && "pm-tbanner-mark-armed"),
        "aria-hidden": "true"
      }, h("span", { className: "pm-tbanner-markIcon" }, h(P.Icon, { name: "x", size: 16 }))) : null,
      h("div", { ref: cardRef, className: "pm-tbanner-card" }, h(DesktopBanner, rest))
    );
  }

  function reorderKey(it, i) {
    if (it && it.key != null) return it.key;
    if (it && it.id != null) return it.id;
    return i;
  }

  function moveItemTo(list, from, to) {
    var out = list.slice();
    var it = out.splice(from, 1)[0];
    out.splice(to, 0, it);
    return out;
  }

  function scrollParentOf(el) {
    var p = el ? el.parentElement : null;
    while (p && p !== document.body && p !== document.documentElement) {
      var oy = window.getComputedStyle(p).overflowY;
      if ((oy === "auto" || oy === "scroll") && p.scrollHeight > p.clientHeight) return p;
      p = p.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }

  function plainLabel(node) {
    return typeof node === "string" || typeof node === "number" ? String(node) : "";
  }

  var REORDER_EDGE = 56;
  var REORDER_EDGE_SPEED = 14;

  // A list people reorder by holding a row, or pressing its handle, and dragging it to a new place.
  // The other rows move aside as it passes, and each change of place ticks.
  function ReorderList(props) {
    var own = useState(props.defaultItems || []);
    var controlled = props.items !== undefined;
    var items = controlled ? props.items : own[0];
    var itemsRef = useLatest(items);
    var listRef = useRef(null);
    var press = usePress();
    var click = useSuppressClick();
    var drag = useRef(null);
    // While a row is lifted, touchmove is cancelled so the finger moves the row and not the page.
    var blocker = useRef(null);
    if (!blocker.current) {
      blocker.current = function (e) {
        if (drag.current && drag.current.lifted && e.cancelable) e.preventDefault();
      };
    }
    var liftState = useState(null);
    var movingState = useState(null);
    var moving = movingState[0];
    var origin = useRef(null);
    var announce = useState("");
    var focusAfter = useRef(null);
    var instructionsId = useStableId();
    var variant = props.variant === "plain" ? "plain" : "inset";
    var label = props.labels || {};

    function nameOf(it) {
      return plainLabel(it.headline) || label.item || "Item";
    }

    function commit(next, from, to) {
      if (!controlled) own[1](next);
      if (props.onReorder) props.onReorder(next, from, to);
    }

    function say(text) {
      announce[1](text);
    }

    useLayout(function () {
      var f = focusAfter.current;
      if (!f || !listRef.current) return;
      focusAfter.current = null;
      var sel = '[data-reorder-key="' + String(f.key).replace(/"/g, '\\"') + '"] [data-reorder-part="' + f.part + '"]';
      var el = listRef.current.querySelector(sel);
      if (el) el.focus();
    });

    useEffect(function () {
      return function () {
        var g = drag.current;
        if (g) {
          clearTimeout(g.timer);
          clearTimeout(g.dropTimer);
          if (g.raf) cancelAnimationFrame(g.raf);
        }
        window.removeEventListener("touchmove", blocker.current, { passive: false });
      };
    }, []);

    function rowNodes() {
      var list = listRef.current;
      return list ? Array.prototype.filter.call(list.children, function (n) { return n.classList.contains("pm-reorder-row"); }) : [];
    }

    function lift(g, quiet) {
      var list = listRef.current;
      var rows = rowNodes();
      var top = list.getBoundingClientRect().top;
      g.rows = rows;
      g.tops = rows.map(function (r) { return r.getBoundingClientRect().top - top; });
      g.heights = rows.map(function (r) { return r.getBoundingClientRect().height; });
      g.total = list.getBoundingClientRect().height;
      g.listTop0 = top;
      g.to = g.from;
      g.lifted = true;
      g.scroller = scrollParentOf(list);
      flushNow(function () {
        movingState[1](null);
        liftState[1]({ key: g.key, dropping: false });
      });
      if (!quiet) buzz("pickup");
      g.raf = requestAnimationFrame(function tick() {
        if (!g.lifted || g.dropping) return;
        autoScroll(g);
        g.raf = requestAnimationFrame(tick);
      });
    }

    function autoScroll(g) {
      var sp = g.scroller;
      if (!sp) return;
      var isPage = sp === document.scrollingElement || sp === document.documentElement;
      var rect = isPage ? { top: 0, bottom: window.innerHeight } : sp.getBoundingClientRect();
      var speed = 0;
      if (g.lastY < rect.top + REORDER_EDGE) speed = -REORDER_EDGE_SPEED * (1 - Math.max(0, g.lastY - rect.top) / REORDER_EDGE);
      else if (g.lastY > rect.bottom - REORDER_EDGE) speed = REORDER_EDGE_SPEED * (1 - Math.max(0, rect.bottom - g.lastY) / REORDER_EDGE);
      if (!speed) return;
      var before = sp.scrollTop;
      sp.scrollTop = before + speed;
      if (sp.scrollTop !== before) update(g);
    }

    function update(g) {
      var list = listRef.current;
      var from = g.from;
      var n = g.rows.length;
      var listShift = list.getBoundingClientRect().top - g.listTop0;
      var dy = g.lastY - g.startY - listShift;
      dy = clamp(dy, -g.tops[from], g.total - g.tops[from] - g.heights[from]);
      if (Math.abs(dy) > 2 && !g.moved) {
        g.moved = true;
        if (g.viaHandle) buzz("pickup");
      }
      g.dy = dy;
      g.rows[from].style.translate = "0 " + dy + "px";
      var center = g.tops[from] + g.heights[from] / 2 + dy;
      var to = 0;
      for (var i = 0; i < n; i++) {
        if (i !== from && g.tops[i] + g.heights[i] / 2 < center) to++;
      }
      if (to === g.to) return;
      g.to = to;
      if (to === 0 || to === n - 1) buzzEnd();
      else buzz("detent", { step: to });
      var gap = g.heights[from];
      for (var j = 0; j < n; j++) {
        if (j === from) continue;
        var shift = 0;
        if (from < to && j > from && j <= to) shift = -gap;
        else if (to < from && j >= to && j < from) shift = gap;
        g.rows[j].style.translate = shift ? "0 " + shift + "px" : "";
      }
    }

    function clearStyles(rows) {
      rows.forEach(function (r) {
        r.style.transition = "none";
        r.style.translate = "";
      });
      if (rows[0]) void rows[0].offsetHeight;
      rows.forEach(function (r) { r.style.transition = ""; });
    }

    function drop(g, cancelled) {
      var from = g.from;
      var to = cancelled ? from : g.to;
      var row = g.rows[from];
      var off = 0;
      if (to > from) off = g.tops[to] + g.heights[to] - (g.tops[from] + g.heights[from]);
      else if (to < from) off = g.tops[to] - g.tops[from];
      g.dropping = true;
      if (g.raf) cancelAnimationFrame(g.raf);
      row.style.transition = "translate var(--pm-settle-dur, 360ms) var(--pm-settle-ease, ease), scale var(--pm-release-dur, 400ms) var(--pm-release-ease, ease), box-shadow var(--duration-base, 200ms) var(--easing-standard, ease)";
      row.style.translate = "0 " + off + "px";
      liftState[1]({ key: g.key, dropping: true });
      if (cancelled) g.rows.forEach(function (r, i) { if (i !== from) r.style.translate = ""; });
      g.dropTimer = setTimeout(function () {
        var list = itemsRef.current;
        var rows = g.rows;
        flushNow(function () {
          if (to !== from) commit(moveItemTo(list, from, to), from, to);
          liftState[1](null);
        });
        clearStyles(rows);
        drag.current = null;
        window.removeEventListener("touchmove", blocker.current, { passive: false });
        if (!cancelled) Sound.play("drop");
        if (to !== from) say((label.moved || "Moved {name} to position {position} of {count}.").replace("{name}", nameOf(list[from])).replace("{position}", to + 1).replace("{count}", list.length));
      }, settleTime(row));
    }

    function onRowPointerDown(e, index, viaHandle) {
      if (e.button > 0 || drag.current || props.disabled) return;
      click.clear();
      var it = itemsRef.current[index];
      var g = { id: e.pointerId, from: index, key: reorderKey(it, index), x: e.clientX, y: e.clientY, startY: e.clientY, lastY: e.clientY, lifted: false, moved: false, viaHandle: viaHandle, timer: 0 };
      drag.current = g;
      window.addEventListener("touchmove", blocker.current, { passive: false });
      function release() {
        press.end();
        clearTimeout(g.timer);
        if (!g.lifted) {
          drag.current = null;
          window.removeEventListener("touchmove", blocker.current, { passive: false });
        }
      }
      g.move = function (ev) {
        if (ev.pointerId !== g.id) return;
        g.lastY = ev.clientY;
        if (!g.lifted) {
          if (Math.abs(ev.clientX - g.x) > MOVE_SLOP || Math.abs(ev.clientY - g.y) > MOVE_SLOP) release();
          return;
        }
        if (ev.cancelable) ev.preventDefault();
        update(g);
      };
      g.up = function (ev, cancelled) {
        if (ev.pointerId !== g.id) return;
        release();
        if (!g.lifted) return;
        if (g.viaHandle && !g.moved && !cancelled) {
          // A tap on the handle: the handle's click starts moving with the buttons instead.
          if (g.raf) cancelAnimationFrame(g.raf);
          flushNow(function () { liftState[1](null); });
          clearStyles(g.rows);
          drag.current = null;
          window.removeEventListener("touchmove", blocker.current, { passive: false });
          return;
        }
        click.arm();
        drop(g, cancelled);
      };
      press.start(g);
      if (viaHandle) lift(g, true);
      else g.timer = setTimeout(function () { if (drag.current === g) lift(g); }, HOLD_DELAY);
    }

    function indexOfKey(key) {
      var list = itemsRef.current;
      for (var i = 0; i < list.length; i++) if (reorderKey(list[i], i) === key) return i;
      return -1;
    }

    function startMoving(key) {
      var i = indexOfKey(key);
      origin.current = { key: key, from: i };
      movingState[1](key);
      focusAfter.current = { key: key, part: i > 0 ? "up" : "down" };
      say((label.picked || "Moving {name}, position {position} of {count}. Use the arrow buttons or arrow keys, then Done.").replace("{name}", nameOf(itemsRef.current[i])).replace("{position}", i + 1).replace("{count}", itemsRef.current.length));
    }

    function moveBy(key, d) {
      var list = itemsRef.current;
      var i = indexOfKey(key);
      var j = clamp(i + d, 0, list.length - 1);
      if (i < 0 || j === i) return;
      commit(moveItemTo(list, i, j), i, j);
      focusAfter.current = { key: key, part: d < 0 ? (j === 0 ? "down" : "up") : (j === list.length - 1 ? "up" : "down") };
      say((label.position || "{name}, position {position} of {count}.").replace("{name}", nameOf(list[i])).replace("{position}", j + 1).replace("{count}", list.length));
    }

    function finishMoving(key, cancel) {
      var list = itemsRef.current;
      var i = indexOfKey(key);
      var o = origin.current;
      if (cancel && o && o.key === key && i !== o.from && i >= 0) commit(moveItemTo(list, i, o.from), i, o.from);
      origin.current = null;
      movingState[1](null);
      focusAfter.current = { key: key, part: "handle" };
      if (cancel) say(label.cancelled || "Move cancelled.");
      else say((label.dropped || "{name} placed at position {position} of {count}.").replace("{name}", nameOf(list[i])).replace("{position}", i + 1).replace("{count}", list.length));
    }

    function onMoveKey(e, key) {
      if (e.key === "ArrowUp") { e.preventDefault(); moveBy(key, -1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); moveBy(key, 1); }
      else if (e.key === "Home") { e.preventDefault(); moveBy(key, -itemsRef.current.length); }
      else if (e.key === "End") { e.preventDefault(); moveBy(key, itemsRef.current.length); }
      else if (e.key === "Escape") { e.preventDefault(); finishMoving(key, true); }
    }

    var n = items.length;
    var lifted = liftState[0];
    var rows = items.map(function (it, i) {
      var key = reorderKey(it, i);
      var isMoving = moving === key;
      var name = nameOf(it);
      function stepButton(part, icon, text, d, edge) {
        return h("button", {
          type: "button",
          className: "pm-reorder-step",
          "data-reorder-part": part,
          "aria-label": text,
          "aria-disabled": edge ? "true" : undefined,
          onClick: function () { if (!edge) moveBy(key, d); }
        }, h(P.Icon, { name: icon, size: 16 }));
      }
      var controls = isMoving ? h("span", { className: "pm-reorder-controls" },
        stepButton("up", "arrow-up", label.moveUp || "Move up", -1, i === 0),
        stepButton("down", "arrow-down", label.moveDown || "Move down", 1, i === n - 1),
        h("button", {
          type: "button",
          className: "pm-reorder-step pm-reorder-done",
          "data-reorder-part": "done",
          "aria-label": label.done || "Done",
          onClick: function () { finishMoving(key, false); }
        }, h(P.Icon, { name: "check", size: 16 }))
      ) : h("button", {
        type: "button",
        className: "pm-reorder-handle",
        "data-reorder-part": "handle",
        "aria-label": (label.reorder || "Reorder {name}").replace("{name}", name),
        "aria-describedby": instructionsId,
        disabled: props.disabled,
        onPointerDown: function (e) {
          e.stopPropagation();
          onRowPointerDown(e, i, true);
        },
        onClick: function () { startMoving(key); }
      }, h(P.Icon, { name: "grabber", size: 16 }));
      return h("div", {
        key: key,
        className: cx("pm-reorder-row", isMoving && "pm-reorder-moving", lifted && lifted.key === key && "pm-reorder-held", lifted && lifted.key === key && !lifted.dropping && "pm-reorder-lifted"),
        "data-reorder-key": String(key),
        onPointerDown: function (e) { onRowPointerDown(e, i, false); },
        onContextMenu: function (e) { if (drag.current) e.preventDefault(); },
        onKeyDown: isMoving ? function (e) { onMoveKey(e, key); } : undefined
      }, h(ListItem, {
        headline: it.headline,
        supporting: it.supporting,
        overline: it.overline,
        leading: it.leading,
        leadingTone: it.leadingTone,
        trailingText: it.trailingText,
        onClick: it.onClick,
        href: it.href,
        chevron: false,
        disabled: it.disabled,
        trailing: controls
      }));
    });

    return h("section", {
      className: cx("pm-msection", "pm-msection-" + variant, "pm-reorder", props.className),
      "aria-label": props.header ? undefined : props["aria-label"],
      "data-density": "touch",
      style: props.style
    },
      props.header ? h("h2", { className: "pm-msection-header" }, props.header) : null,
      h("div", { ref: listRef, className: cx("pm-mlist", lifted && "pm-reorder-active"), role: "list", onClickCapture: click.onClickCapture }, rows),
      props.footer ? h("p", { className: "pm-msection-footer" }, props.footer) : null,
      h("span", { id: instructionsId, className: "pm-visually-hidden" }, label.instructions || "Hold the row or drag the handle to move it. Or press the handle, then use the arrow buttons or arrow keys."),
      h("span", { className: "pm-visually-hidden", role: "status", "aria-live": "polite" }, announce[0])
    );
  }

  // Slides side by side on scroll snap, with a page marker that follows the scroll one to one.
  function Carousel(props) {
    var slides = props.children ? React.Children.toArray(props.children) : (props.items || []);
    var n = slides.length;
    var ctrl = useControlled(props.index, props.defaultIndex || 0, props.onChange);
    var index = clamp(ctrl[0], 0, Math.max(0, n - 1));
    var setIndex = useLatest(ctrl[1]);
    var scroller = useRef(null);
    var dotsRef = useRef(null);
    var seen = useRef(index);
    var mounted = useRef(false);
    var labels = props.labels || {};

    function step(el) {
      var s = el.querySelectorAll(".pm-carousel-slide");
      var d = s.length > 1 ? s[1].offsetLeft - s[0].offsetLeft : 0;
      return d > 0 ? d : el.clientWidth || 1;
    }

    function leftOf(el, i) {
      return Math.min(i * step(el), Math.max(0, el.scrollWidth - el.clientWidth));
    }

    function paint(p) {
      var dots = dotsRef.current ? dotsRef.current.children : [];
      for (var i = 0; i < dots.length; i++) dots[i].style.setProperty("--pm-dot-k", String(Math.max(0, 1 - Math.abs(p - i))));
    }

    function onScroll() {
      var el = scroller.current;
      if (!el || !n) return;
      var max = el.scrollWidth - el.clientWidth;
      var p = el.scrollLeft >= max - 1 && max > 0 ? n - 1 : clamp(el.scrollLeft / step(el), 0, n - 1);
      paint(p);
      var i = Math.round(p);
      if (i !== seen.current) {
        seen.current = i;
        if (i === 0 || i === n - 1) buzzEnd();
        else buzz("detent", { step: i });
        setIndex.current(i);
      }
    }

    function go(i) {
      var el = scroller.current;
      var target = clamp(i, 0, n - 1);
      if (!el) return;
      if (el.scrollTo) el.scrollTo({ left: leftOf(el, target), behavior: prefersReduced(el) ? "auto" : "smooth" });
      else el.scrollLeft = leftOf(el, target);
    }

    useLayout(function () {
      var el = scroller.current;
      if (!el) return;
      if (!mounted.current) {
        mounted.current = true;
        el.scrollLeft = leftOf(el, index);
        paint(index);
        return;
      }
      if (seen.current !== index) {
        seen.current = index;
        go(index);
      }
    }, [index, n]);

    var mouse = useMouseDragScroll(scroller, function (el, delta, startLeft) {
      var s = step(el);
      var from = Math.round(startLeft / s);
      var d = delta > s * 0.2 ? 1 : delta < -s * 0.2 ? -1 : 0;
      return leftOf(el, clamp(from + d, 0, n - 1));
    });

    function onKeyDown(e) {
      if (e.target !== e.currentTarget) return;
      var k = e.key;
      if (k === "ArrowRight") go(index + 1);
      else if (k === "ArrowLeft") go(index - 1);
      else if (k === "Home") go(0);
      else if (k === "End") go(n - 1);
      else return;
      e.preventDefault();
    }

    var ofText = labels.of || "{position} of {count}";
    return h("section", {
      className: cx("pm-carousel", props.peek && "pm-carousel-peek", props.className),
      "aria-roledescription": "carousel",
      "aria-label": props["aria-label"],
      "data-density": "touch",
      style: props.style
    },
      h("div", {
        ref: scroller,
        className: "pm-carousel-track",
        tabIndex: 0,
        "aria-label": props["aria-label"],
        onScroll: onScroll,
        onKeyDown: onKeyDown,
        onPointerDown: mouse.onPointerDown,
        onClickCapture: mouse.onClickCapture,
        style: props.height ? { height: props.height } : undefined
      }, slides.map(function (s, i) {
        return h("div", {
          key: s && s.key != null ? s.key : i,
          className: "pm-carousel-slide",
          role: "group",
          "aria-roledescription": "slide",
          "aria-label": ofText.replace("{position}", i + 1).replace("{count}", n)
        }, s);
      })),
      n > 1 && props.controls !== false ? h("div", { className: "pm-carousel-bar" },
        h(P.IconButton, {
          variant: "invisible",
          className: "pm-carousel-btn",
          icon: h(P.Icon, { name: "chevron-left", size: 16 }),
          "aria-label": labels.previous || "Previous",
          "aria-disabled": index === 0 ? "true" : undefined,
          onClick: function (e) {
            // The button hides at the first slide, so focus moves to Next before it goes.
            var bar = e.currentTarget.parentNode;
            go(index - 1);
            if (index - 1 <= 0 && bar && bar.lastChild) bar.lastChild.focus();
          }
        }),
        h("span", { ref: dotsRef, className: "pm-carousel-dots", "aria-hidden": "true" },
          slides.map(function (s, i) { return h("span", { key: i, className: "pm-carousel-dot" }); })),
        h(P.IconButton, {
          variant: "invisible",
          className: "pm-carousel-btn",
          icon: h(P.Icon, { name: "chevron-right", size: 16 }),
          "aria-label": labels.next || "Next",
          "aria-disabled": index === n - 1 ? "true" : undefined,
          onClick: function (e) {
            var bar = e.currentTarget.parentNode;
            go(index + 1);
            if (index + 1 >= n - 1 && bar && bar.firstChild) bar.firstChild.focus();
          }
        })
      ) : null
    );
  }

  var VIEWER_DOUBLE_TAP = 300;
  var VIEWER_DISMISS = 96;

  function rubberBand(v, lo, hi) {
    if (v < lo) return lo - (lo - v) * 0.35;
    if (v > hi) return hi + (v - hi) * 0.35;
    return v;
  }

  // A photo on a dark stage: pinch or double-tap to zoom, drag to pan, and drag down to close.
  function ImageViewer(props) {
    var open = props.inline ? true : !!props.open;
    var phase = usePhase(open, 240);
    var maxScale = props.maxScale || 4;
    var stageRef = useRef(null);
    var imgRef = useRef(null);
    var backRef = useRef(null);
    var closeRef = useRef(null);
    var rootRef = useRef(null);
    var t = useRef({ s: 1, x: 0, y: 0 });
    var g = useRef(null);
    var pointers = useRef({});
    var lastTap = useRef(null);
    var scaleState = useState(1);
    var armedState = useState(false);
    var onClose = useLatest(props.onClose);
    var labels = props.labels || {};
    var win = useRef(null);
    if (!win.current) {
      win.current = {
        move: function (e) { if (g.current) g.current.move(e); },
        up: function (e) { if (g.current) g.current.up(e, false); },
        cancel: function (e) { if (g.current) g.current.up(e, true); }
      };
    }

    function listen(on) {
      var m = on ? "addEventListener" : "removeEventListener";
      window[m]("pointermove", win.current.move, true);
      window[m]("pointerup", win.current.up, true);
      window[m]("pointercancel", win.current.cancel, true);
    }

    function sizes() {
      var st = stageRef.current;
      var im = imgRef.current;
      return { cw: st.clientWidth, ch: st.clientHeight, bw: im.offsetWidth, bh: im.offsetHeight };
    }

    function bounds(s) {
      var z = sizes();
      return { x: Math.max(0, (z.bw * s - z.cw) / 2), y: Math.max(0, (z.bh * s - z.ch) / 2) };
    }

    function apply(animate, extra) {
      var im = imgRef.current;
      if (!im) return;
      var v = t.current;
      im.style.transition = animate ? "transform var(--pm-settle-dur, 360ms) var(--pm-settle-ease, ease), opacity var(--duration-base, 200ms) var(--easing-standard, ease)" : "none";
      im.style.transform = "translate(" + v.x + "px, " + v.y + "px) scale(" + v.s + ")" + (extra || "");
    }

    function settle() {
      var v = t.current;
      var s = clamp(v.s, 1, maxScale);
      if (s < 1.01) {
        t.current = { s: 1, x: 0, y: 0 };
      } else {
        var b = bounds(s);
        t.current = { s: s, x: clamp(v.x, -b.x, b.x), y: clamp(v.y, -b.y, b.y) };
      }
      apply(true);
      scaleState[1](t.current.s);
    }

    // Zoom to s keeping the image point under (px, py), measured from the stage centre, where it is.
    function zoomTo(s, px, py, animate) {
      var v = t.current;
      var k = s / v.s;
      t.current = { s: s, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
      if (animate) settle();
      else apply(false);
    }

    function fromCentre(clientX, clientY) {
      var r = stageRef.current.getBoundingClientRect();
      return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
    }

    function backdrop(k) {
      if (backRef.current) backRef.current.style.opacity = String(k);
    }

    function close() {
      if (onClose.current) onClose.current();
    }

    function dismissOut(dy) {
      var im = imgRef.current;
      var reduced = prefersReduced(im);
      im.style.transition = "transform var(--duration-sleepy-exit, 200ms) var(--easing-sleepy-exit, ease-in), opacity var(--duration-sleepy-exit, 200ms) var(--easing-sleepy-exit, ease-in)";
      if (!reduced) im.style.transform = "translate(0px, " + (dy + (dy > 0 ? 1 : -1) * window.innerHeight * 0.5) + "px) scale(0.9)";
      im.style.opacity = "0";
      backdrop(0);
      setTimeout(function () {
        close();
        if (props.inline) {
          t.current = { s: 1, x: 0, y: 0 };
          im.style.opacity = "";
          backdrop(1);
          apply(false);
        }
      }, cssTime(im, "--duration-sleepy-exit", 200));
    }

    function startGesture() {
      var ids = Object.keys(pointers.current);
      var v = t.current;
      if (ids.length >= 2) {
        var a = pointers.current[ids[0]];
        var b = pointers.current[ids[1]];
        var m = fromCentre((a.x + b.x) / 2, (a.y + b.y) / 2);
        var d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        g.current.mode = "pinch";
        g.current.d0 = d0;
        g.current.s0 = v.s;
        g.current.cx = (m.x - v.x) / v.s;
        g.current.cy = (m.y - v.y) / v.s;
        g.current.atMax = v.s >= maxScale;
        g.current.moved = true;
      } else if (ids.length === 1) {
        var p = pointers.current[ids[0]];
        g.current.mode = null;
        g.current.x0 = p.x;
        g.current.y0 = p.y;
        g.current.tx = v.x;
        g.current.ty = v.y;
      }
    }

    function onPointerDown(e) {
      if (e.button > 0 || phase !== "open") return;
      if (e.target.closest && e.target.closest("button")) return;
      pointers.current[e.pointerId] = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      if (!g.current) {
        g.current = { moved: false, startT: e.timeStamp, sx: e.clientX, sy: e.clientY, armed: false };
        g.current.move = onMove;
        g.current.up = onUp;
        listen(true);
        imgRef.current.style.transition = "none";
      }
      startGesture();
    }

    function onMove(e) {
      var p = pointers.current[e.pointerId];
      if (!p) return;
      p.x = e.clientX;
      p.y = e.clientY;
      var G = g.current;
      var v = t.current;
      var ids = Object.keys(pointers.current);
      if (G.mode === "pinch" && ids.length >= 2) {
        var a = pointers.current[ids[0]];
        var b = pointers.current[ids[1]];
        var m = fromCentre((a.x + b.x) / 2, (a.y + b.y) / 2);
        var raw = G.s0 * (Math.hypot(a.x - b.x, a.y - b.y) / G.d0);
        var s = raw < 1 ? 1 - (1 - raw) * 0.4 : raw > maxScale ? maxScale + (raw - maxScale) * 0.4 : raw;
        if (raw >= maxScale && !G.atMax) buzzEnd();
        G.atMax = raw >= maxScale;
        t.current = { s: s, x: m.x - G.cx * s, y: m.y - G.cy * s };
        apply(false);
        return;
      }
      var dx = e.clientX - G.x0;
      var dy = e.clientY - G.y0;
      if (!G.mode) {
        if (Math.abs(dx) < MOVE_SLOP && Math.abs(dy) < MOVE_SLOP) return;
        G.moved = true;
        if (v.s > 1.01) G.mode = "pan";
        else if (Math.abs(dy) > Math.abs(dx) && onClose.current) G.mode = "dismiss";
        else G.mode = "none";
      }
      if (G.mode === "pan") {
        var bd = bounds(v.s);
        t.current = { s: v.s, x: rubberBand(G.tx + dx, -bd.x, bd.x), y: rubberBand(G.ty + dy, -bd.y, bd.y) };
        apply(false);
      } else if (G.mode === "dismiss") {
        var k = Math.min(1, Math.abs(dy) / (VIEWER_DISMISS * 3));
        t.current = { s: 1, x: 0, y: dy };
        apply(false, " scale(" + (1 - k * 0.1) + ")");
        backdrop(1 - k * 0.7);
        var armed = Math.abs(dy) >= VIEWER_DISMISS;
        if (armed !== G.armed) {
          G.armed = armed;
          armedState[1](armed);
          if (armed) buzz("armed");
        }
        G.dy = dy;
        G.vy = e.timeStamp - (G.lastT || G.startT) > 0 ? (e.clientY - (G.lastY == null ? G.sy : G.lastY)) / (e.timeStamp - (G.lastT || G.startT)) : 0;
        G.lastY = e.clientY;
        G.lastT = e.timeStamp;
      }
    }

    function onUp(e, cancelled) {
      if (!pointers.current[e.pointerId]) return;
      var p = pointers.current[e.pointerId];
      delete pointers.current[e.pointerId];
      var G = g.current;
      if (Object.keys(pointers.current).length) {
        startGesture();
        return;
      }
      listen(false);
      g.current = null;
      if (G.mode === "dismiss") {
        armedState[1](false);
        var flick = Math.abs(G.vy || 0) > BANNER_FLICK && ((G.vy > 0) === (G.dy > 0));
        if (!cancelled && (G.armed || flick)) {
          dismissOut(G.dy);
          return;
        }
        t.current = { s: 1, x: 0, y: 0 };
        backRef.current.style.transition = "opacity var(--pm-settle-dur, 360ms) var(--pm-settle-ease, ease)";
        backdrop(1);
        apply(true);
        return;
      }
      if (!G.moved && !cancelled && e.timeStamp - G.startT < 250) {
        var prev = lastTap.current;
        if (prev && e.timeStamp - prev.t < VIEWER_DOUBLE_TAP && Math.hypot(p.x - prev.x, p.y - prev.y) < HIT_SLOP) {
          lastTap.current = null;
          var c = fromCentre(p.x, p.y);
          if (t.current.s > 1.01) {
            t.current = { s: 1, x: 0, y: 0 };
            settle();
          } else {
            zoomTo(Math.min(2.5, maxScale), c.x, c.y, true);
          }
          return;
        }
        lastTap.current = { t: e.timeStamp, x: p.x, y: p.y };
      }
      settle();
    }

    useEffect(function () {
      var st = stageRef.current;
      if (!st) return undefined;
      function onWheel(e) {
        e.preventDefault();
        var v = t.current;
        if (e.ctrlKey) {
          var c = fromCentre(e.clientX, e.clientY);
          var s = clamp(v.s * Math.exp(-e.deltaY * 0.01), 1, maxScale);
          zoomTo(s, c.x, c.y, false);
          clearTimeout(st.pmWheel);
          st.pmWheel = setTimeout(settle, 120);
        } else if (v.s > 1.01) {
          var b = bounds(v.s);
          t.current = { s: v.s, x: clamp(v.x - e.deltaX, -b.x, b.x), y: clamp(v.y - e.deltaY, -b.y, b.y) };
          apply(false);
        }
      }
      st.addEventListener("wheel", onWheel, { passive: false });
      return function () {
        st.removeEventListener("wheel", onWheel, { passive: false });
        clearTimeout(st.pmWheel);
      };
    }, [phase === "closed"]);

    useEffect(function () {
      if (!open || props.inline) return undefined;
      var before = document.activeElement;
      if (closeRef.current) closeRef.current.focus();
      return function () {
        if (before && before.focus) before.focus();
      };
    }, [open]);

    useEffect(function () {
      if (open) return;
      t.current = { s: 1, x: 0, y: 0 };
      scaleState[1](1);
    }, [open]);

    useEffect(function () {
      return function () { listen(false); };
    }, []);

    function zoomBy(f) {
      var s = clamp(t.current.s * f, 1, maxScale);
      zoomTo(s, 0, 0, true);
    }

    function onKeyDown(e) {
      var k = e.key;
      var v = t.current;
      if (k === "Escape" && onClose.current) { e.preventDefault(); close(); return; }
      if (k === "+" || k === "=") zoomBy(1.5);
      else if (k === "-" || k === "_") zoomBy(1 / 1.5);
      else if (k === "0") { t.current = { s: 1, x: 0, y: 0 }; settle(); }
      else if (v.s > 1.01 && (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown")) {
        var b = bounds(v.s);
        var dx = k === "ArrowLeft" ? 48 : k === "ArrowRight" ? -48 : 0;
        var dy = k === "ArrowUp" ? 48 : k === "ArrowDown" ? -48 : 0;
        t.current = { s: v.s, x: clamp(v.x + dx, -b.x, b.x), y: clamp(v.y + dy, -b.y, b.y) };
        apply(true);
      } else return;
      e.preventDefault();
    }

    if (phase === "closed") return null;
    var scale = scaleState[0];
    var label = props.alt || labels.image || "Image";
    return h("div", {
      ref: rootRef,
      className: cx("pm-imgview", props.inline && "pm-imgview-inline", phase === "closing" && "pm-imgview-closing", props.className),
      role: props.inline ? "group" : "dialog",
      "aria-modal": props.inline ? undefined : "true",
      "aria-label": label,
      "data-density": "touch",
      style: props.style,
      onKeyDown: onKeyDown
    },
      h("div", { ref: backRef, className: "pm-imgview-backdrop", "aria-hidden": "true" }),
      h("div", {
        ref: stageRef,
        className: "pm-imgview-stage",
        tabIndex: 0,
        "aria-label": (labels.stage || "{name}. Plus and minus zoom, arrow keys move.").replace("{name}", label),
        onPointerDown: onPointerDown
      },
        h("img", { ref: imgRef, className: "pm-imgview-img", src: props.src, alt: props.alt || "", draggable: false, onDragStart: function (e) { e.preventDefault(); } })
      ),
      onClose.current ? h("div", { className: "pm-imgview-top" },
        h("button", {
          ref: closeRef,
          type: "button",
          className: cx("pm-imgview-btn", armedState[0] && "pm-imgview-btn-armed"),
          "aria-label": labels.close || "Close",
          onClick: close
        }, h(P.Icon, { name: "x", size: 16 }))
      ) : null,
      h("div", { className: "pm-imgview-bottom" },
        props.caption ? h("p", { className: "pm-imgview-caption" }, props.caption) : h("span", null),
        h("span", { className: "pm-imgview-zoom" },
          h("button", {
            type: "button",
            className: "pm-imgview-btn",
            "aria-label": labels.zoomOut || "Zoom out",
            "aria-disabled": scale <= 1.01 ? "true" : undefined,
            onClick: function () { zoomBy(1 / 1.5); }
          }, h(P.Icon, { name: "dash", size: 16 })),
          h("span", { className: "pm-imgview-pct", "aria-live": "polite" }, Math.round(scale * 100) + "%"),
          h("button", {
            type: "button",
            className: "pm-imgview-btn",
            "aria-label": labels.zoomIn || "Zoom in",
            "aria-disabled": scale >= maxScale - 0.01 ? "true" : undefined,
            onClick: function () { zoomBy(1.5); }
          }, h(P.Icon, { name: "plus", size: 16 }))
        )
      )
    );
  }

  // Wizard on touch: one screen per step under an app bar and a progress bar, the next button at the bottom.
  function TouchWizard(props) {
    var pages = props.pages || [];
    var n = pages.length;
    var ctrl = useControlled(props.currentIndex, props.defaultIndex || 0, props.onCurrentChanged);
    var index = clamp(ctrl[0], 0, Math.max(0, n - 1));
    var leavingState = useState(null);
    var leaving = leavingState[0];
    var prev = useRef(index);
    var viewport = useRef(null);
    var anims = useRef([]);
    var titleRef = useRef(null);
    var first = useRef(true);

    useLayout(function () {
      if (prev.current === index) return;
      var from = prev.current;
      prev.current = index;
      cancelAll(anims.current);
      leavingState[1]({ index: from, dir: index > from ? 1 : -1 });
    }, [index]);

    useLayout(function () {
      if (!leaving || !viewport.current) return;
      var vp = viewport.current;
      var incoming = vp.querySelector('[data-step="current"]');
      var outgoing = vp.querySelector('[data-step="leaving"]');
      var tm = screenTiming(vp);
      var opts = { duration: tm.duration, easing: tm.easing };
      var runs;
      if (tm.reduced) {
        runs = [play(incoming, [{ opacity: 0 }, { opacity: 1 }], opts, anims.current), play(outgoing, [{ opacity: 1 }, { opacity: 0 }], opts, anims.current)];
      } else if (leaving.dir > 0) {
        runs = [
          play(incoming, [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], opts, anims.current),
          play(outgoing, [{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-" + PARALLAX + "%)", opacity: 0.6 }], opts, anims.current)
        ];
      } else {
        runs = [
          play(incoming, [{ transform: "translateX(-" + PARALLAX + "%)", opacity: 0.6 }, { transform: "translateX(0)", opacity: 1 }], opts, anims.current),
          play(outgoing, [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], opts, anims.current)
        ];
      }
      var token = leaving;
      Promise.all(runs).then(function () {
        leavingState[1](function (cur) { return cur === token ? null : cur; });
      });
    }, [leaving]);

    useEffect(function () {
      if (leaving) return;
      if (first.current) {
        first.current = false;
        return;
      }
      cancelAll(anims.current);
      if (titleRef.current) titleRef.current.focus();
    }, [leaving]);

    useEffect(function () {
      return function () { cancelAll(anims.current); };
    }, []);

    if (props.open === false) return null;
    if (!n) return null;

    var page = pages[index];
    var last = index === n - 1;
    var complete = page.isComplete !== false;
    var countText = (props.stepLabel || "Step {position} of {count}").replace("{position}", index + 1).replace("{count}", n);

    function goTo(i) {
      if (leaving) return;
      ctrl[1](clamp(i, 0, n - 1));
    }

    function renderPage(i, role) {
      var pg = pages[i];
      var current = role === "current";
      return h("div", {
        key: i,
        className: cx("pm-twizard-page", !current && "pm-twizard-page-leaving", current && leaving && leaving.dir < 0 && "pm-twizard-page-under"),
        "data-step": role,
        "aria-hidden": current ? undefined : "true",
        inert: current ? undefined : ""
      },
        h("p", { className: "pm-twizard-count" }, (props.stepLabel || "Step {position} of {count}").replace("{position}", i + 1).replace("{count}", n)),
        h("h2", { className: "pm-twizard-title", tabIndex: -1, ref: current ? titleRef : undefined }, pg.title),
        pg.subtitle ? h("p", { className: "pm-twizard-subtitle" }, pg.subtitle) : null,
        h("div", { className: "pm-twizard-content" }, pg.content)
      );
    }

    var actions = [];
    if (props.onHelp) actions.push({ icon: "question", label: props.helpLabel || "Help", onClick: props.onHelp });
    if (props.onCancel) actions.push({ icon: "x", label: props.cancelLabel || "Cancel", onClick: props.onCancel });

    var nextButton = h(P.Button, {
      variant: "primary",
      block: true,
      disabled: !complete,
      onClick: function () {
        if (!complete) return;
        if (last) {
          if (props.onFinish) props.onFinish();
        } else {
          goTo(index + 1);
        }
      }
    }, last ? (props.finishLabel || "Finish") : (props.nextLabel || "Next"));

    var panel = h(DensityContext.Provider, { value: "touch" },
      h("div", { className: cx("pm-twizard", props.inline && "pm-twizard-inline", props.className), "data-density": "touch" },
        h(AppBar, {
          title: props.title,
          onBack: index > 0 ? function () { goTo(index - 1); } : undefined,
          backLabel: props.backLabel,
          actions: actions
        }),
        h("div", { className: "pm-twizard-progress" },
          h(P.ProgressBar, { value: ((index + 1) / n) * 100, cue: null, "aria-label": countText })),
        h("div", { ref: viewport, className: "pm-twizard-viewport" },
          leaving && leaving.dir < 0 ? renderPage(index, "current") : null,
          leaving ? renderPage(leaving.index, "leaving") : null,
          !leaving || leaving.dir > 0 ? renderPage(index, "current") : null
        ),
        props.inline ? h(KeyboardFooter, null, nextButton) : h("div", { className: "pm-kbfooter" }, nextButton)
      )
    );

    if (props.inline) return panel;
    return h(BottomSheet, {
      open: true,
      size: "full",
      dismissible: false,
      "aria-label": typeof props.title === "string" ? props.title : props["aria-label"],
      className: "pm-twizard-sheet"
    }, panel);
  }

  var Banner = adaptive(DesktopBanner, TouchBanner, "Banner");
  var Wizard = adaptive(P.Wizard, TouchWizard, "Wizard");

  window.Purrimer = Object.assign(window.Purrimer || {}, {
    Banner: Banner,
    Wizard: Wizard,
    ReorderList: ReorderList,
    Carousel: Carousel,
    ImageViewer: ImageViewer,
    Dialog: Dialog,
    MessageBox: MessageBox,
    InputDialog: InputDialog,
    ProgressDialog: ProgressDialog,
    ErrorMessage: ErrorMessage,
    DialogButtonBox: DialogButtonBox,
    Menu: Menu,
    ActionMenu: ActionMenu,
    ToolTip: ToolTip,
    AlertSheet: AlertSheet,
    ActionSheet: ActionSheet,
    InfoButton: InfoButton,
    Select: Select,
    ComboBox: ComboBox,
    FontComboBox: FontComboBox,
    DateTimeEdit: DateTimeEdit,
    SpinBox: SpinBox,
    TextField: TextField,
    Textarea: Textarea,
    WheelPicker: WheelPicker,
    KeyboardFooter: KeyboardFooter,
    Slider: Slider,
    SegmentedControl: SegmentedControl,
    Toggle: Toggle,
    Tabs: Tabs,
    MobileNavigator: MobileNavigator,
    TouchScope: TouchScope,
    useNavigator: useNavigator,
    useTouchDensity: useTouchDensity,
    MobileFrame: MobileFrame,
    MobileScreen: MobileScreen,
    AppBar: AppBar,
    BottomNav: BottomNav,
    BottomSheet: BottomSheet,
    Snackbar: Snackbar,
    ListSection: ListSection,
    ListItem: ListItem,
    FAB: FAB,
    HoldMenu: HoldMenu,
    SearchBar: SearchBar,
    ChipGroup: ChipGroup,
    Widget: Widget,
    StatWidget: StatWidget,
    ListWidget: ListWidget,
    ProgressWidget: ProgressWidget,
    ActionsWidget: ActionsWidget,
    Sparkline: Sparkline,
    useMediaQuery: useMediaQuery,
    useIsMobile: useIsMobile,
    useIsTouch: useIsTouch,
    mobile: { breakpoint: 768, touchTarget: 44 }
  });
})();
