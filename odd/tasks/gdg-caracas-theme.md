# GDG Caracas animated theme for Gentle Shell GPUI

Animated app theme (JSON + JS scene) for Gentle Shell GPUI, built for the GDG Caracas event.
It blends the Ghandyit personal brand, the Gentle brand, the GDG brand and Google colors.

## Specs

- S1: "hacer un tema animado de aqui gentle shell GPUI que quiero tener para el GDG Caracas al que voy a ir" — a working `<stem>.json` + `<stem>.js` pair that follows the upstream theme GUIDE (commit e32af62458de485d9c072fb04db57daa0f0df13e).
- S2: "tiene que ser lo mas bonito posible" — follows the GUIDE Design rules: one hero at the sides, three depth layers, organic motion, calm center, alive at t = 2 s, frame cost target ≤ 3 ms.
- S3: "con todos los elementos y estructuras mi marca , de la marca gentle y de la marca GDG y de google" — visible elements from each brand:
  - Ghandyit: purple / black / gray, editorial-luxury direction (exact hex not recorded in Engram; assumed, to be confirmed).
  - Gentle: official `Gentle.json` palette (bg `#06080f`, text `#F3F6F9`, gold `#E0C15A`, blue `#7FB4CA`, purple `#B99BF2`).
  - GDG: the `< >` bracket motif.
  - Google: the four brand colors `#4285F4`, `#EA4335`, `#FBBC04`, `#34A853`.
- S4: "usa engram mcp" — brand and API context recovered from and saved to Engram.

## Tasks

- [x] T1 (S1, S3) Design brief and palette — route: inline — commit: n/a (not a Git repo)
- [x] T2 (S1, S2) Offline render harness (`harness/scene.js` + `harness/render.py`) — route: inline — commit: n/a
- [x] T3 (S1-S3) Theme JSON + scene JS (`themes/gdg-caracas/gdg-caracas.json`, `gdg-caracas.js`) — route: inline — commit: n/a
- [x] T4 (S2) Preview iterations (3 passes: v1 → v2 → v3), resize check (1280×800 & 900×600), perf (`ms_avg_node: 1.259 ms`, `cmds_avg: 730`, `pts_avg: 2745`), and WCAG contrast check (all ≥ required thresholds) — route: inline — commit: n/a
- [x] T5 (S1) Install/usage notes (`themes/gdg-caracas/README.md`) — route: inline — commit: n/a

## Log

- L1: "mira vamos a hacer un odd para hacer un tema animado de aqui gentle shell GPUI que quiero tener para el GDG Caracas al que voy a ir, tiene que ser lo mas bonito posible , con todos los elementos y estructuras mi marca , de la marca gentle y de la marca GDG y de google osea primero tener , usa engram mcp y piensa en que sea lo mas bonito posible"
- L2: Engram: Ghandyit brand = purple/black/gray, editorial/luxury (obs #3786, #372). No hex stored.
- L3: Workspace is not a Git repo; work-unit commits skipped (git init mid-session breaks session Git authority, obs #4288).
- L4: Concept: "Guacamayas sobre el Ávila" — macaws (naturally red/blue/yellow/green = Google colors) flying over the Ávila (Waraira Repano) with the Humboldt hotel, Caracas city lights in Gentle gold, GDG `< >` brackets drifting like lanterns, Ghandyit purple dusk.
- L5: v1 → v2 fixed GDG chevron geometry so `< >` reads clearly instead of diamonds, moved Humboldt left of the glass pane, added far ridge + dusk horizon glow.
- L6: v2 → v3 refined macaw head/beak/eye proportions, softened Ávila rim line, moved `GDG CARACAS / gentle · ghandyit` signature under the top-right `< _ >` emblem, upgraded `gdg-caracas.json` to full `vars`/`colors`/`export` schema, verified WCAG contrast (text 18.45:1, accent 11.38:1, all tokens pass) and perf (1.26 ms avg on Node, 730 cmds/frame).
