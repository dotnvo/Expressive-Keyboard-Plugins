// A fake Expressive Keyboard `kb` object, for testing mods in Node.
// It models one text field holding `text` with a cursor at `cur`.
// Only the calls used by the mods in this repo are implemented: add more as needed.
"use strict";
var fs = require("fs"), vm = require("vm");

// Pull the JSON manifest out of a mod's /* @plugin { ... } */ comment.
function readManifest(src) {
  var m = src.match(/\/\*\s*@plugin([\s\S]*?)\*\//);
  if (!m) throw new Error("no /* @plugin ... */ manifest comment found");
  return JSON.parse(m[1]);
}

// Read a plugin file: a .js mod (manifest in its comment) or a .json plugin
// (script, if any, in its "script" field as a string or an array of lines).
function readPlugin(file) {
  var src = fs.readFileSync(file, "utf8");
  if (/\.json$/.test(file)) {
    var m = JSON.parse(src);
    var code = Array.isArray(m.script) ? m.script.join("\n") : (m.script || "");
    return { manifest: m, code: code };
  }
  return { manifest: readManifest(src), code: src };
}

// Load a mod file into a fresh sandbox with a fake kb.
//   text, cur  – field contents and cursor position (cur null/undefined = end of text)
//   opts.config – overrides for the mod's config values (defaults come from the manifest)
//   opts.field  – overrides for kb.field() (multiLine, password, package)
function loadMod(file, text, cur, opts) {
  opts = opts || {};
  var plugin = readPlugin(file), src = plugin.code, manifest = plugin.manifest;
  var conf = {};
  (manifest.config || []).forEach(function (c) { if (c.id) conf[c.id] = c.default; });
  Object.assign(conf, opts.config || {});
  var field = Object.assign({ multiLine: true, password: false, package: "md.obsidian" }, opts.field || {});

  var st = { text: text || "", handlers: {}, buttons: {}, toasts: [], log: [], manifest: manifest,
    // Drawing, effects and sound are recorded so tests can inspect them.
    systems: {}, emits: [], overlay: null, background: null, tones: [], timers: [] };
  st.cur = (cur === null || cur === undefined) ? st.text.length : cur;
  var size = opts.size || { width: 400, height: 260 };
  var keys = opts.keys || [{ label: "enter", type: "enter", x: 330, y: 200, w: 66, h: 50, cx: 363, cy: 225 }];
  st.kb = {
    apiVersion: 4,
    config: function (id) {
      if (id === undefined) return Object.assign({}, conf);
      return conf[id];
    },
    setConfig: function (id, v) { conf[id] = v; },
    keyboardSize: function () { return size; },
    keys: function () { return keys; },
    keyRect: function (label) {
      for (var i = 0; i < keys.length; i++) if (keys[i].label === label) return keys[i];
      return null;
    },
    overlay: function (els) { st.overlay = els; },
    clearOverlay: function () { st.overlay = null; },
    // The layer under the keys.
    background: function (els) { st.background = els; },
    clearBackground: function () { st.background = null; },
    particles: {
      set: function (name, s) { st.systems[name] = s; },
      emit: function (name, e) {
        if (!st.systems[name]) throw new Error("emit into unknown particle system " + name);
        st.emits.push({ name: name, opts: e });
      },
      remove: function (name) { delete st.systems[name]; },
      clear: function () {},
      count: function () { return 0; }
    },
    tone: function (hz, ms, o) { st.tones.push(hz); },
    setSkin: function () {},
    field: function () { return field; },
    selectedText: function () { return ""; },
    textBefore: function (n) { return st.text.slice(Math.max(0, st.cur - n), st.cur); },
    textAfter: function (n) { return st.text.slice(st.cur, st.cur + n); },
    finishComposing: function () {},
    commit: function (s) { st.text = st.text.slice(0, st.cur) + s + st.text.slice(st.cur); st.cur += s.length; },
    deleteBefore: function (n) { st.text = st.text.slice(0, st.cur - n) + st.text.slice(st.cur); st.cur -= n; },
    setSelection: function (a) { st.cur = a; },
    cursor: function () { return { start: st.cur, end: st.cur }; },
    on: function (e, f) { st.handlers[e] = f; },
    addButton: function (b) { st.buttons[b.id] = b; },
    removeButton: function (id) { delete st.buttons[id]; },
    toast: function (s) { st.toasts.push(s); },
    // Panels: st.panels[id].render() gives the elements; st.panel is the open panel ("keyboard" when closed).
    addPanel: function (p) { st.panels[p.id] = p; },
    openPanel: function (id) { st.panel = id || "keyboard"; },
    closePanel: function () { st.panel = "keyboard"; },
    refresh: function () {},
    // The plugin's input box: st.prompts holds the open ones; st.answerPrompt(text) submits the last (null closes it).
    prompt: function (o, cb) { st.prompts.push({ opts: o || {}, cb: cb }); },
    replaceAll: function (s) { st.text = s; st.cur = s.length; },
    // Keyboard settings; st.prefs.skin_plugin is the applied style (this plugin's own, if it has one).
    settings: { get: function (k) { return st.prefs[k]; }, set: function (k, v) { st.prefs[k] = v; return true; } },
    // Enabled mods with a script; tests set st.mods.
    mods: function () { return st.mods; },
    // Suggestion bar: st.suggestions is what's shown; st.pickSuggestion(i) taps one.
    setSuggestions: function (words, onPick) { st.suggestions = words || []; st.onPick = onPick || null; },
    // Like the real keyboard, writing the clipboard fires the "clipboard" event again.
    copy: function (s) {
      st.clipboard = s;
      st.copies.push(s);
      if (st.handlers.clipboard) st.handlers.clipboard(s);
    },
    // Network: requests wait in st.requests until the test answers one with st.respond(err, res).
    http: function (o, cb) { st.requests.push({ opts: o, cb: cb }); },
    // The mod's storage, as JSON like the real one; opts.storage preloads it.
    storage: {
      get: function (k, def) { return k in st.store ? JSON.parse(st.store[k]) : (def === undefined ? null : def); },
      set: function (k, v) { st.store[k] = JSON.stringify(v); },
      remove: function (k) { delete st.store[k]; },
      keys: function () { return Object.keys(st.store); },
      clear: function () { st.store = {}; }
    },
    // st.clock is the time in ms; tests move it forward.
    util: { now: function () { return st.clock; } }
  };
  st.panels = {}; st.panel = "keyboard"; st.mods = []; st.prompts = [];
  st.requests = []; st.store = {};
  Object.keys(opts.storage || {}).forEach(function (k) { st.store[k] = JSON.stringify(opts.storage[k]); });
  // Answers the oldest waiting request.
  st.respond = function (err, res) { var r = st.requests.shift(); if (r) r.cb(err, res); };
  st.answerPrompt = function (text) { var p = st.prompts.pop(); if (p && p.cb) p.cb(text); };
  st.prefs = { skin_plugin: manifest.skin ? manifest.id : "" };
  st.suggestions = []; st.onPick = null; st.clipboard = null; st.copies = []; st.clock = 1000000;
  st.pickSuggestion = function (i) {
    var w = st.suggestions[i || 0];
    if (st.onPick) st.onPick(w, i || 0); else st.kb.commit(w);
  };
  var fakeConsole = { log: function () { st.log.push([].slice.call(arguments).join(" ")); } };
  // Timers don't run on their own: call st.runTimers() to fire the pending ones.
  var fakeSetTimeout = function (f) { st.timers.push(f); return st.timers.length; };
  st.runTimers = function () { var t = st.timers; st.timers = []; t.forEach(function (f) { f(); }); };
  // st.context gives tests access to the plugin's own functions and variables.
  st.context = { kb: st.kb, console: fakeConsole, setTimeout: fakeSetTimeout, clearTimeout: function () {} };
  vm.runInNewContext(src, st.context, { filename: file });

  // Fire an event the way the keyboard would; returns the handler's result.
  st.fire = function (event, arg) { return st.handlers[event] ? st.handlers[event](arg) : undefined; };
  // Press Enter: if the mod doesn't cancel it, the keyboard types a newline.
  st.enter = function () { if (st.fire("enter") !== false) st.kb.commit("\n"); };
  // Field contents with "|" marking the cursor.
  st.show = function () { return st.text.slice(0, st.cur) + "|" + st.text.slice(st.cur); };
  return st;
}

// Tiny test helper: suite.check(name, got, expected)
function suite(title) {
  var s = { title: title, passed: 0, failed: 0 };
  s.check = function (name, got, exp) {
    if (got === exp) { s.passed++; console.log("  PASS " + name); }
    else {
      s.failed++;
      console.log("  FAIL " + name + "\n     got " + JSON.stringify(got) + "\n     exp " + JSON.stringify(exp));
    }
  };
  console.log(title);
  return s;
}

module.exports = { readManifest: readManifest, readPlugin: readPlugin, loadMod: loadMod, suite: suite };
