# Changelog: Snowy Night

## 1.4 (2026-12-04)

- New setting, on by default: **Only animate while this style is applied**. The snow, sparkles and sleigh stop while
  another plugin's style is applied, such as Deck the Halls, instead of running over it. Switch it off to mix them.

## 1.3 (2026-12-05)

- Fixed: snow sometimes didn't fall until the keyboard was closed and reopened. Right after the keyboard appears it can
  report a width of 0, and the snow wasn't set up again afterward. It now checks the keyboard size once a second while
  the keyboard is on screen and restarts the snow if needed. This also keeps the snow full-width after rotating the
  phone or switching to one-handed mode.

## 1.2 (2026-12-04)

- **Fly now** is now **Send the sleigh**. The settings screen can't open the keyboard, so the button used to do
  nothing; now it schedules the sleigh to fly a moment after the keyboard is next on screen.

## 1.1 (2026-12-04)

- Fixed: no snow appeared. Flakes were created just above the keyboard's top edge, and the keyboard removes particles
  outside its area, so every flake vanished at once. They now start inside the keyboard and wrap from bottom to top.
- Snow is now drawn in front of the keys by default, smaller and see-through, because glass keys hide anything behind
  them. New **Snow position** setting to put it back behind the keys.
- **Snow settles on top of keys** is now off by default, so flakes fall past the keys.

## 1.0 (2026-12-04)

First release.

- Snowy-night skin: midnight-blue gradient, frosted-glass keys, gold Enter key, ❄ space bar.
- Falling snow behind the keys, with amount and speed sliders.
- Sparkles under the finger, and a gold burst on Enter.
- A pixel-art sleigh that flies past every few minutes, with a Fly now button.
- Optional jingle on Enter.
- Festive, Calm and Still presets.
- No permissions.
