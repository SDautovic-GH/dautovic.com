# AGENTS.md — dautovic.com

Concise operating guide and durable project conventions for AI assistants working in `dautovic.com` (`SDautovic-GH/dautovic.com`).

| Key | Value |
| :--- | :--- |
| **Live URL** | `https://dautovic.com` |
| **Deploy** | Cloudflare Pages / Worker on push to `main` |
| **Stack** | Pure vanilla HTML, CSS variables, and vanilla JS (no build frameworks) |
| **Primary Docs** | [Documentation/dautovic-com-PRD-v1.0.md](Documentation/dautovic-com-PRD-v1.0.md) · [Documentation/Tasks.md](Documentation/Tasks.md) |

---

## Repository Invariants

| Invariant | Rule |
| :--- | :--- |
| **Pure Vanilla Frontend** | Keep public pages built with plain HTML, CSS, and vanilla JS — no client-side build frameworks (React, Next.js, Vue) or ad/telemetry trackers. |
| **Pure Markdown Documentation** | Documentation files use pure Markdown tables (`\| Key \| Value \|`), never YAML front-matter (`--- ... ---`). |
| **Design System Alignment** | Follows the global `personal-design-system` baseline (Apple HIG Dynamic Type scale, 1x vs HiDPI rendering, `#0a0a0a` desktop / `#000000` mobile OLED dark palette, flat borderless pill buttons, native `<select>` styling, zero `!important`, zero underlines, exact device-scoped media queries). Intentional editorial extension: `Newsreader` variable serif on long-form `.article-body` copy. |
| **Task Registry Maintenance** | Keep [Documentation/Tasks.md](Documentation/Tasks.md) updated automatically whenever open tasks/blockers are added or resolved, or when a major milestone ships (new features, architecture/backend changes, multi-step redesigns). Keep open tasks in `Tasks.md` rather than scattering them across other docs, and skip logging minor one-off UI/CSS tweaks. |
| **Always Commit & Push** | After completing and verifying requested changes, always commit and push to the active branch (`main`) before reporting done. |
