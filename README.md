# Sourdough OG

A personal sourdough companion with a no-discard starter guide (`/#starter`), the Sourdough OG recipe and video (`/#recipe`), and the baking calculator (`/#calculator`).

A baking calculator that scales sourdough and other recipes, with baker's percentages. Designed with the six-stage AI product design workflow from [luiscielak/ai-product-design-rules](https://github.com/luiscielak/ai-product-design-rules).

**Mode:** greenfield · **artifact_root:** `docs/` · **Order:** design-then-build (`/hifi` before `/ui-proto`)

The Stage 6 clickable prototype is the Next.js app at the repository root.

## Layout

```
baking-calculator/
├── README.md
├── README-proto.md         # prototype setup, routes, components, gaps
├── src/app/                # Next.js App Router
├── src/components/         # calculator UI
├── src/lib/                # calculation, formatting, localStorage store
├── docs/                   # artifact_root
│   ├── WORKFLOW.md
│   ├── DESIGN-BRIEF.md
│   ├── PRD.md
│   ├── wireframes/lofi/
│   ├── wireframes/midfi/
│   ├── ui-design/
│   ├── prototype/          # pointer to this app
│   └── presentations/
└── marketing/
```

## Setup

From the repository root:

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run test:calc
npm run build
```

## Design trail

Each stage's artifacts live in `docs/`. Current status is in `docs/WORKFLOW.md`. Stage 5 v2 is approved. Stage 6 is the app in this folder. See `README-proto.md` for routes and known gaps.

Run `npm run test:starter` for the starter feeding calculations.
