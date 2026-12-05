/* @plugin
{
  "id": "quick.phrases",
  "name": "Quick Phrases",
  "version": "1.0",
  "description": "Keep a list of phrases you type a lot and type one with a tap. Tap 🧩 on the keyboard, then Phrases. Add, change or delete phrases from the list or in these settings. Needs no permissions.",
  "icon": "💬",
  "config": [
    { "id": "phrases", "title": "Your phrases, one per line", "type": "textarea",
      "hint": "On my way!", "default": "On my way!\nRunning a few minutes late, sorry!\nSounds good 👍\nThank you so much!\nCan I call you back in a bit?",
      "description": "Write {newline} where a phrase should start a new line." },
    { "id": "space_after", "title": "Add a space after the phrase", "type": "toggle", "default": false },
    { "id": "close_after", "title": "Go back to the keys after typing a phrase", "type": "toggle", "default": true }
  ]
}
*/

// Plain ES5 for the default Rhino engine.
//
// The phrases live in the "phrases" setting, one per line, so the plugin's card and the
// list always show the same thing. Adding or changing one from the list writes the setting.

var PANEL = "phrases";

function list() {
  var raw = kb.config("phrases");
  if (raw === null || raw === undefined) return [];
  return String(raw).split(/\r?\n/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
}

function save(phrases) { kb.setConfig("phrases", phrases.join("\n")); }

// What a phrase types: {newline} becomes a line break.
function expand(p) { return p.replace(/\{newline\}/gi, "\n"); }

function typePhrase(p) {
  kb.commit(expand(p) + (kb.config("space_after") ? " " : ""));
  if (kb.config("close_after")) kb.closePanel();
}

function addPhrase() {
  kb.prompt({ title: "New phrase", hint: "Type the phrase" }, function (text) {
    if (text === null) return;
    text = String(text).replace(/\r?\n/g, "{newline}").trim();
    if (!text) return;
    var phrases = list();
    phrases.push(text);
    save(phrases);
    kb.refresh();
    kb.toast("Phrase added");
  });
}

// Long-press: change the phrase, or clear it to delete it.
function editPhrase(index) {
  var phrases = list();
  kb.prompt({ title: "Change phrase (clear it to delete)", value: phrases[index] }, function (text) {
    if (text === null) return;
    text = String(text).replace(/\r?\n/g, "{newline}").trim();
    var now = list();
    if (index >= now.length) return;
    if (text) now[index] = text; else now.splice(index, 1);
    save(now);
    kb.refresh();
    kb.toast(text ? "Phrase changed" : "Phrase deleted");
  });
}

function preview(p) { return p.replace(/\{newline\}/gi, " ↵ "); }

kb.addPanel({
  id: PANEL,
  title: "Phrases",
  icon: "💬",
  render: function () {
    var phrases = list();
    var ui = [];
    if (!phrases.length) ui.push({ type: "text", text: "No phrases yet. Tap Add phrase to make one.", center: true });
    phrases.forEach(function (p, i) {
      ui.push({ type: "button", text: preview(p), wide: true,
        onClick: function () { typePhrase(p); },
        onLongClick: function () { editPhrase(i); } });
    });
    ui.push({ type: "button", text: "Add phrase", icon: "@add", accent: true, onClick: addPhrase });
    if (phrases.length) ui.push({ type: "text", text: "Tap to type a phrase. Press and hold one to change or delete it.", size: 12, center: true });
    return ui;
  }
});

// No toolbar button: the list is under the keyboard's own 🧩 button.
