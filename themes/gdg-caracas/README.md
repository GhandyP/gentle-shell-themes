# GDG Caracas — Animated Theme for Gentle Shell GPUI

**"Guacamayas sobre el Ávila"** blends four visual identities into one calm, high-contrast animated theme for Gentle Shell GPUI:

- **Ghandyit**: deep purple/black/gray dusk palette and editorial corner marks.
- **Gentle**: official `Gentle.json` dark obsidian base (`#06080f`), warm gold (`#E0C15A`), sky blue (`#7FB4CA`), and soft violet (`#B99BF2`).
- **GDG**: animated `< >` bracket lanterns drifting at the sides and a top-right `< _ >` emblem with a blinking shell cursor.
- **Google**: official four-color palette (`#4285F4`, `#EA4335`, `#FBBC04`, `#34A853`) woven naturally into the macaw plumage, horizon dusk glow, and bracket lanterns.
- **Caracas**: Waraira Repano (El Ávila) in two atmospheric ridges, Hotel Humboldt with a reactive beacon (`g.app.compacting` / `g.app.compactions`), the cable car (*Teleférico*), Parque Central twin towers, Caracas city lights, and Venezuela's 8-star arc.

## Files

- `gdg-caracas.json` — Theme palette (`bg`, `text`, `accent`, full `vars` + `colors` + `export`) and `background` config (`veil: 0.45`, `speed: 1`).
- `gdg-caracas.js` — Sandboxed pixel scene (`SCENES['gdg-caracas'].draw(g, t)`), zero external assets or dependencies.

## Install

Copy both files directly into Gentle Shell GPUI's `themes/` directory (not a subfolder):

```bash
mkdir -p "${XDG_DATA_HOME:-$HOME/.local/share}/gentle-shell-gpui/themes"
cp gdg-caracas.json gdg-caracas.js "${XDG_DATA_HOME:-$HOME/.local/share}/gentle-shell-gpui/themes/"
```

If you launch Gentle Shell GPUI with `GENTLE_SHELL_GPUI_DATA_DIR`, copy them into `$GENTLE_SHELL_GPUI_DATA_DIR/themes/`.

Within a couple of seconds, open **Configuration → Appearance → Theme → Animated backgrounds** and select **GDG Caracas**. Use **Share** on the theme card to export a portable `.gentletheme` bundle.

## Local Preview & Verification

Re-render the 2×2 preview grid (`t = 2, 8, 20, 45 s`) and pane readability check from the workspace root:

```bash
node harness/scene.js themes/gdg-caracas/gdg-caracas.json /tmp/gsg/gc.frames.json
python3 harness/render.py /tmp/gsg/gc.frames.json previews/gdg-caracas.png --single
python3 harness/render.py /tmp/gsg/gc.frames.json previews/gdg-caracas.pane.png --pane
```
