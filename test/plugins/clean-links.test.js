// Tests for plugins/clean-links against the mock kb.
"use strict";
var path = require("path");
var mock = require("../lib/mock-kb");

var FILE = path.join(__dirname, "..", "..", "plugins", "clean-links", "clean-links.js");

module.exports = function () {
  var s = mock.suite("clean-links");
  function load(config) { return mock.loadMod(FILE, "", null, { config: config }); }

  s.check("asks only for clipboard", JSON.stringify(load().manifest.permissions), '["clipboard"]');

  // [name, copied text, expected clean text]
  var CASES = [
    // Generic tracking parameters
    ["utm removed", "https://example.com/post?utm_source=newsletter&utm_medium=email", "https://example.com/post"],
    ["utm removed, real params kept", "https://example.com/a?id=7&utm_campaign=x&page=2", "https://example.com/a?id=7&page=2"],
    ["fbclid removed", "https://news.site/story?fbclid=IwAR0abc", "https://news.site/story"],
    ["gclid and msclkid removed", "https://shop.com/p?gclid=1&msclkid=2&color=red", "https://shop.com/p?color=red"],
    ["fragment kept", "https://docs.site/page?utm_source=x#install", "https://docs.site/page#install"],
    ["clean link unchanged", "https://example.com/a?id=7", "https://example.com/a?id=7"],
    ["not a link unchanged", "just some words", "just some words"],
    ["mailchimp ids removed", "https://blog.com/p?mc_cid=a&mc_eid=b", "https://blog.com/p"],
    ["google srsltid removed", "https://store.com/item/5?srsltid=AfmBOo", "https://store.com/item/5"],

    // Amazon
    ["amazon product shortened",
      "https://www.amazon.com/Anker-Charger-Foldable-Compact/dp/B0B4D9DP8P/ref=sr_1_3?crid=2X&keywords=anker&qid=1700000000&sr=8-3&th=1",
      "https://www.amazon.com/dp/B0B4D9DP8P"],
    ["amazon gp/product", "https://www.amazon.com/gp/product/B08N5WRWNW?psc=1&tag=someone-20", "https://www.amazon.com/dp/B08N5WRWNW"],
    ["amazon mobile gp/aw/d", "https://www.amazon.com/gp/aw/d/B08N5WRWNW/?_encoding=UTF8&pd_rd_w=abc", "https://www.amazon.com/dp/B08N5WRWNW"],
    ["amazon other country", "https://www.amazon.co.uk/Some-Thing/dp/B07XJ8C8F5?ref_=ast_sto_dp", "https://www.amazon.co.uk/dp/B07XJ8C8F5"],
    ["amazon subdomain", "https://smile.amazon.com/dp/B07XJ8C8F5/ref=foo", "https://www.amazon.com/dp/B07XJ8C8F5"],
    ["amazon search keeps query", "https://www.amazon.com/s?k=usb+c+cable&crid=ABC&sprefix=usb%2Caps&ref=nb_sb_noss",
      "https://www.amazon.com/s?k=usb+c+cable"],
    ["amazon short link left alone", "https://amzn.to/3xYzAbC", "https://amzn.to/3xYzAbC"],

    // YouTube
    ["youtube watch keeps v, t", "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&si=abc&feature=share", "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s"],
    ["youtube playlist kept", "https://www.youtube.com/watch?v=abc&list=PL123&pp=xyz", "https://www.youtube.com/watch?v=abc&list=PL123"],
    ["youtu.be si removed", "https://youtu.be/dQw4w9WgXcQ?si=Xy12AbCd", "https://youtu.be/dQw4w9WgXcQ"],
    ["youtu.be keeps time", "https://youtu.be/dQw4w9WgXcQ?si=Xy12&t=30", "https://youtu.be/dQw4w9WgXcQ?t=30"],
    ["youtube shorts", "https://youtube.com/shorts/abc123?si=zz", "https://youtube.com/shorts/abc123"],
    ["mobile youtube", "https://m.youtube.com/watch?v=abc&feature=youtu.be", "https://m.youtube.com/watch?v=abc"],

    // Social share links
    ["x status", "https://x.com/someone/status/1234567890?s=20&t=AbCdEf", "https://x.com/someone/status/1234567890"],
    ["twitter status", "https://twitter.com/someone/status/1234567890?ref_src=twsrc", "https://twitter.com/someone/status/1234567890"],
    ["x search keeps query", "https://x.com/search?q=keyboard&src=typed_query", "https://x.com/search?q=keyboard&src=typed_query"],
    ["instagram post", "https://www.instagram.com/p/C1a2B3c4D5e/?igsh=MWQ1ZGUxMzBkMA==", "https://www.instagram.com/p/C1a2B3c4D5e/"],
    ["instagram reel", "https://www.instagram.com/reel/C1a2B3c/?utm_source=ig_web_copy_link", "https://www.instagram.com/reel/C1a2B3c/"],
    ["reddit post", "https://www.reddit.com/r/android/comments/abc123/title/?share_id=xyz&utm_medium=android_app",
      "https://www.reddit.com/r/android/comments/abc123/title/"],
    ["reddit search keeps query", "https://www.reddit.com/search/?q=keyboard", "https://www.reddit.com/search/?q=keyboard"],
    ["spotify track", "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=a1b2c3d4", "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC"],
    ["tiktok video", "https://www.tiktok.com/@someone/video/7300000000000000000?is_from_webapp=1&sender_device=pc",
      "https://www.tiktok.com/@someone/video/7300000000000000000"],
    ["linkedin post", "https://www.linkedin.com/posts/someone_activity-123-abc?utm_source=share&rcm=ACoAA",
      "https://www.linkedin.com/posts/someone_activity-123-abc"],

    // Shops
    ["ebay item", "https://www.ebay.com/itm/123456789012?_trkparms=amclksrc&hash=item1", "https://www.ebay.com/itm/123456789012"],
    ["aliexpress item", "https://www.aliexpress.us/item/3256805.html?spm=a2g0o&gatewayAdapt=glo2usa", "https://www.aliexpress.us/item/3256805.html"],
    ["etsy listing", "https://www.etsy.com/listing/123456/handmade-thing?ga_order=most_relevant&ref=sr_gallery-1-2",
      "https://www.etsy.com/listing/123456/handmade-thing"],

    // Redirect wrappers
    ["google redirect unwrapped", "https://www.google.com/url?sa=t&url=https%3A%2F%2Fexample.com%2Fpage%3Futm_source%3Dgoogle&ved=2ah",
      "https://example.com/page"],
    ["facebook redirect unwrapped", "https://l.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2F%3Ffbclid%3Dabc&h=AT0",
      "https://example.com/"],
    ["youtube redirect unwrapped", "https://www.youtube.com/redirect?event=video_description&q=https%3A%2F%2Fshop.com%2Fp&v=abc",
      "https://shop.com/p"],

    // Links inside other text
    ["link inside a sentence", "Check this out https://example.com/a?utm_source=x, it's great.",
      "Check this out https://example.com/a, it's great."],
    ["two links in text", "A https://a.com/?fbclid=1 and B https://b.com/x?utm_medium=y",
      "A https://a.com/ and B https://b.com/x"],
    ["closing bracket kept outside", "(see https://example.com/p?utm_source=x)", "(see https://example.com/p)"],
    ["bracket inside link kept", "https://en.wikipedia.org/wiki/Mercury_(planet)?utm_source=x", "https://en.wikipedia.org/wiki/Mercury_(planet)"]
  ];
  var st = load();
  CASES.forEach(function (c) { s.check(c[0], st.context.cleanText(c[1]), c[2]); });

  // Settings
  var noAmazon = load({ amazon: false });
  s.check("amazon shortening off still strips tracking",
    noAmazon.context.cleanText("https://www.amazon.com/Thing/dp/B0B4D9DP8P/ref=sr_1_3?qid=1&sr=8-3&color=blue"),
    "https://www.amazon.com/Thing/dp/B0B4D9DP8P?color=blue");
  var noUnwrap = load({ unwrap: false });
  s.check("unwrap off leaves redirects", noUnwrap.context.cleanText("https://www.google.com/url?q=https%3A%2F%2Fexample.com"),
    "https://www.google.com/url?q=https%3A%2F%2Fexample.com");
  var extra = load({ extra: "source, Campaign" });
  s.check("extra parameters removed", extra.context.cleanText("https://site.com/p?source=app&campaign=z&id=1"), "https://site.com/p?id=1");

  // The chip
  var dirty = "https://example.com/post?utm_source=newsletter";
  var c = load();
  c.fire("clipboard", "https://example.com/clean");
  s.check("no chip for a clean link", c.suggestions.length, 0);
  c.fire("clipboard", dirty);
  s.check("chip offered for a dirty link", c.suggestions[0], "🔗 Paste clean link");
  c.pickSuggestion(0);
  s.check("tapping the chip pastes the clean link", c.text, "https://example.com/post");
  s.check("...and puts it on the clipboard", c.clipboard, "https://example.com/post");
  s.check("...without looping", c.copies.length, 1);
  s.check("...and clears the chip", c.suggestions.length, 0);

  var t = load();
  t.fire("clipboard", "Look: " + dirty);
  s.check("chip wording for text with a link", t.suggestions[0], "🔗 Paste with clean links");

  var later = load();
  later.fire("clipboard", dirty);
  later.suggestions = [];                 // the keyboard replaced the bar
  later.fire("show");
  s.check("chip offered again when the keyboard reopens", later.suggestions[0], "🔗 Paste clean link");
  later.suggestions = [];
  later.clock += 3 * 60000 + 1;           // default: offered for 3 minutes
  later.fire("show");
  later.runTimers();
  s.check("chip expires after the set time", later.suggestions.length, 0);

  // Automatic mode
  var auto = load({ mode: "auto" });
  auto.fire("clipboard", dirty);
  s.check("auto mode cleans the clipboard", auto.clipboard, "https://example.com/post");
  s.check("auto mode shows no chip", auto.suggestions.length, 0);
  s.check("auto mode says so", auto.toasts[0], "🔗 Link cleaned");
  s.check("auto mode doesn't loop", auto.copies.length, 1);

  return s;
};
