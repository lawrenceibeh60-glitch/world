import { BlockPermutation } from "@minecraft/server";
import { createCityPlan } from "./city-planner.js";
import { summariseCityLayout } from "./city-layout.js";
import { createRoadJob, getRoadJobBatch, advanceRoadJob, classifyRoadSurface, CITY_ROAD_BLOCKS_PER_TICK } from "./city-engine.js";
import { createCityBuildingJob, getCityBuildingBatch, advanceCityBuildingJob, CITY_BUILDING_BLOCKS_PER_TICK } from "./city-building-engine.js";
import { canBuildAt } from "./property.js";

function tell(player,message){player.sendMessage("[PROJECT EARTH] "+message);}
function active(job){return job&&["running","paused"].includes(job.status);}
function naturalTerrain(id){return ["minecraft:stone","minecraft:granite","minecraft:diorite","minecraft:andesite","minecraft:deepslate","minecraft:cobblestone","minecraft:dirt","minecraft:coarse_dirt","minecraft:grass_block","minecraft:gravel","minecraft:tuff","minecraft:calcite","minecraft:sandstone","minecraft:red_sandstone","minecraft:clay","minecraft:mud"].includes(id);}

function runCityAction(player,action,world,system,state){
 try{
  const loc={x:Math.floor(player.location.x),y:Math.floor(player.location.y),z:Math.floor(player.location.z)};
  if(action==="help"){
   tell(player,"Commands: /earth:city start|status|plan|roads|buildings|pause|resume|cancel. Backup: !earth city start (or status).");return;
  }
  if(action==="plan"){
   const plan=createCityPlan({x:loc.x,z:loc.z}),summary=summariseCityLayout(plan);
   tell(player,"Metropolitan plan: "+plan.dimensions.width+" × "+plan.dimensions.depth+" blocks; "+plan.landArea.toLocaleString()+" ground blocks across six separate cities.");
   for(const d of summary.districts)tell(player,d.id+": "+d.parcelCount+" planned parcels.");
   tell(player,"Planning only: this command does not alter terrain.");return;
  }
  const road=state.cityRoadJob,buildings=state.cityBuildingJob;
  if(action==="start"){
   if(active(road)||active(buildings))return tell(player,"A metropolitan generation job is already active. Use city status, pause or resume.");
   const seed=Date.now()>>>0,nextRoad=createRoadJob(loc,player.dimension.id,seed),nextBuildings=createCityBuildingJob(loc,player.dimension.id,player.id,seed);
   if(!nextRoad||!nextBuildings)return tell(player,"Could not safely initialise both city generation passes.");
   nextRoad.ownerId=player.id;state.cityRoadJob=nextRoad;state.cityBuildingJob=nextBuildings;
   tell(player,"FULL METROPOLITAN GENERATION STARTED: road/transit foundations and all six city building districts are queued.");
   tell(player,"Incremental budgets: "+CITY_ROAD_BLOCKS_PER_TICK+" road checks and "+CITY_BUILDING_BLOCKS_PER_TICK+" building blocks per tick. This is progressive generation, not an instant world fill.");
   tell(player,"Keep the active work area loaded by travelling with the build. If a job pauses on an unloaded chunk, move near it and resume.");
   tell(player,"Track progress with city status. Stop safely with city pause or city cancel.");return;
  }
  if(action==="status"){
   tell(player,road?"Road/transit: "+road.status+" — "+road.placed+" placed, "+road.skipped+" skipped.":"Roads: no job.");
   tell(player,buildings?"Six-city buildings: "+buildings.status+" — "+buildings.placed+" placed, "+buildings.skipped+" skipped; "+buildings.completedParcels+"/"+buildings.totalParcels+" parcels processed.":"Six-city buildings: no job.");return;
  }
  if(action==="pause"||action==="resume"||action==="cancel"){
   const jobs=[road,buildings].filter(Boolean);if(!jobs.length)return tell(player,"There are no city jobs to manage.");
   let changed=0;
   for(const job of jobs){
    if(action==="pause"&&job.status==="running"){job.status="paused";changed++;}
    if(action==="resume"&&job.status==="paused"){job.status="running";changed++;}
    if(action==="cancel"&&active(job)){job.status="cancelled";changed++;}
   }
   tell(player,changed?"City job control applied to "+changed+" job(s)."+(action==="cancel"?" Blocks already placed remain in the world.":""):"No matching jobs needed that action.");return;
  }
  if(action==="roads"){
   if(active(road))return tell(player,"A road job is already active.");
   const next=createRoadJob(loc,player.dimension.id,Date.now()>>>0);if(!next)return tell(player,"Could not create a safe city road job.");
   next.ownerId=player.id;state.cityRoadJob=next;tell(player,"Started road and transit foundation generation. Use city status.");return;
  }
  if(action==="buildings"){
   if(active(buildings))return tell(player,"A building job is already active.");
   const next=createCityBuildingJob(loc,player.dimension.id,player.id,Date.now()>>>0);if(!next)return tell(player,"Could not create a safe building job.");
   state.cityBuildingJob=next;tell(player,"Started terrain-anchored building generation. Use city status.");return;
  }
 }catch(error){tell(player,"City command failed safely: "+String(error));}
}

export function registerCityCommands(registry,world,system,state,commandTypes){
 registry.registerEnum("earth:city_action",["plan","start","roads","buildings","status","pause","resume","cancel"]);
 registry.registerCommand({name:"earth:city",description:"Plan and incrementally construct the six-city metropolitan region",permissionLevel:commandTypes.CustomCommandPermissionLevel.Any,mandatoryParameters:[{type:commandTypes.CustomCommandParamType.Enum,name:"earth:city_action"}]},(origin,args)=>{
  const player=origin.sourceEntity;if(!player||player.typeId!=="minecraft:player")return;
  system.run(()=>runCityAction(player,args[0],world,system,state));
 });
}

const CITY_CHAT_ACTIONS=new Set(["plan","start","roads","buildings","status","pause","resume","cancel"]);
export function parseCityChatCommand(message){
 const match=String(message??"").trim().match(/^!earth\\s+city(?:\\s+([a-z]+))?\\s*$/i);
 if(!match)return null;
 const action=(match[1]??"help").toLowerCase();
 return CITY_CHAT_ACTIONS.has(action)?action:"help";
}

export function registerCityChatFallback(world,system,state){
 const signal=world.beforeEvents?.chatSend;
 if(!signal?.subscribe){console.warn("[PROJECT EARTH] Chat fallback unavailable: chatSend event missing.");return false;}
 signal.subscribe(event=>{
  const action=parseCityChatCommand(event.message);if(!action)return;
  event.cancel=true;
  const player=event.sender;
  system.run(()=>runCityAction(player,action,world,system,state));
 });
 return true;
}

export function tickCityRoadJob(world,system,state){
 const job=state.cityRoadJob;if(!job||job.status!=="running")return;
 try{
  const dim=world.getDimension(job.dimensionId),batch=getRoadJobBatch(job,CITY_ROAD_BLOCKS_PER_TICK);
  let placed=0,skipped=0;
  for(const cell of batch.cells){
   const samples=[];
   for(let scanY=job.origin.y+16;scanY>=job.origin.y-16;scanY--){
    const probe=dim.getBlock({x:cell.x,y:scanY,z:cell.z});
    if(!probe)throw new Error("A required terrain chunk is not loaded at "+cell.x+", "+cell.z+". Move closer and resume.");
    samples.push({y:scanY,typeId:probe.typeId});
   }
   const surface=classifyRoadSurface(samples,job.origin.y);
   if(!surface){skipped++;continue;}
   const y=surface.deckY;
   const target=dim.getBlock({x:cell.x,y,z:cell.z});
   if(!target)throw new Error("A required road surface chunk is not loaded.");
   if(!canBuildAt(state.claims,{id:job.ownerId??""},job.dimensionId,{x:cell.x,z:cell.z})||
      (target.typeId!=="minecraft:air"&&!(surface.tunnel&&naturalTerrain(target.typeId)))){skipped++;continue;}
   const tunnelClearance=[];
   if(surface.tunnel){
    let safe=true;
    for(let h=1;h<=3;h++){
     const clearance=dim.getBlock({x:cell.x,y:y+h,z:cell.z});
     if(!clearance)throw new Error("Tunnel clearance chunk is not loaded.");
     if(!naturalTerrain(clearance.typeId)){safe=false;break;}
     tunnelClearance.push(clearance);
    }
    if(!safe){skipped++;continue;}
    for(const clearance of tunnelClearance)clearance.setType("minecraft:air");
   }
   const edge=Math.abs(cell.across)===Math.floor(cell.width/2);
   const roadEdge=Math.abs(cell.across)===Math.floor((cell.roadwayWidth??cell.width)/2);
   const sidewalk=cell.mode!=="transit"&&Math.abs(cell.across)>Math.floor((cell.roadwayWidth??cell.width)/2);
   let type="minecraft:gray_concrete";
   if(cell.mode==="transit"){
    type=edge?"minecraft:polished_andesite":"minecraft:light_gray_concrete";
    if(Math.abs(cell.across)===1)type="minecraft:rail";
    if(cell.across===0)type="minecraft:yellow_concrete";
   }else if(sidewalk)type="minecraft:smooth_stone";
   else if(roadEdge)type="minecraft:stone_bricks";
   else if(cell.along%32>=14&&cell.along%32<=17)type="minecraft:white_concrete";
   else if(cell.across===0&&cell.along%12<4)type="minecraft:white_concrete";
   if(cell.mode==="transit"&&Math.abs(cell.across)===1){
    target.setPermutation(BlockPermutation.resolve("minecraft:rail",{rail_direction:cell.axis==="x"?1:0}));
   }else target.setType(type);
   placed++;
   // Natural-terrain tunnel cells are excavated only after a three-block natural-only preflight.
   if(surface.tunnel&&cell.across===0&&cell.along%12===0){
    const tunnelLight=dim.getBlock({x:cell.x,y:y+3,z:cell.z});
    if(!tunnelLight)throw new Error("Tunnel lighting chunk is not loaded.");
    if(tunnelLight.typeId==="minecraft:air"){tunnelLight.setType("minecraft:sea_lantern");placed++;}
   }
   // Water crossings become raised bridge decks with supports only through water.
   if(surface.bridge&&roadEdge){
    for(let supportY=surface.groundY+1;supportY<y;supportY++){
     const support=dim.getBlock({x:cell.x,y:supportY,z:cell.z});
     if(!support)throw new Error("Bridge support chunk is not loaded.");
     if(support.typeId.includes("water")){support.setType("minecraft:stone_bricks");placed++;}
     else if(support.typeId!=="minecraft:air")break;
    }
    const rail=dim.getBlock({x:cell.x,y:y+1,z:cell.z});
    if(!rail)throw new Error("Bridge railing chunk is not loaded.");
    if(rail.typeId==="minecraft:air"){rail.setType("minecraft:stone_brick_wall");placed++;}
   }
   // Transit stops: raised platforms, lighting and a visible station marker.
   if(cell.mode==="transit"&&cell.across===0&&cell.along%64===32){
    for(const offset of [-4,-3,3,4]){
     const platform=dim.getBlock({x:cell.x+(cell.axis==="z"?offset:0),y,z:cell.z+(cell.axis==="x"?offset:0)});
     if(!platform)throw new Error("Transit platform chunk is not loaded.");
     if(platform.typeId==="minecraft:air"){platform.setType("minecraft:stone_bricks");placed++;}
     const light=dim.getBlock({x:cell.x+(cell.axis==="z"?offset:0),y:y+2,z:cell.z+(cell.axis==="x"?offset:0)});
     if(!light)throw new Error("Transit platform lighting chunk is not loaded.");
     if(light.typeId==="minecraft:air"){light.setType("minecraft:sea_lantern");placed++;}
    }
    const canopy=dim.getBlock({x:cell.x,y:y+3,z:cell.z});
    if(!canopy)throw new Error("Transit station chunk is not loaded.");
    if(canopy.typeId==="minecraft:air"){canopy.setType("minecraft:sea_lantern");placed++;}
   }
   // Street furniture is sparse and only placed into verified air.
   if(cell.mode!=="transit"&&edge&&cell.along%16===8){
    for(let h=1;h<=4;h++){
     const lamp=dim.getBlock({x:cell.x,y:y+h,z:cell.z});
     if(!lamp)throw new Error("Streetlight chunk is not loaded.");
     if(lamp.typeId!=="minecraft:air")break;
     lamp.setType(h===4?"minecraft:sea_lantern":"minecraft:iron_block");placed++;
    }
   }
  }
  advanceRoadJob(job,batch,placed,skipped);
  if(job.status==="completed")for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Terrain-adaptive road and transit foundation pass completed. "+job.placed+" blocks placed; "+job.skipped+" positions skipped. This is the infrastructure foundation, not the final city.");
 }catch(error){job.status="paused";job.lastError=String(error).slice(0,180);job.updatedAt=Date.now();for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Road/transit job paused safely: "+job.lastError);}
}

export function tickCityBuildingJob(world,system,state){
 const job=state.cityBuildingJob;if(!job||job.status!=="running")return;
 try{
  const dim=world.getDimension(job.dimensionId),batch=getCityBuildingBatch(job,CITY_BUILDING_BLOCKS_PER_TICK);
  let placed=0,skipped=0;
  const parcelBaseY=new Map();
  for(const block of batch.blocks){
   const anchorKey=block.anchorX+","+block.anchorZ;
   let baseY=parcelBaseY.get(anchorKey);
   if(baseY===undefined){
    let groundY=null;
    for(let scanY=job.origin.y+16;scanY>=job.origin.y-16;scanY--){
     const probe=dim.getBlock({x:block.anchorX,y:scanY,z:block.anchorZ});
     if(!probe)throw new Error("A required building parcel chunk is not loaded. Move closer and resume.");
     const id=probe.typeId;
     if(id==="minecraft:air"||id.includes("water")||id.includes("lava")||id.includes("leaves")||id==="minecraft:tall_grass"||id==="minecraft:short_grass")continue;
     groundY=scanY;break;
    }
    if(groundY===null){parcelBaseY.set(anchorKey,null);skipped++;continue;}
    baseY=groundY+1;parcelBaseY.set(anchorKey,baseY);
   }
   if(baseY===null){skipped++;continue;}
   const targetY=block.y+(baseY-job.origin.y);
   const target=dim.getBlock({x:block.x,y:targetY,z:block.z});
   if(!target)throw new Error("A required building chunk is not loaded. Move closer and resume.");
   if(!canBuildAt(state.claims,{id:job.ownerId},job.dimensionId,{x:block.x,z:block.z})||target.typeId!=="minecraft:air"){skipped++;continue;}
   target.setType(block.typeId);placed++;
  }
  advanceCityBuildingJob(job,batch,placed,skipped);
  if(job.status==="completed")for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Building pass completed. "+job.placed+" blocks placed; "+job.skipped+" positions skipped. Interiors, landscaping and transit detailing remain separate stages.");
 }catch(error){job.status="paused";job.lastError=String(error).slice(0,180);job.updatedAt=Date.now();for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Building job paused safely: "+job.lastError+" Use /earth:city resume when loaded.");}
}
