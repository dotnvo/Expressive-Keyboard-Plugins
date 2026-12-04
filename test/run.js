// Runs the manifest checks and every test/plugins/*.test.js file.
// Usage: node test/run.js        (or: npm test)
"use strict";
var fs = require("fs"), path = require("path");

var results = [require("./validate-manifests")()];
var dir = path.join(__dirname, "plugins");
fs.readdirSync(dir).filter(function (f) { return /\.test\.js$/.test(f); }).sort().forEach(function (f) {
  results.push(require(path.join(dir, f))());
});

var failed = 0;
console.log("");
results.forEach(function (r) {
  failed += r.failed;
  console.log((r.failed ? "FAIL " : "ok   ") + r.title + ": " + r.passed + " passed, " + r.failed + " failed" +
    (r.warnings ? ", " + r.warnings + " warnings" : ""));
});
process.exit(failed ? 1 : 0);
