# AlphaVision — Trading Research Desktop Platform

Pixel-accurate frontend recreation of the AlphaVision dashboard mockup, built as
an Electron + React + TypeScript desktop app shell.

## Stack

- Electron (frameless window shell)
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Lucide React (icons)
- Recharts (performance area chart + backtest donut chart)

## Getting started

```bash
npm install
npm run dev            # Vite dev server only, at http://localhost:5173
npm run electron:dev   # Vite + Electron window together
npm run build           # Type-check and produce a production build in /dist
```

## Structure

```
src/
  assets/                 Static assets
  components/
    Header/               Top app bar: search, symbol selector, notifications, avatar
    Sidebar/               Left navigation + platform info card
    Dashboard/             Dashboard page and all panel widgets
    Common/                 Shared primitives: Card, Badge, Button, SearchInput, SectionTitle
  layouts/
    AppLayout.tsx          Shell grid: sidebar + header + main + status bar
  styles/
    variables.css           CSS custom properties (design tokens)
    global.css               Tailwind directives + base styles
    layout.css                App shell CSS grid
  App.tsx
  main.tsx
electron/
  main.js                  Electron main process (frameless BrowserWindow)
  preload.js                Context bridge (no IPC wired up — UI only)
```

## Design tokens

| Token       | Hex       |
|-------------|-----------|
| Background  | `#0F172A` |
| Sidebar     | `#111827` |
| Card        | `#1E293B` |
| Border      | `#334155` |
| Primary     | `#3B82F6` |
| Success     | `#22C55E` |
| Danger      | `#EF4444` |
| Warning     | `#F59E0B` |
| Text        | `#F8FAFC` |
| Muted       | `#94A3B8` |

Border radius: `12px` on cards. Font: Inter.

## Notes

- This build is frontend UI only — no backend, no routing, no real data
  fetching or state management beyond local component state for nav
  selection. All numbers shown (prices, stats, strategies) are static
  display data matching the source mockup.
- The Market Watch panel was added alongside the required component list
  to fully account for every section present in the source dashboard image.
