# Fady’s engineering workbench

A React + Vite portfolio with a freely explorable three-dimensional neural field, built around Fady’s actual ML projects, fieldwork and credentials. Procedural geometry, a controllable signal, camera travel, luminous synapses and real HTML content connect the visual experience to the work.

## Current state — 12 October 2026

The verified pre-React checkpoint was committed as `591b59bf5062b7ca98ce50284e8a9c5d8a38a327` and uploaded to [checkpoint/portfolio-before-react-2026-10-12](https://github.com/Fady-Fawzy/Fady-Fawzy/tree/checkpoint/portfolio-before-react-2026-10-12). Remote `main` had newer profile README commits and was preserved. The React migration is uncommitted on local `feat/react-portfolio`; it has not been uploaded or deployed.

React owns the entire public component tree and interactions. `app.js` and `workbench.js` remain as historical source and are **not loaded** by the public page. The admin portal remains independent vanilla JavaScript with its existing authentication and data behavior.

## Run locally

Use Node.js 24 (minimum 22.12) and npm:

```powershell
cd 'C:\Users\PC\Desktop\Fady Fawzy\Fady-Fawzy'
npm ci
npm run dev
```

Portfolio: <http://127.0.0.1:5505/>. Admin: <http://127.0.0.1:5505/portal_fady_9x2k.html>. Stop with Ctrl+C. `scripts/serve.ps1` now wraps Vite and accepts `-Port`; Live Server/Python serving the source root is no longer sufficient for React.

To test the actual static production output:

```powershell
npm run build
npm run preview
```

Open **<http://127.0.0.1:5506/Fady-Fawzy/>**, including the trailing slash. Admin: <http://127.0.0.1:5506/Fady-Fawzy/portal_fady_9x2k.html>.

`npm run build` prepares static assets, bundles React and CSS, then renders the same React tree to `dist/index.html`. Hydration attaches client interactions. The built page already contains projects, skills, experience and six certificate previews without JavaScript; certificate anchors open originals. No runtime Node server is required on GitHub Pages. The three existing classic theme/content/config scripts are deliberately copied intact; Vite reports that they are not bundled as modules.

## Neural field — 12 October 2026

The opening is now a procedural 3D neural world. Enter my network expands it into a full viewport. Move the luminous signal with WASD/arrows (physical keys also work with Arabic keyboard layouts) or the touch movement pad, drag to orbit, and use scroll/buttons to zoom. Click a named node or select a station to travel there and inspect the actual project, experience, skill set or certificate. E inspects the closest station; Escape closes details, then exits and restores focus/scroll. View portfolio and Download CV remain direct actions.

The field has four connected layers: **Learning** (six credentials), **Fieldwork** (six experiences), **Building** (current unarchived projects, including safe custom owner records), and **Connecting** (person, skills, contact). It is an interactive map of the work, not a trained neural model. The Churn station includes the real four-stage pipeline; certificate stations delegate to the existing native artwork viewer.

Graphics use exact local Three.js 0.186.1 and React Three Fiber 9.8.1 dependencies. Four organic sculpture families replace the repeated atom motif: folded cores, tapered branching dendrites, traced internal fibers and a custom Fresnel membrane. Churn occupies the center of the building layer with a larger sculpture. Shared geometry and instanced batches keep repeated neurons inexpensive to submit. Merged flowing synapses highlight connections to the selected station. Projected station names avoid each other and the main HUD; all stations remain available in the directory.

The studio pass uses physical materials, a locally generated RoomEnvironment/PMREM reflection map, warm key/cool rim lighting, atmospheric depth, restrained bloom and a final grain/vignette pass. These use the existing Three.js addons and custom GLSL; no new dependency or downloaded HDR/model is required. **Graphics quality**, in the `?` controls panel, offers Automatic/Cinematic/Balanced and remembers the explicit choice. Automatic protects software renderers and can reduce quality after sustained slow continuous exploration. Balanced caps resolution and renders directly without the postprocessing chain. The renderer stays lazy-loaded, stops offscreen/when the document is hidden, and disables autonomous motion for reduced-motion users. Idle/hidden/reduced-motion intervals do not count as slow-GPU samples.

Floating station names use the existing Bricolage display face at 16 px (14 px on mobile), with two-line titles, a colored category, a station index, restrained glass panels and a connector pin. Full accessible names and tooltips preserve long station labels. Hover, keyboard focus, nearby and selected states stay distinct. Conservative projection bounds include the enlarged title and connector, reserve room for the HUD/details and prevent label overlap. Details, directory, world heading and pipeline controls also use a clearer type hierarchy; no new fonts or production dependencies were added.

If WebGL is unavailable or lost, a static field and working station directory remain; movement/camera controls are hidden. Built HTML also retains the complete readable portfolio without JavaScript. Existing Firebase/authentication/admin, canonical content, original artwork and forms were preserved.

### Neural implementation map

- `src/neural/model.mjs`: deterministic content graph, reachability, safe movement bounds and travel paths.
- `NeuralHero.jsx`, `useNeuralControls.js`: public entry, station directory, input, focus and scroll lifecycle.
- `NeuralScene.jsx`: lazy renderer, flowing connections, collision-free labels, camera, signal and graphics adaptation.
- `art.mjs`, `NeuralSculptures.jsx`: deterministic tapered geometry, shared instanced sculptures, membrane shaders and selection rings.
- `StudioLighting.jsx`: generated image-based lighting, atmosphere, cinematic finishing, render statistics and performance sampling.
- `NeuralInspector.jsx`, `neural.css`: accessible station content and scoped responsive HUD/art direction.
- `tests/neural-model.test.mjs`, `tests/neural-art.test.mjs`: graph/movement, geometry validity/budgets and quality policy.
- `tests/neural-browser.cjs`, `tests/neural-studio.cjs`: real WebGL/control/mobile checks and quality switching, persistence, draw-call bounds, label overlap and keyboard focus. The old workbench suite verifies neural content/archive/fallback integration.
- `tests/neural-text.cjs`: readable floating titles, accessible names, keyboard activation/selection, six-width bounds/overlap and existing pipeline details; screenshots in ignored `.qa/neural-text/`.

## Design and public behavior

- A dark immersive neural opening leads into sage paper, forest ink, copper annotations, a real portrait and individual engineering spreads.
- React owns the free-exploration field, its camera and station inspectors. The network visualizes connections in the portfolio; reported project results remain identified as validation results.
- Shared tool trails connect skills to real projects, learning and fieldwork. Selecting a tool synchronizes both controls. Evidence links reveal a filtered project; archived projects disappear from the trail.
- Four pipeline handoffs explain input, decision and output. Restrained transitions respect reduced motion; native controls work with keyboard input.
- Six unique credentials include ATR’s completed Digital Transformation internship (1 September–1 October 2026) and DEPI Team Leader recognition (November 2025–July 2026). The emailed Power BI artwork matched `DEBI.jpg` byte-for-byte and was not duplicated. ATR is described as an internship certificate.
- Original documents remain intact with optimized WebP previews. The native viewer supports Escape, focus wrapping/return, Previous/Next, arrow keys and swipe. Loading/error messages retain the original artwork link. No verification link is invented for ATR/DEPI.
- Theme preference persists under localStorage `theme`; light is the default. Responsive navigation closes with Escape and returns focus.
- Type `fady` or `terminal` outside forms, or press Ctrl+Backslash. Commands: `help`, `whoami`, `skills`, `projects`, `clear`, `hire`, `exit`, `helloworld`. Terminal output is inert text. `helloworld` also opens its Easter egg from the page.
- Contact success requires an HTTP success response; failures preserve typed text. Newsletter success requires confirmed Firestore persistence. Opaque Apps Script responses are unconfirmed send attempts; local-only fallback says so and does not automatically resend.

## Source and content

| Location | Responsibility |
| --- | --- |
| `src/App.jsx`, `src/components/` | Public React sections and interactions |
| `src/PortfolioContext.jsx` | Shared UI/data state, refresh and evidence selection |
| `src/services/portfolio.js` | Existing Firebase, contact and subscription boundaries |
| `src/styles/react.css` | React presentation refinements; imports established CSS tokens |
| `portfolio-content.js` | Shared canonical records, safe cloud merges and evidence trails |
| `src/entry-server.jsx`, `scripts/prerender.mjs` | Build-time HTML from the public React tree |
| `scripts/prepare-public.cjs` | Reproducible assets and independent admin entry |
| `portal_fady_9x2k.html`, `admin.js`, `admin.css` | Existing admin portal |

Edit content in `portfolio-content.js` and run `npm run build`. `node scripts/sync-static.cjs` is a compatibility alias for that build; it no longer rewrites the source index. Restart `npm run dev` after changing shared static content so its generated public copy is refreshed. `public/`, `dist/` and `node_modules/` are generated and ignored; original assets stay in their established source paths. Both public/admin consume the same copied canonical model.

The existing defensive data contract is preserved:

- Unversioned cloud statistics cannot replace corrected academic facts. Department GPA/rank and preparatory GPA/rank remain separate. `stats/summary` supports `schemaVersion: 2` with `department` and `preparatory` objects. Project counts derive from visible projects.
- Canonical IDs are `churn`, `nurse`, `flowchart`, `restaurant`, `alu`, `lampshade`, `sdg`. Version 2 owner edits can override defaults; legacy aliases contribute safe links. Unknown custom projects remain visible. Invalid links/markup are treated defensively.
- Admin saves preserve unrelated fields. Archive/Restore hides and restores canonical projects; custom records retain explicit permanent deletion. Add Missing Defaults only inserts absent records and is idempotent.
- Skills support `languages`, `tools`, `soft`, `data`, `embedded`, with legacy alias normalization.
- Firebase configuration/authentication were preserved. No production documents or security rules were changed. The admin filename is not an access control boundary; deployed Firestore rules remain responsible for authorization.

## Verification

Fresh local checks on the built `/Fady-Fawzy/` output passed:

- 22 Node tests (13 canonical content, six neural graph/motion/input groups and three sculpture/quality groups); React ownership/hydration, filters, evidence, pipeline, all six artwork files, preview error/recovery, seven viewport widths, static HTML and original downloads.
- 9 browser checks, 10 refinement checks, 22 fixture integration checks and the neural station/archive/fallback suite. New actual-WebGL checks cover rendered frames, movement/drag/zoom, pipeline inspection, typing guards, offscreen pause, context-loss recovery, native artwork, mobile input and six immersive viewport widths.
- The studio upgrade additionally passed actual Cinematic/Balanced switching and persistence, generated reflection/bloom rendering, bounded real draw calls, non-overlapping projected labels, direct instanced-mesh picking, and Escape/focus from the graphics select. A bounded read-only Luna review of the new GPU lifecycle components reported no concrete issue.
- 5 accessibility/asset/fallback groups, including both-theme text contrast, labels/alternatives and 16 local asset/link responses.
- 28 public/admin viewport-theme combinations at 1440, 1280, 1024, 768, 430, 390 and 360 px, including navigation, certificates, terminal and admin forms. Desktop/mobile/light/dark captures were visually inspected.
- Independent React migration review found no actionable regression. A bounded Luna review of neural input/focus found a help-panel focus-return issue; it was reproduced, fixed and covered by a keyboard regression check. Main agent implemented and reviewed the graphics and remaining code.

Run with the production preview already started, in a second PowerShell window:

```powershell
npm test
$env:PORTFOLIO_URL='http://127.0.0.1:5506/Fady-Fawzy'
$env:CHECK_STATIC='1'
node tests/react-migration.cjs
node tests/neural-browser.cjs
node tests/neural-studio.cjs
node tests/neural-text.cjs
node tests/browser-checks.cjs
node tests/integration-checks.cjs
node tests/refinement-checks.cjs
node tests/accessibility-checks.cjs
node tests/workbench-checks.cjs
node tests/responsive-refinement.cjs
git diff --check
```

Browser suites use an existing Playwright installation (this machine’s bundled runtime by default). Set `PLAYWRIGHT_MODULES` elsewhere. They intercept service boundaries: no real login, cloud write, message or subscription is sent. QA captures live under ignored `.qa/`. Local verification does not prove deployed delivery or security. Chromium graphics checks used real software WebGL; one test exercises the full physical-material/bloom path by simulating GPU identification, while the studio suite selects Cinematic through the actual public control. Physical phone/GPU frame rates were not measured. The lazy 3D chunk is approximately 956 kB (254 kB gzip), and Vite emits its large-chunk notice; the complete core page remains separately bundled and prerendered. Earlier reports in `docs/verification.md` and `docs/second-pass-verification.md` describe historical pre-React states.

## GitHub Pages publication

The prepared `.github/workflows/pages.yml` is **manual-only**, uses pinned official actions and Node 24, runs `npm ci`, content tests and the build, then publishes `dist/`. It follows the [Vite GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages). No workflow was run and no hosting setting was changed during this migration.

When publication is requested, preserve/reconcile the newer remote `main` history, upload the reviewed React changes, select **Settings → Pages → Source → GitHub Actions**, then run **Publish React portfolio to GitHub Pages** manually. `workflow_dispatch` must exist on the default branch to appear in the Actions UI. The existing Pages source is still legacy `main` at `/`; pushing the React source alone there will not produce a working build.

The default production base is `/Fady-Fawzy/`. For a custom domain or root Pages site, set `PAGES_BASE='/'` for **both** build and preview, and update the workflow environment accordingly. There is no client-side router or deep-link rewrite requirement.

## Remaining content input

1. The supplied CV PDF still says DEPI `2025 – Present`, freeCodeCamp `2025`, and has a stray `k` on page 1. Correct the original source and replace it; website dates are already corrected.
2. Python artwork/request says June 20, 2026; the linked Coursera page displayed June 21 during the earlier verification. The site follows the supplied artwork; confirm the intended source date.
3. Add canonical/Open Graph URL/image metadata after the final deployed URL is confirmed.
4. FPGA/SDG 9 have no supplied repository URLs, which the page discloses. The lampshade uses its real CV-linked Drive folder. No project screenshots were supplied; illustrations remain labeled engineering sketches.
