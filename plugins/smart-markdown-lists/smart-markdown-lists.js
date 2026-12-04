/* @plugin
{
  "id": "smart.markdown.lists",
  "name": "Smart Markdown Lists",
  "version": "1.0",
  "description": "Press Enter on a Markdown list line and the next line continues the list: bullets, task checkboxes, numbered items (auto-incremented) and optionally > quotes. Enter on an empty item ends the list (or outdents it). Adds indent/outdent buttons to the toolbar.",
  "icon": "@list",
  "permissions": ["read_text"],
  "config": [
    { "id": "enabled", "title": "Continue lists on Enter", "type": "toggle", "default": true },
    { "id": "tasks", "title": "Continue task checkboxes  - [ ]", "type": "toggle", "default": true, "showIf": "enabled" },
    { "id": "numbered", "title": "Continue numbered lists (1. → 2.)", "type": "toggle", "default": true, "showIf": "enabled" },
    { "id": "quotes", "title": "Continue > blockquotes", "type": "toggle", "default": false, "showIf": "enabled" },
    { "id": "outdent", "title": "Enter on an empty indented item outdents it", "type": "toggle", "default": true, "showIf": "enabled" },
    { "id": "indentUnit", "title": "Indent with", "type": "choice", "default": "tab",
      "choices": [ { "id": "tab", "title": "Tab" }, { "id": "2", "title": "2 spaces" }, { "id": "4", "title": "4 spaces" } ] },
    { "id": "buttons", "title": "Indent / outdent buttons on the toolbar", "type": "toggle", "default": true },
    { "id": "apps", "title": "Only in these apps", "type": "text", "default": "",
      "description": "Comma-separated package names, e.g. md.obsidian. Leave empty to work everywhere." }
  ]
}
*/

// Plain ES5 on purpose: the default Rhino engine has no let/const/arrow functions/async.

// indent, bullet (- * +) | number + delimiter (. or )), spaces, optional checkbox
var LIST_RE = /^([ \t]*)(?:([-*+])|(\d{1,9})([.)]))[ ]+(\[[ xX]\][ ]+)?/;
// indent, one or more ">" markers
var QUOTE_RE = /^([ \t]*)((?:>[ ]?)+)/;

function cfg(id, def) {
  var v = kb.config(id);
  return (v === undefined || v === null) ? def : v;
}

function indentUnit() {
  var u = String(cfg("indentUnit", "tab"));
  if (u === "2") return "  ";
  if (u === "4") return "    ";
  return "\t";
}

// Is this field one we should touch?
function fieldOk() {
  var f = kb.field();
  if (!f || f.password || !f.multiLine) return false;
  var apps = String(cfg("apps", "")).trim();
  if (!apps) return true;
  var list = apps.split(",");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trim() && list[i].trim() === f.package) return true;
  }
  return false;
}

// Text of the current line before / after the cursor (null if unreadable).
function lineBefore() {
  var t = kb.textBefore(2000);
  if (t === null || t === undefined) return null;
  t = String(t);
  return t.substring(t.lastIndexOf("\n") + 1);
}
function lineAfter() {
  var t = kb.textAfter(500);
  if (t === null || t === undefined) return "";
  t = String(t);
  var i = t.indexOf("\n");
  return i < 0 ? t : t.substring(0, i);
}

// Remove one indent level from a whitespace string.
function outdentStr(indent) {
  if (indent.charAt(0) === "\t") return indent.substring(1);
  var n = 0, max = indentUnit() === "\t" ? 4 : indentUnit().length;
  while (n < max && indent.charAt(n) === " ") n++;
  if (n === 0 && indent.charAt(0) !== " ") return indent.substring(1);
  return indent.substring(n);
}

function onEnter() {
  if (!cfg("enabled", true) || !fieldOk()) return;
  if (kb.selectedText()) return;               // let Enter replace a selection normally

  var line = lineBefore();
  if (line === null) return;
  var after = lineAfter();

  var m = line.match(LIST_RE);
  if (m) {
    var indent = m[1], bullet = m[2], num = m[3], delim = m[4], box = m[5];
    if (num && !cfg("numbered", true)) return;
    if (box && !cfg("tasks", true)) return;

    kb.finishComposing();
    var rest = line.substring(m[0].length) + after;

    if (rest.trim() === "") {
      // Empty item: outdent it if nested, otherwise end the list.
      kb.deleteBefore(line.length);
      if (indent.length && cfg("outdent", true)) {
        kb.commit(outdentStr(indent) + m[0].substring(indent.length));
      }
      return false;
    }

    var marker = bullet ? bullet : (parseInt(num, 10) + 1) + delim;
    kb.commit("\n" + indent + marker + " " + (box ? "[ ] " : ""));
    return false;
  }

  if (cfg("quotes", false)) {
    var q = line.match(QUOTE_RE);
    if (q) {
      kb.finishComposing();
      var depth = q[2].replace(/ /g, "").length;
      var prefix = q[1] + new Array(depth + 1).join("> ");
      if ((line.substring(q[0].length) + after).trim() === "") {
        kb.deleteBefore(line.length);          // empty quote line ends the quote
        return false;
      }
      kb.commit("\n" + prefix);
      return false;
    }
  }
  // Anything else: normal Enter.
}

// Indent / outdent the current line, keeping the cursor where it was in the text.
function shiftLine(dir) {
  if (!fieldOk()) { kb.toast("Smart Lists is off for this field"); return; }
  kb.finishComposing();
  var c = kb.cursor();
  var line = lineBefore();
  if (!c || line === null) return;
  var start = c.start - line.length;
  if (dir > 0) {
    var u = indentUnit();
    kb.setSelection(start, start);
    kb.commit(u);
    kb.setSelection(c.start + u.length, c.start + u.length);
  } else {
    var lead = line.match(/^[ \t]*/)[0];
    if (!lead) return;
    var rm = lead.length - outdentStr(lead).length;
    kb.setSelection(start + rm, start + rm);
    kb.deleteBefore(rm);
    kb.setSelection(c.start - rm, c.start - rm);
  }
}

function setupButtons() {
  kb.removeButton("md_indent");
  kb.removeButton("md_outdent");
  if (!cfg("buttons", true)) return;
  kb.addButton({ id: "md_outdent", title: "Outdent", icon: "⇤", toolbar: true, onClick: function () { shiftLine(-1); } });
  kb.addButton({ id: "md_indent", title: "Indent", icon: "⇥", toolbar: true, onClick: function () { shiftLine(1); } });
}

kb.on("enter", onEnter);
kb.on("option", function (e) { if (e.id === "buttons") setupButtons(); });
setupButtons();
