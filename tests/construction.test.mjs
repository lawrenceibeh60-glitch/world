import test from "node:test";
import assert from "node:assert/strict";
import { createPavilionBlueprint, validateBlueprintFootprint, preflightBlueprint, BUILD_STYLE_IDS } from "../behavior_packs/project_earth/scripts/systems/construction.js";

test("all six styles produce bounded 9x9 pavilion blueprints", () => {
  for (const style of BUILD_STYLE_IDS) {
    const blocks=createPavilionBlueprint(style,{x:16,y:70,z:32});
    assert.equal(blocks.length,222);
    assert.ok(blocks.every(b=>b.x>=16&&b.x<=24&&b.z>=32&&b.z<=40));
    assert.equal(new Set(blocks.map(b=>b.x+","+b.y+","+b.z)).size,blocks.length);
  }
});
test("unknown styles and invalid origins are rejected", () => {
  assert.equal(createPavilionBlueprint("unknown",{x:0,y:0,z:0}),null);
  assert.equal(createPavilionBlueprint("medieval",{x:0,y:0.5,z:0}),null);
});
test("footprint must stay inside one claimed plot and pass permission check", () => {
  const blocks=createPavilionBlueprint("classical",{x:4,y:64,z:4});
  const claim={chunkX:0,chunkZ:0};
  assert.equal(validateBlueprintFootprint(blocks,claim,()=>true),true);
  assert.equal(validateBlueprintFootprint(blocks,claim,()=>false),false);
  const crossing=createPavilionBlueprint("classical",{x:12,y:64,z:4});
  assert.equal(validateBlueprintFootprint(crossing,claim,()=>true),false);
});
test("preflight rejects occupied space and out-of-range heights before placement", () => {
  const blocks=createPavilionBlueprint("coastal",{x:0,y:64,z:0});
  assert.equal(preflightBlueprint(blocks,()=>"minecraft:air",-64,320).ok,true);
  assert.equal(preflightBlueprint(blocks,b=>b.x===2&&b.y===64&&b.z===2?"minecraft:stone":"minecraft:air",-64,320).reason,"occupied_space");
  assert.equal(preflightBlueprint(blocks,()=>"minecraft:air",-64,65).reason,"height_limit");
});
