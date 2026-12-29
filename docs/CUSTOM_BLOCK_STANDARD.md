# PROJECT EARTH — Custom Block Engineering Standard

## Scope

This document defines the first real Bedrock custom-block implementation. It is deliberately conservative: full-cube blocks use documented stable block components and original texture files. Decorative shapes, connected systems, doors and complex geometry are separate later milestones.

## Stable format contract

The first block family uses block JSON format version 1.21.80. Every block explicitly declares both:
- `minecraft:geometry` using `minecraft:geometry.full_block`.
- `minecraft:material_instances` mapping the all-face material to a named texture.

This pairing is required for custom blocks using those components from Bedrock 1.21.80 onward. The item representation separately declares `minecraft:item_visual` with its geometry and material instance. See the official [custom block tutorial](https://learn.microsoft.com/en-us/minecraft/creator/documents/addcustomdieblock?view=minecraft-bedrock-stable), [geometry component reference](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/blockreference/examples/blockcomponents/minecraftblock_geometry?view=minecraft-bedrock-stable), and [material instances reference](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/blockreference/examples/blockcomponents/minecraftblock_material_instances).

Each block declares the `construction` creative category so players can find it in the creative inventory. A localized English display name is provided for every identifier.

The current implementation uses opaque full cubes only. It does not depend on experimental toggles, custom entity geometry, custom components, permutations, or Script API block placement.

## Namespaces and identifiers

- Project namespace: `earth`.
- Resource texture keys use the `pe_` prefix.
- Block identifiers are lowercase snake_case after the namespace.
- One block identifier maps to one named terrain texture key and one PNG file.
- Do not rename identifiers after public release without a migration/deprecation plan.

## Texture standard

- Starter texture dimensions: **64 × 64 pixels**.
- PNG, RGB/RGBA or indexed PNG, lossless.
- Pixel-art material language with controlled contrast and repeatable surface rhythm.
- Texture filenames: `pe_<material>.png`.
- Resource texture references omit the file extension and begin at `textures/blocks/`.
- Keep textures tileable where possible; inspect seams in-game before declaring a texture production-ready.
- Use opaque render method for fully opaque textures. Do not select blend/alpha modes without a matching alpha-channel and in-game test.
- The six current textures are original first-pass material tiles. They establish distinct style cues and a shared 64px baseline; they are not the final high-detail catalogue.

## Initial block family

| Identifier | Visual family | Intended use |
|---|---|---|
| `earth:future_panel` | Cool graphite composite with cyan technical accents | Futuristic wall/facade surfaces |
| `earth:medieval_stone` | Irregular dressed masonry | Medieval walls and foundations |
| `earth:floral_tile` | Warm garden tile with botanical insets | Floral paths and courtyard surfaces |
| `earth:classical_marble` | Pale veined stone | Classical civic interiors and façades |
| `earth:coastal_timber` | Weathered marine timber boards | Coastal buildings and dock structures |
| `earth:industrial_steel` | Graphite steel panel with fasteners | Industrial walls and service structures |

## Quality gates for future blocks

Before a block is called complete:
1. JSON parses and identifier is unique.
2. Geometry and material instances are both present.
3. Every texture key resolves to a real PNG.
4. Texture dimensions and file format meet the project standard.
5. In-game placement, breaking, inventory icon, lighting, collision and chunk reload are checked.
6. The block is inspected beside its style-family neighbours for scale, contrast and visual cohesion.
7. Multiplayer and Android performance are checked before adding large numbers of variants.

Automated checks now verify PNG signatures, dimensions, and one-to-one block texture references. They cannot prove rendering, sound, collision or gameplay behaviour in Minecraft. Those remain runtime verification tasks.

## Deliberate limitations

The first six blocks are opaque full cubes. No custom stairs, slabs, fences, panes, doors, furniture, animated blocks, connected textures or non-cube geometry are claimed. Those need their own tested geometry and behaviour definitions.

Do not create hundreds of near-identical palette variants. Build coherent material families and architectural modules first.
