# Neural field implementation plan

**Goal:** Deliver the approved free-exploration neural portfolio with distinctive procedural 3D graphics and preserved real content.

**Architecture:** A lazy React Three Fiber scene is controlled by mutable frame refs and accessible React HTML. The pure graph/motion model separates content, simulation and rendering. Existing canonical data and document sections remain the source of truth.

**Tech stack:** Existing React 19.3/Vite 8.3, Three.js 0.186.1 and React Three Fiber 9.8.1, official Three.js postprocessing, scoped CSS, Node tests and Playwright.

**Spec:** `docs/superpowers/specs/2026-10-12-neural-field-design.md`.

## Constraints

- Preserve existing uncommitted work, canonical data, Firebase/admin, forms, certificate originals and GitHub Pages base/static HTML.
- No external writes, Git commits/pushes or publishing. Install exact local dependencies only.
- Main agent implements graphics and interactions; optional Luna help is limited to a bounded inventory/review task.
- Reduced motion, renderer failure, touch/keyboard/direct document access are part of the implementation.

## Tasks

### 1. Content-derived navigation model

Files: `src/neural/model.mjs`, `tests/neural-model.test.mjs`.
Interface: `buildNetwork(content, projects)` returns `{stations, edges, layers}`; stations have stable `id`, `kind`, `recordId`, `label`, `position`, `target`, `color`, `radius`; edges reference station IDs. `moveSignal(position,input,delta,heading)` returns bounded `[x,y,z]`; `nearestStation(stations,position)` and `findStationPath(network,start,end)` support inspection and travel.

- [x] Write and run failing reachability/archive/motion tests.
- [x] Implement deterministic layer placement, connected edges, BFS travel and bounded diagonal-normalized movement; run Node tests.

### 2. Complete interactive neural field

Files: `src/neural/NeuralHero.jsx`, `useNeuralControls.js`, `NeuralScene.jsx`, `NeuralInspector.jsx`, `neural.css`; replace public Hero export; adjust only the terminal world-input guard in `Dialogs.jsx`.

- [x] Add failing real-browser exploration checks before UI implementation.
- [x] Install verified compatible exact renderer dependencies. Build the sculptural nodes, animated links, glow, ground, dust, signal/trail and camera; keep high-frequency mutations outside React state.
- [x] Add entry/exit, keyboard/touch movement, drag/orbit/zoom, station travel/inspection, original artwork integration and direct content navigation.
- [x] Add reduced-motion/pause, visibility/intersection lifecycle, context loss/error fallback, focus/scroll restoration and native station directory.
- [x] Inspect actual desktop/mobile captures and iterate scene composition, lighting and UI legibility.

### 3. Production integration and handoff

Files: neural browser suite, existing workbench/migration tests where the old concept sketch is intentionally superseded, package scripts, README and this plan.

- [x] Build prerendered production output and run graph/new-world/static tests under `/Fady-Fawzy/`.
- [x] Run existing content/refinement/browser/integration/accessibility/responsive suites appropriate to the new hero; preserve coverage and adapt old sketch-specific assertions to the new experience.
- [x] Review source and independent review; verify no unrelated changes. Record graphics quality/performance evidence and physical-device limits.
- [x] Leave the validated local preview open and report exact completed state without publishing it.

## Completed verification and handoff

- Installed only exact local `three@0.186.1` and `@react-three/fiber@9.8.1`; verified the React 19 peer pairing before installation. Production audit reports zero vulnerabilities.
- All 18 Node tests passed. The five new graph/motion/input groups were written before the model and observed failing before implementation; the new browser suite likewise failed on the absent neural field first.
- Production build/prerender passed under `/Fady-Fawzy/`. Core client: 287.49 kB (88.55 kB gzip); lazy renderer: 942.97 kB (250.22 kB gzip); CSS: 87.37 kB (18.25 kB gzip). The renderer's size notice and the three pre-existing classic-script notices are expected and documented rather than suppressed.
- Actual WebGL tests passed: rendered frames, physical keyboard movement (including Arabic layouts), drag/orbit, zoom, current-content project/pipeline inspection, typing Easter-egg isolation, offscreen render pause, context-loss/static recovery, native certificate integration, Escape/focus/body-scroll restoration, reduced-motion mobile rendering, pointer-pad movement, touch selection and six immersive viewport widths. The full physical-material/bloom branch also rendered in real software WebGL; only GPU identification was simulated to select that branch.
- Built React ownership/hydration/static/download checks, all six artworks and preview-error recovery, five accessibility/asset/fallback groups, 10 refinement checks, 22 isolated integration flows, neural cloud/archive/fallback checks, 28 public/admin viewport-theme combinations and nine existing browser checks passed. No real service submissions/logins/writes occurred.
- Visually inspected production desktop/cinematic opening, free exploration/project inspector, mobile opening/directory/certificate details, both themes and existing document sections. Captures are under ignored `.qa/neural/` and `.qa/second-pass/`.
- Parent implemented all graphics and application code. Luna's bounded content inventory and input/focus review found one help Escape focus-return issue; the failing keyboard regression was reproduced, the implementation corrected and the check passed.
- Canonical content, original credentials/portrait, Firebase config and admin sources are unchanged from checkpoint `591b59b`. Diff whitespace checks passed. The current README contains the architecture, controls, build/deployment instructions and verification boundary.
- Physical phone/GPU frame rates were not measured. Software GL uses lighter materials/capped resolution/no bloom; hardware GPUs keep the full material/glow path. No frame-rate guarantee is made.
- Final preview: `http://127.0.0.1:5506/Fady-Fawzy/`. All work remains local/uncommitted on `feat/react-portfolio`; no push, PR, hosting-setting change or deployment was performed in this stage.
