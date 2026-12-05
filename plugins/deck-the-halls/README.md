# Deck the Halls

A red-and-green Christmas skin. Evergreen keys with a thin gold edge and cream letters, cranberry function keys, a
candy-cane Enter key, and 🎄 🎁 ⛄ on the space bar. Snow falls, a string of twinkling lights hangs along the top between two
wreaths, with ornaments that sway and swing when you press space or Enter.

| | |
|---|---|
| File | [`deck-the-halls.json`](deck-the-halls.json) ([raw download](deck-the-halls.json?raw=true)) |
| id | `deck.halls.christmas` |
| Version | 1.3 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (37 checks), and tested on a Samsung Galaxy S24 Ultra. |

## What moves

- **Snow:** the same snowfall as [Snowy Night](../snowy-night/), with its own amount, speed and position.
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
| Style | Only animate while this style is applied | on |
| Lights | String of lights along the top | on |
| | Lights: Twinkle, Chase or Steady | Twinkle |
| | Twinkle speed (1–10) | 4 |
| | Wreaths in the top corners | on |
| Snow | Falling snow | on |
| | How much snow (1–10) | 4 |
| | Fall speed (1–10) | 4 |
| | Snow position: in front of the keys (see-through) or behind them | in front |
| Ornaments | Hanging ornaments | on |
| | How many (1–5) | 3 |
| | Swing when you press space, Enter or backspace | on |
| Sparkle | Glitter where you touch | on |
| | Confetti on Enter | on |
| | Sleigh bells on Enter | off |

**Presets:** Festive (the defaults), Calm (light snow, steady lights, still ornaments, no glitter or confetti), and Still (the skin
only, no decorations).

**Only animate while this style is applied** (on by default): every switched-on plugin runs its animations, whichever
style is applied. With this on, the lights, wreaths and ornaments go away while another style, such as Snowy Night, is
applied, and come back within a second when you apply Deck the Halls again. Switch it off to keep them over another
style. To mix both Christmas plugins, switch it off in the one whose style *isn't* applied.

## No period key on the letters?

That's a keyboard setting, not part of the skin, and it applies to every style. In Expressive Keyboard's settings, open
**Keys & buttons** and set **Key right of space** to **.** (and **Key left of space** to **,** if you like). To make
room, turn off **Language key**: you can still change language by swiping the space bar.

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩, then **Install plugins**, and pick **Deck the Halls**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/deck-the-halls/deck-the-halls.json
   ```
3. Enable it, then tap **Apply style** in its card.

Only one style is applied at a time. You can keep Snowy Night switched on as well: each one animates only while its
own style is applied (see the setting above).

## Permissions

None.

## Things to check on a phone

- Are the letters easy to read on the green keys?
- Do the lights and wreaths sit along the top without covering the top row's letters?
- Do the ornaments hang between keys, and swing when you press space?
- Is the Script log in the plugin's card free of errors?

## Screenshots

[`screenshots/preview-mock.png`](screenshots/preview-mock.png) is a preview of the decorations drawn by the tests on
plain keys, not the real skin. Phone screenshots will replace it.
