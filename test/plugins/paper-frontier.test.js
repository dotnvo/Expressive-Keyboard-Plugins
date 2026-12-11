// Tests for plugins/paper-frontier against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "paper-frontier", "paper-frontier.json");
var PAPER_SNOW = path.join(__dirname, "..", "..", "plugins", "paper-snow", "paper-snow.json");
var INSET = 2.5;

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
// Every point an element covers, roughly: path points, or the corners of a circle or ellipse.
function points(e) {
  if (e.points) return e.points;
  var w = e.w || 2 * e.r, h = e.h || 2 * e.r;
  if (e.rotation) {   // the bounding box of a rotated ellipse
    var t = e.rotation * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t), cx = e.x + w / 2, cy = e.y + h / 2;
    var hw = Math.sqrt(w * w / 4 * c * c + h * h / 4 * sn * sn), hh = Math.sqrt(w * w / 4 * sn * sn + h * h / 4 * c * c);
    return [[cx - hw, cy - hh], [cx + hw, cy + hh]];
  }
  return [[e.x, e.y], [e.x + w, e.y + h]];
}
function frames(st, n, dt) { for (var i = 0; i < n; i++) st.fire("frame", dt || 33); }
function drift(sys) { return -sys.gravity[0] / sys.drag; }
function ms(f) { var t = process.hrtime(); f(); var d = process.hrtime(t); return d[0] * 1000 + d[1] / 1e6; }
// Starts a shooting star on the next frame.
function meteorNow(st) { st.context.nextMeteor = 0; st.fire("frame", 33); }
function meteorLine(st) {
  return (st.overlay || []).filter(function (e) { return e.type === "line" && e.width === 1.1; })[0];
}

module.exports = function () {
  var s = mock.suite("paper-frontier");
  var st = load();
  var skin = st.manifest.skin;

  s.check("asks for no permissions", JSON.stringify(st.manifest.permissions || []), "[]");
  s.check("uses the default engine", st.manifest.scriptEngine, undefined);

  // The static skin: the same paper look as Paper Snow.
  s.check("same skin as Paper Snow", JSON.stringify(skin), JSON.stringify(mock.readPlugin(PAPER_SNOW).manifest.skin));
  s.check("no text on the space bar", skin.keys.space.label, "");
  s.check("red Enter", skin.keys.enter.background, "#D3302A");
  s.check("tile inset matches the script", skin.keys["*"].inset, st.context.INSET);
  s.check("nothing Christmassy left in the settings", /snow|christmas|santa/i.test(JSON.stringify(st.manifest.config)), false);

  // The space-bar scene.
  var sp = key("space"), sc = st.overlay || [];
  var red = sc.filter(function (e) { return e.color === "#D3302A"; });
  s.check("scene: a red planet and the rocket's red window", red.length, 2);
  s.check("...the planet is the big one", red[0].r > red[1].r * 4, true);
  s.check("scene: the planet has a tilted ring", sc.filter(function (e) { return e.w && e.stroke && e.rotation; }).length, 1);
  s.check("scene: two craters", sc.filter(function (e) { return e.w && e.stroke && !e.rotation; }).length, 2);
  s.check("scene: hatched moon", sc.filter(function (e) { return e.type === "line" && e.points.length === 2 && e.points[0][1] === e.points[1][1]; }).length > 6, true);
  var inside = sc.every(function (e) {
    return points(e).every(function (p) {
      return p[0] >= sp.x + INSET - 0.01 && p[0] <= sp.x + sp.w - INSET + 0.01 && p[1] >= sp.y + INSET - 0.01 && p[1] <= sp.y + sp.h - INSET + 0.01;
    });
  });
  s.check("scene stays inside the space bar's tile", inside, true);
  var planet = red[0];
  s.check("the planet doesn't poke out below the moon", planet.y + 2 * planet.r <= sp.y + sp.h - INSET - 1.5 + 0.01, true);
  s.check("scene off: nothing on the keys", load({ scene: false, shooting: false }).overlay, null);
  s.check("scene stays put between frames", (function () {
    var a = JSON.stringify(st.overlay); frames(st, 30); return JSON.stringify(st.overlay) === a;
  })(), true);

  // Layout changes (?123, rotation) move the scene with the space bar.
  var keys = layout(411), moving = load(null, null, keys);
  var before = JSON.stringify(moving.overlay);
  keys.forEach(function (k2) { k2.y -= 10; k2.cy -= 10; });
  moving.fire("frame", 1000);
  s.check("scene redrawn when the layout changes", JSON.stringify(moving.overlay) !== before, true);

  // Covering panels hide it, the keyboard brings it back.
  var pan = load();
  pan.fire("panel", "emoji");
  s.check("emoji panel open: no scene", pan.overlay, null);
  pan.fire("panel", "keyboard");
  s.check("back to the keys: scene returns", (pan.overlay || []).length, sc.length);

  // The star chart, under the keys.
  var chart = st.background || [];
  s.check("star chart drawn under the keys", chart.length > 50, true);
  s.check("...faintly", chart.every(function (e) { return e.alpha <= 0.35 && e.color === "#EDE6D6"; }), true);
  s.check("...with constellation lines", chart.filter(function (e) { return e.type === "line"; }).length >= 3, true);
  s.check("chart off", load({ chart: false }).background, null);
  var again = load();
  var sent = again.background;
  again.fire("option", { id: "star_amount", value: 5 });
  s.check("chart not redrawn when another setting changes", again.background, sent);

  // Stars: drift left, two sizes, the field filled from the start.
  var small = st.systems.stars, big = st.systems.stars_big;
  s.check("stars by default", !!small && !!big, true);
  s.check("two star sizes", small.size < big.size, true);
  s.check("they drift left", small.gravity[0] < 0 && small.gravity[1] === 0, true);
  s.check("big ones drift faster, as if nearer", drift(big) > drift(small), true);
  s.check("slowly by default (under 8 dp/s)", drift(small) < 8, true);
  s.check("new ones come in at the right edge", small.rateX >= SIZE.width - 4 && small.rateH === SIZE.height, true);
  s.check("wrap round instead of dying", small.bounds === "wrap" && small.life === 0, true);
  s.check("a few red ones among the big stars", big.colors.some(function (c) { return /D3302A$/.test(c); }), true);
  s.check("no red among the small ones", small.colors.some(function (c) { return /D3302A$/.test(c); }), false);
  var fill = st.emits.filter(function (e) { return e.name === "stars"; })[0];
  s.check("the field starts full", !!fill && fill.opts.count === small.max && fill.opts.w === SIZE.width && fill.opts.h === SIZE.height, true);
  s.check("in front of the keys by default", small.layer, "overlay");
  s.check("behind the keys", load({ star_layer: "behind" }).systems.stars.layer, "background");
  s.check("more stars", load({ star_amount: 8 }).systems.stars.max > small.max, true);
  s.check("faster stars", drift(load({ star_speed: 9 }).systems.stars) > drift(small), true);
  var nostars = load({ stars: false });
  s.check("stars off", nostars.systems.stars === undefined && nostars.systems.stars_big === undefined, true);
  var refill = load();
  var n0 = refill.emits.length;
  refill.kb.setConfig("star_speed", 6); refill.fire("option", { id: "star_speed", value: 6 });
  s.check("changing the speed doesn't refill the field", refill.emits.length, n0);
  refill.kb.setConfig("star_amount", 6); refill.fire("option", { id: "star_amount", value: 6 });
  s.check("changing the amount does", refill.emits.length, n0 + 2);

  // Shooting stars.
  var sky = load();
  s.check("first shooting star waits at least 15 s", sky.context.nextMeteor >= 15000, true);
  frames(sky, 100);
  s.check("...so none in the first few seconds", meteorLine(sky), undefined);
  meteorNow(sky);
  frames(sky, 3);
  var m1 = meteorLine(sky);
  s.check("a shooting star appears", !!m1, true);
  frames(sky, 3);
  var m2 = meteorLine(sky);
  s.check("...and moves down and to the left", m2.points[1][0] < m1.points[1][0] && m2.points[1][1] > m1.points[1][1], true);
  s.check("...drawn over the scene, which stays", (sky.overlay || []).length, sc.length + 2);
  frames(sky, 30);
  s.check("...and is gone within a second", meteorLine(sky), undefined);
  s.check("...with the next one 15 to 40 s away", sky.context.nextMeteor - sky.context.clock >= 15000 - 1 && sky.context.nextMeteor - sky.context.clock <= 40000, true);
  var noMeteor = load({ shooting: false });
  meteorNow(noMeteor); frames(noMeteor, 5);
  s.check("shooting stars off", meteorLine(noMeteor), undefined);
  var covered = load();
  covered.fire("panel", "emoji");
  meteorNow(covered); frames(covered, 3);
  s.check("no shooting stars over the emoji panel", covered.overlay, null);

  // Enter: a few launch sparks, nothing else.
  var ent = load();
  ent.enter();
  var launches = ent.emits.filter(function (e) { return e.name === "launch"; });
  s.check("Enter still types a newline", ent.text, "\n");
  s.check("Enter sends up launch sparks", launches.length, 1);
  s.check("...just a few", launches[0].opts.count <= 10, true);
  s.check("...straight up from the Enter key", launches[0].opts.angle === 270 && launches[0].opts.spread <= 30 && launches[0].opts.y < key("enter").cy, true);
  s.check("no sound", ent.tones.length, 0);
  var quiet = load({ launch: false });
  quiet.enter();
  s.check("sparks off: no sparks", quiet.emits.filter(function (e) { return e.name === "launch"; }).length, 0);

  // Presets cover every setting they mention, and Still turns everything off.
  var ids = st.manifest.config.filter(function (c) { return c.id; }).map(function (c) { return c.id; });
  var presets = st.manifest.config.filter(function (c) { return c.type === "preset"; });
  s.check("three presets", presets.map(function (p) { return p.title.split(/[ :]/)[0]; }).join(","), "Quiet,Warp,Still");
  s.check("presets only set real settings", presets.every(function (p) {
    return Object.keys(p.values).every(function (v) { return ids.indexOf(v) >= 0; });
  }), true);
  var defaults = {};
  st.manifest.config.forEach(function (c) { if (c.id && c.type !== "preset") defaults[c.id] = c.default; });
  s.check("Quiet is the defaults", Object.keys(presets[0].values).every(function (v) {
    return presets[0].values[v] === defaults[v];
  }), true);
  var still = load(presets[2].values);
  meteorNow(still); frames(still, 40);
  still.enter();
  s.check("Still: nothing drawn", still.overlay === null && still.background === null, true);
  s.check("Still: nothing moves", Object.keys(still.systems).length + still.emits.length, 0);

  // Another plugin's style applied: everything goes, unless mixing is allowed.
  var other = load();
  other.prefs.skin_plugin = "paper.snow.christmas";
  other.fire("frame", 1000);
  s.check("another style applied: scene goes away", other.overlay, null);
  s.check("...the chart too", other.background, null);
  s.check("...and the stars", Object.keys(other.systems).length, 0);
  other.enter();
  s.check("...no sparks on Enter", other.emits.filter(function (e) { return e.name === "launch"; }).length, 0);
  other.prefs.skin_plugin = "paper.frontier";
  other.fire("frame", 1000);
  s.check("own style applied again: everything comes back", !!other.overlay && !!other.background && !!other.systems.stars, true);
  var mix = load({ only_own_style: false });
  mix.prefs.skin_plugin = "paper.snow.christmas";
  mix.fire("show");
  s.check("mixing allowed: draws over another style", !!mix.overlay && !!mix.systems.stars, true);

  // The keyboard can report a width of 0 and no keys right after it appears.
  var size = { width: 0, height: 0 }, none = [];
  var late = load(null, size, none);
  late.fire("show");
  s.check("nothing drawn at width 0", late.overlay === null && late.background === null && !late.systems.stars, true);
  size.width = 411; size.height = 216;
  KEYS.forEach(function (k3) { none.push(k3); });
  late.fire("frame", 1000);
  s.check("drawn once the size is known", !!late.overlay && !!late.background && !!late.systems.stars, true);

  // Script cost. The phone's limit is 300 ms per call, and Rhino is much slower than Node, so
  // every call is kept small. These are Node timings, kept as a loose guard against regressions.
  var cost = load();
  var tLoad = ms(function () { load(); });
  var tApply = ms(function () { for (var n = 0; n < 20; n++) cost.fire("option", { id: "star_speed", value: 3 }); }) / 20;
  var tFrame = ms(function () { for (var n = 0; n < 300; n++) cost.fire("frame", 33); }) / 300;
  meteorNow(cost);
  var tMeteor = ms(function () { for (var n = 0; n < 20; n++) cost.fire("frame", 33); }) / 20;
  console.log("    Node timings: load " + tLoad.toFixed(2) + " ms, settings change " + tApply.toFixed(2) +
    " ms, frame " + tFrame.toFixed(3) + " ms, shooting-star frame " + tMeteor.toFixed(3) + " ms; " +
    sc.length + " scene elements, " + chart.length + " chart elements");
  s.check("load under 10 ms in Node", tLoad < 10, true);
  s.check("a settings change under 5 ms in Node", tApply < 5, true);
  s.check("an ordinary frame under 0.5 ms in Node", tFrame < 0.5, true);
  s.check("a shooting-star frame under 1 ms in Node", tMeteor < 1, true);

  return s;
};
