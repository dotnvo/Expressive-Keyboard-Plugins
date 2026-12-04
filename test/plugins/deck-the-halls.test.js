// Tests for plugins/deck-the-halls against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "deck-the-halls", "deck-the-halls.json");

// A 400 dp keyboard: a top row of ten keys (36 wide, 4 dp gaps) starting at y 6, and Enter.
var KEYS = [];
for (var i = 0; i < 10; i++) KEYS.push({ label: "qwertyuiop"[i], type: "letter", x: 2 + i * 40, y: 6, w: 36, h: 50, cx: 20 + i * 40, cy: 31 });
KEYS.push({ label: "enter", type: "enter", x: 330, y: 200, w: 66, h: 50, cx: 363, cy: 225 });

function load(config, size) { return mock.loadMod(FILE, "", null, { config: config, keys: KEYS, size: size }); }
function ofType(st, t) { return (st.overlay || []).filter(function (e) { return e.type === t; }); }
function maxY(st) {
  var m = 0;
  (st.overlay || []).forEach(function (e) {
    var bottom = e.points ? Math.max.apply(null, e.points.map(function (p) { return p[1]; }))
      : e.type === "pixels" ? e.y + e.rows.length * e.scale
      : e.type === "circle" ? e.y + 2 * e.r : e.y + (e.h || 0);
    if (bottom > m) m = bottom;
  });
  return m;
}

module.exports = function () {
  var s = mock.suite("deck-the-halls");
  var st = load();

  s.check("asks for no permissions", JSON.stringify(st.manifest.permissions || []), "[]");
  s.check("has a skin", !!st.manifest.skin, true);

  // Decorations appear as soon as it loads.
  st.fire("frame", 33);
  s.check("draws wreaths", ofType(st, "pixels").length, 2);
  s.check("draws a wire", ofType(st, "line").length >= 1, true);
  s.check("draws bulbs", ofType(st, "circle").length > 20, true);
  s.check("stays in a band along the top (under 30 dp)", maxY(st) < 30, true);

  // Ornaments hang in the gaps between top-row keys (gaps are at x = 40, 80, 120, …).
  var orns = st.context.ornaments;
  s.check("three ornaments by default", orns.length, 3);
  s.check("ornaments hang in key gaps", orns.every(function (o) { return o.x % 40 === 0; }), true);

  // Lights change over time.
  var before = JSON.stringify(st.overlay);
  st.fire("frame", 400);
  s.check("lights twinkle", JSON.stringify(st.overlay) !== before, true);

  // Space and Enter swing the ornaments; Enter keeps working.
  var still = load({ ornament_swing: true });
  still.fire("space");
  s.check("space swings ornaments", still.context.ornaments[0].speed !== 0, true);
  still.enter();
  s.check("Enter still types a newline", still.text, "\n");
  s.check("Enter bursts confetti", still.emits.filter(function (e) { return e.name === "confetti"; }).length, 1);
  for (var f = 0; f < 150; f++) still.fire("frame", 33);
  s.check("ornaments settle down again", Math.abs(still.context.ornaments[0].angle) < 0.1, true);

  var noSwing = load({ ornament_swing: false });
  noSwing.fire("space");
  s.check("swing setting off: space does nothing", noSwing.context.ornaments[0].speed, 0);

  var quiet = load({ enter_burst: false });
  quiet.enter();
  s.check("confetti off: no burst", quiet.emits.length, 0);

  var bells = load({ jingle: true });
  bells.enter();
  bells.runTimers();
  s.check("sleigh bells play three notes", bells.tones.length, 3);

  // Settings.
  s.check("glitter follows touch", st.systems.glitter.emitOnTouch > 0, true);
  s.check("glitter off removes it", load({ glitter: false }).systems.glitter, undefined);
  s.check("five ornaments", load({ ornament_count: 5 }).context.ornaments.length, 5);
  var noWreath = load({ wreaths: false });
  noWreath.fire("frame", 33);
  s.check("wreaths off", ofType(noWreath, "pixels").length, 0);

  var steady = load({ light_style: "steady" });
  steady.fire("frame", 33);
  var a = JSON.stringify(ofType(steady, "circle").slice(0, 12));
  steady.fire("frame", 500);
  s.check("steady lights don't change", JSON.stringify(ofType(steady, "circle").slice(0, 12)), a);

  // Everything off: the overlay is cleared.
  var off = load({ lights: false, wreaths: false, ornaments: false });
  off.fire("frame", 33);
  s.check("all decorations off: nothing drawn", off.overlay, null);
  var turnOff = load();
  turnOff.fire("frame", 33);
  turnOff.kb.setConfig("lights", false); turnOff.kb.setConfig("wreaths", false); turnOff.kb.setConfig("ornaments", false);
  turnOff.fire("option", { id: "ornaments", value: false });
  s.check("switching everything off clears the overlay", turnOff.overlay, null);

  // Snow.
  s.check("snow falls by default", !!st.systems.snow, true);
  s.check("snow spawns inside the keyboard and wraps", st.systems.snow.rateY === 0 && st.systems.snow.bounds === "wrap", true);
  s.check("snow in front of the keys by default", st.systems.snow.layer, "overlay");
  s.check("snow behind the keys", load({ snow_layer: "behind" }).systems.snow.layer, "background");
  s.check("snow off", load({ snow: false }).systems.snow, undefined);
  s.check("more snow", load({ snow_amount: 8 }).systems.snow.rate > st.systems.snow.rate, true);

  // Another plugin's style applied: no decorations, unless mixing is allowed.
  var other = load();
  other.fire("frame", 33);
  other.prefs.skin_plugin = "snowy.night.christmas";
  other.fire("frame", 1000);
  s.check("another style applied: decorations go away", other.overlay, null);
  s.check("...glitter too", other.systems.glitter, undefined);
  s.check("...and snow", other.systems.snow, undefined);
  other.enter();
  s.check("...no confetti on Enter", other.emits.length, 0);
  other.prefs.skin_plugin = "deck.halls.christmas";
  other.fire("frame", 1000);
  other.fire("frame", 33);
  s.check("own style applied again: decorations come back", ofType(other, "pixels").length, 2);
  var mix = load({ only_own_style: false });
  mix.prefs.skin_plugin = "snowy.night.christmas";
  mix.fire("show");
  mix.fire("frame", 33);
  s.check("mixing allowed: decorates over another style", ofType(mix, "pixels").length, 2);

  // The keyboard can report a width of 0 right after it appears; the decorations catch up.
  var size = { width: 0, height: 0 };
  var late = load(null, size);
  late.fire("show");
  s.check("nothing laid out at width 0", late.context.bulbs.length, 0);
  size.width = 400; size.height = 260;
  late.fire("frame", 1000);
  s.check("laid out once the width is known", late.context.bulbs.length > 10, true);

  return s;
};
