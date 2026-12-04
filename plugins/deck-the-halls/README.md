# Deck the Halls

A red-and-green Christmas skin. Evergreen keys with a thin gold edge and cream letters, cranberry function keys, a
candy-cane Enter key and a "Merry Christmas" space bar. A string of twinkling lights hangs along the top between two
wreaths, with ornaments that sway and swing when you press space or Enter.

| | |
|---|---|
| File | [`deck-the-halls.json`](deck-the-halls.json) ([raw download](deck-the-halls.json?raw=true)) |
| id | `deck.halls.christmas` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (25 checks). **Not yet tried on a phone.** |

## What moves

- **Lights:** a string of red, green, gold and warm-white bulbs drapes across the top in gentle swags. Pick
  **Twinkle**, **Chase** or **Steady**, and how fast.
- **Wreaths:** one in each top corner, with a red bow.
- **Ornaments:** baubles hang from the light string in the gaps between top-row keys, so they don't cover letters.
  They sway a little on their own and swing when you press space, Enter or backspace. (Other keys can't move them:
  seeing which letter you pressed would need the `read_text` permission.)
- **Glitter** where you touch, and a **confetti burst** from the Enter key.
- **Sleigh bells** on Enter, off by default.

Everything sits in a thin band along the top edge of the keyboard, so the letters stay readable.

## Settings

| Tab | Setting | Default |
|---|---|---|
| Lights | String of lights along the top | on |
| | Lights: Twinkle, Chase or Steady | Twinkle |
| | Twinkle speed (1–10) | 4 |
| | Wreaths in the top corners | on |
| Ornaments | Hanging ornaments | on |
| | How many (1–5) | 3 |
| | Swing when you press space, Enter or backspace | on |
| Sparkle | Glitter where you touch | on |
| | Confetti on Enter | on |
| | Sleigh bells on Enter | off |

**Presets:** Festive (the defaults), Calm (steady lights, still ornaments, no glitter or confetti), and Still (the skin
only, no decorations).

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩 and pick **Deck the Halls**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/deck-the-halls/deck-the-halls.json
   ```
3. Enable it, then tap **Apply style** in its card.

Only one skin is active at a time, so applying this one replaces Snowy Night's look. Snowy Night's snow and sleigh
keep running if it's still switched on; switch it off to have just this one.

## Permissions

None.

## Things to check on a phone

- Are the letters easy to read on the green keys?
- Do the lights and wreaths sit along the top without covering the top row's letters?
- Do the ornaments hang between keys, and swing when you press space?
- Does "Merry Christmas" fit on the space bar?
- Is the Script log in the plugin's card free of errors?

## Screenshots

[`screenshots/preview-mock.png`](screenshots/preview-mock.png) is a preview of the decorations drawn by the tests on
plain keys, not the real skin. Phone screenshots will replace it.
