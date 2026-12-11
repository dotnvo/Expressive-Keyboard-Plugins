// Tests for plugins/plugin-installer and the catalog.json it downloads, against the mock kb.
"use strict";
var fs = require("fs");
var path = require("path");
var mock = require("../lib/mock-kb");

var ROOT = path.join(__dirname, "..", "..");
var FILE = path.join(ROOT, "plugins", "plugin-installer", "plugin-installer.js");
var CATALOG_FILE = path.join(ROOT, "catalog.json");
var RAW = "https://raw.githubusercontent.com/dotnvo/Expressive-Keyboard-Plugins/main/catalog.json";
var MIN = 60 * 1000;

// All text in a rendered panel, flattened, for simple "does it say X" checks.
function texts(els) {
  var out = [];
  (els || []).forEach(function (e) {
    if (e.text) out.push(e.text);
    if (e.children) out = out.concat(texts(e.children));
  });
  return out;
}
// The cards (boxes) in a rendered panel.
function cards(els) { return els.filter(function (e) { return e.type === "box"; }); }
function cardButton(box) { return box.children[2].children[1]; }
function button(els, re) { return els.filter(function (e) { return e.type === "button" && re.test(e.text); })[0]; }
function ok(text) { return { status: 200, ok: true, text: text, json: JSON.parse(text) }; }

module.exports = function () {
  var s = mock.suite("plugin-installer");
  var raw = fs.readFileSync(CATALOG_FILE, "utf8");
  var catalog = JSON.parse(raw).plugins;
  var st = mock.loadMod(FILE, "", null);
  var self = st.manifest.version;

  s.check("asks only for network", JSON.stringify(st.manifest.permissions || []), "[\"network\"]");
  s.check("has no built-in list", st.context.CATALOG, undefined);
  s.check("downloads from the repo's catalog.json", st.context.CATALOG_URL, RAW);

  // catalog.json must match the plugins in the repo, so a new or updated plugin can't be forgotten.
  var dirs = fs.readdirSync(path.join(ROOT, "plugins")).filter(function (d) {
    return fs.statSync(path.join(ROOT, "plugins", d)).isDirectory();
  }).sort();
  s.check("catalog.json lists every plugin folder", catalog.map(function (p) { return p.file.split("/")[0]; }).sort().join(","), dirs.join(","));
  catalog.forEach(function (p) {
    var file = path.join(ROOT, "plugins", p.file);
    if (!fs.existsSync(file)) { s.check(p.name + ": file exists", p.file, "an existing file"); return; }
    var m = mock.readPlugin(file).manifest;
    s.check(p.name + ": id matches", p.id, m.id);
    s.check(p.name + ": name matches", p.name, m.name);
    s.check(p.name + ": version matches", p.version, m.version);
    s.check(p.name + ": permissions match", JSON.stringify(p.permissions), JSON.stringify(m.permissions || []));
    s.check(p.name + ": has a description", typeof p.about === "string" && p.about.length > 0, true);
  });
  s.check("every catalog.json entry passes the installer's own checks",
    (st.context.clean(catalog) || []).length, catalog.length);

  // Version comparison, as in the app.
  var newer = st.context.newer;
  s.check("1.3 newer than 1.2", newer("1.3", "1.2"), true);
  s.check("1.10 newer than 1.9", newer("1.10", "1.9"), true);
  s.check("1.0 not newer than 1.0", newer("1.0", "1.0"), false);
  s.check("1.0.1 newer than 1.0", newer("1.0.1", "1.0"), true);

  // Only the panel: the keyboard's own 🧩 button lists it, so no extra button.
  s.check("adds no button of its own", Object.keys(st.buttons).length, 0);
  s.check("adds the Install plugins panel", st.panels.catalog.title, "Install plugins");

  // Downloading the list: only when the list is opened.
  s.check("nothing downloaded when the keyboard loads it", st.requests.length, 0);
  var panel = st.panels.catalog;
  var first = panel.render();
  s.check("opening the list downloads it", st.requests.length, 1);
  s.check("...over https from GitHub", st.requests[0].opts.url, RAW);
  s.check("...sending nothing but the request", st.requests[0].opts.body, undefined);
  s.check("says it's downloading", texts(first).join("|").indexOf("Downloading the list") >= 0, true);
  panel.render();
  s.check("no second download while one is running", st.requests.length, 1);
  st.respond(null, ok(raw));
  s.check("keeps the list for when there's no connection", JSON.parse(st.store.catalog).length, catalog.length);

  // Nothing installed but the installer: everything else is offered.
  st.mods = [{ id: "plugin.installer", name: "Plugin Installer", version: self }];
  var shown = cards(panel.render());
  s.check("offers the plugins you don't have", shown.length, catalog.length - 1);
  s.check("hides itself", texts(panel.render()).join("|").indexOf("Plugin Installer  " + self) < 0, true);
  s.check("no new download within ten minutes", st.requests.length, 0);
  st.clock += 11 * MIN;
  panel.render();
  s.check("downloads again after ten minutes", st.requests.length, 1);
  st.respond(null, ok(raw));
  button(panel.render(), /Refresh/).onClick();
  s.check("Refresh downloads it now", st.requests.length, 1);
  st.respond(null, ok(raw));

  // Installed ones are hidden, older ones offered as updates.
  var snowy = catalog.filter(function (p) { return p.name === "Snowy Night"; })[0];
  var clean = catalog.filter(function (p) { return p.name === "Clean Links"; })[0];
  st.mods = [
    { id: "plugin.installer", name: "Plugin Installer", version: self },
    { id: "snowy.night.christmas", name: "Snowy Night", version: snowy.version },
    { id: "clean.links", name: "Clean Links", version: "0.9" }
  ];
  var els = panel.render();
  var all = texts(els).join("|");
  s.check("installed plugin hidden", all.indexOf("Snowy Night") < 0, true);
  s.check("older plugin offered as an update", all.indexOf("Clean Links  " + clean.version + "  (you have 0.9)") >= 0, true);
  s.check("update button wording", cardButton(cards(els).filter(function (b) { return b.children[0].text.indexOf("Clean Links") >= 0; })[0]).text,
    "Type update link");
  s.check("toggle counts hidden plugins", all.indexOf("Show installed plugins (2)") >= 0, true);

  // Show installed.
  var toggle = els.filter(function (e) { return e.type === "toggle"; })[0];
  toggle.onChange(true);
  s.check("show installed lists everything", cards(panel.render()).length, catalog.length);
  toggle.onChange(false);

  // Everything installed.
  st.mods = catalog.map(function (p) { return { id: p.id, name: p.name, version: p.version }; });
  s.check("all installed message", texts(panel.render()).join("|").indexOf("You have every plugin") >= 0, true);

  // No connection, with a list from before: that list is shown, with a note.
  var cached = mock.loadMod(FILE, "", null, { storage: { catalog: catalog } });
  var c1 = cached.panels.catalog.render();
  s.check("last list shows straight away", cards(c1).length, catalog.length);
  cached.respond("Unable to resolve host", null);
  var c2 = texts(cached.panels.catalog.render()).join("|");
  s.check("offline: still shows the last list", cards(cached.panels.catalog.render()).length, catalog.length);
  s.check("...and says it's the last one", c2.indexOf("last one downloaded") >= 0, true);

  // No connection and no list yet: a message and Try again.
  var none = mock.loadMod(FILE, "", null);
  none.panels.catalog.render();
  none.respond(null, { status: 404, ok: false, text: "Not Found" });
  var n1 = none.panels.catalog.render();
  s.check("no list: says it couldn't download it", texts(n1).join("|").indexOf("Couldn't download the list") >= 0, true);
  button(n1, /Try again/).onClick();
  s.check("Try again downloads it", none.requests.length, 1);
  none.respond(null, ok(raw));
  s.check("...and shows the list", cards(none.panels.catalog.render()).length, catalog.length);

  // A damaged list doesn't replace a good one.
  var damaged = mock.loadMod(FILE, "", null, { storage: { catalog: catalog } });
  damaged.panels.catalog.render();
  damaged.respond(null, { status: 200, ok: true, text: "<html>oops</html>", json: null });
  s.check("not JSON: keeps the last good list", cards(damaged.panels.catalog.render()).length, catalog.length);
  s.check("...in storage too", JSON.parse(damaged.store.catalog).length, catalog.length);

  // Entries that could type a link outside the repo's plugins are dropped.
  var cleanFn = st.context.clean;
  var good = { id: "a.b", name: "A", version: "1.0", file: "a/a.js", permissions: [], about: "x" };
  function variant(change) { return Object.assign({}, good, change); }
  s.check("keeps a good entry", (cleanFn([good]) || []).length, 1);
  s.check("drops a full URL as the file", cleanFn([variant({ file: "https://evil.example/x.js" })]), null);
  s.check("drops a path that climbs out", cleanFn([variant({ file: "../../x/x.js" })]), null);
  s.check("drops a file that isn't a plugin", cleanFn([variant({ file: "a/a.apk" })]), null);
  s.check("drops a bad id", cleanFn([variant({ id: "no spaces allowed" })]), null);
  s.check("drops an entry with no version", cleanFn([variant({ version: undefined })]), null);
  s.check("keeps the good ones next to a bad one", (cleanFn([good, variant({ file: "/etc/x.js" })]) || []).length, 1);

  // Tapping a plugin types its link, replacing what's in the box.
  var t = mock.loadMod(FILE, "https://old.example/link", null, { storage: { catalog: catalog } });
  t.kb.openPanel("plugin:plugin.installer/catalog");
  var firstCard = cards(t.panels.catalog.render())[0];
  cardButton(firstCard).onClick();
  s.check("types the link, replacing the old one", t.text,
    "https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/" + catalog[0].file);
  s.check("closes the panel", t.panel, "keyboard");
  s.check("says to tap Download", /Tap Download/.test(t.toasts[0]), true);

  return s;
};
