# Paper Frontier

[Paper Snow](../paper-snow/)'s linocut print look, set in space. Near-black paper tiles with a thin cream edge and bold
cream capital letters sit on warm charcoal paper with a faint grain, and Enter is brick red. A slow starfield drifts
past with the odd shooting star, a faint star chart shows between the keys, and a red ringed planet rises over the
moon in the space bar.

It's designed to pair with the Paper Launcher home screen: the same charcoal, cream line art and single red accent.

| | |
|---|---|
| File | [`paper-frontier.json`](paper-frontier.json) ([raw download](paper-frontier.json?raw=true)) |
| id | `paper.frontier` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (73 checks), not yet tested on a phone. |

## The look

The skin is exactly Paper Snow's, so it shows even with every setting below switched off:

- **Background:** warm charcoal paper (`#2A2826`) with a fine grain.
- **Keys:** near-black tiles (`#161514`) with a 1.5 dp cream border (`#E9E3D5`), 3 dp corners and no shadow. Labels
  are cream (`#EDE6D6`), bold sans, in capitals. Function keys have dimmer labels.
- **Enter:** a brick-red tile (`#D3302A`).
- **Space bar:** no text.
- **Pop-ups, suggestions, toolbar buttons and panels:** the same dark tiles with cream borders.

## What's drawn and what moves

- **Starfield:** sparse cream stars drifting slowly to the left, wrapping round from the left edge to the right. The
  bigger ones drift faster, as if nearer, and a few of them are red. The field starts full, and your finger nudges
  the stars aside.
- **Shooting stars:** every 15 to 40 seconds, a short cream streak crosses the upper part of the keyboard and fades
  out in under a second.
- **Star chart:** faint scattered stars, a few constellations joined by thin lines, and two wide orbit arcs behind the
  keys, showing only in the gaps, like a chart printed on the paper.
- **Planet in the space bar:** cream line art of a red planet with a tilted ring, rising over the hatched edge of the
  moon, with two craters, a few stars and a little rocket (with a red window) climbing away on a dotted trail.
- **Enter:** a few cream and red sparks shoot straight up from the key, like a launch. No sound.

The planet scene and shooting stars are hidden while the emoji, clipboard, GIF, voice, translate or plugin panel is
open.

## Settings

| Tab | Setting | Default |
|---|---|---|
| Style | Only animate while this style is applied | on |
| | Star chart behind the keys | on |
| | Planet in the space bar | on |
| Stars | Drifting stars | on |
| | How many stars (1–10) | 3 |
| | Drift speed (1–10) | 3 |
| | Star position: in front of the keys (see-through) or behind them | in front |
| | Shooting stars now and then | on |
| | Launch sparks from Enter | on |

**Presets:** Quiet (the defaults), Warp (many more stars, drifting faster), and Still (the skin only: no chart,
planet, stars, shooting stars or sparks).

**Only animate while this style is applied** (on by default): every switched-on plugin runs its script, whichever
style is applied. With this on, everything Paper Frontier draws goes away while another style is applied (Paper Snow,
say), and comes back within a second when you apply Paper Frontier again. Switch it off to keep the stars over another
style.

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩, then **Install plugins**, and pick **Paper Frontier**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/paper-frontier/paper-frontier.json
   ```
3. Enable it, then tap **Apply style** in its card.

You can keep Paper Snow switched on as well: each one draws only while its own style is applied.

## Permissions

None.

## Things to check on a phone

- Do the stars drift smoothly from right to left, and wrap round instead of thinning out?
- Does a shooting star show up now and then, and look like a streak, not a dot?
- Does the planet's ring look right where it crosses the planet?
- Can you see the star chart between the keys, and is it faint enough?
- Is the Script log in the plugin's card free of errors?

## Screenshots

[`screenshots/preview-mock.png`](screenshots/preview-mock.png) is a **mock**: the skin's colors on plain key tiles,
with the planet scene, star chart and a shooting star exactly as the script draws them in the tests, and a scattering
of stars. Fonts, key sizes and spacing on a phone will differ. Phone screenshots will replace it.
