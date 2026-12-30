import { createCityPlan } from "./city-planner.js";
import { summariseCityLayout } from "./city-layout.js";
import { createRoadJob, getRoadJobBatch, advanceRoadJob, CITY_ROAD_BLOCKS_PER_TICK } from "./city-engine.js";
import { canBuildAt } from "./property.js";

function tell(player,message){player.sendMessage("[PROJECT EARTH] "+message);}
export function registerCityCommands(registry,world,system,state,commandTypes){
 registry.registerEnum("earth:city_action",["plan","roads","status","pause","resume","cancel"]);
 registry.registerCommand({name:"earth:city",description:"Plan and construct the first infrastructure layer of the six-city metropolitan region",permissionLevel:commandTypes.CustomCommandPermissionLevel.Any,mandatoryParameters:[{type:commandTypes.CustomCommandParamType.Enum,name:"earth:city_action"}]},(origin,args)=>{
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
   const job=state.cityRoadJob;
   if(action==="status"){tell(player,job?"Road job "+job.status+" — "+job.placed+" placed, "+job.skipped+" skipped, "+job.totalRoadSegments+" road segments.":"No city road job exists.");return;}
   if(action==="pause"){if(!job||job.status!=="running")return tell(player,"There is no running road job to pause.");job.status="paused";tell(player,"City road construction paused. Use /earth:city resume.");return;}
   if(action==="resume"){if(!job||job.status!=="paused")return tell(player,"There is no paused road job.");job.status="running";tell(player,"City road construction resumed.");return;}
   if(action==="cancel"){if(!job||!["running","paused"].includes(job.status))return tell(player,"There is no active road job to cancel.");job.status="cancelled";tell(player,"Road construction cancelled. Blocks already placed remain in the world.");return;}
   if(action==="roads"){
    if(job&&["running","paused"].includes(job.status))return tell(player,"A city road job is already active. Use status, pause, resume or cancel.");
    const next=createRoadJob(loc,player.dimension.id,Date.now()>>>0);
    next.ownerId=player.id;
    if(!next)return tell(player,"Could not create a safe city road job.");
    state.cityRoadJob=next;
    tell(player,"Started the six-city road foundation. It builds only into air above solid ground, in batches of "+CITY_ROAD_BLOCKS_PER_TICK+" checks per tick. Unloaded chunks may pause progress; stay near the active construction area. Use /earth:city status to monitor it.");
   }
  }catch(error){tell(player,"City command failed safely: "+String(error));}});
 });
}

export function tickCityRoadJob(world,system,state){
 const job=state.cityRoadJob;if(!job||job.status!=="running")return;
 try{
  const dim=world.getDimension(job.dimensionId);
  const batch=getRoadJobBatch(job,CITY_ROAD_BLOCKS_PER_TICK);
  let placed=0,skipped=0;
  for(const cell of batch.cells){
   const x=cell.x,y=job.origin.y,z=cell.z;
   const target=dim.getBlock({x,y,z});
   const below=dim.getBlock({x,y:y-1,z});
   if(!target||!below)throw new Error("A required chunk is not currently available. Move closer to the construction area and resume.");
   if(!canBuildAt(state.claims,{id:job.ownerId??""},job.dimensionId,{x,z})){skipped++;continue;}
   if(target.typeId!=="minecraft:air"){skipped++;continue;}
   if(below.typeId==="minecraft:air"||below.typeId.includes("water")||below.typeId.includes("lava")){skipped++;continue;}
   target.setType("minecraft:gray_concrete");placed++;
  }
  advanceRoadJob(job,batch,placed,skipped);
  if(job.status==="completed"){
   for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"City road foundation completed: "+job.placed+" road blocks placed; "+job.skipped+" positions skipped. This is the infrastructure stage, not the completed city.");
  }
 }catch(error){job.status="paused";job.lastError=String(error).slice(0,180);job.updatedAt=Date.now();for(const player of world.getAllPlayers())if(player.dimension.id===job.dimensionId)tell(player,"City road job paused safely: "+job.lastError+" Use /earth:city resume when the area is loaded.");}
}