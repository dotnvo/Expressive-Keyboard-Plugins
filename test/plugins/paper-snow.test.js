// Tests for plugins/paper-snow against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "paper-snow", "paper-snow.json");
var DECK = path.join(__dirname, "..", "..", "plugins", "deck-the-halls", "deck-the-halls.json");
var INSET = 2.5;

// A 411 x 270 dp keyboard laid out like the real one: kb.keys() gives each key's cell.
function layout(width) {
  var keys = [], cw = width / 10, h = 54;
  function add(label, type, x, y, w) {
    keys.push({ label: label, type: type, x: x, y: y, w: w, h: h, cx: x + w / 2, cy: y + h / 2 });
  }
  var i;
  for (i = 0; i < 10; i++) add("qwertyuiop"[i], "letter", i * cw, 0, cw);
  for (i = 0; i < 9; i++) add("asdfghjkl"[i], "letter", cw / 2 + i * cw, h, cw);
  add("shift", "shift", 0, 2 * h, cw * 1.5);
  for (i = 0; i < 7; i++) add("zxcvbnm"[i], "letter", cw * 1.5 + i * cw, 2 * h, cw);
  add("backspace", "backspace", cw * 8.5, 2 * h, cw * 1.5);
  add("symbols", "mode", 0, 3 * h, cw * 1.5);
  add(",", "letter", cw * 1.5, 3 * h, cw);
  add("space", "space", cw * 2.5, 3 * h, cw * 5);
  add(".", "letter", cw * 7.5, 3 * h, cw);
  add("enter", "enter", cw * 8.5, 3 * h, cw * 1.5);
  return keys;
}
var KEYS = layout(411);

function load(config, size, keys) {
  return mock.loadMod(FILE, "", null, { config: config, keys: keys || KEYS, size: size || { width: 411, height: 216 } });
}
// The snow caps: filled paths in the cap colors (the hills in the space bar are a filled path too).
function paths(st) {
  return (st.overlay || []).filter(function (e) {
    return e.type === "path" && e.fill && (e.color === st.context.CAP || e.color === st.context.CAP_SHADE);
  });
}
function bottom(e) {
  if (e.points) return Math.max.apply(null, e.points.map(function (p) { return p[1]; }));
  return e.type === "circle" ? e.y + 2 * e.r : e.y + (e.h || 0);
}
function key(label) { return KEYS.filter(function (k) { return k.label === label; })[0]; }
// Elements of the space-bar scene: everything that isn't a snow cap.
function scene(st) {
  var caps = paths(st).length;
  return (st.overlay || []).slice(0, (st.overlay || []).length - caps);
}
function points(e) {
  if (e.points) return e.points;
  return [[e.x, e.y], [e.x + 2 * e.r, e.y + 2 * e.r]];
}
// Run n frames of 33 ms.
function frames(st, n) { for (var i = 0; i < n; i++) st.fire("frame", 33); }
function ms(f) { var t = process.hrtime(); f(); var d = process.hrtime(t); return d[0] * 1000 + d[1] / 1e6; }

module.exports = function () {
  var s = mock.suite("paper-snow");
  var st = load();
  var skin = st.manifest.skin;

  s.check("asks for no permissions", JSON.stringify(st.manifest.permissions || []), "[]");
  s.check("uses the default engine", st.manifest.scriptEngine, undefined);
  s.check("version starts at 1.0", st.manifest.version, "1.0");

  // The static skin.
  s.check("paper grain background (pixels pattern)", skin.keyboard.background.pattern, "pixels");
  s.check("grain is near-identical charcoals",
    skin.keyboard.background.colors.every(function (c) { return /^#2[89A-C]2[6-A]2[4-8]$/.test(c); }), true);
  s.check("near-black tiles", skin.keys["*"].background, "#161514");
  s.check("thin cream border", skin.keys["*"].border + " " + skin.keys["*"].borderWidth, "#E9E3D5 1.5");
  s.check("near-square corners", skin.keys["*"].radius <= 4, true);
  s.check("no shadows or glass", skin.keys["*"].shadow === 0 && skin.keys["*"].material === "solid", true);
  s.check("bold sans labels", skin.keyboard.font + " " + skin.keys["*"].fontWeight, "sans 800");
  s.check("red Enter", skin.keys.enter.background, "#D3302A");
  s.check("tile inset matches the script", skin.keys["*"].inset, st.context.INSET);
  s.check("space label fits the 12-character limit", skin.keys.space.label.length <= 12, true);
  var skinText = JSON.stringify(skin).toUpperCase();
  s.check("no green anywhere in the skin", /#[0-9A-F]{0,2}(1D6440|4CB862|3BE36B)/.test(skinText), false);

  // Snow caps: one shaded pair per key, drawn as soon as it loads.
  s.check("a cap (shade + snow) on every key", paths(st).length, KEYS.length * 2);
  s.check("caps are closed, filled paths", paths(st).every(function (e) { return e.closed === true; }), true);
  var capsOk = true, capsUp = true;
  for (var i = 0; i < KEYS.length; i++) {
    var k = KEYS[i], shade = paths(st)[2 * i], snow = paths(st)[2 * i + 1];
    // A cap stays in the top 4 dp of the tile; labels sit in the middle.
    if (bottom(shade) > k.y + INSET + 4 || bottom(snow) > k.y + INSET + 4) capsOk = false;
    var topY = Math.min.apply(null, snow.points.map(function (p) { return p[1]; }));
    if (topY >= k.y + INSET) capsUp = false;
  }
  s.check("caps stay in the top 4 dp of each tile, clear of the labels", capsOk, true);
  s.check("caps rise above the tile edge", capsUp, true);
  s.check("caps keep their shape between redraws", (function () {
    var a = JSON.stringify(st.overlay);
    st.fire("option", { id: "snow", value: true });
    return JSON.stringify(st.overlay) === a;
  })(), true);

  var tall = load({ cap_size: 5 }), flat = load({ cap_size: 1 });
  // Measured on the second row: the top row's caps are kept below the keyboard's top edge.
  var aKey = KEYS.indexOf(key("a"));
  function capTop(x) { return Math.min.apply(null, paths(x)[2 * aKey + 1].points.map(function (p) { return p[1]; })) - key("a").y; }
  s.check("cap height setting", capTop(tall) < capTop(flat), true);
  s.check("top-row caps stay inside the keyboard", Math.min.apply(null, paths(tall)[1].points.map(function (p) { return p[1]; })) >= 0, true);
  s.check("caps off: no caps", paths(load({ caps: false, scene: false })).length, 0);

  // Layout changes (?123, rotation) redraw the caps.
  var keys = layout(411), moving = load(null, null, keys);
  keys.splice(0, 10);
  keys.forEach(function (k2) { k2.y -= 54; k2.cy -= 54; });
  moving.fire("frame", 1000);
  s.check("caps redrawn when the layout changes", paths(moving).length, keys.length * 2);
  s.check("...without a full reload of the snow", moving.systems.snow !== undefined, true);

  // Covering panels hide the caps, the keyboard brings them back.
  var pan = load();
  pan.fire("panel", "emoji");
  s.check("emoji panel open: no caps", pan.overlay, null);
  pan.fire("panel", "keyboard");
  s.check("back to the keys: caps return", paths(pan).length, KEYS.length * 2);
  pan.fire("panel", "script_input");
  s.check("a mod's input bar doesn't hide them", paths(pan).length, KEYS.length * 2);

  // The space-bar scene.
  var sp = key("space"), sc = scene(st);
  var red = sc.filter(function (e) { return e.color === "#D3302A"; });
  s.check("scene: one red sun", red.length, 1);
  s.check("scene: hatched hills and a tree", sc.filter(function (e) { return e.type === "line"; }).length > 10, true);
  var inside = sc.every(function (e) {
    return points(e).every(function (p) {
      return p[0] >= sp.x + INSET && p[0] <= sp.x + sp.w - INSET && p[1] >= sp.y + INSET && p[1] <= sp.y + sp.h - INSET;
    });
  });
  s.check("scene stays inside the space bar's tile", inside, true);
  // The label sits in the middle: the middle 40% of the bar, from its vertical centre up, stays clear.
  var clear = sc.every(function (e) {
    return points(e).every(function (p) {
      var midX = p[0] > sp.x + sp.w * 0.3 && p[0] < sp.x + sp.w * 0.7;
      return !midX || p[1] > sp.cy + 3;
    });
  });
  s.check("scene leaves the label clear", clear, true);
  s.check("scene off", scene(load({ scene: false })).length, 0);

  // The handwritten letter, under the keys. It's built one row per frame.
  var fresh = load();
  s.check("letter not built in the first call", fresh.background, null);
  var most = 0, prev = 0;
  for (var lf = 0; lf < 20 && !fresh.background; lf++) {
    fresh.fire("frame", 33);
    var b2 = fresh.context.letterBuild, now = b2 ? b2.els.reduce(function (a, e) { return a + e.points.length; }, 0) : prev;
    most = Math.max(most, now - prev); prev = now;
  }
  s.check("...built over several frames", lf > 5, true);
  s.check("...done within 20 frames", (fresh.background || []).length > 20, true);
  s.check("...under 1000 points per frame", most < 1000, true);
  var sent = fresh.background;
  fresh.fire("option", { id: "snow_amount", value: 5 });
  frames(fresh, 20);
  s.check("...and not rebuilt when another setting changes", fresh.background, sent);
  frames(st, 20);
  s.check("letter drawn under the keys", (st.background || []).length > 20, true);
  s.check("letter is barely visible", st.background.every(function (e) { return e.alpha <= 0.08 && e.color === "#EDE6D6"; }), true);
  s.check("letter off", load({ letter: false }).background, null);

  // Snow: slower and sparser than Deck the Halls.
  var deck = mock.loadMod(DECK, "", null, { keys: KEYS, size: { width: 411, height: 216 } }).systems.snow;
  function fall(sys) { return sys.gravity[1] / sys.drag; }
  var snow = st.systems.snow;
  s.check("snow falls by default", !!snow && !!st.systems.snow_big, true);
  s.check("two flake sizes", snow.size < st.systems.snow_big.size, true);
  s.check("in front of the keys by default", snow.layer, "overlay");
  s.check("spawns along the top and wraps", snow.rateY === 0 && snow.bounds === "wrap", true);
  s.check("falls at under half Deck the Halls' default speed", fall(snow) < fall(deck) / 2, true);
  s.check("at under a quarter of its density",
    snow.rate + st.systems.snow_big.rate < deck.rate / 4 && snow.max + st.systems.snow_big.max < deck.max / 2, true);
  var flurry = load({ snow_amount: 8, snow_speed: 4 });
  s.check("Flurry still falls slower than Deck the Halls' default", fall(flurry.systems.snow) < fall(deck), true);
  s.check("more snow", flurry.systems.snow.rate > snow.rate, true);
  s.check("faster snow", fall(load({ snow_speed: 9 }).systems.snow) > fall(snow), true);
  s.check("snow behind the keys", load({ snow_layer: "behind" }).systems.snow.layer, "background");
  var nosnow = load({ snow: false });
  s.check("snow off", nosnow.systems.snow === undefined && nosnow.systems.snow_big === undefined, true);

  var sway = load(), drifts = [];
  for (var f = 0; f < 300; f++) { sway.fire("frame", 33); drifts.push(sway.systems.snow.gravity[0]); }
  var lo = Math.min.apply(null, drifts), hi = Math.max.apply(null, drifts);
  s.check("snow sways both ways", lo < 0 && hi > 0, true);
  s.check("...gently (under 4 dp/s sideways)", Math.max(-lo, hi) / sway.systems.snow.drag < 4, true);

  // Enter: a small puff of snow, nothing else.
  var ent = load();
  ent.enter();
  s.check("Enter still types a newline", ent.text, "\n");
  s.check("Enter puffs snow", ent.emits.length === 1 && ent.emits[0].name === "puff", true);
  s.check("...just a few flakes", ent.emits[0].opts.count <= 10, true);
  s.check("...upwards from the Enter key", ent.emits[0].opts.angle === 270 && ent.emits[0].opts.y < key("enter").cy, true);
  s.check("no sound", ent.tones.length, 0);
  s.check("no glitter or confetti", ent.systems.glitter === undefined && ent.systems.confetti === undefined, true);
  var quiet = load({ enter_puff: false });
  quiet.enter();
  s.check("puff off: no puff", quiet.emits.length, 0);

  // Presets cover every setting they mention, and Still turns everything off.
  var ids = st.manifest.config.filter(function (c) { return c.id; }).map(function (c) { return c.id; });
  var presets = st.manifest.config.filter(function (c) { return c.type === "preset"; });
  s.check("three presets", presets.map(function (p) { return p.title.split(/[ :]/)[0]; }).join(","), "Quiet,Flurry,Still");
  s.check("presets only set real settings", presets.every(function (p) {
    return Object.keys(p.values).every(function (v) { return ids.indexOf(v) >= 0; });
  }), true);
  var defaults = {};
  st.manifest.config.forEach(function (c) { if (c.id && c.type !== "preset") defaults[c.id] = c.default; });
  s.check("Quiet is the defaults", Object.keys(presets[0].values).every(function (v) {
    return presets[0].values[v] === defaults[v];
  }), true);
  var still = load(presets[2].values);
  still.fire("frame", 1000);
  still.enter();
  s.check("Still: nothing drawn", still.overlay === null && still.background === null, true);
  s.check("Still: nothing moves", Object.keys(still.systems).length + still.emits.length, 0);

  // Another plugin's style applied: everything goes, unless mixing is allowed.
  var other = load();
  frames(other, 20);
  other.prefs.skin_plugin = "deck.halls.christmas";
  other.fire("frame", 1000);
  s.check("another style applied: caps go away", other.overlay, null);
  s.check("...the letter too", other.background, null);
  s.check("...and the snow", Object.keys(other.systems).length, 0);
  other.enter();
  s.check("...no puff on Enter", other.emits.length, 0);
  other.prefs.skin_plugin = "paper.snow.christmas";
  other.fire("frame", 1000);
  s.check("own style applied again: caps come back", paths(other).length, KEYS.length * 2);
  s.check("...and the letter, from the cache", (other.background || []).length > 20, true);
  var mix = load({ only_own_style: false });
  mix.prefs.skin_plugin = "deck.halls.christmas";
  mix.fire("show");
  s.check("mixing allowed: draws over another style", paths(mix).length, KEYS.length * 2);

  // The keyboard can report a width of 0 and no keys right after it appears.
  var size = { width: 0, height: 0 }, none = [];
  var late = load(null, size, none);
  late.fire("show");
  s.check("nothing drawn at width 0", late.overlay === null && late.background === null && !late.systems.snow, true);
  size.width = 411; size.height = 216;
  KEYS.forEach(function (k3) { none.push(k3); });
  late.fire("frame", 1000);
  frames(late, 20);
  s.check("drawn once the size is known", paths(late).length === KEYS.length * 2 && !!late.background && !!late.systems.snow, true);

  // Script cost. The phone's limit is 300 ms per call, and Rhino is much slower than Node, so
  // every call is kept small. These are Node timings, kept as a guard against regressions.
  var cost = load();
  var tLoad = ms(function () { load(); });
  var tApply = ms(function () { for (var n = 0; n < 20; n++) cost.fire("option", { id: "cap_size", value: 1 + n % 5 }); }) / 20;
  var worst = 0, built = load();
  for (var b = 0; b < 20; b++) worst = Math.max(worst, ms(function () { built.fire("frame", 33); }));
  var tFrame = ms(function () { for (var n = 0; n < 300; n++) cost.fire("frame", 33); }) / 300;
  var tCheck = ms(function () { for (var n = 0; n < 50; n++) cost.fire("frame", 1000); }) / 50;
  console.log("    Node timings: load " + tLoad.toFixed(2) + " ms, settings change " + tApply.toFixed(2) +
    " ms, worst letter-building frame " + worst.toFixed(2) + " ms, frame " + tFrame.toFixed(3) +
    " ms, once-a-second check " + tCheck.toFixed(3) + " ms; " + cost.overlay.length + " overlay elements, " +
    built.background.length + " letter strokes (" +
    built.background.reduce(function (a, e) { return a + e.points.length; }, 0) + " points)");
  // Loose, so a slow CI machine doesn't fail them.
  s.check("a settings change under 5 ms in Node", tApply < 5, true);
  s.check("each letter-building frame under 5 ms in Node", worst < 5, true);
  s.check("an ordinary frame under 0.5 ms in Node", tFrame < 0.5, true);

  return s;
};
