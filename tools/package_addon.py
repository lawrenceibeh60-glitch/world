#!/usr/bin/env python3
"""Build a reproducible Bedrock .mcaddon containing the PROJECT EARTH BP and RP."""
from __future__ import annotations

import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
FIXED_ZIP_TIME = (2020, 1, 1, 0, 0, 0)
PACKS = [
    ("behavior_packs/project_earth", "project-earth-behavior.mcpack"),
    ("resource_packs/project_earth", "project-earth-resources.mcpack"),
]


def validate_pack(pack_dir: Path) -> dict:
    manifest_path = pack_dir / "manifest.json"
    if not manifest_path.is_file():
        raise SystemExit(f"Missing pack manifest: {manifest_path}")
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise SystemExit(f"Invalid JSON in {manifest_path}: {error}") from error
    if manifest.get("format_version") != 2:
        raise SystemExit(f"Unsupported manifest format in {manifest_path}")
    header = manifest.get("header", {})
    if not header.get("uuid") or not header.get("version"):
        raise SystemExit(f"Missing header UUID/version in {manifest_path}")
    modules = manifest.get("modules")
    if not isinstance(modules, list) or not modules:
        raise SystemExit(f"Missing modules in {manifest_path}")
    uuids = [header["uuid"]] + [module.get("uuid") for module in modules]
    if any(not value for value in uuids) or len(set(uuids)) != len(uuids):
        raise SystemExit(f"Missing or duplicate UUID in {manifest_path}")
    return manifest


def write_reproducible_member(archive: zipfile.ZipFile, name: str, data: bytes) -> None:
    info = zipfile.ZipInfo(name, date_time=FIXED_ZIP_TIME)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def zip_directory(source: Path, destination: Path) -> None:
    with zipfile.ZipFile(destination, "w") as archive:
        for path in sorted(source.rglob("*")):
            if path.is_file():
                write_reproducible_member(
                    archive,
                    path.relative_to(source).as_posix(),
                    path.read_bytes()
                )


def main() -> None:
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    version = package["version"]
    DIST.mkdir(parents=True, exist_ok=True)

    generated = []
    manifests = []
    for relative, filename in PACKS:
        source = ROOT / relative
        manifests.append(validate_pack(source))
        output = DIST / filename
        zip_directory(source, output)
        generated.append(output)

    behavior_manifest, resource_manifest = manifests
    resource_dependency = next(
        (item for item in behavior_manifest.get("dependencies", []) if "uuid" in item),
        None
    )
    if not resource_dependency:
        raise SystemExit("Behavior Pack is missing its Resource Pack dependency.")
    if resource_dependency.get("uuid") != resource_manifest["header"]["uuid"]:
        raise SystemExit("Behavior Pack dependency UUID does not match Resource Pack header.")
    if resource_dependency.get("version") != resource_manifest["header"]["version"]:
        raise SystemExit("Behavior Pack dependency version does not match Resource Pack header.")
    if behavior_manifest["header"]["version"] != resource_manifest["header"]["version"]:
        raise SystemExit("Behavior Pack and Resource Pack versions do not match.")

    addon_path = DIST / f"project-earth-{version}.mcaddon"
    with zipfile.ZipFile(addon_path, "w") as addon:
        for pack_file in generated:
            write_reproducible_member(addon, pack_file.name, pack_file.read_bytes())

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
