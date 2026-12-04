# Snowy Night

A Christmas skin with gentle animation: a midnight-blue sky, frosted-glass keys and warm gold lights. Snow drifts down
over the keys, sparkles follow your finger, Enter bursts with gold, and a sleigh flies past now and then.

| | |
|---|---|
| File | [`snowy-night.json`](snowy-night.json) ([raw download](snowy-night.json?raw=true)) |
| id | `snowy.night.christmas` |
| Version | 1.4 ([changelog](CHANGELOG.md)) |
| Permissions | **None** |
| Engine | Rhino (default) |
| Status | Passes the mock tests, and tested on a Samsung Galaxy S24 Ultra. |

## What it does

- **Skin:** a dark blue gradient sky with soft gold, ice-blue and red glows. Keys are frosted glass with white letters.
  Enter is gold, and the space bar shows ❄.
- **Snow:** falls slowly over the keys. The flakes are small and see-through so letters stay readable, and your finger
  pushes them aside. You can move the snow behind the keys instead, or let it settle on the tops of keys.
- **Sparkles:** small gold sparkles where your finger touches.
- **Enter:** a burst of gold, white and red from the Enter key. Enter still works as normal.
- **Sleigh:** a small pixel-art sleigh with a reindeer flies across the top of the keyboard every few minutes. It takes
  about 5 seconds and doesn't block typing.
- **Jingle:** an optional two-note chime on Enter. Off by default.

## Settings

In the mod's card under **Settings → Plugins and mods**:

| Tab | Setting | Default |
|---|---|---|
| Style | Only animate while this style is applied | on |
| Snow | Falling snow | on |
| | How much snow (1–10) | 4 |
| | Fall speed (1–10) | 4 |
| | Snow position: in front of the keys (see-through) or behind them | in front |
| | Snow settles on top of keys | off |
| Sparkles | Sparkles where you touch | on |
| | Sparkle color | gold |
| | Gold burst on Enter | on |
| | Jingle on Enter | off |
| Sleigh | Sleigh flies past | on |
| | Every how many minutes (1–15) | 3 |
| | Send the sleigh (button): it flies a moment after the keyboard is next on screen | |
| Presets | Festive (default), Calm (light snow only), Still (skin only, no animation) | |

**Only animate while this style is applied** (on by default): every switched-on plugin runs its animations, whichever
style is applied. With this on, the snow and sleigh stop while another style, such as Deck the Halls, is applied, and
come back within a second when you apply Snowy Night again. Switch it off to keep snow falling over another style.

## Install

Install by link, so the app can update it for you later.

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/snowy-night/snowy-night.json
   ```
3. In the plugin's card, tap **Apply style** to switch the skin on. **Remove style** goes back to the default look.

The first sleigh flies about 15 seconds after the keyboard opens, so you can see it right away. To see it again, tap
**Send the sleigh** in the plugin's settings, then open the keyboard: it flies a moment later. (The settings screen
can't open the keyboard, so the button schedules the flight instead.)

## Update

Because it was installed by link, the app remembers where it came from. In **Settings → Plugins and mods**, tap
**Check plugin updates**. It offers the new version whenever this file's version number goes up. There's no need to
delete the old one first. After a new version is pushed, give GitHub about 5 minutes before checking.

If you installed from a file or the clipboard instead, either reinstall once by link, or import the new file the same
way. It has the same id, so it replaces the old one.

## Permissions

None. The animations use the keyboard's built-in particle system, which follows your finger without telling the mod
which key you pressed. The mod never reads what you type.

## Why the snow sits in front of the keys

The frosted-glass keys don't show what's drawn behind them, so snow behind the keys only shows in the thin gaps between
keys. In front, the flakes are small and partly transparent. If they ever make letters hard to read, set **Snow position**
to behind the keys.

## Tested on a phone

On a Samsung Galaxy S24 Ultra:

- Letters are easy to read on the frosted keys, with the snow in front.
- Snow is visible, and the amount and speed sliders work. Heavy snow looks good.
- Sparkles, the gold Enter burst and the sleigh all work. The sleigh is recognizable as a sleigh.
- **Send the sleigh** and **Check plugin updates** (installed by link) work.
- The Script log shows no errors.

## Screenshots

None yet. They will go in [`screenshots/`](screenshots/).
