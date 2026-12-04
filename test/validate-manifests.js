// Checks every plugin under plugins/: manifests parse as JSON and follow the
// rules in docs/PLUGINS-EN.md, ids are unique, and each folder has its docs.
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var readManifest = require("./lib/mock-kb").readManifest;

var ROOT = path.join(__dirname, "..", "plugins");
var ID_RE = /^[A-Za-z0-9._-]{2,64}$/;
var KNOWN_PERMISSIONS = ["read_text", "network", "clipboard", "launch", "ai", "sensors", "microphone",
  "app_info", "media", "screen", "settings_layout", "toolbar_layout"];
var CONTENT_BLOCKS = ["script", "actions", "shortcuts", "symbols", "theme", "skin", "settings",
  "layouts", "variants", "icons", "languages", "dictionary"];

module.exports = function () {
  var r = { title: "manifests", passed: 0, failed: 0, warnings: 0 };
  var ids = {};
  console.log("manifests");
  function err(where, msg) { r.failed++; console.log("  FAIL " + where + ": " + msg); }
  function warn(where, msg) { r.warnings++; console.log("  WARN " + where + ": " + msg); }

  function checkManifest(where, m, isScript) {
    var bad = r.failed;
    if (!m || typeof m !== "object" || Array.isArray(m)) return err(where, "manifest is not a JSON object");
    if (typeof m.id !== "string" || !ID_RE.test(m.id)) err(where, "id must be 2-64 chars of A-Z a-z 0-9 . _ - (got " + JSON.stringify(m.id) + ")");
    else if (ids[m.id]) err(where, "id " + m.id + " is also used by " + ids[m.id]);
    else ids[m.id] = where;
    if (typeof m.name !== "string" || !m.name.trim()) err(where, "name is required");
    if (!m.version) warn(where, "no version");
    if (m.permissions !== undefined) {
      if (!Array.isArray(m.permissions)) err(where, "permissions must be an array");
      else m.permissions.forEach(function (p) {
        if (KNOWN_PERMISSIONS.indexOf(p) < 0) warn(where, "permission not in docs/PLUGINS-EN.md: " + p);
      });
    }
    if (m.scriptEngine !== undefined && m.scriptEngine !== "rhino" && m.scriptEngine !== "quickjs")
      err(where, "scriptEngine must be rhino or quickjs");
    if (m.config !== undefined) {
      if (!Array.isArray(m.config)) err(where, "config must be an array");
      else {
        var seen = {};
        m.config.forEach(function (c) {
          if (!c.id) return;
          if (seen[c.id]) err(where, "config id used twice: " + c.id);
          seen[c.id] = true;
        });
      }
    }
    if (!isScript && !CONTENT_BLOCKS.some(function (k) { return m[k] !== undefined; }))
      err(where, "needs at least one of: " + CONTENT_BLOCKS.join(", "));
    if (r.failed === bad) { r.passed++; console.log("  PASS " + where + " (" + m.id + ")"); }
  }

  fs.readdirSync(ROOT).sort().forEach(function (dir) {
    var full = path.join(ROOT, dir);
    if (!fs.statSync(full).isDirectory()) return;
    var files = fs.readdirSync(full);
    ["README.md", "CHANGELOG.md"].forEach(function (f) {
      if (files.indexOf(f) < 0) err(dir, "missing " + f);
    });
    var found = 0;
    files.forEach(function (f) {
      var where = dir + "/" + f, src;
      if (/\.js$/.test(f)) {
        found++;
        src = fs.readFileSync(path.join(full, f), "utf8");
        try { new vm.Script(src, { filename: where }); }
        catch (e) { return err(where, "syntax error: " + e.message); }
        var m;
        try { m = readManifest(src); } catch (e) { return err(where, "@plugin manifest: " + e.message); }
        checkManifest(where, m, true);
      } else if (/\.json$/.test(f)) {
        found++;
        var json;
        try { json = JSON.parse(fs.readFileSync(path.join(full, f), "utf8")); }
        catch (e) { return err(where, "invalid JSON: " + e.message); }
        if (json && json.script !== undefined) {
          var code = Array.isArray(json.script) ? json.script.join("\n") : json.script;
          if (typeof code !== "string") return err(where, "script must be a string or an array of strings");
          try { new vm.Script(code, { filename: where + " (script)" }); }
          catch (e) { return err(where, "script syntax error: " + e.message); }
        }
        checkManifest(where, json, false);
      } else if (/\.zip$/.test(f)) {
        found++;
        warn(where, ".zip contents are not checked");
      }
    });
    if (!found) err(dir, "no plugin file (.js, .json or .zip)");
  });
  return r;
};
