// Tests for plugins/smart-markdown-lists against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "smart-markdown-lists", "smart-markdown-lists.js");

module.exports = function () {
  var s = mock.suite("smart-markdown-lists");

  // t(name, text, cursor (null = end), action, expected "before|after", config overrides)
  function t(name, text, cur, action, expect, config) {
    var st = mock.loadMod(FILE, text, cur, { config: config });
    action(st);
    s.check(name, st.show(), expect);
  }
  function E(st) { st.enter(); }
  function click(id) { return function (st) { st.buttons[id].onClick(); }; }

  t("bullet continues", "- milk", null, E, "- milk\n- |");
  t("star bullet", "* eggs", null, E, "* eggs\n* |");
  t("task resets to unchecked", "- [x] done", null, E, "- [x] done\n- [ ] |");
  t("numbered increments", "9. nine", null, E, "9. nine\n10. |");
  t("paren numbered", "1) a", null, E, "1) a\n2) |");
  t("nested keeps indent", "- a\n\t- b", null, E, "- a\n\t- b\n\t- |");
  t("empty item ends list", "- a\n- ", null, E, "- a\n|");
  t("empty task ends list", "- a\n- [ ] ", null, E, "- a\n|");
  t("empty nested outdents", "- a\n\t- ", null, E, "- a\n- |");
  t("empty nested 4sp outdents", "- a\n    - ", null, E, "- a\n- |");
  t("split mid-item", "- milk eggs", 7, E, "- milk \n- |eggs");
  t("plain text normal enter", "hello", null, E, "hello\n|");
  t("hr not a list", "---", null, E, "---\n|");
  t("bold not a list", "**x**", null, E, "**x**\n|");
  t("quote off by default", "> hi", null, E, "> hi\n|");
  t("quote continues", "> hi", null, E, "> hi\n> |", { quotes: true });
  t("empty quote ends", "> hi\n> ", null, E, "> hi\n|", { quotes: true });
  t("numbered disabled", "1. a", null, E, "1. a\n|", { numbered: false });
  t("app filter blocks", "- a", null, E, "- a\n|", { apps: "com.other.app" });
  t("app filter allows", "- a", null, E, "- a\n- |", { apps: "com.x, md.obsidian" });
  t("indent button", "- a\n- b", 7, click("md_indent"), "- a\n\t- b|");
  t("outdent button", "- a\n\t- b", 8, click("md_outdent"), "- a\n- b|");
  t("indent mid-line", "- a\n- bc", 7, click("md_indent"), "- a\n\t- b|c");
  t("outdent mid-line", "- a\n\t- bc", 8, click("md_outdent"), "- a\n- b|c");
  t("indent 2 spaces", "- b", 3, click("md_indent"), "  - b|", { indentUnit: "2" });
  t("buttons off", "x", null, function (st) { if (st.buttons.md_indent) throw new Error("button shown"); }, "x|", { buttons: false });

  // Fields the mod should leave alone.
  var pw = mock.loadMod(FILE, "- a", null, { field: { password: true } });
  pw.enter();
  s.check("password field untouched", pw.show(), "- a\n|");
  var single = mock.loadMod(FILE, "- a", null, { field: { multiLine: false } });
  single.enter();
  s.check("single-line field untouched", single.show(), "- a\n|");

  return s;
};
