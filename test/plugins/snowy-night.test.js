// Tests for plugins/snowy-night against the mock kb. These check the logic only:
// how the snow, sparkles and sleigh actually look can only be judged on a phone.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "snowy-night", "snowy-night.json");

module.exports = function () {
  var s = mock.suite("snowy-night");
  function load(config) { return mock.loadMod(FILE, "", null, { config: config }); }
  // Run `ms` of frames at ~30 fps.
  function frames(st, ms) { for (var t = 0; t < ms; t += 33) st.fire("frame", 33); }

  var st = load();
  var m = st.manifest;
  s.check("asks for no permissions", JSON.stringify(m.permissions || []), "[]");
  s.check("has a skin", typeof m.skin, "object");
  s.check("defaults: snow, sparkles, burst systems", Object.keys(st.systems).sort().join(","), "burst,snow,sparkle");
  var snow = st.systems.snow;
  s.check("snow is in front of the keys by default", snow.layer, "overlay");
  s.check("snow spans keyboard width", snow.rateW, 400);
  s.check("snow amount sets max", snow.max, 320);
  // The keyboard kills particles outside its area (y < 0 with bounds "kill"), so the
  // spawn strip must be inside it. v1.0 spawned at y -6 and no snow ever appeared.
  s.check("snow spawns inside the keyboard", snow.rateY >= 0 && snow.rateY + snow.rateH <= 260, true);
  s.check("snow wraps instead of dying at the edges", snow.bounds, "wrap");
  s.check("snow falls past keys by default", snow.collideKeys, false);
  var behind = load({ snow_layer: "behind" });
  s.check("snow can go behind the keys", behind.systems.snow.layer, "background");

  // Every config id the script reads must exist in the manifest.
  var ids = {};
  m.config.forEach(function (c) { if (c.id) ids[c.id] = true; });
  var used = (Array.isArray(m.script) ? m.script.join("\n") : m.script).match(/cfg\('([a-z_]+)'\)/g) || [];
  var missing = used.map(function (u) { return u.slice(5, -2); }).filter(function (id) { return !ids[id]; });
  s.check("script only reads settings that exist", missing.join(","), "");

  // Pixel-art rows must all be the same width.
  var rows = new Function("var kb={on:function(){},config:function(){},keyboardSize:function(){return{width:0}}," +
    "particles:{set:function(){},remove:function(){}},clearOverlay:function(){}};" +
    m.script.join("\n") + "; return SLEIGH;")();
  s.check("sleigh rows are even", rows.every(function (r) { return r.length === rows[0].length; }), true);

  // Right after the keyboard appears it can report width 0. v1.2 then removed the snow and
  // never set it up again until the keyboard was reopened.
  var kbSize = { width: 0, height: 0 };
  var late = mock.loadMod(FILE, "", null, { size: kbSize });
  late.fire("show");
  s.check("no snow while the keyboard has no size", "snow" in late.systems, false);
  kbSize.width = 400; kbSize.height = 260;            // the keyboard finishes laying out
  frames(late, 1100);
  s.check("snow starts once the keyboard has a size", !!late.systems.snow && late.systems.snow.rateW, 400);
  kbSize.width = 800;                                 // rotated to landscape
  frames(late, 1100);
  s.check("snow follows a width change", late.systems.snow && late.systems.snow.rateW, 800);

  // Turning effects off.
  var off = load({ snow: false, sparkles: false });
  s.check("snow off removes snow", "snow" in off.systems, false);
  s.check("sparkles off removes sparkles", "sparkle" in off.systems, false);
  var live = load();
  live.kb.setConfig("snow", false);
  live.fire("option", { id: "snow", value: false });
  s.check("turning snow off live removes it", "snow" in live.systems, false);

  // Enter: burst from the Enter key, never cancels Enter.
  var e = load();
  var ret = e.fire("enter");
  s.check("Enter is not cancelled", ret, undefined);
  s.check("Enter bursts from Enter key", e.emits.length === 1 && e.emits[0].name === "burst" && e.emits[0].opts.x === 330, true);
  s.check("no jingle by default", e.tones.length + e.timers.length, 0);
  var j = load({ jingle: true, enter_burst: false });
  j.fire("enter");
  j.runTimers();
  s.check("jingle plays two notes", j.tones.length, 2);
  s.check("burst off emits nothing", j.emits.length, 0);

  // Sleigh: first flight ~15 s after loading, crosses in ~5 s, then clears.
  var sl = load();
  frames(sl, 14000);
  s.check("no sleigh before 15 s", sl.overlay, null);
  frames(sl, 1500);
  s.check("sleigh appears", !!(sl.overlay && sl.overlay[0].type === "pixels"), true);
  frames(sl, 5500);
  s.check("sleigh clears after crossing", sl.overlay, null);
  var none = load({ sleigh: false });
  frames(none, 20000);
  s.check("sleigh off never flies", none.overlay, null);
  // "Send the sleigh" is pressed in settings while the keyboard is closed (no frames),
  // so it schedules a flight for 1.5 s after the keyboard is back on screen.
  var now = load();
  now.fire("option", { id: "sleigh_now" });
  s.check("Send the sleigh waits for the keyboard", now.overlay, null);
  frames(now, 1000);
  s.check("...not yet after 1 s of keyboard time", now.overlay, null);
  frames(now, 700);
  s.check("...flies after 1.5 s of keyboard time", !!now.overlay, true);
  now.fire("hide");
  s.check("hiding the keyboard clears the sleigh", now.overlay, null);

  // Another plugin's style applied: no snow or sleigh, unless mixing is allowed.
  var other = load();
  other.prefs.skin_plugin = "deck.halls.christmas";
  other.fire("frame", 1000);
  s.check("another style applied: snow stops", other.systems.snow, undefined);
  other.enter();
  s.check("...no burst on Enter", other.emits.length, 0);
  for (var k = 0; k < 40; k++) other.fire("frame", 1000);
  s.check("...no sleigh", other.overlay, null);
  other.prefs.skin_plugin = "snowy.night.christmas";
  other.fire("frame", 1000);
  s.check("own style applied again: snow comes back", !!other.systems.snow, true);
  var mix = load({ only_own_style: false });
  mix.prefs.skin_plugin = "deck.halls.christmas";
  mix.fire("show");
  s.check("mixing allowed: snows over another style", !!mix.systems.snow, true);

  return s;
};
