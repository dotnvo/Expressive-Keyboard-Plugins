/* @plugin
{
  "id": "clean.links",
  "name": "Clean Links",
  "version": "1.0",
  "description": "Copy a link with tracking junk and a \"Paste clean link\" chip appears in the suggestion bar. Removes utm_ and other tracking parameters, shortens Amazon product links to /dp/…, and unwraps Google and Facebook redirect links. Can also clean the clipboard automatically.",
  "icon": "🔗",
  "permissions": ["clipboard"],
  "config": [
    { "id": "mode", "title": "When you copy a link with tracking", "type": "choice", "default": "chip",
      "choices": [
        { "id": "chip", "title": "Offer a \"Paste clean link\" chip" },
        { "id": "auto", "title": "Clean the clipboard automatically" }
      ] },
    { "id": "minutes", "title": "Offer the chip for (minutes)", "type": "slider", "min": 1, "max": 10, "step": 1, "default": 3, "showIf": "mode=chip" },
    { "id": "amazon", "title": "Shorten Amazon product links to /dp/…", "type": "toggle", "default": true },
    { "id": "unwrap", "title": "Unwrap redirect links (Google, Facebook, Instagram, Reddit, YouTube)", "type": "toggle", "default": true },
    { "id": "extra", "title": "Also remove these parameters", "type": "text", "default": "",
      "description": "Comma-separated parameter names, e.g. source, campaign" }
  ]
}
*/

// Plain ES5 for the default Rhino engine. There is no URL class, so links are taken apart with regexes.

// Tracking parameters removed from every link. Names ending in * are prefixes.
var TRACKING = [
  "utm_*", "fbclid", "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "msclkid", "yclid", "twclid", "ttclid",
  "li_fat_id", "mc_cid", "mc_eid", "_hsenc", "_hsmi", "__hssc", "__hstc", "__hsfp", "hsctatracking", "mkt_tok",
  "igshid", "igsh", "oly_anon_id", "oly_enc_id", "vero_id", "wickedid", "_openstat", "rb_clickid", "s_cid",
  "ref_src", "ref_url", "srsltid", "sc_cid", "epik", "spm", "scm", "_branch_match_id", "_branch_referrer"
];

// Amazon-only parameters (the product is identified by the path, not these).
var AMAZON_TRACKING = [
  "ref", "ref_", "tag", "linkcode", "linkid", "camp", "creative", "creativeasin", "qid", "sr", "crid", "sprefix",
  "keywords", "th", "psc", "content-id", "pd_rd_*", "pf_rd_*", "_encoding", "dib", "dib_tag", "social_share",
  "starsleft", "smid", "spia", "sbo", "ascsubtag", "asc_*", "ds", "language", "skipTwisterOG", "dchild"
];

// Pages identified by their path alone, where the query is only tracking: drop the whole query.
// Matched by path so that search pages (which need their ?q=) are left alone.
var DROP_QUERY_PATHS = [
  [/(^|\.)(x|twitter)\.com$/, /^\/[^\/]+\/status\//],
  [/(^|\.)instagram\.com$/, /^\/(p|reel|reels|tv|stories)\/|^\/[A-Za-z0-9._]+\/?$/],
  [/(^|\.)threads\.(net|com)$/, /^\/@/],
  [/(^|\.)reddit\.com$/, /^\/(r|u|user)\//],
  [/^open\.spotify\.com$/, /^\/(intl-[a-z]+\/)?(track|album|playlist|artist|episode|show)\//],
  [/(^|\.)ebay\.[a-z.]+$/, /^\/itm\//],
  [/(^|\.)aliexpress\.[a-z.]+$/, /^\/item\//],
  [/(^|\.)etsy\.com$/, /^\/listing\//],
  [/(^|\.)walmart\.com$/, /^\/ip\//],
  [/(^|\.)tiktok\.com$/, /^\/@[^\/]+\/video\//],
  [/(^|\.)linkedin\.com$/, /^\/(posts|feed\/update|pulse)\//]
];
// Redirect wrappers: [host, path, parameter holding the real link].
var REDIRECTS = [
  [/(^|\.)google\.[a-z.]+$/, /^\/url$/, ["q", "url"]],
  [/^l[m]?\.facebook\.com$/, /^\/l\.php$/, ["u"]],
  [/^l\.instagram\.com$/, /^\/?$/, ["u"]],
  [/^out\.reddit\.com$/, /.*/, ["url"]],
  [/(^|\.)youtube\.com$/, /^\/redirect$/, ["q"]]
];

var URL_RE = /^(https?:\/\/)([^\/?#\s]+)([^?#\s]*)(\?[^#\s]*)?(#\S*)?$/i;
var URL_IN_TEXT = /https?:\/\/[^\s<>"']+/gi;

function cfg(id, def) {
  var v = kb.config(id);
  return (v === undefined || v === null) ? def : v;
}

function nameMatches(name, list) {
  var n = name.toLowerCase();
  for (var i = 0; i < list.length; i++) {
    var p = list[i].toLowerCase();
    if (p.charAt(p.length - 1) === "*") { if (n.indexOf(p.substring(0, p.length - 1)) === 0) return true; }
    else if (n === p) return true;
  }
  return false;
}

function decode(s) {
  try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch (e) { return s; }
}

function extraParams() {
  var out = [], parts = String(cfg("extra", "")).split(",");
  for (var i = 0; i < parts.length; i++) { var p = parts[i].trim(); if (p) out.push(p); }
  return out;
}

// Split "?a=1&b=2" into [["a", "a=1"], ["b", "b=2"]], keeping each pair as written.
function params(query) {
  var out = [];
  if (!query || query.length < 2) return out;
  var parts = query.substring(1).split("&");
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    var eq = parts[i].indexOf("=");
    out.push([decode(eq < 0 ? parts[i] : parts[i].substring(0, eq)), parts[i]]);
  }
  return out;
}

function paramValue(query, names) {
  var ps = params(query);
  for (var n = 0; n < names.length; n++) {
    for (var i = 0; i < ps.length; i++) {
      if (ps[i][0] === names[n]) {
        var eq = ps[i][1].indexOf("=");
        return eq < 0 ? "" : decode(ps[i][1].substring(eq + 1));
      }
    }
  }
  return null;
}

// Clean one link. Returns the link unchanged if it isn't one we understand.
function cleanUrl(url, depth) {
  var m = URL_RE.exec(url);
  if (!m) return url;
  var scheme = m[1], hostPart = m[2], path = m[3] || "", query = m[4] || "", hash = m[5] || "";
  var host = hostPart.toLowerCase().replace(/^(www|m)\./, "");

  // Redirect wrappers: clean the link inside instead.
  if (cfg("unwrap", true) && (depth || 0) < 3) {
    for (var r = 0; r < REDIRECTS.length; r++) {
      if (REDIRECTS[r][0].test(host) && REDIRECTS[r][1].test(path)) {
        var inner = paramValue(query, REDIRECTS[r][2]);
        if (inner && /^https?:\/\//i.test(inner)) return cleanUrl(inner, (depth || 0) + 1);
      }
    }
  }

  var isAmazon = /(^|\.)amazon\.[a-z.]+$/.test(host);
  if (isAmazon && cfg("amazon", true)) {
    var asin = /\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/ASIN|o\/ASIN)\/([A-Z0-9]{10})(?=[\/?#]|$)/i.exec(path);
    if (asin) return "https://www." + host.replace(/^.*?(amazon\.[a-z.]+)$/, "$1") + "/dp/" + asin[1].toUpperCase();
  }
  if (isAmazon) path = path.replace(/\/ref=[^\/]*$/, "");

  // YouTube: keep only the video, playlist and start time.
  if (/(^|\.)youtube\.com$/.test(host) || host === "youtu.be") {
    var keep = /^\/watch$/.test(path) ? ["v", "list", "t"] : ["t"];
    return scheme + hostPart + path + rebuild(params(query), function (name) { return keep.indexOf(name) >= 0; }) + hash;
  }

  for (var d = 0; d < DROP_QUERY_PATHS.length; d++) {
    if (DROP_QUERY_PATHS[d][0].test(host) && DROP_QUERY_PATHS[d][1].test(path)) return scheme + hostPart + path + hash;
  }

  var extra = extraParams();
  var kept = rebuild(params(query), function (name) {
    if (nameMatches(name, TRACKING) || nameMatches(name, extra)) return false;
    if (isAmazon && nameMatches(name, AMAZON_TRACKING)) return false;
    return true;
  });
  return scheme + hostPart + path + kept + hash;
}

function rebuild(ps, keep) {
  var out = [];
  for (var i = 0; i < ps.length; i++) if (keep(ps[i][0])) out.push(ps[i][1]);
  return out.length ? "?" + out.join("&") : "";
}

// Clean every link in a piece of text, leaving the rest of the text as it is.
function cleanText(text) {
  return String(text).replace(URL_IN_TEXT, function (found) {
    // Punctuation right after a link usually belongs to the sentence, not the link.
    var tail = "";
    while (/[.,;:!?'")\]]$/.test(found)) {
      var last = found.charAt(found.length - 1);
      if (last === ")" && found.split("(").length > found.split(")").length - 1) break;
      tail = last + tail;
      found = found.substring(0, found.length - 1);
    }
    return cleanUrl(found, 0) + tail;
  });
}

// --- Offering the clean link

var pending = null;   // { text, at } while the chip is on offer

function now() { return kb.util.now(); }

function pendingFresh() {
  if (!pending) return false;
  if (now() - pending.at > cfg("minutes", 3) * 60000) { pending = null; return false; }
  return true;
}

function showChip() {
  if (!pendingFresh()) return;
  var label = /^\S+$/.test(pending.text) ? "🔗 Paste clean link" : "🔗 Paste with clean links";
  kb.setSuggestions([label], function () {
    if (!pending) return;
    var text = pending.text;
    pending = null;
    kb.commit(text);
    kb.copy(text);            // so later pastes are clean too
    kb.setSuggestions([]);
  });
}

kb.on("clipboard", function (copied) {
  var text = String(copied);
  var clean = cleanText(text);
  if (clean === text) return;  // nothing to clean (this is also what our own kb.copy sends back)
  if (cfg("mode", "chip") === "auto") {
    pending = null;
    kb.copy(clean);
    kb.toast("🔗 Link cleaned");
    return;
  }
  pending = { text: clean, at: now() };
  showChip();
  // The keyboard may fill the suggestion bar itself right after it appears, so offer the chip again shortly after.
  setTimeout(showChip, 300);
});

kb.on("show", function () {
  showChip();
  setTimeout(showChip, 300);
});
