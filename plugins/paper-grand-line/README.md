# Paper Grand Line

The Paper skins' linocut print look, turned light: an old sea chart on aged parchment. Cream tiles with a thin ink edge
and bold ink capital letters sit on warm parchment with a fine grain that darkens toward the edges, and Enter is brick
red. A little ship with a striped sail bobs in the space bar beside a floating straw hat, waves roll along the bottom of
the keyboard, gulls pass now and then, and Enter throws up a few gold coins and a blank wanted poster.

It's designed to pair with the red-and-cream Paper Launcher home screen, like [Paper Snow](../paper-snow/) and
[Paper Frontier](../paper-frontier/).

| | |
|---|---|
| File | [`paper-grand-line.json`](paper-grand-line.json) ([raw download](paper-grand-line.json?raw=true)) |
| id | `paper.grandline` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (98 checks), not yet tested on a phone. |

## The look

All of this is the skin itself, so it shows in full even with every setting below switched off.

- **Background:** warm cream parchment (`#EDE3CC`) with a fine grain, and soft brown at the corners so it darkens
  toward the edges.
- **Keys:** lighter cream tiles (`#F6EFDF`) with a 1.5 dp dark ink border (`#2A2826`), 3 dp corners and no shadow.
  Labels are dark ink (`#221F1C`), bold sans, in capitals. Function keys have dimmer ink labels (`#5A544B`).
- **Enter:** a brick-red tile (`#D3302A`, the same red as the other Paper skins) with a cream icon.
- **Space bar:** no text.
- **Pop-ups, suggestions, toolbar buttons and panels:** the same cream tiles with ink borders. The selected pop-up
  letter turns red.

All drawn art is ink line art, with flat red as the only accent and a muted gold (`#B8892E`) only for the coins.

## What's drawn and what moves

- **Ship in the space bar:** a small pirate ship in ink, with a red-and-cream striped sail and a plain red pennant,
  riding hatched linocut waves. It bobs and rocks gently. A straw hat with a red band floats beside it, and a gull flies
  overhead.
- **Rolling waves:** two layers of ink waves scroll slowly sideways along the bottom edge of the keyboard, the front one
  faster. While they're on, the sea in the space bar sits above them.
- **Gulls:** now and then a gull, an ink "m" flapping its wings, crosses the upper part of the keyboard. About one in
  eight carries a rolled newspaper.
- **Sea chart:** a compass rose with its rhumb lines, a few small islands, and a dotted red route threading between
  them to an X, drawn faintly behind the keys so it shows only in the gaps, like a map printed on the paper.
- **Enter:** a few gold coins and torn paper scraps arc up and fall, and one of the scraps is a tiny blank wanted
  poster that turns as it flies. No sound.

The ship, waves, gulls and poster are hidden while the emoji, clipboard, GIF, voice, translate or plugin panel is open.

## Settings

| Tab | Setting | Default |
|---|---|---|
| Style | Only animate while this style is applied | on |
| | Sea chart behind the keys | on |
| | Ship in the space bar | on |
| Sea | Rolling waves | on |
| | Wave speed (1–10) | 3 |
| | Gulls now and then | on |
| | How many gulls (1–10) | 3 |
| | Treasure burst from Enter | on |

**Presets:** Calm Seas (the defaults), Storm (waves at speed 8 and gulls at 9: about three times as many), and Still (the
skin only: nothing drawn or animated).

**Only animate while this style is applied** (on by default): every switched-on plugin runs its script, whichever
style is applied. With this on, everything Paper Grand Line draws goes away while another style is applied, and comes
back within a second when you apply Paper Grand Line again. Switch it off to keep the waves and gulls over another
style.

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩, then **Install plugins**, and pick **Paper Grand Line**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/paper-grand-line/paper-grand-line.json
   ```
3. Enable it, then tap **Apply style** in its card.

You can keep the other Paper skins switched on as well: each one draws only while its own style is applied.

## Permissions

None.

## Things to check on a phone

- Do the rolling waves sit along the bottom edge without making the bottom row look messy? They cross the bottom few dp
  of the keys there.
- Do the ship, sail stripes and straw hat read clearly at phone size, and does the bobbing look gentle?
- Do the corners of the parchment look aged rather than dirty?
- Can you see the sea chart between the keys, and is it faint enough?
- Do the coins and paper scraps show up against the cream keys?
- Is the Script log in the plugin's card free of errors?

## Screenshots

[`screenshots/preview-mock.png`](screenshots/preview-mock.png) is a **mock**: the skin's colors on plain key tiles,
with the ship scene, waves, sea chart, a gull carrying a newspaper and a wanted poster in flight exactly as the script
draws them in the tests. Fonts, key sizes and spacing on a phone will differ. Phone screenshots will replace it.
