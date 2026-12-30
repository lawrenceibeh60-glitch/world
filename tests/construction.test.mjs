import test from "node:test";
import assert from "node:assert/strict";
import {
  createPavilionBlueprint, createStructureBlueprint, validateBlueprintFootprint,
  preflightBlueprint, BUILD_STYLE_IDS, BUILD_STRUCTURE_IDS
} from "../behavior_packs/project_earth/scripts/systems/construction.js";

function assertUniqueAndBounded(blocks) {
  assert.ok(blocks.length>0&&blocks.length<=240);
  assert.equal(new Set(blocks.map(b=>b.x+","+b.y+","+b.z)).size,blocks.length);
  assert.ok(blocks.every(b=>b.x>=16&&b.x<=24&&b.z>=32&&b.z<=40));
}
test("all six styles produce bounded 9x9 pavilion blueprints",()=>{
  for (const style of BUILD_STYLE_IDS) {
    const blocks=createPavilionBlueprint(style,{x:16,y:70,z:32});
    assert.equal(blocks.length,218);
    assertUniqueAndBounded(blocks);
  }
});
test("all styles produce house, shop and hall structures",()=>{
  for (const style of BUILD_STYLE_IDS) for (const structure of ["house","shop","hall"]) {
    const blocks=createStructureBlueprint(style,structure,{x:16,y:70,z:32});
    assertUniqueAndBounded(blocks);
    assert.ok(blocks.some(b=>b.y===75));
    assert.ok(blocks.some(b=>b.y===70));
  }
});
test("structure entrances remain open and house windows are not filled",()=>{
  const house=createStructureBlueprint("coastal","house",{x:0,y:64,z:0});
  const shop=createStructureBlueprint("industrial","shop",{x:0,y:64,z:0});
  const hall=createStructureBlueprint("classical","hall",{x:0,y:64,z:0});
  const has=(blocks,x,y,z)=>blocks.some(b=>b.x===x&&b.y===y&&b.z===z);
  assert.equal(has(house,4,65,0),false);
  assert.equal(has(house,4,66,0),false);
  assert.equal(has(house,0,66,3),false);
  assert.equal(has(shop,3,65,0),false);
  assert.equal(has(shop,4,66,0),false);
  assert.equal(has(hall,4,65,0),false);
});
test("unknown styles, structures and invalid origins are rejected",()=>{
  assert.equal(createPavilionBlueprint("unknown",{x:0,y:0,z:0}),null);
  assert.equal(createStructureBlueprint("medieval","tower",{x:0,y:0,z:0}),null);
  assert.equal(createStructureBlueprint("medieval","house",{x:0,y:0.5,z:0}),null);
  assert.deepEqual(BUILD_STRUCTURE_IDS,["pavilion","house","shop","hall"]);
});
test("footprint must stay inside one claimed plot and pass permission check",()=>{
  const blocks=createPavilionBlueprint("classical",{x:4,y:64,z:4});
  const claim={chunkX:0,chunkZ:0};
  assert.equal(validateBlueprintFootprint(blocks,claim,()=>true),true);
  assert.equal(validateBlueprintFootprint(blocks,claim,()=>false),false);
  const crossing=createPavilionBlueprint("classical",{x:12,y:64,z:4});
  assert.equal(validateBlueprintFootprint(crossing,claim,()=>true),false);
});
test("preflight rejects occupied space and out-of-range heights before placement",()=>{
  const blocks=createPavilionBlueprint("coastal",{x:0,y:64,z:0});
  assert.equal(preflightBlueprint(blocks,()=>"minecraft:air",-64,320).ok,true);
  assert.equal(preflightBlueprint(blocks,b=>b.x===2&&b.y===64&&b.z===2?"minecraft:stone":"minecraft:air",-64,320).reason,"occupied_space");
  assert.equal(preflightBlueprint(blocks,()=>"minecraft:air",-64,65).reason,"height_limit");
});
