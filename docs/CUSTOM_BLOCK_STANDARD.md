# PROJECT EARTH — Custom Block Engineering Standard

## Scope

This standard governs the first Bedrock architectural material family. The repository now contains six full-cube materials, six matching half-slab prototypes, six ornamental column blocks and six horizontal beam blocks, six shallow cornice/trim blocks and six stepped pedestal blocks. All shapes use Behavior Pack block definitions and Resource Pack geometry/textures. Doors, connected systems, stairs and larger architectural pieces remain separate milestones.

## Stable format contract

Block definitions use format version 1.21.80 and explicitly pair `minecraft:geometry` with `minecraft:material_instances`. Full cubes use `minecraft:geometry.full_block`; the half slabs use the shared Resource Pack geometry `geometry.pe_half_slab`. Item visuals declare their geometry and material instances separately.

Columns use a shared three-part ornamental geometry (base, shaft and capital); beams use a shared horizontal rectangular geometry; cornices use a shallow horizontal band; pedestals use a three-tier stepped profile. Both families reuse each style's material texture. Column collision is conservatively full-block; beam collision follows its narrow horizontal shape. Their actual placement, visual bounds and collision feel still require runtime review.

The slabs use the `minecraft:placement_position` trait with `minecraft:vertical_half`, plus matching half-height collision and selection boxes. A placement permutation translates top-half slabs upward. This reproduces top/bottom slab placement; **it does not merge two slabs into a double slab**. See Microsoft's [custom block tutorial](https://learn.microsoft.com/en-us/minecraft/creator/documents/addcustomdieblock?view=minecraft-bedrock-stable), [geometry reference](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/blockreference/examples/blockcomponents/minecraftblock_geometry?view=minecraft-bedrock-stable), [placement-position trait](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/blockreference/examples/traits/placement_position?view=minecraft-bedrock-stable), and [advanced custom block tutorial](https://learn.microsoft.com/en-us/minecraft/creator/documents/advancedcustomblocks?view=minecraft-bedrock-stable).

Each block declares the `construction` creative category and has a localized English display name. The starter implementation avoids custom components and Script API placement logic.

## Namespaces and identifiers

- Project namespace: `earth`.
- Resource texture keys use the `pe_` prefix.
- Block identifiers are lowercase snake_case after the namespace.
- Every style's full cube, slab, column, beam, cornice and pedestal intentionally share that style's texture key.
- Do not rename identifiers after public release without a migration/deprecation plan.

## Texture standard

- Texture dimensions: **64 × 64 pixels**.
- PNG, RGB/RGBA or indexed PNG, lossless.
- Pixel-art material language with controlled contrast and repeatable surface rhythm.
- Texture filenames: `pe_<material>.png`.
- Resource texture references omit the file extension and begin at `textures/blocks/`.
- Keep textures tileable where possible; inspect seams in-game before declaring a texture production-ready.
- Use opaque render method for fully opaque textures. Do not select blend/alpha modes without a matching alpha-channel and in-game test.
- The six original material textures are a stronger first production pass, but remain subject to in-game lighting, tiling and visual review.

## Style material family

| Style | Full block | Half slab | Visual identity |
|---|---|---|---|
| Futuristic | `earth:future_panel` | `earth:future_slab` | Graphite composite, cyan technical accents |
| Medieval | `earth:medieval_stone` | `earth:medieval_slab` | Dressed masonry and mineral variation |
| Floral | `earth:floral_tile` | `earth:floral_slab` | Garden ceramic and botanical ornament |
| Classical | `earth:classical_marble` | `earth:classical_slab` | Pale veined stone |
| Coastal | `earth:coastal_timber` | `earth:coastal_slab` | Weathered marine timber |
| Industrial | `earth:industrial_steel` | `earth:industrial_slab` | Graphite steel plates and fasteners |

## Quality gates for future blocks

Before a block is called complete:
1. JSON parses and identifier is unique.
2. Geometry and material instances are both present.
3. Every texture key resolves to a real PNG.
4. Texture dimensions and file format meet the project standard.
5. Collision and selection boxes match the rendered model.
6. In-game placement, breaking, inventory icon, lighting, collision and chunk reload are checked.
7. The block is inspected beside its style-family neighbours for scale, contrast and visual cohesion.
8. Multiplayer and Android performance are checked before adding large numbers of variants.

Automated checks verify pack JSON, block identifiers, required components, localization, geometry references, half-slab dimensions, and PNG signatures/dimensions. They cannot prove rendering, sound, collision, item visuals or gameplay behaviour in Minecraft. Those remain runtime verification tasks.

## Deliberate limitations

The current catalogue contains opaque full cubes, one top/bottom half-slab shape, one ornamental column and one horizontal beam, one shallow cornice and one stepped pedestal per style. Slabs do not combine into double slabs. No custom stairs, fences, panes, doors, windows, furniture, animated blocks or connected textures are claimed. Those need their own tested geometry and behaviour definitions.

Do not create hundreds of near-identical palette variants. Build coherent material families and architectural modules first.
