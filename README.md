# Gentle Shell GPUI — Animated Themes

Custom animated themes for [Gentle Shell GPUI](https://github.com/Gentleman-Programming/gentle-shell-gpui), plus a practical Spanish authoring guide and an offline preview harness.

## Themes

### GDG Caracas — "Guacamayas sobre el Ávila"

![GDG Caracas preview](previews/gdg-caracas.t2.png)

Blends **Ghandyit** (editorial purple/black/gray dusk and corner marks), **Gentle** (obsidian base `#06080f`, warm gold `#E0C15A`, sky blue `#7FB4CA`), **GDG** (`< >` bracket lanterns and `< _ >` shell cursor emblem), and **Google** (`#4285F4`, `#EA4335`, `#FBBC04`, `#34A853` in the macaw plumage and dusk glow) over Caracas landmarks (El Ávila / Waraira Repano, Hotel Humboldt, Teleférico, Parque Central, and Venezuela's 8-star arc).

- Files: `themes/gdg-caracas/gdg-caracas.json` and `themes/gdg-caracas/gdg-caracas.js`
- Install instructions: [themes/gdg-caracas/README.md](themes/gdg-caracas/README.md)

## Quick Install (Linux)

```bash
mkdir -p "${XDG_DATA_HOME:-$HOME/.local/share}/gentle-shell-gpui/themes"
cp themes/gdg-caracas/gdg-caracas.json themes/gdg-caracas/gdg-caracas.js \
  "${XDG_DATA_HOME:-$HOME/.local/share}/gentle-shell-gpui/themes/"
```

Then open **Configuration → Appearance → Theme → Animated backgrounds** and select **GDG Caracas**.

## Repository Contents

- `themes/gdg-caracas/` — Theme JSON, sandboxed JS scene, and usage guide.
- `previews/` — Rendered 2×2 preview grids (`t = 2, 8, 20, 45 s`) and glass-pane readability checks.
- `harness/` — Offline Node + PyCairo preview harness (`scene.js`, `render.py`).
- `temas-animados-gentle-shell.md` — Practical Spanish guide to building animated themes for Gentle Shell GPUI.
