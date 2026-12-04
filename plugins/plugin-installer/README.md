# Plugin Installer

An **Install plugins** list, under the keyboard's 🧩 button, that shows the plugins in this collection you don't have yet. Tap one, and its
link is typed into the **Import by link** box for you. No more finding and copying links.

| | |
|---|---|
| File | [`plugin-installer.js`](plugin-installer.js) ([raw download](plugin-installer.js?raw=true)) |
| id | `plugin.installer` |
| Version | 1.6 ([changelog](CHANGELOG.md)) |
| Permissions | none |
| Engine | Rhino (default) |
| Status | Passes the mock tests (43 checks), and tested on a Samsung Galaxy S24 Ultra. |

## Installing a plugin with it

1. In Expressive Keyboard, open **Settings → Plugins and mods** and tap **Import by link**. The keyboard opens for the
   link box.
2. Tap **🧩** on the keyboard's toolbar, then **Install plugins**. A list of plugins you don't have yet appears.
3. Tap **Type link** on the one you want. Its link is typed into the box, replacing anything already there.
4. Tap **Download**, check the permissions, and install.

It's an ordinary link install, so **Check plugin updates** keeps working for every plugin you install this way.

The list also shows **Type update link** for any plugin where the list has a newer version than yours, though
**Check plugin updates** does the same with fewer taps.

## What it can and can't see

Plugins can't install other plugins, and the app has no install link, so the last tap on **Download** is always yours.

To hide what you already have, it asks the keyboard which plugins are running. The keyboard only reports plugins that
are **switched on and have a script**. A plugin that's switched off, or one with no script (a plain skin or layout),
shows as not installed. Turn on **Show installed plugins** at the bottom of the list to see everything.

Every plugin in this collection so far has a script, so all of them are detected while switched on.

## Where the list comes from

The list is built into the plugin, so it needs no network permission. When a plugin is added to the collection or
updated, the list is updated too and this plugin's version goes up, so **Check plugin updates** brings in the new list.
A new plugin therefore shows up after you update the Plugin Installer.

## Install

Install by link, so the app can update it (and its list) for you later.

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/plugin-installer/plugin-installer.js
   ```
3. Review it (no permissions) and enable the mod.

## Permissions

None. Typing into the box needs no permission, and checking which plugins are running doesn't either.

## Things to check on a phone

- Does **Install plugins** appear under 🧩, and does it open the list?
- With **Import by link** open, does tapping **Type link** fill the box, and does **Download** then work?
- Does a second install replace the previous link in the box instead of adding to it?
- Are plugins you have installed and switched on hidden?
- Is the Script log in the plugin's card free of errors?

Only use **Type link** in the Import by link box: in any other text field it would replace that field's text too.

## Screenshots

None yet. They will go in [`screenshots/`](screenshots/).
