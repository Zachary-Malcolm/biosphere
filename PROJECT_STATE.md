# Project state

- **Current milestone:** M0 Research & planning ✅. Next: **M1.1 App scaffold and shell** (`docs/prompts/M1.md`).
- **Last updated:** 2026-12-13
- **Run (spike):** `npm --prefix spikes/lookdev-cell run dev` → http://localhost:5300
- **App run / test / build:** not created yet (M1.1)

## Completed
- M0: decision record, verified source library, look-dev spike with 13 findings, revised roadmap (M0–M9, ~45 sessions), M1 prompts.
- Original 30-day prompt library archived at `docs/archive/original-prompt-library/` (only the 48 files that were provided; most of the 180 prompts were not included).

## Spike measurements (RTX 5070 Ti, 1280×800, display-capped)
| Mode | Draw calls | Triangles |
|---|---|---|
| Fresnel membrane + bloom (default) | 42 | 223k |
| Fresnel, no bloom | 25 | 223k |
| Transmission membrane + bloom | 54 | 355k |
Bundle: 394 KB gzipped in a single chunk (must be split in M1). No low-end device data yet.

## Known issues / deferred
- Ribosome LOD, rim-style selection, aspect-aware camera and mobile toolbar collapse: spike findings to apply in M1.4.
- All-labels mode is unreadable. Replace it with emphasis modes and declutter labels in M2.

## Scientific questions needing review
- See the gaps in `docs/research/SOURCE_LIBRARY.md`: amoeba locomotion and phagocytosis sources, the ATP convention source, the Gram-negative envelope detail, and confirming the representative bacterium.
- Four NCBI Bookshelf textbooks are Blocked (CAPTCHA) and need a human check in a browser.

## Waiting on Zach
1. Name check for "BIOSPHERE" before any public launch.
2. Choose a low-end test device.
3. Any potential biology reviewer.
4. Approval before creating a GitHub repo or enabling Pages (M1.5).
