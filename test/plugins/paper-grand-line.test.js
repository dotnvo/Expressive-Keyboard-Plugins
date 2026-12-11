// Tests for plugins/paper-grand-line against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "paper-grand-line", "paper-grand-line.json");
var INSET = 2.5;
var INK = "#2A2826", PAPER = "#F6EFDF", RED = "#D3302A", GOLD = "#B8892E";

// A 411 x 216 dp keyboard laid out like the real one: kb.keys() gives each key's cell.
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
var SIZE = { width: 411, height: 216 };

function load(config, size, keys) {
  return mock.loadMod(FILE, "", null, { config: config, keys: keys || KEYS, size: size || SIZE });
}
function key(label) { return KEYS.filter(function (k) { return k.label === label; })[0]; }
var SP = key("space");
function inSpace(p) {
  return p[0] >= SP.x + INSET - 0.01 && p[0] <= SP.x + SP.w - INSET + 0.01 && p[1] >= SP.y + INSET - 0.01 && p[1] <= SP.y + SP.h - INSET + 0.01;
}
// Every point an element covers, roughly: path points, or the corners of a circle, ellipse or rect.
function points(e) {
  if (e.points) return e.points;
  var w = e.w || 2 * e.r, h = e.h || 2 * e.r;
  return [[e.x, e.y], [e.x + w, e.y + h]];
}
function frames(st, n, dt) { for (var i = 0; i < n; i++) st.fire("frame", dt || 33); }
function ms(f) { var t = process.hrtime(); f(); var d = process.hrtime(t); return d[0] * 1000 + d[1] / 1e6; }
// Contrast ratio between two #RRGGBB colors (WCAG).
function contrast(a, b) {
  function lum(c) {
    return [1, 3, 5].map(function (i) {
      var v = parseInt(c.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  var x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// The parts of the overlay, told apart by what they're made of.
var parts = {
  // Red-filled paths in the space bar: the sail's red stripes and the pennant.
  ship: function (st) {
    return (st.overlay || []).filter(function (e) { return e.type === "path" && e.fill && e.color === RED && e.points.every(inSpace); });
  },
  // The straw hat's brim: an ellipse in the space bar.
  hat: function (st) {
    return (st.overlay || []).filter(function (e) { return e.type === "circle" && e.w && inSpace([e.x, e.y]); });
  },
  // The rolling waves: long ink lines right across the keyboard.
  waves: function (st) {
    return (st.overlay || []).filter(function (e) { return e.type === "line" && e.points.length > 100; });
  },
  // Gulls crossing the keyboard: five-point ink "m"s outside the space bar.
  gulls: function (st) {
    return (st.overlay || []).filter(function (e) {
      return e.type === "line" && e.points.length === 5 && e.color === INK && !e.points.every(inSpace);
    });
  },
  // The flying wanted poster: a four-cornered sheet of paper.
  poster: function (st) {
    return (st.overlay || []).filter(function (e) { return e.type === "path" && e.fill && e.color === PAPER && e.points.length === 4; });
  }
};

module.exports = function () {
  var s = mock.suite("paper-grand-line");
  var st = load();
  var m = st.manifest, skin = m.skin;

  // Manifest.
  s.check("id", m.id, "paper.grandline");
  s.check("name", m.name, "Paper Grand Line");
  s.check("version", m.version, "1.0");
  s.check("icon", m.icon, "🏴‍☠️");
  s.check("asks for no permissions", JSON.stringify(m.permissions || []), "[]");
  s.check("uses the default engine", m.scriptEngine, undefined);

  // Inspired by, never copied: no names from the show anywhere in the plugin.
  var banned = /one piece|luffy|zoro|nami|sanji|usopp|chopper|robin|franky|brook|jinbe|merry|sunny|mugiwara|straw hat pirates|marine|yonko|shichibukai|devil fruit|gomu|thousand/i;
  s.check("no names from the show in the plugin", banned.test(JSON.stringify(m)), false);

  // The light parchment skin.
  s.check("parchment grain background", skin.keyboard.background.pattern + " " + skin.keyboard.background.colors[0], "pixels #EDE3CC");
  s.check("darker toward the edges (an orb in each corner)", skin.keyboard.orbs.map(function (o) { return o.x + "," + o.y; }).sort().join(" "), "0,0 0,1 1,0 1,1");
  s.check("cream tiles", skin.keys["*"].background, PAPER);
  s.check("thin ink border", skin.keys["*"].border + " " + skin.keys["*"].borderWidth, INK + " 1.5");
  s.check("3 dp corners, no shadow, solid", skin.keys["*"].radius === 3 && skin.keys["*"].shadow === 0 && skin.keys["*"].material === "solid", true);
  s.check("bold ink capitals", skin.keys["*"].text + " " + skin.keys["*"].fontWeight + " " + skin.keys["*"].textTransform, "#221F1C 800 upper");
  s.check("labels very easy to read (contrast 7:1 or more)", contrast(skin.keys["*"].text, PAPER) >= 7, true);
  s.check("function keys dimmer, still readable (4.5:1 or more)",
    contrast(skin.keys.func.text, PAPER) >= 4.5 && contrast(skin.keys.func.text, PAPER) < contrast(skin.keys["*"].text, PAPER), true);
  s.check("red Enter with a cream label", skin.keys.enter.background + " " + skin.keys.enter.text, RED + " " + PAPER);
  s.check("Enter's icon stands out (3:1 or more)", contrast(skin.keys.enter.text, RED) >= 3, true);
  s.check("no text on the space bar", skin.keys.space.label, "");
  s.check("popups, suggestions, buttons and panels: cream with ink borders",
    [skin.popup, skin.chips, skin.buttons].every(function (x) { return x.background === PAPER && x.border === INK; }) && skin.panel.border === INK, true);
  s.check("tile inset matches the script", skin.keys["*"].inset, st.context.INSET);

  // Settings and presets.
  var ids = m.config.filter(function (c) { return c.id && c.type !== "preset"; }).map(function (c) { return c.id; });
  s.check("settings", ids.join(","), "only_own_style,chart,scene,waves,wave_speed,gulls,gull_amount,treasure");
  var defaults = {};
  m.config.forEach(function (c) { if (c.id && c.type !== "preset") defaults[c.id] = c.default; });
  s.check("defaults", JSON.stringify(defaults),
    JSON.stringify({ only_own_style: true, chart: true, scene: true, waves: true, wave_speed: 3, gulls: true, gull_amount: 3, treasure: true }));
  s.check("tabs", m.config.filter(function (c) { return c.type === "tab"; }).map(function (c) { return c.title; }).join(","), "Style,Sea,Presets");
  var sliders = m.config.filter(function (c) { return c.type === "slider"; });
  s.check("sliders run 1 to 10", sliders.every(function (c) { return c.min === 1 && c.max === 10 && c.step === 1; }), true);
  var presets = m.config.filter(function (c) { return c.type === "preset"; });
  s.check("three presets", presets.map(function (p) { return p.title.split(/[(:]/)[0].trim(); }).join(","), "Calm Seas,Storm,Still");
  s.check("presets only set real settings", presets.every(function (p) {
    return Object.keys(p.values).every(function (v) { return ids.indexOf(v) >= 0; });
  }), true);
  s.check("Calm Seas is the defaults", Object.keys(presets[0].values).every(function (v) {
    return presets[0].values[v] === defaults[v];
  }), true);
  s.check("Storm: faster waves, many more gulls", presets[1].values.wave_speed > defaults.wave_speed &&
    presets[1].values.gull_amount >= defaults.gull_amount * 2, true);

  // The ship scene.
  frames(st, 3);
  s.check("ship: a striped red-and-cream sail and a red pennant", parts.ship(st).length, 3);
  s.check("...with cream stripes too", (st.overlay || []).filter(function (e) { return e.type === "path" && e.fill && e.color === PAPER && e.points.length === 5; }).length, 2);
  s.check("straw hat floating beside it", parts.hat(st).length, 2);
  s.check("hat has a red band", (st.overlay || []).some(function (e) { return e.type === "line" && e.color === RED && e.points.every(inSpace); }), true);
  s.check("a gull over the ship", (st.overlay || []).filter(function (e) { return e.type === "line" && e.points.length === 5 && e.points.every(inSpace); }).length, 1);
  var scene = (st.overlay || []).filter(function (e) { return points(e).some(inSpace) && e.points !== undefined && e.points.length < 100; });
  s.check("scene stays inside the space bar's tile", scene.every(function (e) { return points(e).every(inSpace); }), true);
  var hull0 = parts.ship(st)[0].points[0][1];
  frames(st, 48);
  s.check("the ship bobs", parts.ship(st)[0].points[0][1] !== hull0, true);
  s.check("gently (under 2 dp)", Math.abs(parts.ship(st)[0].points[0][1] - hull0) < 2, true);
  var noScene = load({ scene: false });
  frames(noScene, 3);
  s.check("ship off: no ship or hat", parts.ship(noScene).length + parts.hat(noScene).length, 0);
  var bare = load({ scene: false, waves: false, gulls: false });
  frames(bare, 3);
  s.check("ship, waves and gulls off: nothing over the keys", bare.overlay, null);

  // Layout changes (?123, rotation) move the scene with the space bar.
  var keys = layout(411), moving = load(null, null, keys);
  frames(moving, 3);
  var before = parts.ship(moving)[0].points[0][1];
  keys.forEach(function (k2) { k2.y -= 10; k2.cy -= 10; });
  moving.fire("frame", 1000);
  // Up by less than the keys moved: with the waves on, the sea stays above them.
  s.check("scene follows the layout", parts.ship(moving)[0].points[0][1] < before - 4, true);

  // Rolling waves.
  var w1 = parts.waves(st);
  s.check("two layers of rolling waves", w1.length, 2);
  s.check("...along the bottom edge", w1.every(function (e) { return e.points.every(function (p) { return p[1] > SIZE.height - 10 && p[1] <= SIZE.height; }); }), true);
  s.check("...right across the keyboard", w1.every(function (e) { return e.points[0][0] <= 0 && e.points[e.points.length - 1][0] >= SIZE.width - 3; }), true);
  s.check("the sea in the space bar stops above them", parts.ship(st).every(function (e) { return e.points.every(function (p) { return p[1] < SIZE.height - 10; }); }), true);
  var wa = JSON.stringify(w1[1].points);
  frames(st, 10);
  s.check("the waves scroll", JSON.stringify(parts.waves(st)[1].points) !== wa, true);
  function scrolled(speed) {
    var x = load({ wave_speed: speed }); frames(x, 2);
    var a = parts.waves(x)[1].points[10][1]; frames(x, 1, 200);
    return Math.abs(parts.waves(x)[1].points[10][1] - a);
  }
  s.check("faster waves move further in the same time", scrolled(9) > scrolled(1), true);
  var noWaves = load({ waves: false });
  frames(noWaves, 3);
  s.check("waves off: no waves", parts.waves(noWaves).length, 0);

  // Gulls.
  var sky = load();
  s.check("first gull waits a few seconds", sky.context.nextGull >= 7000, true);
  frames(sky, 100);
  s.check("...so none at first", parts.gulls(sky).length, 0);
  sky.context.nextGull = 0;
  frames(sky, 3);
  var g1 = parts.gulls(sky);
  s.check("a gull appears", g1.length, 1);
  s.check("...in the upper keyboard", g1[0].points[2][1] < SIZE.height * 0.45, true);
  var gx = sky.context.gulls[0].x, tip = g1[0].points[0][1] - g1[0].points[2][1];
  frames(sky, 4);
  s.check("...flying across", sky.context.gulls[0].x !== gx, true);
  s.check("...flapping", parts.gulls(sky)[0].points[0][1] - parts.gulls(sky)[0].points[2][1] !== tip, true);
  frames(sky, 400);
  s.check("...and gone once it has crossed", sky.context.gulls.length === 0 || sky.context.gulls[0].age < 13000, true);
  var paper = load();
  paper.context.spawnGull(true); frames(paper, 3);
  s.check("now and then one carries a rolled newspaper", (paper.overlay || []).filter(function (e) { return e.type === "rect"; }).length, 2);
  var plain = load();
  plain.context.spawnGull(false); frames(plain, 3);
  s.check("...usually not", (plain.overlay || []).filter(function (e) { return e.type === "rect"; }).length, 0);
  function gullsIn(amount) {
    var x = load({ gull_amount: amount }), n = 0;
    for (var f = 0; f < 3000; f++) { var before2 = x.context.gulls.length; x.fire("frame", 33); if (x.context.gulls.length > before2) n++; }
    return n;
  }
  s.check("more gulls with a higher setting", gullsIn(9) > gullsIn(1), true);
  var noGulls = load({ gulls: false });
  noGulls.context.nextGull = 0; frames(noGulls, 5);
  s.check("gulls off: none", parts.gulls(noGulls).length, 0);

  // The sea chart, under the keys.
  var chart = st.background || [];
  s.check("sea chart drawn under the keys", chart.length > 50, true);
  s.check("...faintly", chart.every(function (e) { return (e.alpha || 1) <= 0.6 + 1e-9; }), true);
  s.check("...with a dotted red route", chart.filter(function (e) { return e.type === "circle" && e.color === RED; }).length > 30, true);
  s.check("...a compass rose", chart.filter(function (e) { return e.type === "circle" && e.stroke; }).length, 2);
  s.check("...rhumb lines", chart.filter(function (e) { return e.type === "line" && e.points.length === 2 && e.width === 0.6; }).length, 16);
  s.check("...and islands", chart.filter(function (e) { return e.type === "line" && e.closed && e.points.length === 12; }).length, 10);
  s.check("chart off", load({ chart: false }).background, null);
  var again = load();
  var sent = again.background;
  again.fire("option", { id: "wave_speed", value: 5 });
  s.check("chart not redrawn when another setting changes", again.background, sent);

  // Enter: a burst of treasure, nothing else.
  var ent = load();
  ent.enter();
  var names = ent.emits.map(function (e) { return e.name; }).sort().join(",");
  s.check("Enter still types a newline", ent.text, "\n");
  s.check("Enter throws up coins and paper scraps", names, "coins,scraps");
  s.check("...just a few", ent.emits.every(function (e) { return e.opts.count <= 6; }), true);
  s.check("...up from the Enter key", ent.emits.every(function (e) { return e.opts.angle === 270 && e.opts.y < key("enter").cy; }), true);
  s.check("...and they fall back down", ent.systems.coins.gravity > 0 && ent.systems.scraps.gravity > 0, true);
  s.check("coins are gold", ent.systems.coins.colors[0], GOLD);
  frames(ent, 4);
  s.check("one scrap is a blank wanted poster", parts.poster(ent).length, 1);
  var py = parts.poster(ent)[0].points[0][1];
  frames(ent, 4);
  s.check("...that flies up first", parts.poster(ent)[0].points[0][1] < py, true);
  frames(ent, 60);
  s.check("...then is gone", parts.poster(ent).length, 0);
  s.check("no sound", ent.tones.length, 0);
  var quiet = load({ treasure: false });
  quiet.enter(); frames(quiet, 4);
  s.check("treasure off: no burst", quiet.emits.length + parts.poster(quiet).length, 0);

  // Covering panels hide the scene and gulls; the keyboard brings them back.
  var pan = load();
  pan.context.spawnGull(false);
  frames(pan, 3);
  pan.fire("panel", "emoji");
  frames(pan, 3);
  s.check("emoji panel open: nothing over the keys", pan.overlay, null);
  pan.context.nextGull = 0; frames(pan, 5);
  s.check("...and no new gulls", pan.overlay, null);
  ["clipboard", "gif", "voice", "translate", "plugins"].forEach(function (p) {
    var x = load(); frames(x, 3); x.fire("panel", p); frames(x, 3);
    s.check(p + " panel hides it too", x.overlay, null);
  });
  pan.fire("panel", "keyboard");
  frames(pan, 3);
  s.check("back to the keys: ship returns", parts.ship(pan).length, 3);
  pan.fire("panel", "script_input");
  frames(pan, 3);
  s.check("a mod's input bar doesn't hide it", parts.ship(pan).length, 3);

  // Still: the skin only.
  var still = load(presets[2].values);
  still.context.nextGull = 0; frames(still, 40);
  still.enter(); frames(still, 4);
  s.check("Still: nothing drawn", still.overlay === null && still.background === null, true);
  s.check("Still: nothing moves", Object.keys(still.systems).length + still.emits.length, 0);

  // Another plugin's style applied: everything goes, unless mixing is allowed.
  var other = load();
  frames(other, 3);
  other.prefs.skin_plugin = "paper.frontier";
  other.fire("frame", 1000);
  s.check("another style applied: scene goes away", other.overlay, null);
  s.check("...the chart too", other.background, null);
  s.check("...and the treasure", Object.keys(other.systems).length, 0);
  other.enter();
  s.check("...no burst on Enter", other.emits.length, 0);
  other.prefs.skin_plugin = "paper.grandline";
  other.fire("frame", 1000);
  frames(other, 3);
  s.check("own style applied again: everything comes back", parts.ship(other).length === 3 && !!other.background && !!other.systems.coins, true);
  var mix = load({ only_own_style: false });
  mix.prefs.skin_plugin = "paper.frontier";
  mix.fire("show");
  frames(mix, 3);
  s.check("mixing allowed: draws over another style", parts.ship(mix).length === 3 && !!mix.background, true);

  // The keyboard can report a width of 0 and no keys right after it appears.
  var size = { width: 0, height: 0 }, none = [];
  var late = load(null, size, none);
  late.fire("show");
  frames(late, 3);
  s.check("nothing drawn at width 0", late.overlay === null && late.background === null, true);
  size.width = 411; size.height = 216;
  KEYS.forEach(function (k3) { none.push(k3); });
  late.fire("frame", 1000);
  frames(late, 3);
  s.check("drawn once the size is known", parts.ship(late).length === 3 && !!late.background, true);

  // Script cost. The phone's limit is 300 ms per call, and Rhino is much slower than Node, so
  // every call is kept small. These are Node timings, kept as a loose guard against regressions.
  var cost = load();
  var tLoad = ms(function () { load(); });
  var tApply = ms(function () { for (var n = 0; n < 20; n++) cost.fire("option", { id: "wave_speed", value: 3 }); }) / 20;
  cost.context.spawnGull(true); cost.enter();
  var tFrame = ms(function () { for (var n = 0; n < 300; n++) cost.fire("frame", 33); }) / 300;
  console.log("    Node timings: load " + tLoad.toFixed(2) + " ms, settings change " + tApply.toFixed(2) +
    " ms, frame (ship, waves, a gull and a poster) " + tFrame.toFixed(3) + " ms; " +
    (cost.overlay || []).length + " overlay elements, " + chart.length + " chart elements");
  s.check("load under 10 ms in Node", tLoad < 10, true);
  s.check("a settings change under 5 ms in Node", tApply < 5, true);
  s.check("a frame under 1 ms in Node", tFrame < 1, true);

  return s;
};
