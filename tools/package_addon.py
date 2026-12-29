#!/usr/bin/env python3
"""Build a Bedrock .mcaddon containing the PROJECT EARTH BP and RP."""
from __future__ import annotations

import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
PACKS = [
    ("behavior_packs/project_earth", "project-earth-behavior.mcpack"),
    ("resource_packs/project_earth", "project-earth-resources.mcpack"),
]


def validate_pack(pack_dir: Path) -> None:
    manifest_path = pack_dir / "manifest.json"
    if not manifest_path.is_file():
        raise SystemExit(f"Missing pack manifest: {manifest_path}")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest.get("format_version") != 2:
        raise SystemExit(f"Unsupported manifest format in {manifest_path}")
    if not manifest.get("header", {}).get("uuid"):
        raise SystemExit(f"Missing header UUID in {manifest_path}")
    if not manifest.get("modules"):
        raise SystemExit(f"Missing modules in {manifest_path}")


def zip_directory(source: Path, destination: Path) -> None:
    with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(source.rglob("*")):
            if path.is_file():
                archive.write(path, path.relative_to(source).as_posix())


def main() -> None:
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    version = package["version"]
    DIST.mkdir(parents=True, exist_ok=True)

    generated = []
    for relative, filename in PACKS:
        source = ROOT / relative
        validate_pack(source)
        output = DIST / filename
        zip_directory(source, output)
        generated.append(output)

    addon_path = DIST / f"project-earth-{version}.mcaddon"
    with zipfile.ZipFile(addon_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as addon:
        for pack_file in generated:
            addon.write(pack_file, pack_file.name)

    with zipfile.ZipFile(addon_path, "r") as check:
        bad_member = check.testzip()
        if bad_member:
            raise SystemExit(f"Corrupt archive member: {bad_member}")
        names = set(check.namelist())
        expected = {path.name for path in generated}
        if names != expected:
            raise SystemExit(f"Unexpected .mcaddon members: {sorted(names)}")

    print(f"Built and archive-verified: {addon_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
