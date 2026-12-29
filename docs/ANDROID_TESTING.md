# Android Runtime Test Protocol

Static validation is not a substitute for Minecraft testing.

## Record before testing

- Device model and Android version:
- Minecraft Bedrock version/build:
- Available memory/storage:
- Behavior Pack version:
- Resource Pack version:
- World type and experiments enabled:
- Test date:

## Installation and activation

1. Import the .mcaddon package when packaging support is added.
2. Use a disposable test world first.
3. Activate both PROJECT EARTH packs.
4. Confirm the Behavior Pack loads without script errors.
5. Confirm the Resource Pack activates without missing-pack warnings.
6. Enter the world and inspect the content log.

## Foundation checks

- Join and respawn.
- Use a feather to toggle flight assistance; verify lift and slow falling.
- Use sugar to toggle forward speed assistance.
- Use an amethyst shard to toggle the defensive aura.
- Leave and re-enter; confirm the script starts and state remains readable.
- Travel across region boundaries and confirm the registry does not grow every tick.
- Run for at least 15 minutes while observing crashes, stutter and memory pressure.
- Test multiplayer only after single-player behaviour is stable.

## Evidence required

Record exact steps, expected result, actual result, logs and screenshots. Do not mark a feature RUNTIME TESTED or ANDROID VERIFIED without evidence.

## Current status

No Android runtime test has been performed by this repository bootstrap. The prototype is unverified until tested on the target device and game build.
