# Smart Markdown Lists

A mod that makes Enter continue Markdown lists, the way a desktop Markdown editor does.

| | |
|---|---|
| File | [`smart-markdown-lists.js`](smart-markdown-lists.js) ([raw download](smart-markdown-lists.js?raw=true)) |
| id | `smart.markdown.lists` |
| Version | 1.0 ([changelog](CHANGELOG.md)) |
| Permissions | `read_text` |
| Engine | Rhino (default) |
| Status | Passes the mock tests. Tested on a phone in several apps. |

## What it does

- **Continues lists on Enter:** `-`, `*` and `+` bullets, `- [ ]` task checkboxes (a checked box gives a new
  unchecked one), and numbered lists like `1.` and `1)`, counting up. Nested items keep their indentation.
- **Ends lists:** Enter on an empty item ends the list, or moves a nested item one level out.
- **Splits items:** Enter in the middle of an item splits it into two items.
- **Quotes (optional):** can continue `>` quotes. Off by default.
- **Leaves other text alone:** single-line fields, password fields and lines that aren't list items get a normal Enter.
- **Toolbar buttons:** adds ⇤ Outdent and ⇥ Indent.

## Settings

These appear in the mod's card under **Settings → Plugins and mods**.

| Setting | Default |
|---|---|
| Continue lists on Enter | on |
| Continue task checkboxes | on |
| Continue numbered lists | on |
| Continue `>` blockquotes | off |
| Enter on an empty indented item outdents it | on |
| Indent with: Tab, 2 spaces or 4 spaces | Tab |
| Indent / outdent buttons on the toolbar | on |
| Only in these apps: comma-separated package names, such as `md.obsidian` | empty (all apps) |

## Install

Install by link, so the app can update it for you later.

1. In Expressive Keyboard, go to **Settings → Plugins and mods** and tap **Import by link**.
2. Paste this link:
   ```
   https://github.com/dotnvo/Expressive-Keyboard-Plugins/blob/main/plugins/smart-markdown-lists/smart-markdown-lists.js
   ```
3. Review the permission request (`read_text` only) and enable the mod.

## Update

Because it was installed by link, the app remembers where it came from. In **Settings → Plugins and mods**, tap
**Check plugin updates**. It offers the new version whenever this file's version number goes up. There's no need to
delete the old one first. After a new version is pushed, give GitHub about 5 minutes before checking.

If you installed from a file or the clipboard instead, either reinstall once by link, or import the new file the same
way. It has the same id, so it replaces the old one.

## Permissions

- `read_text`: reads the current line around the cursor, to see whether it is a list item. Nothing is stored or sent anywhere,
  and the mod does not use the network.

## Tested on a phone

- Bullets, numbered lists and checkboxes continue on Enter.
- Enter on an empty item ends the list, and on an empty nested item moves it out one level.
- Pressing Enter mid-word (while the word is still underlined) works.
- The ⇤ and ⇥ toolbar buttons work.
- It worked in several apps, and the Script log showed no errors.

Checkboxes and numbered lists are most useful in note-taking apps that don't continue lists themselves. To keep the mod
out of chat apps, list your note apps under **Only in these apps**.

## Known issues

- Some apps handle Enter themselves (for example, a chat app that sends on Enter). The mod may not fire in those, or may
  fight with the app. Use **Only in these apps** if that happens.

If something goes wrong, open the mod's card and check **Script log** for errors.

## Screenshots

None yet. They will go in [`screenshots/`](screenshots/).
