# Art direction and implementation plan

## Visual identity

**Cinematic naturalism:** warm late-afternoon sunlight, cooler blue shadows, restrained saturation, readable nights, gentle atmospheric depth, and water that looks lively without becoming visually noisy.

## Layer A — universal Bedrock fallback

This layer must remain useful when Vibrant Visuals is unavailable:

- A coherent, hand-authored low-resolution texture family.
- Selective animated textures for water-adjacent details, foliage and environmental accents where the Bedrock animation format supports them.
- Carefully tuned foliage, sky and particle replacements.
- No mandatory custom geometry and no shader-only dependencies.

The initial texture pass will be authored at 16x16 or 32x32 where practical, with 64x64 reserved for assets that need the extra detail. Avoid replacing the entire vanilla atlas before the first in-game review.

## Layer B — Vibrant Visuals

- PBR texture sets for selected stone, wood, metal, foliage and wet materials.
- Global and biome-specific lighting, atmospherics, water and colour grading.
- Keep texture-set coverage selective so texture memory and asset download size remain controlled.
- Do not make all surfaces glossy; roughness should communicate the material.

## Layer C — performance

- Target small texture dimensions and mipmaps.
- Keep animated sprite sheets short and narrow.
- Keep water wave octave count low.
- Avoid custom point lights unless a specific scene needs them.
- Do not add high-cost custom geometry or script-driven visual effects.

## Milestones

1. **0.1.0 — configuration foundation:** manifest, lighting, atmosphere, water and PBR fallback.
2. **0.2.0 — classic fallback art:** coherent block palette, sky, foliage and water texture/animation assets.
3. **0.3.0 — selective PBR:** normal/height and MERS texture sets for chosen materials.
4. **0.4.0 — biome tuning:** forest, plains, ocean, beach, desert, mountains, Nether and End profiles where supported.
5. **0.5.0 — Android QA:** import, pack activation, visual review, memory/performance checks and compatibility fixes.

## Explicit limitations

A resource pack cannot replace Bedrock's fluid simulation or add Java's shader pipeline. Vibrant Visuals water waves are image-based surface effects; they do not deform water geometry. The pack can improve the appearance of water, reflections and caustics within the engine's supported rendering features.
