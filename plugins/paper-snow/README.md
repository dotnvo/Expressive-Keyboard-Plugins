# Paper Snow

A quiet Christmas skin in a linocut print style. Near-black paper tiles with a thin cream edge and bold cream capital
letters sit on warm charcoal paper with a faint grain. Enter is brick red, and a soft cap of snow sits on top of every
key. Snow drifts down slowly, a handwritten letter shows faintly in the gaps between the keys, and a red sun sets
behind hatched hills in the space bar.

It's designed to pair with the Paper Launcher home screen: the same charcoal, cream line art and single red accent.

| | |
|---|---|
| File | [`paper-snow.json`](paper-snow.json) ([raw download](paper-snow.json?raw=true)) |
| id | `paper.snow.christmas` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (77 checks), not yet tested on a phone. |

## The look

Everything here is the skin itself, so it shows even with every setting below switched off.

- **Background:** warm charcoal paper (`#2A2826`), with a grain made of tiny cells in three near-identical charcoals.
- **Keys:** near-black tiles (`#161514`) with a 1.5 dp cream border (`#E9E3D5`), 3 dp corners and no shadow. Labels are
  cream (`#EDE6D6`), bold sans, in capitals. Function keys have the same tile with dimmer labels.
- **Enter:** a brick-red tile (`#D3302A`) with a cream border and icon.
- **Space bar:** a small, quiet `PAPER SNOW`, letter-spaced.
- **Pop-ups, suggestions, the toolbar buttons and panels:** the same dark tiles with cream borders. The selected
  pop-up letter turns red.

## What's drawn and what moves

- **Snow caps:** a soft, lumpy cap of snow on the top edge of every key, drooping a little over both corners, with a
  thin grey shadow line under it. Caps stay in the top few dp of each key, clear of the letters, and are redrawn when
  the layout changes (?123, rotation). They're hidden while the emoji, clipboard, GIF, voice, translate or plugin
  panel is open.
- **Snowfall:** sparse cream dots in two sizes, falling slowly and leaning gently left, then right, over about nine
  seconds. At the defaults it falls at under half the speed of [Deck the Halls](../deck-the-halls/)' snow, at under a
  quarter of its density. Your finger nudges the flakes aside.
- **Handwritten letter:** rows of faint cursive loops behind the keys, showing only in the gaps, like the letter
  paper behind the launcher's tiles. They're not real words.
- **Sunset in the space bar:** cream line art of a red half-sun with short rays, setting behind two hatched hills,
  with a hatched round tree and two birds. It keeps to the bottom of the bar and its two ends, clear of the label.
- **Enter:** a small puff of a few snow flakes rises from the key. No glitter, confetti or sound.

## Settings

| Tab | Setting | Default |
|---|---|---|
| Style | Only animate while this style is applied | on |
| | Handwritten letter behind the keys | on |
| | Sunset in the space bar | on |
| Snow caps | Snow caps on the keys | on |
| | Cap height (1–5) | 3 |
| Snowfall | Falling snow | on |
| | How much snow (1–10) | 3 |
| | Fall speed (1–10) | 3 |
| | Snow position: in front of the keys (see-through) or behind them | in front |
| | A puff of snow from Enter | on |

**Presets:** Quiet (the defaults), Flurry (much more snow, a little faster, still slower than Deck the Halls'
default, and slightly taller caps), and Still (the skin only: no caps, letter, sunset, snowfall or puff).

**Only animate while this style is applied** (on by default): every switched-on plugin runs its script, whichever
style is applied. With this on, the caps, letter, sunset and snow go away while another style is applied, and come
back within a second when you apply Paper Snow again. Switch it off to keep them over another style.

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩, then **Install plugins**, and pick **Paper Snow**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/paper-snow/paper-snow.json
   ```
3. Enable it, then tap **Apply style** in its card.

## Permissions

None.

## Not quite like the launcher

- **Condensed letters:** the keyboard has no condensed font, so the labels are bold sans (weight 800) instead.
- **Uppercase letters:** the letters always show as capitals, like the launcher's labels, so they don't change with
  Shift. The Shift key's icon still shows its state.
- **The handwriting** is drawn, not a scan of a real letter: a real texture would need an image, which means a
  `.zip` plugin.

## Things to check on a phone

- Do the caps sit right on the top edge of each tile, or float above it or sink into it? (The script assumes
  `kb.keys()` gives each key's cell, with the tile drawn 2.5 dp inside it.)
- Are the top row's caps tall enough? They're kept below the keyboard's top edge, so if the top row starts right at
  the edge they'll be flatter than the others.
- Does the space-bar label sit clear of the sun, the tree and the birds?
- Can you see the handwritten letter between the keys, and is it faint enough?
- Do the caps go away when the emoji panel opens and come back after?
- Is the Script log in the plugin's card free of errors?

## Screenshots

[`screenshots/preview-mock.png`](screenshots/preview-mock.png) is a **mock**: the skin's colors on plain key tiles,
with the caps, sunset and handwriting exactly as the script draws them in the tests, and a scattering of snow. Fonts,
key sizes and spacing on a phone will differ. Phone screenshots will replace it.
