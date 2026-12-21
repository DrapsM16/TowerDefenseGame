---
name: td-model-design
description: Design and integrate original readable 3D towers, Benchy enemies, upgrade silhouettes, map props, materials and animations for DrapsLabs Defense. Use for model appearance, fidelity, export, GLB, LOD, placement or visual consistency requests.
---

# DrapsLabs Defense — 3D Model Design

Start with the approved art references, current Babylon.js assets, camera position, gameplay scale and the existing `game-visuals` and `create-game-assets` skills. No engine switch to Three.js.

## Asset contract
1. Write a one-line purpose and focal silhouette; define bounding box, footprint in tiles, pivot, facing, mechanical parts, attack emitter socket, barrel/turret rotation, hit zones and placement clearance.
2. Make a compact concept sheet (front, side, three-quarter, gameplay isometric) before making high-cost 3D assets. Design original industrial hardware with a physically plausible action.
3. Build a distinct base silhouette and three upgrade path families. Each tier should add identifiable machine functionality; Tier 5 must read at normal camera distance; Tier 6 combines its contributing identities without becoming visual noise.
4. Prefer GLB/glTF 2.0 for imported assets, with coherent metres/unit convention, correct normals and transforms, PBR baseColor/metallic/roughness, packed textures where appropriate and consistent pivot/sockets. For procedural meshes, use named subparts and shared materials.
5. Create three LOD regimes or scalable quality variants as justified by profiling. Reduce micro-detail, particles, transparency, shadows and texture sampling before sacrificing tower recognition or projectile clarity.
6. Test in actual gameplay: normal zoom, min/max zoom, nearby clutter, night/bright maps, animated attack, disabled state, co-op ownership tint and a dense round.
7. Keep originals, textures, license/provenance, exported GLBs, render thumbnails and runtime assets separate. Never substitute a static concept render for a working model.

## Benchy and factory-specific requirements
Benchies must communicate class/properties without eyes; layered shells and split behaviour should remain readable. Ghostprint/stealth requires visual indication that doesn't undermine targeting rules. Materials favour matte polymer, brushed/scratched metal, restrained emissive indicators and authentic printing mechanics. Avoid overwhelming colour and heavy outlines.

## Deliverable
Provide silhouette sheet or preview, actual size/footprint, tier variation plan, asset manifest, performance budgets measured from the scene, and evidence of in-game rendering.

References:
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/build-hybrid-game-assets/SKILL.md
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/character-turnaround-sheet/SKILL.md
- https://github.com/MengTo/Skills/blob/main/agent-skills/3d/3d-metal-material/SKILL.md
