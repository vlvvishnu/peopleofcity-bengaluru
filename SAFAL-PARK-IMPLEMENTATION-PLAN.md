# Museum of Us — Safal Park implementation

This fork is being adapted from People of City into a private, family-memory walk-through set at Safal Park, Nerul East, Navi Mumbai.

## Preserve the foundation
- Keep the existing Next.js, React Three Fiber, Three.js, Drei, Zustand and touch input stack.
- Keep the original avatar loader/animation system in `src/game/characters/Avatar.tsx` and GLB assets in `public/models/characters/`.
- Keep the original Bengaluru city intact on `main`; all work belongs on `museum-of-us/safal-park`.
- Do not reuse primitive spheres/cylinders as people. The project already has rigged GLB humanoid avatars.

## Experience requirements
Seven sequential scenes, with scene-specific environments, camera composition, state and transitions:

1. **The approach** — arriving together by car in Nerul, Navi Mumbai; establish the Safal Park apartment block.
2. **The entrance** — park the car at the L-bend parking area on the right, then walk the known route to the entrance.
3. **The lobby** — enter the apartment building, with a visible lobby and lift directory.
4. **Waiting for the lift** — family members gather in the lift lobby.
5. **The lift** — enter a recognisable enclosed elevator; doors close; floor display advances from ground to 3; subtle movement, light and sound cue.
6. **Floor 3** — doors open onto a third-floor corridor; family exits and walks toward apartment C301.
7. **The meeting** — the families meet at C301; make this the emotional payoff, with a warm group composition and a final memory caption.

## Character requirements
- Use actual rigged GLB humanoid models already present in the repository, rendered through the avatar pipeline, with distinct style/color/body variants and appropriate idle/walk/wave animations.
- Give each named family member a stable profile ID, model style, body selection and clothing palette.
- Do not use blank spherical heads or capsule-body primitives as human characters.
- Any custom portrait-inspired GLB character assets must be credited and should be original stylised caricatures, not photorealistic face copies.
- Ensure nameplates are legible and assigned to the correct character.

## Interaction and continuity
- One persistent story state drives all seven scenes.
- Buttons and touch arrow controls must advance the story and character motion; do not merely change headings over one static scene.
- Camera position, player/family positions and environment must all change per scene.
- Include restart and scene progress indicators.
- Mobile portrait layouts must keep controls reachable and not obscure the key action.

## Building / environment
- Replace Bengaluru-specific identity, landmarks, road kit placement and HUD copy on this branch.
- Build a dedicated Safal Park environment and apartment block with a visible L-shaped approach/parking layout.
- The elevator must be a separate interior scene, not a camera angle that still shows the exterior.
- Floor 3 must be a distinct corridor environment, followed by an identifiable C301 doorway.
- Unknown site measurements must remain configurable placeholders; do not present guessed dimensions as surveyed facts.

## Validation checklist
- Verify each of the seven scenes individually on desktop and a narrow Android viewport.
- Verify all family avatars load with visible heads, facial features, hair and clothing; no fallback primitive humanoids.
- Verify lift doors animate and floor counter visibly changes G → 1 → 2 → 3.
- Verify third-floor corridor and C301 exist as rendered geometry.
- Verify buttons and touch controls move characters and advance scenes.
- Run `npm test`, `npx tsc --noEmit -p .`, and `npm run build`.
- Inspect the deployed preview before promoting changes to `main`.

## Current implementation status
This file records the approved target. It does not claim the 7-scene experience is already implemented.
