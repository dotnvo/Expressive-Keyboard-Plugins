# Hollow Holidays

A creepy-cute skin for the weeks when Halloween runs into Christmas. Midnight-purple keys with bone-white letters,
plum function keys with a stitched edge, a glowing jack-o'-lantern Enter, and 🎃 🦇 🎄 on the space bar. Green fog
glows along the bottom, and a full moon hangs in the top corner.

| | |
|---|---|
| File | [`hollow-holidays.json`](hollow-holidays.json) ([raw download](hollow-holidays.json?raw=true)) |
| id | `hollow.holidays` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (47 checks), and tested on a Samsung Galaxy S24 Ultra. |

## Who's there

- **Mister Marrow:** a friendly skeleton who peeks in from the top-left corner in a Santa hat. He blinks now and then,
  bobs when you press Enter, and his pom-pom bounces when you press space.
- **Bats** fly across the top, past the moon, every 6 to 14 seconds.
- **A spider** drops on its thread above the backspace key when you press backspace, swings a little, and climbs back
  up after a few quiet seconds.
- **Ghosts** float up from the Enter key and fade away.
- **Lights and snow:** a string of orange, purple, green and red lights twinkles along the top over a light snowfall.

Other keys can't make anything move: seeing which letter you pressed would need the `read_text` permission.

Everything except the spider and the ghosts sits in a thin band along the top edge, so the letters stay readable.
The spider and the ghosts are only there for a moment.

## Settings

| Tab | Setting | Default |
|---|---|---|
| Style | Only animate while this style is applied | on |
| Characters | Mister Marrow peeks in from the corner | on |
| | Santa hat | on |
| | Bats fly past now and then | on |
| | A spider drops when you press backspace | on |
| | Ghosts rise from Enter | on |
| Sky | Full moon in the corner | on |
| | String of spooky lights | on |
| | Falling snow | on |
| | How much snow (1–10) | 2 |
| | Snow position: in front of the keys (see-through) or behind them | in front |
| Extras | Green sparks where you touch | off |
| | Spooky music-box chime on Enter | off |

**Presets:** Hollow Holidays (the defaults), Just Halloween (no Santa hat, lights or snow), and Still (the skin
only, nothing moves).

**Only animate while this style is applied** (on by default): every switched-on plugin runs its animations, whichever
style is applied. With this on, Mister Marrow and friends go away while another style is applied, and come back within
a second when you apply Hollow Holidays again. Switch it off to keep them over another style.

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩, then **Install plugins**, and pick **Hollow Holidays**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/hollow-holidays/hollow-holidays.json
   ```
3. Enable it, then tap **Apply style** in its card.

No period key on the letters? See [Deck the Halls](../deck-the-halls/#no-period-key-on-the-letters): it's a keyboard
setting that applies to every style.

## Permissions

None.

## Things to check on a phone

- Are the letters easy to read on the dark keys?
- Is Mister Marrow easy to make out in the corner, and is he clear of the Q key's letter?
- Are the bats visible against the sky?
- Does the spider drop above backspace, and do the ghosts rise from Enter?
- Is the Script log in the plugin's card free of errors?

## Screenshots

[`screenshots/preview-mock.png`](screenshots/preview-mock.png) is a hand-drawn preview of the look, not the real
keyboard. Phone screenshots will replace it.
