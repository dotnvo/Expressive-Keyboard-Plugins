// Tests for plugins/quick-phrases against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "quick-phrases", "quick-phrases.js");

function load(config, text) { return mock.loadMod(FILE, text || "", null, { config: config }); }
function ui(st) { return st.panels.phrases.render(); }
function phraseButtons(st) { return ui(st).filter(function (e) { return e.type === "button" && e.icon !== "@add"; }); }
function addButton(st) { return ui(st).filter(function (e) { return e.icon === "@add"; })[0]; }

module.exports = function () {
  var s = mock.suite("quick-phrases");
  var st = load();

  s.check("asks for no permissions", JSON.stringify(st.manifest.permissions || []), "[]");
  s.check("adds no toolbar button", Object.keys(st.buttons).length, 0);
  s.check("adds the Phrases panel", st.panels.phrases.title, "Phrases");
  s.check("starts with five example phrases", phraseButtons(st).length, 5);
  s.check("has an Add phrase button", !!addButton(st), true);

  // Tapping a phrase types it and goes back to the keys.
  st.kb.openPanel("plugin:quick.phrases/phrases");
  phraseButtons(st)[0].onClick();
  s.check("tap types the phrase", st.text, "On my way!");
  s.check("...and goes back to the keys", st.panel, "keyboard");

  // Types at the cursor, in the middle of other text.
  var mid = mock.loadMod(FILE, "Hi  Bye", 3, {});
  phraseButtons(mid)[2].onClick();
  s.check("types at the cursor", mid.show(), "Hi Sounds good 👍| Bye");

  // Settings: a space after, and staying on the list.
  var spaced = load({ space_after: true, close_after: false });
  spaced.kb.openPanel("plugin:quick.phrases/phrases");
  phraseButtons(spaced)[0].onClick();
  s.check("space after when switched on", spaced.text, "On my way! ");
  s.check("stays on the list when switched off", spaced.panel, "plugin:quick.phrases/phrases");

  // Your own list: blank lines and extra spaces are ignored; {newline} breaks the line.
  var own = load({ phrases: "  Hello there  \n\n\r\nBest,{newline}Sam\n" });
  var btns = phraseButtons(own);
  s.check("blank lines are skipped", btns.length, 2);
  s.check("spaces around a phrase are trimmed", btns[0].text, "Hello there");
  s.check("{newline} shows as ↵ on the button", btns[1].text, "Best, ↵ Sam");
  btns[1].onClick();
  s.check("{newline} types a line break", own.text, "Best,\nSam");

  // Empty list.
  var empty = load({ phrases: "" });
  s.check("empty list: no phrase buttons", phraseButtons(empty).length, 0);
  s.check("empty list: says how to add one", ui(empty)[0].text.indexOf("Add phrase") >= 0, true);

  // Adding a phrase from the list.
  var add = load({ phrases: "One" });
  addButton(add).onClick();
  s.check("Add phrase opens the input box", add.prompts.length, 1);
  add.answerPrompt("  Two  ");
  s.check("the new phrase is saved to the setting", add.kb.config("phrases"), "One\nTwo");
  s.check("...and shows in the list", phraseButtons(add).length, 2);
  addButton(add).onClick(); add.answerPrompt(null);
  s.check("closing the box adds nothing", add.kb.config("phrases"), "One\nTwo");
  addButton(add).onClick(); add.answerPrompt("   ");
  s.check("a blank phrase is not added", add.kb.config("phrases"), "One\nTwo");
  s.check("adding types nothing into the app", add.text, "");

  // Long-press: change or delete.
  var ed = load({ phrases: "One\nTwo\nThree" });
  phraseButtons(ed)[1].onLongClick();
  s.check("hold opens the box with the phrase in it", ed.prompts[0].opts.value, "Two");
  ed.answerPrompt("Deux");
  s.check("changing a phrase saves it in place", ed.kb.config("phrases"), "One\nDeux\nThree");
  phraseButtons(ed)[0].onLongClick(); ed.answerPrompt("");
  s.check("clearing a phrase deletes it", ed.kb.config("phrases"), "Deux\nThree");
  phraseButtons(ed)[0].onLongClick(); ed.answerPrompt(null);
  s.check("closing the box changes nothing", ed.kb.config("phrases"), "Deux\nThree");
  s.check("editing types nothing into the app", ed.text, "");

  return s;
};
