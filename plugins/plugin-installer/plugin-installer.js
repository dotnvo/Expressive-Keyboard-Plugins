/* @plugin
{
  "id": "plugin.installer",
  "name": "Plugin Installer",
  "version": "1.9",
  "description": "Lists the plugins in the Expressive Keyboard Plugins collection that you don't have yet. Open Import by link, tap 🧩 on the keyboard, then Install plugins, and tap a plugin: its link is typed into the box for you. Needs no permissions.",
  "icon": "🧩"
}
*/

// Plain ES5 for the default Rhino engine.
//
// Plugins can't install plugins, so this types the plugin's link into the Import by link box,
// where the user taps Download. The list is built in, so no network permission is needed:
// when a plugin is added to the repo, it's added here too and this file's version goes up,
// so Check plugin updates brings the new list. test/plugins/plugin-installer.test.js checks
// that this list matches the plugins in the repo.

var REPO = "https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/";

var CATALOG = [
  { id: "smart.markdown.lists", name: "Smart Markdown Lists", icon: "📝", version: "1.0",
    file: "smart-markdown-lists/smart-markdown-lists.js", permissions: ["read_text"],
    about: "Enter continues bullets, checkboxes and numbered lists; indent and outdent buttons." },
  { id: "snowy.night.christmas", name: "Snowy Night", icon: "❄️", version: "1.4",
    file: "snowy-night/snowy-night.json", permissions: [],
    about: "Christmas skin: frosted keys on a midnight sky, falling snow, sparkles and a passing sleigh." },
  { id: "clean.links", name: "Clean Links", icon: "🔗", version: "1.0",
    file: "clean-links/clean-links.js", permissions: ["clipboard"],
    about: "Copy a link with tracking junk and get a \"Paste clean link\" chip. Shortens Amazon links." },
  { id: "deck.halls.christmas", name: "Deck the Halls", icon: "🎄", version: "1.3",
    file: "deck-the-halls/deck-the-halls.json", permissions: [],
    about: "Red-and-green Christmas skin: snow, twinkling lights, wreaths, swinging ornaments and confetti on Enter." },
  { id: "hollow.holidays", name: "Hollow Holidays", icon: "🎃", version: "1.0",
    file: "hollow-holidays/hollow-holidays.json", permissions: [],
    about: "Creepy-cute Halloween-meets-Christmas skin: a skeleton in a Santa hat, bats, a spider, ghosts and snow." },
  { id: "paper.snow.christmas", name: "Paper Snow", icon: "❄️", version: "1.1",
    file: "paper-snow/paper-snow.json", permissions: [],
    about: "Quiet linocut-style Christmas skin: dark paper tiles with cream edges, snow caps on every key, slow snowfall." },
  { id: "quick.phrases", name: "Quick Phrases", icon: "💬", version: "1.0",
    file: "quick-phrases/quick-phrases.js", permissions: [],
    about: "Keep a list of phrases you type a lot and type one with a tap, from 🧩 → Phrases." },
  { id: "plugin.installer", name: "Plugin Installer", icon: "🧩", version: "1.9",
    file: "plugin-installer/plugin-installer.js", permissions: [],
    about: "This plugin: lists the plugins in this collection and types their links for you." }
];

var PANEL = "catalog";
var showAll = false;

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
  return CATALOG.map(function (p) {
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

kb.addPanel({
  id: PANEL,
  title: "Install plugins",
  icon: "🧩",
  render: function () {
    var list = entries();
    var shown = list.filter(function (e) { return showAll || e.state !== "installed"; });
    var hidden = list.length - shown.length;
    var ui = [
      { type: "text", text: "First open Settings → Plugins and mods → Import by link. Then tap a plugin here to type its link into the box, and tap Download.", size: 13 }
    ];
    if (!shown.length) ui.push({ type: "text", text: "You have every plugin in the collection. 🎉", center: true });
    shown.forEach(function (e) { ui.push(card(e)); });
    ui.push({ type: "toggle", text: "Show installed plugins" + (hidden ? " (" + hidden + ")" : ""), checked: showAll,
      onChange: function (v) { showAll = v; } });
    ui.push({ type: "text", size: 12,
      text: "Plugins that are switched off, or that have no script, can't be seen here, so they show as not installed." });
    return ui;
  }
});

// No toolbar button: the panel is listed under the keyboard's own 🧩 button already.
