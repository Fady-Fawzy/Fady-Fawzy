# Neural evidence paths implementation plan

**Goal:** Implement the approved first stage: meaningful evidence paths and progressive station text in the existing neural field.

**Architecture:** Derive paths from canonical `evidenceTrails` and current visible stations. Keep navigation edges and tag/add only explicit evidence connections. React owns deliberate tool selection and station preview; Three.js highlights the corresponding connections without per-frame React state. Native HTML exposes every path step, including single-station paths and WebGL fallback.

**Tech stack:** Existing React, React Three Fiber, Three.js, scoped CSS and Node/Playwright checks. No new dependencies.

**Spec:** User-approved proposal in this chat (first stage: meaningful paths plus progressive text); preserve `docs/superpowers/specs/2026-10-12-neural-field-design.md` boundaries.

## Constraints

- Preserve all existing uncommitted work, canonical content, public document, admin and Firebase behavior.
- No commits, external writes, pushes or deployment.
- Copy and relationships come from current canonical records and evidence refs; archived records cannot leave dangling steps or connections.
- Native buttons, keyboard/focus access, touch, reduced motion and WebGL fallback remain supported.
- Keep the ink/jade/copper palette and existing display/body/mono fonts.
- Execute inline; request an independent bounded code review after implementation.

## Tasks

- [x] Extend `tests/neural-model.test.mjs` with literal Python path IDs, explicit evidence edge checks, single-item paths, unknown/duplicate refs and archived project handling. Run the tests and observe failure before modifying the model.
- [x] Extend `src/neural/model.mjs`: return `paths: {id,label,summary,items:[{stationId,note,kind}]}[]`, add `pathIds: string[]` to edges and `summary: string` to stations. Deduplicate refs against current stations and add consecutive evidence edges without removing existing navigability.
- [x] Add `tests/neural-paths.cjs` to exercise real WebGL tool selection, all path steps, archive filtering via model tests, hover/keyboard previews, Escape/focus, mobile scrolling, label collision checks, and no-WebGL access. Confirm the new UI is initially missing.
- [x] Add `src/neural/NeuralPaths.jsx`: native tool buttons, a free exploration action, route summary and ordered evidence steps. Consume `network.paths` and callbacks from `NeuralHero.jsx`; each step opens the existing inspector. Hide story when other details are open.
- [x] Update `NeuralHero.jsx` to own `pathId`/`previewId`, share deliberate tool selection with the existing portfolio context, provide canonical summaries, highlight path labels, restore focus when path steps close, and pass selected path/preview to the renderer.
- [x] Update `NeuralScene.jsx` to use a per-edge evidence mask and a selected-path uniform, prioritize preview/path labels and measure real label bounds before DOM writes. Reserve path UI rectangles so expanded labels cannot collide with the path controls/story.
- [x] Extend `neural.css` with compact tool controls, a horizontally scrollable ordered evidence strip, and readable contextual summaries on hover/focus/nearest touch station. Keep actual text in HTML and respect reduced motion.
- [x] Run Node tests, production build, new path checks and existing text/neural browser checks. Inspect desktop/mobile/world/detail images, review only this task's diff against `.qa/evidence-paths/before/`, and record any unverified limits.

## Verification evidence

- `npm test`: 25 passing tests, including literal evidence membership/edges, unknown and duplicate refs, archived projects and portrait route framing.
- `npm run build`: production prerender succeeds. Existing classic-script notices and the large lazy Three.js chunk warning remain; no dependencies were added.
- `npm run test:neural-paths`: actual WebGL passes all five tools across eight viewports (including 844x390 and 667x375), explicit path steps, progressive focus/hover text, label/panel collision checks, overview framing, Escape/focus return and no-WebGL access. Remote writes are blocked in the browser fixtures.
- Existing neural browser and studio checks passed: movement/orbit/zoom, instanced picking, cinematic/balanced settings, context loss, reduced motion and originals remain functional. Text checks passed during implementation; final text rerun is recorded by the chat tool output.
- Read-only independent review found covered mobile tool controls and short-screen story overlap. Both were fixed; follow-up review found no new actionable issue.
- Browser investigation exposed a focused-label collision: preview relocation omitted the same 8px margin used by collision detection. The final relocation uses matching padded bounds. Native focus participates immediately in frame placement; reading pauses camera settling and keeps previews inside the viewport. Pointer exit preserves keyboard-focused descriptions.
- The selected path uses its actual members for camera overview; a station detail restores the ordinary close-up. Five semantic routes coexist with the existing wayfinding graph; single-station routes invent no extra edges.
- Desktop/mobile/world/preview captures inspected under `.qa/evidence-paths/`. Software WebGL and viewport emulation do not establish physical phone GPU performance. This stage remains local.
- Per-task diffs reviewed against `.qa/evidence-paths/before/`; canonical records, admin, Firebase and pre-existing changes preserved. `git diff --check` is clean apart from informational Windows line-ending warnings.
