# BIOSPHERE

An interactive, living biology encyclopedia. Status: **M1 in progress**: the app shell is built (M1.1).

- Plan: [docs/ROADMAP.md](docs/ROADMAP.md) · Decisions: [docs/DECISIONS.md](docs/DECISIONS.md) · Sources: [docs/research/SOURCE_LIBRARY.md](docs/research/SOURCE_LIBRARY.md)
- Look-dev prototype: [spikes/lookdev-cell](spikes/lookdev-cell/README.md)

## Run the app

```powershell
cd app; npm install; npm run dev
```

Tests: `npm test` (unit/component), `npm run test:e2e` (Playwright, uses local Microsoft Edge). Build: `npm run build`.

## Look-dev prototype

```powershell
npm --prefix spikes/lookdev-cell install; npm --prefix spikes/lookdev-cell run dev
```
