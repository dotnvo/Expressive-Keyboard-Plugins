# Snowy Night

A Christmas skin with gentle animation: a midnight-blue sky, frosted-glass keys and warm gold lights. Snow drifts down
over the keys, sparkles follow your finger, Enter bursts with gold, and a sleigh flies past now and then.

| | |
|---|---|
| File | [`snowy-night.json`](snowy-night.json) ([raw download](snowy-night.json?raw=true)) |
| id | `snowy.night.christmas` |
| Version | 1.1 ([changelog](CHANGELOG.md)) |
| Permissions | **None** |
| Engine | Rhino (default) |
| Status | Passes the mock tests. On a phone, the skin, sparkles and sleigh work; the snow fix in 1.1 is waiting to be tried. |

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
| | Fly now (button) | |
| Presets | Festive (default), Calm (light snow only), Still (skin only, no animation) | |

## Install

1. On your phone, open the [raw file](snowy-night.json?raw=true).
2. Either save it to the phone, or select all of the text and copy it.
3. In Expressive Keyboard, go to **Settings → Plugins and mods** and import it **from a file** or **from the clipboard**.
4. In the plugin's card, tap **Apply style** to switch the skin on. **Remove style** goes back to the default look.

The first sleigh flies about 15 seconds after the keyboard opens, so you can see it right away. Use **Fly now** to
see it again.

## Permissions

None. The animations use the keyboard's built-in particle system, which follows your finger without telling the mod
which key you pressed. The mod never reads what you type.

## Why the snow sits in front of the keys

The frosted-glass keys don't show what's drawn behind them, so snow behind the keys only shows in the thin gaps between
keys. In front, the flakes are small and partly transparent. If they ever make letters hard to read, set **Snow position**
to behind the keys.

## Things to check on a phone

- Are the letters easy to read on the frosted keys, in daylight too?
- Is the snow visible, and is it too fast, too slow, too much? Use the sliders, then tell me which values feel right
  so they can become the defaults.
- Does the sleigh look like a sleigh?
- Is the Script log in the plugin's card free of errors?

## Screenshots

None yet. They will go in [`screenshots/`](screenshots/).
