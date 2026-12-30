# Cinematic Bedrock Visuals

Standalone Minecraft Bedrock resource pack for Android-first use.

## Design targets

- Cinematic, natural colour and atmosphere rather than an over-saturated fantasy filter.
- Vibrant Visuals PBR capability for supported devices.
- Standard Bedrock fallback: the pack remains loadable when Vibrant Visuals is unavailable; classic texture and animation overrides are added in the next asset milestone.
- Performance-first water settings: four wave octaves, restrained caustics, no custom point-light spam, and no high-resolution texture requirement.
- No behavior pack, scripts, gameplay changes, or external runtime dependencies.

## Current foundation (0.1.0)

- Pack manifest with the Vibrant Visuals `pbr` capability.
- Global lighting and time-of-day sun colour keyframes.
- Atmospheric scattering and cinematic sky colour keyframes.
- Water colour, low-cost image-based waves, and restrained caustics.
- PBR fallback material defaults.

**Important:** This is the configuration foundation, not the finished visual release. It currently does not replace the vanilla block atlas with a custom art set. In standard graphics mode it loads as a compatible resource pack, but the major visual improvements in this milestone require Vibrant Visuals. The next milestone adds the standard-mode texture/animation fallback and then selectively authored PBR maps.

## Installation

1. Download the generated `.mcpack` artifact from the GitHub Actions run.
2. Open the file on Android and choose Minecraft.
3. Activate **Cinematic Bedrock Visuals** in the world's Resource Packs.
4. On a supported device, select Vibrant Visuals in Minecraft's Video settings.

## Performance notes

- Water waves are deliberately limited to four octaves; Microsoft's sample uses 28 as a high-detail example.
- Caustics use the engine-provided default texture; no large custom animated sprite sheet is bundled.
- No custom point lights are added. Microsoft's documentation notes that point lights are considerably more resource-intensive than other light sources.
- PBR maps will be introduced selectively for materials that benefit from them, not generated for every texture at once.

## Compatibility

The manifest currently targets Bedrock 1.26.70 to match the active PROJECT EARTH development baseline. The `pbr` capability is documented by Microsoft for Vibrant Visuals and does not turn the pack into a Java shader. Actual graphics mode availability depends on the device and Minecraft build.

## Validation

Run:

```bash
node tools/validate-cinematic-visuals.mjs
python3 tools/package-cinematic-visuals.py
```
