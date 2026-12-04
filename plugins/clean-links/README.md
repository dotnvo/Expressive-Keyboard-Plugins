# Clean Links

Copy a link full of tracking junk, and a **🔗 Paste clean link** chip appears in the suggestion bar. One tap pastes the
short, clean version.

```
https://www.amazon.com/Anker-Charger-Foldable/dp/B0B4D9DP8P/ref=sr_1_3?crid=2X&keywords=anker&qid=1700000000&sr=8-3&th=1
→ https://www.amazon.com/dp/B0B4D9DP8P

https://youtu.be/dQw4w9WgXcQ?si=Xy12AbCd                →  https://youtu.be/dQw4w9WgXcQ
https://example.com/post?utm_source=newsletter&id=7     →  https://example.com/post?id=7
```

| | |
|---|---|
| File | [`clean-links.js`](clean-links.js) ([raw download](clean-links.js?raw=true)) |
| id | `clean.links` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | `clipboard` |
| Engine | Rhino (default) |
| Status | Passes the mock tests (59 checks). **Not yet tried on a phone.** |

## What it cleans

- **Tracking parameters on any site:** `utm_…`, `fbclid`, `gclid`, `msclkid`, Mailchimp and HubSpot ids, and similar.
  Parameters a page actually needs, like `?id=7` or a search's `?q=`, are kept.
- **Amazon:** product links become `amazon.<country>/dp/<product id>`. Affiliate tags and search tracking are removed.
  Short `amzn.to` links are left alone, since they can't be expanded without going online.
- **YouTube:** keeps only the video, playlist and start time (`v`, `list`, `t`). Removes `si`, `feature`, `pp`.
- **Share links:** X/Twitter posts, Instagram posts and reels, Threads, Reddit posts, Spotify, TikTok videos and LinkedIn
  posts lose their whole query, which is only tracking there. Search pages on these sites keep their query.
- **Shops:** eBay, AliExpress, Etsy and Walmart item pages lose their query.
- **Redirect links:** Google (`google.com/url?…`), Facebook, Instagram, Reddit and YouTube redirect wrappers are
  unwrapped to the real link, which is then cleaned too.
- **Links inside text:** if you copy a sentence containing links, each link in it is cleaned and the rest of the text
  stays the same.

## Settings

| Setting | Default |
|---|---|
| When you copy a link with tracking: offer a **Paste clean link** chip, or clean the clipboard automatically | chip |
| Offer the chip for (1–10 minutes) | 3 |
| Shorten Amazon product links to /dp/… | on |
| Unwrap redirect links | on |
| Also remove these parameters (comma-separated) | empty |

**Chip or automatic?** The chip lets you choose each time, and the original link stays on the clipboard until you tap
it. Automatic cleans the moment the keyboard sees the copy, so every paste is clean, even long-press paste in another
app, and shows a short "🔗 Link cleaned" message.

## Install

Install by link, so the app can update it for you later.

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/clean-links/clean-links.js
   ```
3. Review the permission request (`clipboard` only) and enable the mod.

## Update

Because it was installed by link, the app remembers where it came from. In **Settings → Plugins and mods**, tap
**Check plugin updates**. It offers the new version whenever this file's version number goes up. There's no need to
delete the old one first. After a new version is pushed, give GitHub about 5 minutes before checking.

## Permissions

- `clipboard`: to see what you copy, so it can tell whether it's a link with tracking. Copies are never stored or sent
  anywhere; the mod has no network permission. It does not see copies made in the keyboard's private (incognito) mode.

## How it works with Android

Android only lets the keyboard read the clipboard while the keyboard is on screen. So when you copy a link in another
app, the chip appears as soon as you open the keyboard to paste. In automatic mode, the clipboard is cleaned at that
same moment.

## Things to check on a phone

- Does the chip appear when you open the keyboard after copying a link? (The keyboard may fill the suggestion bar
  itself when it opens; the mod offers the chip again a moment later in case of that.)
- Does tapping it paste the clean link?
- In automatic mode, is a long-press paste in another app clean?
- Is the Script log in the plugin's card free of errors?

## Screenshots

None yet. They will go in [`screenshots/`](screenshots/).
