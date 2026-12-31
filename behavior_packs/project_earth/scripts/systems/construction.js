const STYLE_BLOCKS = Object.freeze({
  futurist: { floor: "earth:future_panel", column: "earth:future_column", beam: "earth:future_beam", roof: "earth:future_panel" },
  medieval: { floor: "earth:medieval_stone", column: "earth:medieval_column", beam: "earth:medieval_beam", roof: "earth:medieval_stone" },
  floral: { floor: "earth:floral_tile", column: "earth:floral_column", beam: "earth:floral_beam", roof: "earth:floral_tile" },
  classical: { floor: "earth:classical_marble", column: "earth:classical_column", beam: "earth:classical_beam", roof: "earth:classical_marble" },
  coastal: { floor: "earth:coastal_timber", column: "earth:coastal_column", beam: "earth:coastal_beam", roof: "earth:coastal_timber" },
  industrial: { floor: "earth:industrial_steel", column: "earth:industrial_column", beam: "earth:industrial_beam", roof: "earth:industrial_steel" }
});
export const BUILD_STYLE_IDS = Object.freeze(Object.keys(STYLE_BLOCKS));
export const BUILD_STRUCTURE_IDS = Object.freeze(["pavilion", "house", "shop", "hall"]);
export const MAX_BLUEPRINT_BLOCKS = 240;
export const BUILD_FOOTPRINT = 9;

function validOrigin(origin) {
  return !!origin && [origin.x, origin.y, origin.z].every(Number.isInteger);
}
function makeBuilder(origin) {
  const blocks = [];
  const occupied = new Set();
  return {
    blocks,
    add(x, y, z, typeId) {
      const key = x + "," + y + "," + z;
      if (occupied.has(key)) return;
      occupied.add(key);
      blocks.push({ x: origin.x + x, y: origin.y + y, z: origin.z + z, typeId });
    }
  };
}

export function createPavilionBlueprint(style, origin) {
  const palette = STYLE_BLOCKS[style];
  if (!palette || !validOrigin(origin)) return null;
  const builder = makeBuilder(origin), add = builder.add;
  for (let x=0;x<9;x++) for (let z=0;z<9;z++) add(x,0,z,palette.floor);
  const posts=[[0,0],[0,8],[8,0],[8,8],[4,0],[4,8],[0,4],[8,4]];
  for (const [x,z] of posts) for (let y=1;y<=3;y++) add(x,y,z,palette.column);
  for (let i=0;i<9;i++) {
    add(i,4,0,palette.beam); add(i,4,8,palette.beam);
    if (i>0&&i<8) { add(0,4,i,palette.beam); add(8,4,i,palette.beam); }
  }
  for (let x=0;x<9;x++) for (let z=0;z<9;z++) add(x,5,z,palette.roof);
  return builder.blocks.length<=MAX_BLUEPRINT_BLOCKS?builder.blocks:null;
}

export function createStructureBlueprint(style, structure, origin) {
  if (structure==="pavilion") return createPavilionBlueprint(style,origin);
  const palette=STYLE_BLOCKS[style];
  if (!palette || !validOrigin(origin) || !["house","shop","hall"].includes(structure)) return null;
  const builder=makeBuilder(origin), add=builder.add;
  for (let x=0;x<9;x++) for (let z=0;z<9;z++) add(x,0,z,palette.floor);
  // Three-sided enclosed shell with a style-matched frame and a deliberate entrance.
  for (let y=1;y<=2;y++) {
    for (let x=0;x<9;x++) {
      const frontOpening=structure==="shop" ? x>=3&&x<=5&&y<=2 : x===4&&y<=2;
      if (!frontOpening) add(x,y,0,(x===0||x===8)?palette.column:palette.floor);
      add(x,y,8,(x===0||x===8)?palette.column:palette.floor);
    }
    for (let z=1;z<8;z++) {
      const windowGap=structure==="house" && y===2 && (z===3||z===5);
      if (!windowGap) {
        add(0,y,z,y===3?palette.beam:palette.floor);
        add(8,y,z,y===3?palette.beam:palette.floor);
      }
    }
  }
  // Reinforced corners and roof ring.
  for (const [x,z] of [[0,0],[0,8],[8,0],[8,8]]) {
    for (let y=1;y<=2;y++) add(x,y,z,palette.column);
  }
  for (let i=0;i<9;i++) {
    add(i,3,0,palette.beam); add(i,3,8,palette.beam);
    if (i>0&&i<8) { add(0,3,i,palette.beam); add(8,3,i,palette.beam); }
  }
  for (let x=1;x<8;x++) for (let z=1;z<8;z++) add(x,4,z,palette.roof);
  return builder.blocks.length<=MAX_BLUEPRINT_BLOCKS?builder.blocks:null;
}

export function validateBlueprintFootprint(blocks, claim, canBuild) {
  if (!Array.isArray(blocks)||!claim||typeof canBuild!=="function") return false;
  return blocks.every(block=>block.x>=claim.chunkX*16&&block.x<claim.chunkX*16+16&&
    block.z>=claim.chunkZ*16&&block.z<claim.chunkZ*16+16&&canBuild(block));
}
export function preflightBlueprint(blocks, getTypeId, minY, maxY) {
  if (!Array.isArray(blocks)||blocks.length===0||blocks.length>MAX_BLUEPRINT_BLOCKS) return {ok:false,reason:"invalid_blueprint"};
  for (const block of blocks) {
    if (!Number.isInteger(block.y)||block.y<minY||block.y>maxY) return {ok:false,reason:"height_limit"};
    if (getTypeId(block)!=="minecraft:air") return {ok:false,reason:"occupied_space",block};
  }
  return {ok:true};
}

export function registerConstructionCommands(registry, world, system, state, commandTypes) {
  registry.registerEnum("earth:build_style",BUILD_STYLE_IDS);
  registry.registerEnum("earth:build_structure",BUILD_STRUCTURE_IDS);
  registry.registerCommand({
    name:"earth:build",
    description:"Build a pavilion, house, shop or hall in your claimed plot",
    permissionLevel:commandTypes.CustomCommandPermissionLevel.Any,
    mandatoryParameters:[
      {type:commandTypes.CustomCommandParamType.Enum,name:"earth:build_style"},
      {type:commandTypes.CustomCommandParamType.Enum,name:"earth:build_structure"}
    ]
  },(origin,args)=>{
    const player=origin.sourceEntity;
    if (!player||player.typeId!=="minecraft:player") return;
    const [style,structure]=args;
    system.run(()=>{
      try {
        const dim=player.dimension,loc=player.location;
        const claim=Object.values(state.claims).find(c=>c.dimensionId===dim.id&&c.chunkX===Math.floor(loc.x/16)&&c.chunkZ===Math.floor(loc.z/16));
        if (!claim||(claim.ownerId!==player.id&&!(claim.trusted??[]).includes(player.id))) {
          player.sendMessage("[PROJECT EARTH] Build inside a plot you own or are trusted on."); return;
        }
        const blocks=createStructureBlueprint(style,structure,{x:Math.floor(loc.x)-4,y:Math.floor(loc.y),z:Math.floor(loc.z)-4});
        if (!blocks) { player.sendMessage("[PROJECT EARTH] That style or structure is not available."); return; }
        if (!validateBlueprintFootprint(blocks,claim,b=>Math.floor(b.x/16)===claim.chunkX&&Math.floor(b.z/16)===claim.chunkZ)) {
          player.sendMessage("[PROJECT EARTH] The 9x9 structure must fit entirely inside this plot."); return;
        }
        const minY=dim.heightRange?.min??-64,maxY=(dim.heightRange?.max??320)-1;
        const checked=preflightBlueprint(blocks,b=>dim.getBlock({x:b.x,y:b.y,z:b.z})?.typeId,minY,maxY);
        if (!checked.ok) {
          player.sendMessage("[PROJECT EARTH] Build cancelled: "+(checked.reason==="occupied_space"?"the footprint is not clear; no blocks were changed.":"the build is outside the world height range.")); return;
        }
        let index=0;
        const placeBatch=()=>{
          try {
            const end=Math.min(index+24,blocks.length);
            for (;index<end;index++) {
              const b=blocks[index],target=dim.getBlock({x:b.x,y:b.y,z:b.z});
              if (!target||target.typeId!=="minecraft:air") throw new Error("space changed");
              target.setType(b.typeId);
            }
            if (index<blocks.length) system.run(placeBatch);
            else player.sendMessage("[PROJECT EARTH] "+style+" "+structure+" built ("+blocks.length+" blocks).");
          } catch (error) {
            player.sendMessage("[PROJECT EARTH] Build stopped after "+index+" blocks because the world changed or a block placement failed: "+String(error));
          }
        };
        placeBatch();
      } catch (error) { player.sendMessage("[PROJECT EARTH] Build failed safely: "+String(error)); }
    });
  });
}
