# Expressive Keyboard Plugins and Mods

> **Unofficial translation.** This file is not maintained by the Expressive Keyboard project. The original, in Russian, is
> [PLUGINS.md](https://github.com/kotlalipopus/Expressive-Keyboard/blob/main/PLUGINS.md) and is the source of truth: where
> the two differ, follow the original. The original may also have changed since this translation was made.

> English translation of [PLUGINS.md](https://github.com/kotlalipopus/Expressive-Keyboard/blob/main/PLUGINS.md) (original in Russian). Translated December 2026; API version 4. Code, field names and values are unchanged; Russian text inside examples has been translated.

A plugin is imported in **Settings → Plugins and mods**, from a file or from the clipboard. There are three kinds:

| File | Contents |
|---|---|
| `.json` | Declarative plugin: actions, shortcuts, symbols, themes, skins, settings, layouts, icons, languages. Can also contain a script in the `script` field |
| `.js` | **Mod**: JavaScript; the manifest is JSON inside a `/* @plugin { … } */` comment at the start of the file |
| `.zip` | Mod with files: `plugin.json` + `main.js` + images and data (up to 8 MB) |

A mod's script receives a `kb` object and can react to key presses and words, insert and change text,
add its own panels, buttons, keys and suggestions, store data, use the network, change icons, language and settings,
**draw and animate anything over the keyboard**, know where each key is, "press" keys, and change the layout
and look on the fly. For example, you can make a character that walks across the keys and types (example below).
The script runs in a sandbox: no access
to Java or other apps' files (a mod has its own folder, `kb.files`); anything involving text, network, links and AI requires permissions; each call is time-limited (300 ms, loading 2 s), so a hung mod won't
freeze the keyboard. Errors and `console.log` output appear in the plugin's card ("Script log").

By default scripts run on Rhino. To use QuickJS for a specific mod, add
`"scriptEngine": "quickjs"` to its manifest. The field works for `.json`, for the `@plugin` comment in `.js`
and for the manifest inside a `.zip`. Both engines use the same `kb.*` API and can run at the same time.

Built-in examples: the mods "Notes", "Calculator", "Guillemets «»", "Studio" (piano, drawing on the keyboard, input field, text-to-speech, custom settings; `.js`), "Effects" (particles, liquid, shader, tilt, tabs and settings presets; `.js`), and the skins "Liquid Glass", "Neon",
"Neumorphism" (`app/src/main/assets/plugins/`). Templates: **Save example mod (.js)** and **Save example plugin**.

On the keyboard, plugins are opened with the 🧩 button on the toolbar (the grid button at the top left).

## Common fields

| Field | Required | Description |
|---|---|---|
| `id` | yes | 2–64 characters: `A-Z a-z 0-9 . _ -`. Re-importing with the same `id` updates the plugin |
| `name` | yes | Name |
| `version`, `author`, `description` | no | Shown in the list |
| `icon` | no | Emoji, short text, `@icon` or `data:image/png;base64,…` (see "Icons") |
| `permissions` | no | `network` — internet, `read_text` — read the text being typed, `clipboard` — read the clipboard, `launch` — open links, apps and "Share", `ai` — AI requests using the user's key, `sensors` — phone tilt and rotation, `microphone` — volume and frequencies from the microphone, `app_info` — which app the user is typing in |
| `config` | no | The mod's own settings — shown in its card (see "Mod settings") |
| `script` | no | The mod's JavaScript (a string or an array of strings) |
| `scriptEngine` | no | `rhino` (default) or `quickjs` |
| `enabledByDefault` | no | `false` — a built-in plugin starts disabled |

At least one of these blocks must be present: `script`, `actions`, `shortcuts`, `symbols`, `theme`, `skin`, `settings`,
`layouts`, `variants`, `icons`, `languages` or `dictionary`.

When a plugin with permissions is installed, the keyboard shows exactly what it will be able to do.

# Mods: JavaScript API

```js
/* @plugin
{ "id": "my.mod", "name": "My mod", "permissions": ["read_text"] }
*/
kb.on("word", function (e) { console.log("word typed", e.word); });
kb.addButton({ title: "Hello", icon: "👋", toolbar: true, onClick: function () { kb.commit("Hello!"); } });
```

Full example: **Settings → Plugins and mods → Save example mod (.js)**.

## Events: `kb.on(event, function)`

| Event | Argument | What you can return |
|---|---|---|
| `key` | `{ text }` — the letter/symbol pressed | a string — type it instead of the symbol; `false` — cancel the press. *read_text* |
| `word` | `{ word, previous }` — a word was just finished | — *read_text* |
| `suggest` | `{ word, previous }` — while a word is being typed | an array of strings — suggestions at the sides of the suggestion bar. *read_text* |
| `space` / `enter` / `backspace` | — | `false` — cancel the default action |
| `start` | `kb.field()` — an input field was opened | — *read_text* |
| `finish`, `show`, `hide` | — | field closed / keyboard shown / hidden |
| `language` | language code | — |
| `clipboard` | the copied text | — *clipboard* |
| `press` | `{ label, type }` — any key pressed (`a`, `space`, `enter`, `shift`…) | — *read_text* |
| `frame` | milliseconds since the last frame | ~30 times per second while the keyboard is on screen — for animations |
| `selection` | `{ start, end }` — cursor or selection moved | — *read_text* |
| `pick` | `{ word }` — a suggestion was chosen | `false` — don't insert it. *read_text* |
| `autocorrect` | `{ word, correction }` — space is about to correct the word (`correction` may be `null`) | a string — your own correction; `false` — don't correct. *read_text* |
| `voice` | `{ text }` — a phrase was recognized by voice | a string — insert it instead; `false` — don't insert. *read_text* |
| `glide` | `{ word, alternatives }` — a word was recognized from swipe typing | a string — insert it instead; `false` — cancel. *read_text* |
| `panel` | `keyboard`, `emoji`, `clipboard`, `voice`, `plugins`, `translate`, `script_input`… | a panel was opened |
| `shift` | `off`, `single`, `caps` | Shift state changed |
| `device` | `kb.device()` | screen rotation, system theme change |
| `touch` | `{ type, x, y, pointer }`, `type` — `down`, `move`, `up` | touches on the keyboard while `kb.captureTouches()` is on |
| `message` | `{ from, name, data }` | a message from another mod (`kb.broadcast`) |
| `option` | `{ id, value }` | a mod setting changed, a button or settings preset was pressed |
| `pointer` | `{ type, x, y, pointer }`, `type` — `down`, `move`, `up` | finger on the keyboard; keys keep working as usual. Moves arrive up to 30 times per second. *read_text*: the coordinates reveal what is being typed |
| `tilt` | `{ x, y, z }`, roughly −1 to 1 | phone tilt, up to 30 times per second. *sensors* |
| `gyro` | `{ x, y, z }`, rad/s | phone rotation. *sensors* |
| `audio` | `{ level, bands }`: 0..1 and 8 bands from low to high | after `kb.audio.start()`, 20 times per second. *microphone* |
| `app` | `{ package, name, color }`, `color` — the main color of the app icon | another app's field was opened. *app_info* |

In password fields and in incognito mode, `pointer`, `tilt`, `gyro`, `audio` and `app` are not delivered. Sensors and the microphone work
only while the keyboard is on screen; while voice input is open, the microphone belongs to it. A mod never receives the actual audio.

`kb.off(event)` removes all handlers for the event.

## Typing and reading text

| Function | Description |
|---|---|
| `kb.commit(text)` | Insert text into the field |
| `kb.deleteBefore(n)` / `kb.deleteAfter(n)` | Delete n characters before / after the cursor |
| `kb.replaceBefore(n, text)` | Delete n characters before the cursor and insert text |
| `kb.textBefore(n = 200)` / `kb.textAfter(n)` | Text before / after the cursor. *read_text* |
| `kb.selectedText()` / `kb.currentWord()` | Selection / the word before the cursor. *read_text* |
| `kb.setSelection(start, end)` | Select text or move the cursor |
| `kb.key(name)` | `enter`, `space`, `backspace`, `tab`, `left`, `right`, `up`, `down`, `home`, `end`, `select_all`, `copy`, `cut`, `paste`, `undo`, `redo`, `delete_word`, `escape`, `shift`, `language` |
| `kb.setSuggestions([...], onPick)` | Show your own words in the suggestion bar. With `onPick(word, index)` the choice goes to the mod instead of being inserted |
| `kb.setComposing(text)` / `kb.finishComposing()` | Your own "composing" (underlined) word / commit it. Combined with a `key` event that returns `false`, this gives you your own input method |
| `kb.cursor()` | `{ start, end }` — cursor position in the field. *read_text* |
| `kb.allText()` | All text in the field. *read_text* |
| `kb.replaceSelection(text)` / `kb.replaceAll(text)` | Replace the selection / all text in the field |
| `kb.sendKey(key, { ctrl, alt, shift, meta })` | A real key: `"a"`, `"f5"`, `"tab"`, `"escape"`, `"page_up"`, `"delete"` or an Android key code. `kb.sendKey("z", { ctrl: true })` — Ctrl+Z |
| `kb.editorAction(name)` | Field action: `search`, `send`, `go`, `next`, `previous`, `done` |
| `kb.commitImage(src)` | Insert an image (`data:image/…` or a file from the .zip) if the field accepts images. Returns `true`/`false` |

## Keyboard

| Function | Description |
|---|---|
| `kb.language()` / `kb.setLanguage(id)` / `kb.languages()` | Current language / change it / enabled languages |
| `kb.shift()` / `kb.setShift(s)` | `off`, `single`, `caps` |
| `kb.field()` | `{ package, inputType, password, multiLine, action, hint }` |
| `kb.openPanel(id)` / `kb.closePanel()` | `keyboard`, `emoji`, `clipboard`, `translate`, `gif`, `voice`, `plugins`, `plugin:<mod id>/<panel id>` |
| `kb.status(text)` / `kb.toast(text)` | Status line on the plugins panel / pop-up message |
| `kb.vibrate(ms)` / `kb.hide()` | Vibrate / hide the keyboard |
| `kb.clipboard()` / `kb.copy(text)` | Clipboard history (*clipboard*) / copy |
| `kb.setIcon(slot, spec)` / `kb.resetIcon(slot)` | Replace an icon (slots are listed in the `icons` section) |
| `kb.settings.get(key)` / `kb.settings.set(key, value)` | Any setting from the `settings` section |

## Your own UI

```js
kb.addButton({ id, title, icon, toolbar: true, onClick })   // button on the mod's tab and (toolbar) on the toolbar
kb.removeButton(id)
kb.addPanel({ id, title, icon, render })                     // your own tab on the plugins panel
kb.refresh()                                                 // redraw panels (calls render again)
kb.addCommand(name, fn)                                      // command for a layout key { "label": "λ", "action": "name" }
```

`render()` returns an array of elements:

| Element | Fields |
|---|---|
| `{ type: "text" }` | `text`, `size`, `bold`, `color`, `center` |
| `{ type: "button" }` | `text`, `icon`, `accent`, `wide`, `onClick(value)`, `value` |
| `{ type: "row" }` / `{ type: "column" }` | `children: [...]` (a row wraps onto a new line if it doesn't fit) |
| `{ type: "grid" }` | `items: ["😀", { text, icon, value }]`, `minWidth`, `height`, `columns`, `onClick(value)`. `columns` sets a fixed number of columns (e.g. calculator: `columns: 4`), `minWidth` sets the minimum cell width when wrapping |
| `{ type: "image" }` | `src` (`data:image/…` or `kb.asset("pic.png")`), `size`, `onClick` |
| `{ type: "spacer" }` | `size` |
| `{ type: "input" }` | `title`, `hint`, `value`, `onChange(text)`, `onSubmit(text)` — when tapped, the keyboard types into this field |
| `{ type: "toggle" }` | `text`, `checked`, `onChange(checked)` |
| `{ type: "slider" }` | `text`, `value`, `min`, `max`, `step`, `onChange(value)` (when the finger is released) |
| `{ type: "progress" }` | `value` 0..1; without `value` — an indeterminate bar |
| `{ type: "divider" }` | Divider |
| `{ type: "box" }` | Card: `children`, `color`, `radius`, `padding`, `border`, `onClick(value)`, `value` |
| `{ type: "tabs" }` | Pill tabs: `items` (like `grid`), `selected`, `onClick(value)` |
| `{ type: "canvas" }` | Canvas: `height`, `items` (same elements as `kb.overlay`), `onTap({ x, y })` |
| `{ type: "scroll" }` | Scroll area: `children`, `horizontal`, `height` (maximum height) |

Extra fields: `text` also has `align` (`start`, `center`, `end`), `maxLines`, `mono`, `italic`; `button` also has `color`, `textColor`,
`onLongClick(value)`, `disabled`.

After an element is tapped, the panel redraws automatically.

### Text input inside a mod

```js
kb.prompt({ title: "Search", hint: "What to find?", value: "" }, function (text) {
  if (text === null) return;            // closed with the ← button
  kb.commit("Searching: " + text);
});
kb.input({ title: "Name" }).then(function (name) { kb.toast("Hello, " + name); });   // same, with a promise
kb.closePrompt();
```

While the field is open, a mod bar sits above the keyboard (← close, ✓ submit), and keys type into it instead of the app.
Enter also submits. You can open the next field right inside the handler — that's how multi-step dialogs are made.

### Mod screen

Declare `"permissions":["screen"]` and `"display":"fullscreen"` in the manifest. Other modes: `landscape`, `landscape-right` and `floating`.
After permission is granted in the mod's card, call `kb.screenOpen({keys:false, panel:"main", exit:"topEnd"})` from a button handler.
A floating card requires a panel id, and its size in dp can be set with the `width` and `height` fields.
The screen closes with the ✕ button, via `kb.screenClose()`, or when the keyboard is hidden. The `screen` event passes `{open,mode}`.

## Drawing over the keyboard, and keys

The mod's layer sits on top of the keys and doesn't interfere with typing. Coordinates and sizes are in dp from the top-left corner of the keyboard.

| Function | Description |
|---|---|
| `kb.overlay([...])` / `kb.clearOverlay()` | Draw a set of elements (replaces the previous one) / remove it |
| `kb.background([...])` / `kb.clearBackground()` | Same, but **under the keys**: above the keyboard background, with keys on top — for live backgrounds, waves, particles. Glass keys refract the theme's normal background, not this layer |
| `kb.keyboardSize()` | `{ width, height }` |
| `kb.keys()` | All keys: `[{ label, type, x, y, w, h, cx, cy }]` (`label` is a letter or `space`, `enter`, `shift`, `backspace`, `symbols`, `globe`, `emoji`) |
| `kb.keyRect(label)` | Rectangle of one key, or `null` |
| `kb.pressKey(label, { type: true })` | Press animation; `type: false` — animation only, no input |
| `kb.colors()` | Current colors: `background`, `key`, `keyText`, `func`, `funcText`, `accent`, `accentText` |
| `kb.setLayout(id, rows)` / `kb.setLayout(id, null)` | Your own layout on the fly (row format as in `layouts`) / restore the normal one |
| `kb.setSkin({...})` / `kb.setSkin(null)` | Skin on the fly (format as in `skin`) / remove it |
| `kb.captureTouches(true/false)` | The mod's layer captures touches (`touch` event) and keys are not pressed meanwhile — for games and finger drawing. A ✕ is always shown in the keyboard corner while this is on: it releases the capture, and the mod gets `touch` with `type: "cancel"` |

`kb.overlay` elements:

| Element | Fields |
|---|---|
| `{ type: "rect" }` | `x`, `y`, `w`, `h`, `color`, `radius`, `stroke` (outline width; 0 — filled) |
| `{ type: "circle" }` | `x`, `y` (top-left corner), `r` or `w`/`h`, `color`, `stroke` |
| `{ type: "line" }` / `{ type: "path" }` | `points: [[x, y], …]`, `color`, `width`, `closed`, `fill` |
| `{ type: "text" }` | `x`, `y`, `text`, `size`, `color`, `bold`, `center` |
| `{ type: "pixels" }` | Pixel art: `x`, `y`, `scale` (pixel size), `rows: ["..##..", …]`, `palette: { "#": "#D97757" }`, `flipX` |
| `{ type: "image" }` | `x`, `y`, `w`, `h`, `src` (`data:image/…` or `kb.asset("pic.png")`), `flipX` |

All elements have `alpha` (0..1) and `rotation` (degrees).

Example: a character walks from key to key and "presses" them.

```js
/* @plugin
{ "id": "my.walker", "name": "Pet", "icon": "🐾" }
*/
var SPRITE = ["..####..", ".######.", "##.##.##", "########", ".#.##.#.", "#.#..#.#"];
var x = 20, y = 20, target = null, flip = false;
kb.on("frame", function (dt) {
  if (!target) {
    var keys = kb.keys().filter(function (k) { return k.type === "character"; });
    if (!keys.length) return;
    target = keys[Math.floor(Math.random() * keys.length)];
  }
  var dx = target.cx - x, dy = target.cy - 12 - y, d = Math.sqrt(dx * dx + dy * dy);
  var step = 0.12 * dt;                       // speed: 120 dp per second
  if (d <= step) {
    kb.pressKey(target.label, { type: false }); // animation only — nothing is typed into the field
    target = null;
  } else { x += dx / d * step; y += dy / d * step; flip = dx < 0; }
  kb.overlay([{ type: "pixels", x: x - 12, y: y - 9, scale: 3, rows: SPRITE, palette: { "#": "#D97757" }, flipX: flip }]);
});
```

## Effects: particles, shaders, key tilt

The script runs on an interpreter and can't compute thousands of objects per frame, so the keyboard itself does the heavy work:
the mod only sets parameters. `kb.supports(name)` checks for a capability: `shader`, `postEffect`, `labelBlur`, `sensors`, `microphone`.

### Particles

Up to 20,000 particles (liquid — up to 3,000), up to 8 systems per mod. They bounce off keys and react to the finger and tilt on their own,
without a single script call, so no permissions are needed for this.

| Function | Description |
|---|---|
| `kb.particles.set(name, settings)` | Create a system or change its settings on the fly |
| `kb.particles.emit(name, { count, x, y, w, h, speed, angle, spread })` | Emit particles from a point or rectangle; angles in degrees, 0 = to the right |
| `kb.particles.clear(name)` / `remove(name)` / `count(name)` | Remove the particles / the whole system / get how many there are |

| Setting | Description |
|---|---|
| `max`, `size`, `color` or `colors` (up to 8) | How many, size in dp, colors |
| `layer` | `background` (under the keys, default) or `overlay` |
| `gravity` | `[x, y]` or `y`, dp/s² |
| `drag`, `bounce`, `life`, `fade` | Drag, bounciness 0..1, lifetime in seconds (0 = forever), fade-out |
| `bounds` | Keyboard edges: `bounce`, `kill`, `wrap` |
| `collideKeys` | Bounce off keys |
| `tilt` | Gravity from phone tilt, dp/s² |
| `touchForce`, `touchRadius` | The finger pushes (greater than 0) or attracts (less than 0) |
| `emitOnTouch` | How many particles spawn under the finger on each move |
| `rate`, `rateX`, `rateY`, `rateW`, `rateH`, `speed` | Continuous stream from a rectangle, particles per second |
| `liquid`, `liquidRadius`, `stiffness`, `viscosity` | Liquid: particles push each other apart and flow together. This is a fast approximation, not a Navier–Stokes solver |

```js
kb.particles.set("water", { max: 1500, liquid: true, size: 7, color: "#664FC3F7", gravity: 500, tilt: 900,
  collideKeys: true, touchForce: 6000, bounce: 0.2 });
kb.particles.emit("water", { count: 1500, x: 0, y: 0, w: 360, h: 60 });
```

### AGSL shaders (Android 13+)

The language is AGSL: almost GLSL, but the entry point is `half4 main(float2 fragCoord)`, with types `float2`, `half4`. On older Android the shader
is not drawn. Compile errors go to the mod's log; the text can be retrieved with `kb.shaderError(src)`.

Element for `kb.overlay` and `kb.background`: `{ type: "shader", src, x, y, w, h, uniforms: { ... }, alpha, rotation }`.
Without `w` and `h` it covers the whole keyboard. It animates by itself; you don't need to call `kb.overlay` every frame.
`kb.postEffect({ src, uniforms })` applies a shader to the entire keyboard image: distortions, hologram, refraction.
The image arrives as `uniform shader content`. `kb.postEffect(null)` removes the effect. The distortion does not shift key hit areas.

`uniforms` values: a number, an array of numbers (`float2`..`float4`) or a color `"#RRGGBB"` (into `float4`).
These are filled in automatically if declared: `float iTime`, `float2 iResolution` (px), `float3 iTouch` (x, y in px, pressed 0/1),
`float2 iTilt`, `float iAudio` (only for a mod with *microphone*, while it is on).

```js
kb.postEffect({ src: `
  uniform shader content; uniform float iTime;
  half4 main(float2 p) {
    p.x += sin(p.y * 0.04 + iTime * 3.0) * 4.0;
    return content.eval(p);
  }` });
```

### GLSL ES and 3D

Mods from the fork can also pass `{type:"gl", id, frag, vert, uniforms, mesh, fps, scale, textures, feedback}`.
To update parameters by id there is `kb.glUniforms(id, uniforms)`; for errors, `kb.glError(frag)`; for statistics, `kb.glDebug(true)`.
The `textures` field binds `sampler2D` names to mod files, to `data:image/…`, or to the token returned by `kb.config()` for an `image` setting.
The image is chosen by the user in the mod's card. The token can only be passed to GL by this mod. When the mod is deleted, the local copy is deleted.

`kb.defineGroup(id, items)` saves a set of elements for references `{type:"group", key:id}`. `kb.removeGroup(id)` deletes the set.
Groups with `world:true` follow the camera `kb.view({x,y,zoom})`. `kb.panZoom({mode:"two"})` enables a two-finger gesture while touches are captured;
`mode:"any"` adds one-finger dragging. For shapes within one render call, use `{type:"batch", shapes:[…]}`.

In `kb.overlay`, `kb.background` and the panel `canvas` element you can draw with OpenGL ES 2.0.
`kb.supports("glsl")` and `kb.supports("mesh3d")` check that the API is available. In both cases `x`, `y`, `w`, `h` are in dp,
and zero `w` and `h` take the canvas size. The `alpha` and `rotation` fields control the opacity and in-plane rotation of the result.

- `{ type: "glsl", src, x, y, w, h, uniforms, alpha, rotation }` draws a rectangle with a GLSL ES 1.00 fragment shader.
  Entry point is `void main()`, output is `gl_FragColor`. `gl_FragCoord` has its origin at the bottom left.
- `{ type: "mesh3d", vertices, indices, colors, color, rotateX, rotateY, rotateZ, scale, distance, src, uniforms, x, y, w, h }`
  draws triangles with perspective and depth testing. `vertices` is a flat coordinate array `[x, y, z, …]`.
  `indices` are index triples, starting at zero. Without indices, every three vertices form a triangle.
  `colors` sets per-vertex colors, `color` the default color. Rotations are in degrees, scale defaults to 1,
  camera distance to 4. A custom fragment shader `src` can read `varying mediump vec4 vColor`.

Declare `uniform float iTime` for automatic animation and `uniform vec2 iResolution` for the area size in render pixels.
`uniforms` accepts numbers, booleans, and arrays of 2–4 numbers for `vec2`–`vec4`.
`kb.glslError(src)` returns the error after the first draw attempt, or `null`.
Up to four such elements are drawn per canvas at a time. Rendering is limited to 20 frames per second and 384 pixels on the long side.

```js
const glow = `
  precision mediump float;
  uniform vec2 iResolution;
  uniform float iTime;
  void main() {
    vec2 p = gl_FragCoord.xy / iResolution;
    gl_FragColor = vec4(p.x, 0.4 + 0.25 * sin(iTime), p.y, 0.5);
  }`;
kb.background([{ type: "glsl", src: glow }]);

const tetrahedron = {
  type: "mesh3d", x: 8, y: 40, w: 96, h: 96,
  vertices: [0, 1, 0, -1, -1, 0.7, 1, -1, 0.7, 0, -1, -1],
  indices: [0, 1, 2, 0, 2, 3, 0, 3, 1, 1, 3, 2],
  colors: ["#FFE082", "#EC407A", "#42A5F5", "#66BB6A"]
};
kb.overlay([tetrahedron]);
kb.on("frame", function (ms) {
  tetrahedron.rotateY = ((tetrahedron.rotateY || 0) + ms * 0.06) % 360;
  kb.overlay([tetrahedron]);
});
```

### Key tilt and labels

`kb.keyEffects({ selector: style })` sets how keys look; `kb.keyEffects(null)` removes it. Selector: a label (`a`, `space`, `enter`),
`letter`, `func` or `*`; the most specific wins. Fine to call every frame.
`kb.keyboardEffect(style)` tilts the whole keyboard; `null` removes it.

| Field | Description |
|---|---|
| `rotationX`, `rotationY`, `rotationZ` | Rotation in degrees; X and Y up to ±80 |
| `scale`, `x`, `y`, `alpha` | Scale, offset in dp, opacity |
| `camera` | Camera distance: smaller = stronger perspective (default 8) |
| `labelAlpha`, `labelBlur`, `labelX`, `labelY`, `labelScale` | Label only (letters, not icons). `labelBlur` needs Android 12+, the rest work everywhere |

```js
// parallax: the grid tilts following the phone (needs "sensors")
kb.on("tilt", function (t) { kb.keyboardEffect({ rotationY: t.x * 12, rotationX: -t.y * 12, camera: 20 }); });
// letter "evaporating" after a press: labelAlpha, labelBlur and labelY change smoothly in the frame event
```

Keys are pressed where they are drawn; with a strong tilt of the whole keyboard this is noticeable.

### Sensors, microphone, app

| Function | Description |
|---|---|
| `kb.tilt()` | `{ x, y, z }`. *sensors* |
| `kb.audio.start()` / `stop()` / `level()` | Turn audio on and off (`start` returns `false` if the keyboard has no microphone access) / volume 0..1. *microphone* |
| `kb.appInfo()` | `{ package, name, color }` of the current app. *app_info* |

Typing speed is computed in an ordinary script: measure the time between `press` events.

## Data, network, timers

| Function | Description |
|---|---|
| `kb.storage.get(key, def)` / `set(key, value)` / `remove(key)` / `keys()` / `clear()` | The mod's storage (JSON, survives restarts) |
| `kb.asset(path)` | A file from the .zip: image → `data:` URI, anything else → text |
| `kb.http({ url, method, headers, body }, function (err, res) {})` | `https://` only; `res = { status, ok, text, json }`. *network* |
| `kb.translate(text, to, function (err, result) {})` | Translation with automatic language detection. *network* |
| `setTimeout`, `setInterval`, `clearTimeout`, `clearInterval` | Timers (up to 64 at once) |
| `console.log`, `kb.log` | Write to the mod's log |
| `kb.http({ …, responseType: "base64" }, cb)` | Response as a file: `res.base64` (up to 10 MB) — e.g. an image for `kb.commitImage` |
| `kb.files.write(name, text)` / `append` / `read(name)` / `writeBase64` / `readBase64` / `exists` / `delete` / `list()` | The mod's files: its own folder, names `A-Z a-z 0-9 . _ -`, up to 32 MB total |

Up to 60 `kb.http` requests per minute.

## Promises

The sandbox has `Promise` and `.then()`; the engine does not support `async`/`await` or default parameters. Ready-made wrappers:

| Function | Returns |
|---|---|
| `kb.fetch(url, { method, headers, body, responseType })` | A promise with the `kb.http` response (*network*) |
| `kb.ask(prompt, text)` | A promise with the AI's answer (*ai*) |
| `kb.translateAsync(text, to)` | A promise with the translation (*network*) |
| `kb.input({ title, hint, value })` | A promise with the entered text (`null` — closed) |
| `kb.sleep(ms)` | A promise that resolves after ms |

```js
kb.fetch("https://api.github.com/zen").then(function (r) { kb.commit(r.text); }, function (e) { kb.toast(e.message); });
```

## Sound, vibration, voice

| Function | Description |
|---|---|
| `kb.tone(hz, ms, { volume, wave })` | Synthesized sound; `wave`: `sine`, `square`, `saw`, `triangle`, `noise` |
| `kb.playAudio(src, { volume, loop })` / `kb.stopAudio(id)` | Sound from `data:audio/…` up to 8 MB, or a file from a locally imported ZIP. Large ZIP files are read from disk. Without `id`, stops all sounds |
| `kb.setAudio(id, {volume,pan,pitch,rate,distance,maxDistance,reverb,reverbSize})` | Changes parameters of a playing sound. The same parameters can be set in `playAudio`, and `gapless:true` queues the next loop in advance |
| `kb.sound(name, volume)` | System key sound: `standard`, `space`, `delete`, `enter`, `click` |
| `kb.haptic(kind)` / `kb.haptic([ms, ms, …])` | Vibration: `tick`, `click`, `heavy`, `double`, or your own pattern (pause, vibrate, pause…; up to 6 s) |
| `kb.speak(text, { lang, rate, pitch })` / `kb.stopSpeaking()` | Read aloud with the system text-to-speech engine |

## Media sessions

Declare `"permissions": ["media"]`. The user grants access in the mod's card and in Android system settings. The API is available while the keyboard is open, outside private mode.

| API | Description |
|---|---|
| `kb.media.state()` | Fields `access`, `active`, `playing`, `title`, `artist`, `album`, `app`, `position` and `duration`. Times in milliseconds |
| `kb.media.art()` | Cover art as `data:image/jpeg;base64,…`, or an empty string |
| `kb.media.play()`, `pause()`, `toggle()`, `next()`, `previous()`, `seek(ms)` | Commands to the active media session; return whether the command was sent |
| `kb.on("media", fn)` | Calls `fn` when the state changes, passing the same fields as `state()` |

The `typing` event, with the `read_text` permission, passes the key kind, typing and deleting pace, streak length and pause, without the text. The `shake` event, with the `sensors` permission, passes the shake strength in the `strength` field.

Files from the archive can be loaded with `kb.require("lib/main.js")`. Named local saves and leaderboards are available via `kb.saves`, including text export and import. Mods with the `launch` permission can share an export.

## Settings section order and toolbar

With the `settings_layout` permission, add `"settingsLayout": {"pinned":["languages"],"order":["colors","themes"],"hidden":["feedback"]}` to the manifest. The order applies within each settings group. Settings search still finds hidden sections.

With the `toolbar_layout` permission, specify `"toolbarLayout": {"order":["emoji","button:myButton"],"hidden":["gif"]}`. The `button:` prefix refers to the mod's own button. The `plugins` and `settings` buttons can't be hidden by a mod.

The user enables each of these orderings separately in the mod's card.

## AI, links, apps

| Function | Description |
|---|---|
| `kb.ai({ prompt, text }, function (err, result) {})` | A request to the AI the user has configured (Gemini, Claude, OpenAI, Groq); up to 10 per minute. *ai* |
| `kb.openUrl(url)` | Open `https:`, `http:`, `mailto:`, `tel:`, `sms:`, `geo:`, `market:`, `tg:`, `whatsapp:`. *launch* |
| `kb.share(text)` | The "Share" sheet. *launch* |
| `kb.launchApp(package)` | Launch an app by package name. *launch* |

## Dictionary, emoji, device, other mods

| Function | Description |
|---|---|
| `kb.dictionary.predict(word, previous, lang)` | The keyboard's suggestions for a word |
| `kb.dictionary.correct(word, lang)` | Autocorrection of a word, or `null` |
| `kb.dictionary.learn(word, lang)` / `forget(word, lang)` | Learn / forget a word |
| `kb.dictionary.nextLetters(prefix, lang)` | Likely next letters: `{ "a": 0.3, … }` |
| `kb.emoji.search(query, limit)` / `kb.emoji.recent()` | Emoji search (`[{ emoji, name }]`) / recent |
| `kb.device()` | `{ sdk, android, manufacturer, model, dark, landscape, screenWidth, screenHeight, locale, battery, charging, powerSave, appVersion, time, timezone }` |
| `kb.mods()` | Enabled mods: `[{ id, name, version }]` |
| `kb.broadcast(name, data)` | Message to other mods (`message` event) |
| `kb.util.sha256(text)` / `sha1` / `md5` | Hash as a hex string |
| `kb.util.base64Encode` / `base64Decode` / `urlEncode` / `urlDecode` / `uuid()` / `now()` | Utilities |
| `kb.util.formatDate(ms, "dd.MM.yyyy HH:mm")` | Date in a custom format |
| `kb.util.transform(name, text, { prefix, suffix, pattern, replacement })` | Any transform from `transform`: `upper`, `translit`, `layout_swap`, `calc`, `bold`… |
| `atob` / `btoa` | Base64, as in the browser |

## Mod settings

```json
"config": [
  { "id": "greeting", "title": "Greeting", "type": "text", "default": "Hello" },
  { "id": "loud", "title": "With sound", "type": "toggle", "default": true },
  { "id": "speed", "title": "Speed", "type": "slider", "min": 1, "max": 10, "step": 1, "default": 5 },
  { "id": "style", "title": "Style", "type": "choice", "default": "cat",
    "choices": [{ "id": "cat", "title": "Cat" }, { "id": "dog", "title": "Dog" }],
    "description": "Who runs across the keys" }
]
```

Settings appear in the mod's card (**Settings → Plugins and mods**). Up to 300 items in total. In the script: `kb.config("loud")`,
`kb.config()` (all at once), `kb.setConfig("loud", false)`, `kb.setConfigs({ loud: false, speed: 3 })`; changes arrive
as the `option` event. The card immediately shows values set from the script. The value is coerced to the setting's type: `1` for a
toggle means "on". Setting the same value again does not fire an event.

| `type` | What it is |
|---|---|
| `toggle`, `slider`, `choice`, `text` | Switch, slider, choice, single-line text |
| `textarea` | Multi-line field, e.g. for pasting a preset: up to 256 KB, optional `hint` |
| `color` | `#RRGGBB` color with a swatch |
| `preset` | Button: sets all settings from `values` at once. Works even if the mod isn't running yet |
| `button` | Button: the mod receives an `option` event with its `id` |
| `info` | Plain text (`title`) |
| `tab` | New tab: everything after it goes into it; no `id` needed |
| `section` | Collapsible section: `collapsed: true` — collapsed initially; no `id` needed |

Any setting can have `showIf`: show only if another setting is on (`"fire"`), off (`"!fire"`) or equal to a
value (`"style=cat"`).

```json
"config": [
  { "type": "tab", "title": "Fire" },
  { "id": "fire", "title": "Fire", "type": "toggle" },
  { "type": "section", "title": "Fine tuning", "collapsed": true },
  { "id": "heat", "title": "Heat", "type": "slider", "min": 0, "max": 10, "default": 5, "showIf": "fire" },
  { "type": "tab", "title": "Presets" },
  { "id": "dev", "type": "preset", "title": "Developer", "values": { "fire": true, "heat": 10 } },
  { "id": "import", "title": "Paste preset", "type": "textarea", "hint": "{ \"fire\": true }" }
]
```

To make the `import` field work as a preset, parse the text in the mod:
`kb.on("option", function (e) { if (e.id === "import") kb.setConfigs(JSON.parse(e.value)); });`

API version: `kb.apiVersion` (currently 4).

## Icons

Anywhere there is an `icon` (plugin, action, button, panel, element), you can use:
- an emoji or short text: `"🚀"`, `"Aa"`;
- `"@name"` — a built-in icon: `@layout_swap`, `@globe`, `@backspace`, `@enter`, `@shift`, `@grid`, `@translate`, `@search`,
  `@star`, `@heart`, `@settings`, `@mic`, `@clipboard`, `@copy`, `@cut`, `@undo`, `@redo`, `@calc`, `@text`, `@code`, `@link`,
  `@time`, `@date`, `@music`, `@image`, `@bolt`, `@magic`, `@note`, `@list`, `@check`, `@close`, `@refresh`, `@send`, `@case`,
  `@select_all`, `@lock`, `@emoji`, `@gif`, `@games`, `@dice`, `@palette`, `@extension`, `@keyboard`, `@language`, `@add`,
  `@delete`, `@edit`, `@share`, `@home`, `@person`, `@mail`;
- an image `"data:image/png;base64,…"` (append `#tint` to recolor it in the theme color).

## icons: replacing keyboard icons

```json
"icons": { "mic": "🎙️", "globe": "🌍", "backspace": "icons/back.png", "emoji_cat_0": "🙂" }
```

Slots: `menu`, `back`, `mic`, `plugins`, `translate`, `gif`, `clipboard`, `emoji`, `one_handed`, `incognito`, `settings`,
`hide`, `layout_swap`, `globe`, `emoji_key`, `shift`, `caps`, `backspace`, `enter`, `go`, `send`, `search`, `done`,
`emoji_recent`, `emoji_cat_0` … `emoji_cat_6`. The value is an emoji/text, `data:image/…`, or a path to an image in the .zip.
Icons the user picked in **Settings → Icons and emoji** take priority over plugin icons.

## languages: your own language

```json
"languages": [{
  "id": "cv", "name": "Чӑвашла", "title": "Chuvash", "label": "CV", "locale": "cv-RU",
  "rows": ["йцукенгшщзхӑ", "фывапролджэӗ", "ячсмитьбюҫӳ"],
  "variants": { "е": ["ё", "ӗ"] }
}]
```

Shift and ⌫ are added to the last row automatically. Optional fields: `shift` (`{ "क": "ख" }` — what a key types with Shift,
for scripts without capital letters), `dictionary` (the FrequencyWords frequency dictionary code, if one exists), `rtl`, `autoCorrect`.
The language appears in **Settings → Languages and dictionaries**.

## dictionary: words for suggestions

```json
"dictionary": { "en": ["yeet", "imho", "lol"] }
```

Words from a plugin's dictionary are not autocorrected and appear in suggestions.

## actions: buttons on the plugins panel (up to 64)

Common action fields: `title` (required), `icon`, `type`, `pinned`.
`"pinned": true` puts the button directly on the keyboard toolbar (next to 🧩).

### `insert`: insert text from a template

```json
{ "title": "Signature", "type": "insert", "text": "Best regards,{newline}John" }
```

### `transform`: transform text

What gets transformed is set by `scope`:
- `auto` (default): the selection, or if there is none, the last word before the cursor;
- `word`: the last word;
- `text`: all text in the field;
- `selection`: the selection only.

| `transform` | What it does |
|---|---|
| `upper` / `lower` | UPPER / lower case |
| `title` / `sentence` | Title Case / Sentence case |
| `reverse` | Reversed |
| `mock` | mOcKiNg case |
| `wrap` | Wrap: fields `prefix`, `suffix` |
| `regex` | Replace: fields `pattern`, `replacement` (groups `$1`) |
| `trim` | Remove extra spaces |
| `sort_lines` / `unique_lines` | Sort lines / remove duplicate lines |
| `base64_encode` / `base64_decode` | Base64 |
| `url_encode` / `url_decode` | URL encoding |
| `translit` | Cyrillic → Latin |
| `layout_swap` | Fix wrong keyboard layout: `ghbdtn` → `привет` |
| `strike` | S̶t̶r̶i̶k̶e̶t̶h̶r̶o̶u̶g̶h̶ |
| `spaced` | s p a c e d |
| `calc` | `2+2*3` → `2+2*3 = 8` (`+ - * / ^ %`, parentheses, `×` `÷`, comma decimal) |
| `camel` / `snake` / `kebab` | `my new file` → `myNewFile` / `my_new_file` / `my-new-file` |
| `bold` / `italic` | 𝗕𝗼𝗹𝗱 / 𝘐𝘵𝘢𝘭𝘪𝘤 — Latin letters and digits only (Unicode characters) |
| `superscript` | `x2` → `x²` (digits, `+ - = ( ) n i`) |

### `key`: system key or command

`tab`, `enter`, `left`, `right`, `up`, `down`, `home`, `end`, `select_all`, `copy`, `cut`, `paste`,
`undo`, `redo`, `delete_word`, `escape`.

```json
{ "title": "Select all", "type": "key", "key": "select_all" }
```

### `http`: request to your own server

Requires `"permissions": ["network"]`. Only `https://` addresses are allowed. When such a plugin is installed,
the keyboard warns that it sends text to the network. The request is sent only when the button is pressed.

| Field | Description |
|---|---|
| `url` | URL template; substitutions in it are URL-encoded |
| `method` | `GET` (default) or `POST` |
| `body` | Body for `POST` (template) |
| `headers` | Headers object (values are templates) |
| `jsonPath` | Path to the answer in the JSON: `data.0.text`. Empty — the whole response as text |
| `output` | `replace` (replace the source text, default) or `insert` |
| `scope` | Same as for `transform` |

```json
{
  "title": "To emoji", "type": "http",
  "url": "https://example.com/api/emojify?q={text}",
  "jsonPath": "result"
}
```

## Templates

Work in `insert`, `shortcuts`, `url`, `body` and `headers`:

| Placeholder | Value |
|---|---|
| `{date}`, `{time}`, `{datetime}` | Current date and time |
| `{date:yyyy-MM-dd}` | Date in a custom format (`SimpleDateFormat`) |
| `{text}` / `{selection}` | The selected text (in `http` — the source text per `scope`) |
| `{clipboard}` | The last copied text |
| `{random:yes\|no\|maybe}` | A random option |
| `{uuid}` | A random UUID |
| `{newline}` | Line break |

## shortcuts: text replacement on space (up to 500)

```json
"shortcuts": { "thx": "thank you", ":date": "{date}", "<3": "❤️" }
```

The trigger is case-insensitive. A letters-only shortcut also appears in the suggestion bar while you type it.

## symbols: symbol sets (up to 20 sets of 2000 items)

```json
"symbols": [
  { "title": "Kaomoji", "icon": "ツ", "items": ["(◕‿◕)", "¯\\_(ツ)_/¯"] }
]
```

Each set opens as its own tab on the plugins panel.

## theme: theme

Applied with the "Apply style" button in the plugin's card, and written into settings.

```json
"theme": {
  "seed": "#FF7A3D",
  "mode": "DARK",
  "shape": "FLOWER_6",
  "keyOpacity": 0.9,
  "colors": {
    "background": "#1A1110", "key": "#2B1F1C", "keyText": "#FFE9E2",
    "func": "#3B2A25", "funcText": "#FFDBCF", "accent": "#FF7A3D", "accentText": "#2B1100"
  }
}
```

- `mode`: `SYSTEM`, `LIGHT`, `DARK` or `AMOLED`.
- `shape`: `COOKIE_12`, `WAVY_8`, `FLOWER_6`, `CLOVER_4`, `CIRCLE` or any Material 3 shape: `SQUARE`, `SLANTED`, `ARCH`, `SEMICIRCLE`, `OVAL`, `PILL`, `TRIANGLE`, `ARROW`, `FAN`, `DIAMOND`, `CLAMSHELL`, `PENTAGON`, `GEM`, `VERY_SUNNY`, `COOKIE_4`, `COOKIE_6`, `COOKIE_7`, `COOKIE_9`, `CLOVER_8`, `BURST`, `SOFT_BURST`, `BOOM`, `SOFT_BOOM`, `PUFFY`, `PUFFY_DIAMOND`, `GHOSTISH`, `PIXEL_CIRCLE`, `PIXEL_TRIANGLE`, `BUN`, `HEART`.
- Colors are written as `#RRGGBB` or `#AARRGGBB`. If a color isn't specified, it comes from the theme.

The button in the plugin's card is called **"Apply style"**: it applies `theme` and `settings` and enables `skin`
in one tap. "Remove style" returns the default Material 3 Expressive look.

## skin: how to draw each key

`skin` doesn't touch settings — it draws the keyboard on top of them while enabled. Only one skin is active at a time.

```json
"skin": {
  "keyboard": {
    "background": { "colors": ["#1B1F4B", "#3A1C71"], "angle": 120 },
    "orbs": [ { "color": "#FF5F9E", "x": 0.15, "y": 0.4, "r": 0.3 } ],
    "corner": 32,
    "font": "mono",
    "trail": "#CCFFFFFF"
  },
  "colors": { "accent": "#8AB4FF", "keyText": "#FFFFFF" },
  "keys": {
    "*":      { "material": "glass", "press": "jelly", "text": "#FFFFFF" },
    "func":   { "glass": { "frost": 0.4 } },
    "enter":  { "background": { "colors": ["#8AB4FF", "#B388FF"], "angle": 135 }, "shape": "pill" },
    "space":  { "label": "␣" },
    "key:я":  { "material": "solid", "background": "#FF7A3D", "glow": "#FF7A3D" }
  },
  "popup": { "material": "glass", "pressedBackground": "#8AB4FF" },
  "chips": { "material": "glass", "text": "#FFFFFF" }
}
```

### keyboard — background and general

| Field | Description |
|---|---|
| `background` | Keyboard background color or gradient |
| `orbs` | Up to 12 soft colored blobs: `color`, `x`/`y` (0..1 of keyboard size), `r` (radius, fraction) |
| `corner` | Rounding of the keyboard's top corners, dp |
| `font` | `serif`, `mono`, `sans`, `cursive`, `pixel` (pixel font Pixelify Sans) — label font |
| `trail` | Swipe typing trail color |

`colors` — same keys as `theme.colors`, but only in effect while the skin is enabled.

### keys — key styles

Selectors are applied in order, each overriding the previous:
`*` → `letter` (letters and symbols) or `func` (shift, ⌫, ?123, 🌐, 😀) → `digit` → `shift` / `backspace` / `mode` /
`globe` / `emoji` / `space` / `enter` → `key:<letter>` (e.g. `key:a`, `key:я`).

| Field | Values |
|---|---|
| `material` | `solid` (default), `glass` — liquid glass, `outline` — outline, `neumorph` — raised, `bevel` — 3D pixel button (light edge top-left, dark bottom-right, like Minecraft), `none` — no background |
| `background` / `pressedBackground` | Color or gradient at rest / when pressed |
| `text` / `pressedText` | Label color |
| `textGlow` | Label glow |
| `border`, `borderWidth` | Outline color/gradient and thickness, dp |
| `borderStyle` | `solid`, `dots` — dotted outline (like Nothing), `dashed` — dashed |
| `labelEffect` | `dots` — letters made of dots, like a dot-matrix display; `none` — normal |
| `textShadow` | Hard label shadow without blur (like Minecraft text) |
| `bevel` | Thickness of the 3D edge for `material: bevel`, dp |
| `shape` | `rounded`, `pill`, `cut` (cut corners), `squircle`, `wavy` |
| `radius` / `pressedRadius` | Rounding at rest / when pressed, dp (the shape "morphs") |
| `shadow`, `shadowY`, `shadowColor` | Soft shadow: blur and offset in dp (Android 9+) |
| `glow` | Glow around the key: always on for `outline`, on press for the rest |
| `press` | `scale`, `jelly` (wobbly jelly), `bounce` (grows), `sink` (pushes in), `none` |
| `pressScale` | Scale when pressed for `scale`/`bounce`, 0.6..1.3 |
| `inset` | Inset into the cell, dp |
| `label` | Custom label (for function keys, instead of the icon) |
| `fontScale`, `fontWeight`, `italic` | Size (multiplier), weight 100..900, italic |
| `hideHint` | Hide the small hint in the corner |
| `glass` | Glass settings, see below |

### glass — liquid glass

Glass sees the keyboard background (gradient, `orbs`, background image) and refracts it at the edges.
On Android 13+ this is real shader refraction with a rainbow fringe; on older versions it's an enlarged blurred backing.

| Field | Default | Description |
|---|---|---|
| `blur` | 14 | Background blur, dp |
| `refraction` | 0.6 | Edge refraction strength, 0..1 |
| `dispersion` | 0.25 | Rainbow fringe, 0..1 |
| `highlight` | 0.7 | Top highlight |
| `rim` | 0.7 | Light rim |
| `frost` | 0 | Frosting: milky haze — the key looks blurrier than the background |
| `grain` | 0 | Frosted glass grain |
| `tint` | — | Tint color (semi-transparent is best, `#33FFFFFF`) |

If `background` is set, it's drawn over the glass as a tint — use semi-transparent colors.

### popup and chips

`popup` — the pop-up letter and variants: `background`, `pressedBackground` (the selected variant), `text`, `pressedText`,
`material: glass`, `border`, `radius` (with it, a rounded rectangle is drawn instead of the wavy "cookie").
`chips` — suggestions and toolbar: `background`, `pressedBackground` (the middle suggestion),
`text`, `pressedText`, `border`, `borderWidth`, `material: glass`; `material: none` — suggestions as plain text
separated by thin dividers, as in Gboard and iOS.

### buttons — buttons at the ends of the suggestion bar

Menu and microphone. Same format as keys: `material` (`none` — icon only, `solid`, `glass`, `outline`,
`neumorph`), `background`, `pressedBackground`, `text` (icon color), `border`, `glow`, `shadow`. Without `buttons`
they are drawn as wavy "cookies" in the accent color.

### panel — panel backing

Emoji, clipboard, voice input, translator, GIF and plugin tabs. Same format as keys: `material`
(`solid`, `glass`, `outline`, `neumorph`), `background`, `border`, `borderWidth`, `shadow`, `shadowColor`, `radius`, `inset`.
Without `panel`, panels are drawn on a tonal backing with a corner radius of 24.

### Blur behind the keyboard

`keyboard.windowBlur` — the radius (dp) with which the keyboard blurs the app behind it; `keyboard.blurTint` — haze
over the blur (semi-transparent color). Works on Android 12+ if the system allows window blur (not in
battery saver); otherwise the normal `keyboard.background` is drawn. With blur, glass keys show
frosted glass with a highlight and rim.

### dark — dark theme

An object with the same sections (`keyboard`, `colors`, `keys`, `popup`, `chips`, `buttons`) that is layered
on top of the skin when the dark theme is on. Specify only what differs:

```json
"colors": { "background": "#D1D4DA", "key": "#FFFFFF", "keyText": "#1C1C1E" },
"dark": {
  "colors": { "background": "#1C1C1E", "key": "#4A4A4E", "keyText": "#F2F2F7" },
  "keys": { "func": { "background": "#2E2E31" } }
}
```

### Gradients and patterns

A color is a string `"#RRGGBB"`. A gradient is an array `["#..", "#.."]` (top to bottom) or an object
`{ "colors": [...], "angle": 135, "type": "radial" }`. Angle: 0 — left to right, 90 — top to bottom.

A pattern is an object with `pattern`: `{ "pattern": "pixels", "colors": ["#6F6F6F", "#7A7A7A", "#646464"], "cell": 3, "seed": 5 }`.
`pixels` — random square cells from the colors (the first is most common: stone, dirt), `planks` — boards with
gaps and grain, `dots` — `colors[1]` dots on a `colors[0]` background (dot grid). `cell` — cell size, dp;
`seed` — a different rendering of the same pattern. Patterns work for the keyboard background, keys, buttons and panels.

### options — theme settings

Each theme can have its own settings: they appear in "Themes" → "Theme settings". Choices and toggles are
JSON patches over the skin (objects are merged, everything else replaced); sliders change numbers:

```json
"options": [
  { "id": "texture", "title": "Texture", "type": "choice", "default": "stone",
    "choices": [
      { "id": "stone", "title": "Stone" },
      { "id": "oak", "title": "Planks", "patch": { "keys": { "*": { "background": { "pattern": "planks", "colors": ["#A2834F", "#B8945F"] } } } } }
    ] },
  { "id": "dots", "title": "Dot-matrix letters", "type": "toggle", "default": true,
    "off": { "keys": { "*": { "labelEffect": "none" } } } },
  { "id": "frost", "title": "Frosting", "type": "slider", "knob": "glass.frost", "min": 0, "max": 1, "default": 0.4 }
]
```

Sliders (`knob`): `radiusScale`, `shadowScale`, `glowScale`, `borderScale`, `keyAlpha`, `windowBlur`,
`glass.frost`, `glass.grain`, `glass.refraction`, `glass.highlight`, `glass.rim`, `glass.dispersion`, `glass.blur`.
Besides its own settings, every theme has common ones: rounding, shadows, transparency, glass, press animation, font and
"Recolor to my accent color". If a custom accent is chosen in settings, theme colors close to its accent (`colors.accent`)
are recolored to it.

## settings: any settings

Applied with the "Apply style" button. Keys are the same as in the settings backup:

```json
"settings": { "key_height_dp": 58, "show_number_row": true, "theme_mode": "DARK", "color_accent": "#FF7A3D", "glide_typing": true }
```

Floating-point numbers: `key_height_dp`, `emoji_size_dp` (24–56 dp), `corner_radius_dp`, `key_spacing_dp`, `row_spacing_dp`, `bottom_offset_dp`,
`side_padding_dp`, `key_label_scale`, `key_opacity`, `press_animation`, `long_press_ms`, `vibration_ms`,
`vibration_amplitude`, `bg_dim`, `bg_blur_dp`, `one_handed_width`, `wave_amplitude_percent`, `sound_volume`.
Integers and colors (`"#hex"`): `color_background`, `color_key`, `color_key_text`, `color_func`, `color_func_text`,
`color_accent`, `color_accent_text`, `seed_color`, `wave_count`, `font_weight`, `clipboard_size`.
Booleans: `show_number_row`, `show_key_borders`, `key_preview`, `show_hints`, `show_suggestions`, `show_mic_button`,
`show_emoji_key`, `show_globe_key`, `panel_animations`, `auto_capitalize`, `auto_correct_enabled`,
`double_space_period`, `haptics_enabled`, `vibrate_on_release`, `strong_special_keys`, `sound_enabled`,
`backspace_swipe`, `clipboard_history`, `instant_input`, `glide_typing`, `glide_trail`, `swipe_up_hint`,
`space_long_press`, `auto_pair`, `incognito`.
Strings: `theme_mode`, `accent_shape_preset`, `haptic_mode`, `font_style`, `color_source`, `one_handed`, `space_swipe`.

## variants: what appears on long-press

```json
"variants": { "e": ["é", "è", "ê"], ".": ["…", "!", "?"] }
```

## layouts: your own layout

Keys: any language code (`ru`, `en`, `de`, `uk`…), `symbols`, `symbols2`. If the rows have no `{space}`, the plugin replaces
only the top rows, and the bottom row (?123, 🌐, ",", space, ".", enter) stays standard. With `{space}` the whole
keyboard is replaced.

```json
"layouts": {
  "en": [
    ["q", "w", "f", "p", "g", "j", "l", "u", "y", ";"],
    ["a", "r", "s", "t", "d", "h", "n", "e", "i", "o"],
    ["{shift}", "z", "x", "c", "v", "b", "k", "m", "{backspace}"]
  ]
}
```

Function keys: `{shift}`, `{backspace}`, `{space}`, `{enter}`, `{symbols}` (?123), `{abc}`, `{page}` (=\<),
`{globe}`, `{emoji}`, `{gap}`. Width via a colon: `{shift:1.5}`, `{gap:0.5}`.
A custom key is an object: `{ "label": "→", "output": "->", "weight": 1.2, "variants": ["⇒", "⟶"] }`.
A mod key is `{ "label": "λ", "action": "name" }`: it calls the command registered with `kb.addCommand("name", fn)`.
Row height: an object `{ "rowHeight": 0.8 }` at the start of the row.
