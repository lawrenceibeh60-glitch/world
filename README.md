# PROJECT EARTH
## The Living Civilisation — Sovereign Edition

PROJECT EARTH is a large-scale **Minecraft Bedrock Edition for Android** civilisation simulation and sovereign gameplay add-on.

> This repository is the implementation source. The master specification defines the full ambition; the progress ledger defines what is actually implemented and verified. Planned features must never be presented as complete.

## Current milestone: Foundation / Phase 0

- Behavior Pack and Resource Pack manifests.
- Stable Script API entry point using @minecraft/server 2.12.0.
- Versioned persistent world-state bootstrap with recovery from malformed data.
- Bounded region-visit registry (metadata only; no mass entity spawning).
- Performance-conscious sovereign ability prototype using existing vanilla control items.
- Static validation, CI and deterministic .mcaddon packaging.

## Target platform

- Minecraft Bedrock Edition on Android.
- Stable Script API only in the baseline.
- No Java/Fabric/Forge code.
- No mandatory network services or AI APIs.
- No assumption that Java Distant Horizons or Java world-generation APIs exist on Bedrock.

## Development

Requirements: Node.js 20+ for repository validation; Python 3 for packaging.

```bash
npm run validate
python3 tools/package_addon.py
```

The validator checks repository JSON and pack structure. The packager creates Behavior Pack and Resource Pack .mcpack files and combines them into a .mcaddon. Neither tool emulates Minecraft or proves Android runtime compatibility.

## Prototype controls

The current prototype uses vanilla items so no custom art assets are required:
- Feather: toggle flight assistance.
- Sugar: toggle forward speed assistance.
- Amethyst Shard: toggle a defensive aura prototype.

These are temporary developer controls, not the final sovereign UI. Abilities are non-destructive in this foundation milestone.

## Project status

See PROJECT_EARTH_PROGRESS.md, docs/ARCHITECTURE.md and docs/ANDROID_TESTING.md.
