# Quick Phrases

Keep a list of the phrases you type a lot, like "On my way!" or your address, and type one with a tap.

| | |
|---|---|
| File | [`quick-phrases.js`](quick-phrases.js) ([raw download](quick-phrases.js?raw=true)) |
| id | `quick.phrases` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (27 checks), and tested on a Samsung Galaxy S24 Ultra. |

## Using it

1. Tap **🧩** on the keyboard's toolbar, then **Phrases**.
2. Tap a phrase. It's typed where the cursor is, and the keys come back.

**Add a phrase:** tap **Add phrase** at the bottom of the list, type it, and tap ✓.

**Change or delete one:** press and hold it. Edit the text and tap ✓, or clear it and tap ✓ to delete it.

While you add or change a phrase, the keys type into the plugin's own box above the keyboard, not into the app.

You can also edit the whole list at once in the plugin's card: one phrase per line. Write `{newline}` where a phrase
should start a new line, for example `Thanks,{newline}Sam`.

It starts with five example phrases. Change or delete them as you like.

## Settings

| Setting | Default |
|---|---|
| Your phrases, one per line | five examples |
| Add a space after the phrase | off |
| Go back to the keys after typing a phrase | on |

## Install

Install by link, so the app can update it for you later. With the [Plugin Installer](../plugin-installer/), open
**Import by link**, tap 🧩, then **Install plugins**, and pick **Quick Phrases**. Without it:

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/quick-phrases/quick-phrases.js
   ```
3. Review it (no permissions) and enable the mod.

Your phrases are stored in the plugin's settings, not in the file, so an update shouldn't touch them.

## Permissions

None. Typing text needs no permission, and the plugin never reads what you type.

## Things to check on a phone

- Does **Phrases** appear under 🧩, and does tapping a phrase type it?
- Does **Add phrase** open the box above the keyboard, and does the new phrase appear?
- Does pressing and holding a phrase let you change or delete it?
- Does the plugin's card show the same list after you add a phrase from the keyboard?
- Do your phrases survive a **Check plugin updates**?
- Is the Script log in the plugin's card free of errors?

## Screenshots

None yet. They will go in [`screenshots/`](screenshots/).
