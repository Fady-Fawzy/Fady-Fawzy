# Neural studio upgrade

**Goal:** Make the existing free exploration feel like a deliberately art-directed 3D world, with organic neural sculptures, legible flowing connections and a stronger focal project.

**Direction:** Deep ink #070f16, jade #9ae5ca, porcelain #eff5ec, copper #e5b58b and glacial blue #c3d9ff. Keep the existing display/body/mono typography. Replace the repeated atom motif with branching, tapered dendrites and four sculptural families. The Churn project anchors the center of the building layer. Quiet HTML controls surround the detailed world.

**Architecture:** Keep React Three Fiber, Three.js and the existing content/controls/fallback boundaries. No new production dependencies or downloaded assets. Generate reusable meshes locally, instance repeated sculptures, use a generated PMREM studio environment for reflections, custom GLSL membrane/flow materials and a restrained final film pass. Keep a lightweight renderer and expose Auto/Cinematic/Balanced in the controls panel. Do not touch Firebase/admin/canonical records or publish.

- [x] Generate deterministic, bounded, tapered dendrite geometry and distinctive sculpture families; test mesh validity, memory budget and quality policy before implementation.
- [x] Replace repeated per-station draw calls with instanced sculpture batches; preserve station picking and add a clear selection halo. Enrich synapse flow and selected connections.
- [x] Add generated studio reflections, restrained finishing, and graphics preference with an automatic performance fallback. Test preference changes, reduced motion and context loss in real WebGL.
- [x] Inspect desktop/mobile screenshots; run content/model tests, production build, neural browser checks, React/static and responsive checks. Review source changes and document actual evidence and limitations.

Verification uses local browser fixtures with remote writes blocked. Software WebGL exercises rendering branches but does not establish real GPU/phone performance. Existing uncommitted work is preserved; no commit/push/deploy is authorized for this upgrade.

## Observed verification

- `npm test`: 22 passing groups. New central ML layout, finite/deterministic/bounded sculptural meshes, tapered tips and quality policy covered.
- `npm run build`: prerendered GitHub Pages output passes. Core 288.43 kB / 88.90 kB gzip; lazy renderer 956.28 kB / 254.49 kB gzip. Existing classic-script notices and large lazy-chunk warning remain visible.
- `tests/neural-studio.cjs`: real WebGL reflections/bloom, actual Cinematic/Balanced control and persistence, fewer than 85 render calls including finishing, no overlapping visible station names, direct instanced-mesh picking, graphics-select Escape, focus return and real Churn pipeline pass. Browser testing exposed and verified the fix for the reserved GLSL identifier and an Escape guard that previously ignored focused selects.
- `tests/neural-browser.cjs`: actual movement/orbit/zoom, offscreen pause, context loss, artwork dialog, mobile touch/reduced motion and six immersive widths pass. The full shader/material branch also renders with GPU identity simulated for coverage only.
- React/static, owner content/archive/fallback and accessibility/asset suites pass; all 28 public/admin viewport/theme combinations pass without runtime exceptions.
- `npm audit --omit=dev`: zero vulnerabilities. `git diff --check`: no whitespace errors. Protected canonical content, Firebase, admin and original assets match the checkpoint.
- Bounded read-only Luna review of the two GPU lifecycle components reported no concrete issue. Main agent reviewed implementation and all browser/visual evidence. Physical hardware performance and deployment remain unverified.

Captures: `.qa/neural-studio/` (cinematic world, entry, selected Churn) and `.qa/neural/` (mobile entry/credential, cinematic/balanced paths). The controls preserve reduced-motion preferences and the existing complete HTML fallback.
