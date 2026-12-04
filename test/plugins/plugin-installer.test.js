// Tests for plugins/plugin-installer against the mock kb.
"use strict";
var fs = require("fs");
var path = require("path");
var mock = require("../lib/mock-kb");

var ROOT = path.join(__dirname, "..", "..");
var FILE = path.join(ROOT, "plugins", "plugin-installer", "plugin-installer.js");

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

module.exports = function () {
  var s = mock.suite("plugin-installer");
  var st = mock.loadMod(FILE, "", null);
  var catalog = st.context.CATALOG;
  var self = st.manifest.version;

  s.check("asks for no permissions", JSON.stringify(st.manifest.permissions || []), "[]");

  // The built-in list must match the plugins in the repo, so a new or updated plugin can't be forgotten.
  var dirs = fs.readdirSync(path.join(ROOT, "plugins")).filter(function (d) {
    return fs.statSync(path.join(ROOT, "plugins", d)).isDirectory();
  }).sort();
  s.check("lists every plugin folder", catalog.map(function (p) { return p.file.split("/")[0]; }).sort().join(","), dirs.join(","));
  catalog.forEach(function (p) {
    var file = path.join(ROOT, "plugins", p.file);
    if (!fs.existsSync(file)) { s.check(p.name + ": file exists", p.file, "an existing file"); return; }
    var m = mock.readPlugin(file).manifest;
    s.check(p.name + ": id matches", p.id, m.id);
    s.check(p.name + ": name matches", p.name, m.name);
    s.check(p.name + ": version matches", p.version, m.version);
    s.check(p.name + ": permissions match", JSON.stringify(p.permissions), JSON.stringify(m.permissions || []));
  });

  // Version comparison, as in the app.
  var newer = st.context.newer;
  s.check("1.3 newer than 1.2", newer("1.3", "1.2"), true);
  s.check("1.10 newer than 1.9", newer("1.10", "1.9"), true);
  s.check("1.0 not newer than 1.0", newer("1.0", "1.0"), false);
  s.check("1.0.1 newer than 1.0", newer("1.0.1", "1.0"), true);

  // Only the panel: the keyboard's own 🧩 button lists it, so no extra button.
  s.check("adds no button of its own", Object.keys(st.buttons).length, 0);
  s.check("adds the Install plugins panel", st.panels.catalog.title, "Install plugins");

  // Nothing installed but the installer: everything else is offered.
  st.mods = [{ id: "plugin.installer", name: "Plugin Installer", version: self }];
  var panel = st.panels.catalog;
  var shown = cards(panel.render());
  s.check("offers the plugins you don't have", shown.length, catalog.length - 1);
  s.check("hides itself", texts(panel.render()).join("|").indexOf("Plugin Installer  " + self) < 0, true);

  // Installed ones are hidden, older ones offered as updates.
  st.mods = [
    { id: "plugin.installer", name: "Plugin Installer", version: self },
    { id: "snowy.night.christmas", name: "Snowy Night", version: catalog.filter(function (p) { return p.name === "Snowy Night"; })[0].version },
    { id: "clean.links", name: "Clean Links", version: "0.9" }
  ];
  var els = panel.render();
  var all = texts(els).join("|");
  s.check("installed plugin hidden", all.indexOf("Snowy Night") < 0, true);
  s.check("older plugin offered as an update", all.indexOf("Clean Links  1.0  (you have 0.9)") >= 0, true);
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

  // Tapping a plugin types its link, replacing what's in the box.
  var t = mock.loadMod(FILE, "https://old.example/link", null);
  t.mods = [];
  t.kb.openPanel("plugin:plugin.installer/catalog");
  var first = cards(t.panels.catalog.render())[0];
  cardButton(first).onClick();
  s.check("types the link, replacing the old one", t.text,
    "https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/" + catalog[0].file);
  s.check("closes the panel", t.panel, "keyboard");
  s.check("says to tap Download", /Tap Download/.test(t.toasts[0]), true);

  return s;
};
