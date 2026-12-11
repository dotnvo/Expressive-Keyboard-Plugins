# Expressive Keyboard Plugins

Plugins and mods for [Expressive Keyboard](https://github.com/kotlalipopus/Expressive-Keyboard), an open-source Android
keyboard. This is an unofficial, community collection: it is not part of the Expressive Keyboard project.

## Plugins

| Plugin | What it does | Permissions | Download |
|---|---|---|---|
| [Smart Markdown Lists](plugins/smart-markdown-lists/) | Enter continues bullets, checkboxes and numbered lists; indent/outdent buttons | `read_text` | [smart-markdown-lists.js](plugins/smart-markdown-lists/smart-markdown-lists.js?raw=true) |
| [Snowy Night](plugins/snowy-night/) | Christmas skin: frosted keys on a midnight sky, falling snow, sparkles, a passing sleigh | none | [snowy-night.json](plugins/snowy-night/snowy-night.json?raw=true) |
| [Deck the Halls](plugins/deck-the-halls/) | Red-and-green Christmas skin: snow, twinkling lights, wreaths, swinging ornaments, confetti on Enter | none | [deck-the-halls.json](plugins/deck-the-halls/deck-the-halls.json?raw=true) |
| [Hollow Holidays](plugins/hollow-holidays/) | Creepy-cute Halloween-meets-Christmas skin: a skeleton in a Santa hat, bats across the moon, a spider on backspace, ghosts on Enter, snow | none | [hollow-holidays.json](plugins/hollow-holidays/hollow-holidays.json?raw=true) |
| [Paper Snow](plugins/paper-snow/) | Quiet linocut-style Christmas skin to pair with Paper Launcher: dark paper tiles with cream edges, a snow cap on every key, slow sparse snowfall, a red sunset in the space bar | none | [paper-snow.json](plugins/paper-snow/paper-snow.json?raw=true) |
| [Paper Frontier](plugins/paper-frontier/) | Paper Snow's linocut look, set in space: a slow drifting starfield, the odd shooting star, a faint star chart between the keys, a red ringed planet in the space bar | none | [paper-frontier.json](plugins/paper-frontier/paper-frontier.json?raw=true) |
| [Paper Grand Line](plugins/paper-grand-line/) | The Paper skins' linocut look as an old sea chart on aged parchment: a ship bobbing in the space bar, rolling waves, gulls now and then, treasure from Enter | none | [paper-grand-line.json](plugins/paper-grand-line/paper-grand-line.json?raw=true) |
| [Clean Links](plugins/clean-links/) | Copy a link with tracking junk, get a "Paste clean link" chip; shortens Amazon links | `clipboard` | [clean-links.js](plugins/clean-links/clean-links.js?raw=true) |
| [Quick Phrases](plugins/quick-phrases/) | A **Phrases** list under 🧩: keep the phrases you type a lot and type one with a tap | none | [quick-phrases.js](plugins/quick-phrases/quick-phrases.js?raw=true) |
| [Plugin Installer](plugins/plugin-installer/) | An **Install plugins** list under 🧩 showing the plugins here you don't have yet; tap one to type its link into Import by link | `network` | [plugin-installer.js](plugins/plugin-installer/plugin-installer.js?raw=true) |

Status: all pass the mock tests and have been tested on a phone.

## Installing a plugin

Install by link. That's what lets the app update the plugin for you later.

1. Long-press the plugin's **Download** link above and copy the link.
2. In Expressive Keyboard, open **Settings → Plugins and mods** and tap **Import by link**, then paste it.
3. The keyboard lists the permissions the plugin asks for. Check them before you enable it.
4. For a skin, tap **Apply style** in the plugin's card.

Easier: install the [Plugin Installer](plugins/plugin-installer/) once this way. After that, open **Import by link**,
tap 🧩 on the keyboard, then **Install plugins**, and pick a plugin, and its link is typed in for you.

**Updating:** the app remembers the link a plugin came from. Tap **Check plugin updates** in **Settings → Plugins and
mods** and it offers any plugin whose version has gone up. After a new version is pushed, give GitHub about 5 minutes
before checking, because it caches the file for that long.

You can also save the file and import it **from a file** or **from the clipboard**, but then the app has no link to
check, so you'll have to import each new version by hand. Don't delete a plugin to reinstall it: deleting also makes
the app forget its link. Importing over it is enough.

Each plugin's folder has a README with its settings, permissions and known issues, and a CHANGELOG.

## Repository layout

```
plugins/<name>/        one folder per plugin
  <name>.js|.json|.zip the plugin file you import
  README.md            install steps, settings, permissions, known issues
  CHANGELOG.md
  screenshots/
catalog.json           the list of plugins the Plugin Installer downloads
docs/PLUGINS-EN.md     unofficial English translation of the plugin API guide
test/                  manifest checks and tests that run mods against a fake `kb` object
```

## Writing plugins

The API reference is [docs/PLUGINS-EN.md](docs/PLUGINS-EN.md), an unofficial English translation of the official
[PLUGINS.md](https://github.com/kotlalipopus/Expressive-Keyboard/blob/main/PLUGINS.md) (in Russian, and the source of
truth). The app's [built-in plugins](https://github.com/kotlalipopus/Expressive-Keyboard/tree/main/app/src/main/assets/plugins)
are good examples.

Conventions in this repo:

- **ids** are generic and dotted, such as `smart.markdown.lists`. No personal names.
- **Mods are ES5.** The default Rhino engine has no `async`/`await` or default parameters; avoid `let`, `const` and arrow
  functions too. Use `.then()` for anything asynchronous. Set `"scriptEngine": "quickjs"` in the manifest if you need QuickJS.
- **Bump `version` with every change** to a plugin file, and add a CHANGELOG entry. The app's **Check plugin
  updates** only offers a file whose version number is higher than the installed one.
- **Ask for the fewest permissions** that work, and explain each one in the plugin's README.
- Keep within the limits: 300 ms per script call, 64 actions, 60 HTTP requests a minute, `https://` only.
- On a phone, a mod's errors and `console.log` output show in its card under **Script log**.

### Adding a plugin

1. Create `plugins/<name>/` with the plugin file, `README.md` and `CHANGELOG.md`.
2. For anything with a script (a `.js` mod, or a `.json` plugin with a `script` field), add
   `test/plugins/<name>.test.js` (see the existing ones). `test/lib/mock-kb.js` is the fake `kb`: add any `kb` calls
   your plugin needs to it.
3. Add a row to the table above.
4. Add it to [catalog.json](catalog.json), the list the [Plugin Installer](plugins/plugin-installer/) downloads.
   When a plugin's version, name or permissions change, change them there too. The tests fail until the list matches
   the repo. The Plugin Installer itself doesn't need a new version for this.
5. Run the tests.

## Tests

Needs Node.js 18 or later; there are no dependencies.

```
npm test
```

This checks that every manifest is valid JSON with a valid id and name, that ids are unique, and that each plugin folder
has its README and CHANGELOG, then runs each mod's tests against the fake `kb`. GitHub Actions runs the same thing on
every push and pull request. Passing tests are not a substitute for trying a mod on a phone.

## Ideas

Not started yet:

- Typing-speed (WPM) meter
- Now-playing media controls
- A pixel pet that walks over the keys
- Tilt-driven liquid or particle effects

## License

[MIT](LICENSE), the same as Expressive Keyboard.
