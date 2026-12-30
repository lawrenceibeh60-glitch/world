#!/usr/bin/env python3
"""Package the standalone Bedrock resource pack as a .mcpack archive."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "visual_resource_pack"
OUT = ROOT / "dist" / "Cinematic-Bedrock-Visuals-0.1.0.mcpack"

if not (PACK / "manifest.json").is_file():
    raise SystemExit("visual_resource_pack/manifest.json is missing")

OUT.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(OUT, "w", compression=ZIP_DEFLATED, compresslevel=8) as archive:
    for file in sorted(PACK.rglob("*")):
        if file.is_file():
            archive.write(file, file.relative_to(PACK).as_posix())

print(f"Created {OUT.relative_to(ROOT)}")
