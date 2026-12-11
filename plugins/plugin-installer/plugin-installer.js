/* @plugin
{
  "id": "plugin.installer",
  "name": "Plugin Installer",
  "version": "2.0",
  "description": "Lists the plugins in the Expressive Keyboard Plugins collection that you don't have yet. Open Import by link, tap 🧩 on the keyboard, then Install plugins, and tap a plugin: its link is typed into the box for you. Uses the network permission only to download the list from GitHub when you open it.",
  "icon": "🧩",
  "permissions": ["network"]
}
*/

// Plain ES5 for the default Rhino engine.
//
// Plugins can't install plugins, so this types the plugin's link into the Import by link box,
// where the user taps Download. The list itself is catalog.json in the repo, downloaded when the
// list is opened, so adding or updating a plugin never needs a new version of this one. The last
// list downloaded is kept, for when there's no connection. test/plugins/plugin-installer.test.js
// checks that catalog.json matches the plugins in the repo.

var REPO = "https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/";
var CATALOG_URL = "https://raw.githubusercontent.com/dotnvo/Expressive-Keyboard-Plugins/main/catalog.json";
var REFRESH_MS = 10 * 60 * 1000;   // download the list again at most this often, unless asked
var PANEL = "catalog";

var ID_RE = /^[A-Za-z0-9._-]{2,64}$/;
// Only a file in the repo's plugins folder, so the list can't make it type any other link.
var FILE_RE = /^[a-z0-9-]+\/[a-z0-9._-]+\.(js|json|zip)$/;

var catalog = clean(kb.storage.get("catalog", null));   // the last good list, or null
var fetchedAt = 0;          // when the last download finished (0 = not this session)
var loading = false;
var failed = false;         // the last download didn't give a usable list
var showAll = false;

function str(v, max) { return typeof v === "string" && v.length > 0 && v.length <= max; }

// Keeps only well-formed entries; returns null if none are left.
function clean(list) {
  if (!list || typeof list.length !== "number") return null;
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    if (!p || !str(p.id, 64) || !ID_RE.test(p.id) || !str(p.name, 60) || !str(p.version, 20)) continue;
    if (!str(p.file, 120) || !FILE_RE.test(p.file) || p.file.indexOf("..") >= 0) continue;
    var perms = [];
    if (p.permissions && typeof p.permissions.length === "number") {
      for (var j = 0; j < p.permissions.length; j++) if (str(p.permissions[j], 30)) perms.push(p.permissions[j]);
    }
    out.push({ id: p.id, name: p.name, version: p.version, file: p.file, permissions: perms,
      icon: str(p.icon, 16) ? p.icon : "🧩", about: str(p.about, 300) ? p.about : "" });
  }
  return out.length ? out : null;
}

// Downloads the list, unless it was downloaded in the last few minutes (force skips that).
function load(force) {
  if (loading) return;
  if (!force && fetchedAt && kb.util.now() - fetchedAt < REFRESH_MS) return;
  loading = true;
  kb.http({ url: CATALOG_URL, method: "GET" }, function (err, res) {
    loading = false;
    fetchedAt = kb.util.now();
    var list = null;
    if (!err && res && res.ok) {
      try {
        var data = res.json || JSON.parse(res.text);
        list = clean(data && data.plugins);
      } catch (e) { list = null; }
    }
    failed = !list;
    if (list) { catalog = list; kb.storage.set("catalog", list); }
    kb.refresh();
  });
}

// The same comparison the app uses for Check plugin updates: number by number.
function newer(candidate, installed) {
  var a = String(candidate).match(/\d+/g) || [], b = String(installed).match(/\d+/g) || [];
  if (!a.length && !b.length) return String(candidate).trim() !== String(installed).trim();
  for (var i = 0; i < Math.max(a.length, b.length); i++) {
    var l = i < a.length ? Number(a[i]) : 0, r = i < b.length ? Number(b[i]) : 0;
    if (l !== r) return l > r;
  }
  return false;
}

// Installed versions by id. kb.mods() lists only plugins that are switched on and have a script.
function installed() {
  var out = {}, mods = kb.mods() || [];
  for (var i = 0; i < mods.length; i++) out[mods[i].id] = String(mods[i].version || "");
  return out;
}

// Each catalog entry with its state: "new", "update" (a newer version is listed) or "installed".
function entries() {
  var have = installed();
  return (catalog || []).map(function (p) {
    var state = !(p.id in have) ? "new" : newer(p.version, have[p.id]) ? "update" : "installed";
    return { plugin: p, state: state, installedVersion: have[p.id] };
  });
}

function typeLink(p) {
  // Replaces whatever is in the box, since the Import by link box keeps the last link typed into it.
  kb.replaceAll(REPO + p.file);
  kb.closePanel();
  kb.toast("Link to " + p.name + " typed. Tap Download.");
}

function card(e) {
  var p = e.plugin;
  var perms = p.permissions.length ? "Permissions: " + p.permissions.join(", ") : "No permissions";
  var title = p.icon + "  " + p.name + "  " + p.version;
  if (e.state === "update") title += "  (you have " + e.installedVersion + ")";
  if (e.state === "installed") title += "  (installed)";
  return { type: "box", padding: 10, radius: 14, children: [
    { type: "text", text: title, bold: true },
    { type: "text", text: p.about, size: 13 },
    { type: "row", children: [
      { type: "text", text: perms, size: 12 },
      { type: "button", text: e.state === "update" ? "Type update link" : "Type link", icon: "@link",
        accent: e.state !== "installed", onClick: function () { typeLink(p); } }
    ] }
  ] };
}

function refreshButton(text) {
  return { type: "button", text: text, icon: "@refresh", onClick: function () { load(true); } };
}

kb.addPanel({
  id: PANEL,
  title: "Install plugins",
  icon: "🧩",
  render: function () {
    load(false);
    var ui = [
      { type: "text", text: "First open Settings → Plugins and mods → Import by link. Then tap a plugin here to type its link into the box, and tap Download.", size: 13 }
    ];
    if (!catalog) {
      if (failed && !loading) {
        ui.push({ type: "text", text: "Couldn't download the list of plugins. Check your connection, and that the plugin's network permission is on.", center: true });
        ui.push(refreshButton("Try again"));
      } else {
        ui.push({ type: "text", text: "Downloading the list of plugins…", center: true });
        ui.push({ type: "progress" });
      }
      return ui;
    }
    if (failed && !loading) ui.push({ type: "text", size: 12, text: "Couldn't download the latest list, so this is the last one downloaded." });
    var list = entries();
    var shown = list.filter(function (e) { return showAll || e.state !== "installed"; });
    var hidden = list.length - shown.length;
    if (!shown.length) ui.push({ type: "text", text: "You have every plugin in the collection. 🎉", center: true });
    shown.forEach(function (e) { ui.push(card(e)); });
    ui.push({ type: "toggle", text: "Show installed plugins" + (hidden ? " (" + hidden + ")" : ""), checked: showAll,
      onChange: function (v) { showAll = v; } });
    ui.push(refreshButton(loading ? "Downloading…" : "Refresh the list"));
    ui.push({ type: "text", size: 12,
      text: "Plugins that are switched off, or that have no script, can't be seen here, so they show as not installed." });
    return ui;
  }
});

// No toolbar button: the panel is listed under the keyboard's own 🧩 button already.
