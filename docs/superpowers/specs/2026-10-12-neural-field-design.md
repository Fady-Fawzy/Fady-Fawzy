# Neural field — approved exploration design

The user selected free exploration of a three-dimensional neural network, explicitly requested complete implementation and exceptional graphics, and authorized optional Luna 6 help for small tasks. This approves the previously presented direction; no further design approval or commit is required. Existing uncommitted React work stays intact.

## Experience

The opening is a full-height sculptural neural field with Fady's name, actual ML direction, an Enter the network action and direct portfolio/CV access. Entering reveals an immersive viewport with a controllable luminous signal. WASD/arrow keys and touch controls move it; dragging orbits the camera, wheel/buttons change zoom. Clicking a named station travels to it and opens an inspector. Escape closes details, then exits exploration. A station directory provides an accessible alternative to spatial targeting. All content remains accessible through the normal document.

Four connected layers represent learning, fieldwork, building and connecting. They map to the six actual credentials, six experiences, current unarchived projects, biography, skills and contact. The network is a navigation metaphor, not a running trained model. No qualifications, metrics, research results or certificate verification links are invented.

## Art direction

Ink-black/navy space, luminous pale-jade cores, resin membranes, copper orbital filaments, sculptural layer rings, flowing synapses, fine dust and a subtle etched ground establish depth and scale. A controlled glow pass, fog, slow orbital motion and a physical signal trail create atmosphere. Typography remains the established Bricolage/DM Sans/IBM Plex system. HUD labels and actual content remain crisp HTML; primary content never becomes a texture inside a canvas. Mobile composition and controls receive their own layout.

## Architecture and boundaries

`src/neural/model.mjs` builds a deterministic, connected, content-derived graph and contains pure movement/path math. `NeuralHero.jsx` owns UI mode and integrates the existing PortfolioContext. `useNeuralControls.js` owns input lifecycle and mutable frame state. `NeuralScene.jsx` is lazy-loaded and owns React Three Fiber meshes, camera, reusable materials, curves and official Three.js postprocessing. `NeuralInspector.jsx` displays current canonical content and delegates artwork to the existing native certificate viewer. Scoped CSS avoids admin or document regressions.

Only `three` and `@react-three/fiber` are needed as additional local production dependencies. Fiber 9 matches React 19. No physics library, external model/font texture, remote artwork generation or global installation is required. The existing React build-time HTML, base path, data adapters, Firebase/admin, forms and originals remain intact. A static SVG field supports initial HTML; a failed or unavailable WebGL renderer keeps direct content access and shows an honest fallback. Renderer errors/context loss do not erase the portfolio.

## Performance and accessibility

No React state updates every animation frame. Geometry/materials are reused; DPR is capped, dust count and postprocessing resolution adapt to the viewport. The renderer stops when offscreen or document-hidden. Reduced motion disables autonomous drift and pulses while preserving deliberate navigation. Input clears on blur, visibility loss and dialog opening. World traversal cannot trigger the existing typing Easter eggs. Native HTML station controls, visible focus, touch targets, Escape, focus return, body scroll restoration and a direct document link are required. GPU capability is detected on the client without hydration changes to the initial tree.

## Verification

Test graph reachability, record/archive handling, frame-rate-independent bounded movement and path math in Node before implementing them. Test actual WebGL startup, rendered pixels, keyboard movement, camera zoom/orbit, click travel, station inspection, six originals, Escape/focus, mobile touch input, context loss/fallback, reduced motion, no-JS HTML, original project/filter/forms/admin behavior, and production repository-base paths in Chromium. Visually inspect desktop/mobile/open world/detail captures. CPU/browser screenshots do not prove physical-phone GPU performance; report that boundary. No real external writes, commits, pushes or deployment are authorized for this stage.
