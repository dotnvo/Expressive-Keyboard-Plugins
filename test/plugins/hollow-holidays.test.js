// Tests for plugins/hollow-holidays against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "hollow-holidays", "hollow-holidays.json");

// A 400 dp keyboard: a top row of ten keys starting at y 30, backspace and Enter.
var KEYS = [];
for (var i = 0; i < 10; i++) KEYS.push({ label: "qwertyuiop"[i], type: "letter", x: 2 + i * 40, y: 30, w: 36, h: 48, cx: 20 + i * 40, cy: 54 });
KEYS.push({ label: "backspace", type: "backspace", x: 342, y: 136, w: 56, h: 48, cx: 370, cy: 160 });
KEYS.push({ label: "enter", type: "enter", x: 340, y: 190, w: 58, h: 48, cx: 369, cy: 214 });

function load(config, size) { return mock.loadMod(FILE, "", null, { config: config, keys: KEYS, size: size }); }
function sprites(st, rows) {
  return (st.overlay || []).filter(function (e) { return e.type === "pixels" && e.rows[0] === rows[0] && e.rows.length === rows.length; });
}
function frames(st, n, dt) { for (var f = 0; f < n; f++) st.fire("frame", dt || 33); }

module.exports = function () {
  var s = mock.suite("hollow-holidays");
  var st = load();
  var c = st.context;

  s.check("asks for no permissions", JSON.stringify(st.manifest.permissions || []), "[]");
  s.check("has a skin", !!st.manifest.skin, true);
  s.check("space bar shows emoji", st.manifest.skin.keys.space.label, "🎃 🦇 🎄");

  // Mister Marrow, the moon and the lights appear as soon as it loads.
  st.fire("frame", 33);
  s.check("Mister Marrow is drawn", sprites(st, c.SKULL).length, 1);
  s.check("...wearing his Santa hat", sprites(st, c.HAT).length, 1);
  s.check("the moon is drawn", (st.overlay || []).filter(function (e) { return e.type === "circle" && e.color === "#F4EBC8"; }).length, 1);
  s.check("lights hang between Marrow and the moon", c.bulbs.length > 5 && c.bulbs.every(function (b) { return b.x > c.MARROW_W && b.x < c.moonX() - c.MOON_R; }), true);
  var hatless = load({ marrow_hat: false });
  hatless.fire("frame", 33);
  s.check("hat off: no hat", sprites(hatless, c.HAT).length, 0);
  s.check("hat off: Marrow still there", sprites(hatless, c.SKULL).length, 1);

  // Marrow blinks within ten seconds and opens his eyes again.
  var blinker = load();
  var blinked = false;
  for (var f = 0; f < 300; f++) { blinker.fire("frame", 33); if (sprites(blinker, c.SKULL_BLINK).some(function (e) { return e.rows === blinker.context.SKULL_BLINK; })) blinked = true; }
  s.check("Mister Marrow blinks", blinked, true);
  blinker.context.marrow.nextBlink = 99999; frames(blinker, 10);
  s.check("...and opens his eyes again", blinker.overlay.some(function (e) { return e.rows === blinker.context.SKULL; }), true);

  // Enter: ghosts rise, Marrow bobs, and Enter still types a newline.
  var en = load();
  en.fire("frame", 33);
  en.enter();
  s.check("Enter still types a newline", en.text, "\n");
  s.check("three ghosts rise from Enter", en.context.ghosts.length, 3);
  s.check("Marrow bobs", en.context.marrow.bobSpeed > 0, true);
  var startY = en.context.ghosts[0].y;
  frames(en, 10);
  s.check("ghosts float upward", en.context.ghosts[0].y < startY, true);
  frames(en, 60);
  s.check("ghosts fade away", en.context.ghosts.length, 0);
  s.check("Marrow settles back", Math.abs(en.context.marrow.bob) < 0.5, true);
  for (var k = 0; k < 10; k++) en.enter();
  s.check("no more than nine ghosts at once", en.context.ghosts.length, 9);
  var noGhosts = load({ ghosts: false });
  noGhosts.enter();
  s.check("ghosts off: none rise", noGhosts.context.ghosts.length, 0);

  // Space bounces the pom-pom.
  var sp = load();
  sp.fire("space");
  s.check("space bounces the pom-pom", sp.context.marrow.pomSpeed !== 0, true);

  // Backspace drops the spider above the backspace key; it climbs back up when you stop.
  var bs = load();
  bs.fire("frame", 33);
  bs.fire("backspace");
  s.check("backspace drops the spider", !!bs.context.spider, true);
  s.check("...above the backspace key", bs.context.spider.x, 370);
  frames(bs, 30);
  s.check("...down to just above the key", Math.abs(bs.context.spider.y - (136 - 12)) < 3, true);
  s.check("the spider is drawn", sprites(bs, c.SPIDER).length, 1);
  frames(bs, 150);
  s.check("...and climbs back up when you stop", bs.context.spider, null);
  var noSpider = load({ spider: false });
  noSpider.fire("backspace");
  s.check("spider off: nothing drops", noSpider.context.spider, null);

  // Bats fly across every so often.
  var bt = load();
  var sawBat = false, crossed = false;
  for (f = 0; f < 900; f++) {
    bt.fire("frame", 33);
    if (bt.context.bats.length) sawBat = true;
    if (sawBat && !bt.context.bats.length) crossed = true;
  }
  s.check("a bat flies past", sawBat, true);
  s.check("...and leaves the other side", crossed, true);
  s.check("bats stay in the top band", bt.context.bats.every(function (b) { return b.y < 24; }), true);
  var noBats = load({ bats: false });
  frames(noBats, 600);
  s.check("bats off: none fly", noBats.context.bats.length, 0);

  // Snow and sparks.
  s.check("light snow by default", st.systems.snow.rate, 10);
  s.check("snow wraps", st.systems.snow.bounds, "wrap");
  s.check("snow behind the keys", load({ snow_layer: "behind" }).systems.snow.layer, "background");
  s.check("snow off", load({ snow: false }).systems.snow, undefined);
  s.check("sparks off by default", st.systems.sparks, undefined);
  s.check("sparks follow touch when on", load({ sparks: true }).systems.sparks.emitOnTouch > 0, true);

  // Chime is off by default.
  var quiet = load();
  quiet.enter(); quiet.runTimers();
  s.check("no chime by default", quiet.tones.length, 0);
  var chime = load({ chime: true });
  chime.enter(); chime.runTimers();
  s.check("chime plays three notes", chime.tones.length, 3);

  // Everything off: nothing drawn.
  var still = load({ marrow: false, bats: false, spider: false, ghosts: false, moon: false, lights: false, snow: false });
  still.fire("frame", 33); still.enter(); still.fire("backspace"); still.fire("frame", 33);
  s.check("all off: nothing drawn", still.overlay, null);

  // Another plugin's style applied: nothing moves, unless mixing is allowed.
  var other = load();
  other.fire("frame", 33);
  other.prefs.skin_plugin = "deck.halls.christmas";
  other.fire("frame", 1000);
  s.check("another style applied: decorations go away", other.overlay, null);
  s.check("...and the snow", other.systems.snow, undefined);
  other.enter(); other.fire("backspace");
  s.check("...no ghosts or spider", other.context.ghosts.length + (other.context.spider ? 1 : 0), 0);
  other.prefs.skin_plugin = "hollow.holidays";
  other.fire("frame", 1000);
  other.fire("frame", 33);
  s.check("own style applied again: Marrow comes back", sprites(other, c.SKULL).length, 1);
  var mix = load({ only_own_style: false });
  mix.prefs.skin_plugin = "deck.halls.christmas";
  mix.fire("show"); mix.fire("frame", 33);
  s.check("mixing allowed: decorates over another style", sprites(mix, c.SKULL).length, 1);

  // A width of 0 right after the keyboard appears.
  var size = { width: 0, height: 0 };
  var late = load(null, size);
  late.fire("show");
  late.fire("frame", 33);
  s.check("nothing drawn at width 0", late.overlay, null);
  size.width = 400; size.height = 250;
  late.fire("frame", 1000);
  s.check("laid out once the width is known", late.context.bulbs.length > 5, true);

  // Everything stays in a band along the top except the spider and ghosts.
  var band = load();
  band.fire("frame", 33);
  var low = (band.overlay || []).filter(function (e) {
    var bottom = e.points ? Math.max.apply(null, e.points.map(function (p) { return p[1]; }))
      : e.type === "pixels" ? e.y + e.rows.length * e.scale : e.type === "circle" ? e.y + 2 * e.r : e.y + (e.h || 0);
    return bottom > 30;
  });
  s.check("decorations stay above the top row (30 dp)", low.length, 0);

  return s;
};
