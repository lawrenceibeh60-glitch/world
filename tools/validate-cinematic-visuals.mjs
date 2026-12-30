import fs from "node:fs";
import path from "node:path";

const root = path.resolve("visual_resource_pack");
const required = [
  "manifest.json",
  "lighting/global.json",
  "atmospherics/atmospherics.json",
  "water/water.json",
  "pbr/global.json",
  "README.md"
];

let failures = 0;
for (const relative of required) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) {
    console.error(`FAIL missing: ${relative}`);
    failures++;
    continue;
  }
  if (relative.endsWith(".json")) {
    try {
      JSON.parse(fs.readFileSync(file, "utf8"));
      console.log(`OK JSON: ${relative}`);
    } catch (error) {
      console.error(`FAIL JSON: ${relative}: ${error.message}`);
      failures++;
    }
  } else {
    console.log(`OK file: ${relative}`);
  }
}

const manifestPath = path.join(root, "manifest.json");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!manifest.capabilities?.includes("pbr")) {
    console.error("FAIL manifest must declare the pbr capability");
    failures++;
  }
  if (manifest.modules?.filter(module => module.type === "resources").length !== 1) {
    console.error("FAIL expected exactly one resources module");
    failures++;
  }
}

const waterPath = path.join(root, "water/water.json");
if (fs.existsSync(waterPath)) {
  const water = JSON.parse(fs.readFileSync(waterPath, "utf8"))["minecraft:water_settings"];
  const waves = water?.waves;
  if (!waves || waves.octaves > 6 || waves.sampleWidth < 0.5) {
    console.error("FAIL water settings exceed the current mobile performance budget");
    failures++;
  }
  if (waves?.octaves < 1 || waves?.sampleWidth > 1) {
    console.error("FAIL invalid water wave range");
    failures++;
  }
}

if (failures) {
  console.error(`Validation failed with ${failures} issue(s).`);
  process.exit(1);
}
console.log("Cinematic Bedrock Visuals validation passed.");
