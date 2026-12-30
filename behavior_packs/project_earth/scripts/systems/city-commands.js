import { createCityPlan } from "./city-planner.js";
import { summariseCityLayout } from "./city-layout.js";
import { createRoadJob, getRoadJobBatch, advanceRoadJob, CITY_ROAD_BLOCKS_PER_TICK } from "./city-engine.js";
import { createCityBuildingJob, getCityBuildingBatch, advanceCityBuildingJob, CITY_BUILDING_BLOCKS_PER_TICK } from "./city-building-engine.js";
import { canBuildAt } from "./property.js";

function tell(player,message){player.sendMessage("[PROJECT EARTH] "+message);}
function active(job){return job&&["running","paused"].includes(job.status);}

export function registerCityCommands(registry,world,system,state,commandTypes){
 registry.registerEnum("earth:city_action",["plan","roads","buildings","status","pause","resume","cancel"]);
 registry.registerCommand({name:"earth:city",description:"Plan and incrementally construct the six-city metropolitan region",permissionLevel:commandTypes.CustomCommandPermissionLevel.Any,mandatoryParameters:[{type:commandTypes.CustomCommandParamType.Enum,name:"earth:city_action"}]},(origin,args)=>{
  const player=origin.sourceEntity;if(!player||player.typeId!=="minecraft:player")return;
  const action=args[0];
  system.run(()=>{try{
   const loc={x:Math.floor(player.location.x),y:Math.floor(player.location.y),z:Math.floor(player.location.z)};
   if(action==="plan"){
    const plan=createCityPlan({x:loc.x,z:loc.z});const summary=summariseCityLayout(plan);
    tell(player,"Metropolitan plan: "+plan.dimensions.width+" × "+plan.dimensions.depth+" blocks; "+plan.landArea.toLocaleString()+" ground blocks across six separate cities.");
    for(const d of summary.districts)tell(player,d.id+": "+d.parcelCount+" planned parcels.");
    tell(player,"Planning only: this command does not alter terrain.");return;
   }
   const road=state.cityRoadJob,buildings=state.cityBuildingJob;
   if(action==="status"){
    tell(player,road?"Roads: "+road.status+" — "+road.placed+" placed, "+road.skipped+" skipped.":"Roads: no job.");
    tell(player,buildings?"Buildings: "+buildings.status+" — "+buildings.placed+" placed, "+buildings.skipped+" skipped; "+buildings.completedParcels+" parcels processed.":"Buildings: no job.");return;
   }
   if(action==="pause"||action==="resume"||action==="cancel"){
    const jobs=[["roads",road],["buildings",buildings]].filter(([,j])=>j);
    if(!jobs.length)return tell(player,"There are no city jobs to manage.");
    let changed=0;
    for(const [name,job] of jobs){
     if(action==="pause"&&job.status==="running"){job.status="paused";changed++;}
     if(action==="resume"&&job.status==="paused"){job.status="running";changed++;}
     if(action==="cancel"&&active(job)){job.status="cancelled";changed++;}
    }
    tell(player,changed?("City job control applied to "+changed+" job(s)."+(action==="cancel"?" Blocks already placed remain in the world.":"")):"No matching jobs needed that action.");return;
   }
   if(action==="roads"){
    if(active(road))return tell(player,"A road job is already active.");
    const next=createRoadJob(loc,player.dimension.id,Date.now()>>>0);if(!next)return tell(player,"Could not create a safe city road job.");
    next.ownerId=player.id;state.cityRoadJob=next;
    tell(player,"Started road foundation generation. Up to "+CITY_ROAD_BLOCKS_PER_TICK+" block checks per tick; only air above solid ground is filled. Use /earth:city status.");return;
   }
   if(action==="buildings"){
    if(active(buildings))return tell(player,"A building job is already active.");
    const next=createCityBuildingJob(loc,player.dimension.id,player.id,Date.now()>>>0);if(!next)return tell(player,"Could not create a safe building job.");
    state.cityBuildingJob=next;
    tell(player,"Started procedural building generation. It places bounded district buildings in batches of "+CITY_BUILDING_BLOCKS_PER_TICK+" blocks per tick, never clearing occupied blocks. Use /earth:city status.");return;
   }
  }catch(error){tell(player,"City command failed safely: "+String(error));}});
 });
}

export function tickCityRoadJob(world,system,state){
 const job=state.cityRoadJob;if(!job||job.status!=="running")return;
 try{
  const dim=world.getDimension(job.dimensionId),batch=getRoadJobBatch(job,CITY_ROAD_BLOCKS_PER_TICK);
  let placed=0,skipped=0;
  for(const cell of batch.cells){
   const x=cell.x,y=job.origin.y,z=cell.z,target=dim.getBlock({x,y,z}),below=dim.getBlock({x,y:y-1,z});
   if(!target||!below)throw new Error("A required chunk is not loaded. Move closer and resume.");
   if(!canBuildAt(state.claims,{id:job.ownerId??""},job.dimensionId,{x,z})||target.typeId!=="minecraft:air"||below.typeId==="minecraft:air"||below.typeId.includes("water")||below.typeId.includes("lava")){skipped++;continue;}
   target.setType("minecraft:gray_concrete");placed++;
  }
  advanceRoadJob(job,batch,placed,skipped);
  if(job.status==="completed")for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Road foundation pass completed. "+job.placed+" blocks placed; "+job.skipped+" skipped. This is not the finished metropolis.");
 }catch(error){job.status="paused";job.lastError=String(error).slice(0,180);job.updatedAt=Date.now();for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Road job paused safely: "+job.lastError);}
}

export function tickCityBuildingJob(world,system,state){
 const job=state.cityBuildingJob;if(!job||job.status!=="running")return;
 try{
  const dim=world.getDimension(job.dimensionId),batch=getCityBuildingBatch(job,CITY_BUILDING_BLOCKS_PER_TICK);
  let placed=0,skipped=0;
  for(const block of batch.blocks){
   const target=dim.getBlock({x:block.x,y:block.y,z:block.z});
   if(!target)throw new Error("A required building chunk is not loaded. Move closer and resume.");
   if(!canBuildAt(state.claims,{id:job.ownerId},job.dimensionId,{x:block.x,z:block.z})||target.typeId!=="minecraft:air"){skipped++;continue;}
   target.setType(block.typeId);placed++;
  }
  advanceCityBuildingJob(job,batch,placed,skipped);
  if(job.status==="completed")for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Building pass completed. "+job.placed+" blocks placed; "+job.skipped+" positions skipped. Interiors, landscaping and transit detailing remain separate stages.");
 }catch(error){job.status="paused";job.lastError=String(error).slice(0,180);job.updatedAt=Date.now();for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"Building job paused safely: "+job.lastError+" Use /earth:city resume when loaded.");}
}
