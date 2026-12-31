const PALETTES=Object.freeze({
 futurist:{base:"earth:future_panel",column:"earth:future_column",beam:"earth:future_beam",slab:"earth:future_slab",trim:"earth:future_trim",pedestal:"earth:future_pedestal"},
 medieval:{base:"earth:medieval_stone",column:"earth:medieval_column",beam:"earth:medieval_beam",slab:"earth:medieval_slab",trim:"earth:medieval_trim",pedestal:"earth:medieval_pedestal"},
 floral:{base:"earth:floral_tile",column:"earth:floral_column",beam:"earth:floral_beam",slab:"earth:floral_slab",trim:"earth:floral_trim",pedestal:"earth:floral_pedestal"},
 classical:{base:"earth:classical_marble",column:"earth:classical_column",beam:"earth:classical_beam",slab:"earth:classical_slab",trim:"earth:classical_trim",pedestal:"earth:classical_pedestal"},
 coastal:{base:"earth:coastal_timber",column:"earth:coastal_column",beam:"earth:coastal_beam",slab:"earth:coastal_slab",trim:"earth:coastal_trim",pedestal:"earth:coastal_pedestal"},
 industrial:{base:"earth:industrial_steel",column:"earth:industrial_column",beam:"earth:industrial_beam",slab:"earth:industrial_slab",trim:"earth:industrial_trim",pedestal:"earth:industrial_pedestal"}
});
export const MAX_CITY_BUILDING_BLOCKS=6000;
function add(blocks,seen,x,y,z,typeId){if(blocks.length>=MAX_CITY_BUILDING_BLOCKS)return;const key=x+","+y+","+z;if(seen.has(key))return;seen.add(key);blocks.push({x,y,z,typeId});}
function rectangle(blocks,seen,o,w,d,y,type){for(let x=0;x<w;x++)for(let z=0;z<d;z++)add(blocks,seen,o.x+x,o.y+y,o.z+z,type);}
function ring(blocks,seen,o,w,d,y,type,inset=0){for(let x=inset;x<w-inset;x++)for(let z=inset;z<d-inset;z++)if(x===inset||z===inset||x===w-inset-1||z===d-inset-1)add(blocks,seen,o.x+x,o.y+y,o.z+z,type);}
function parkBlueprint(p,parcel,o){
 const blocks=[],seen=new Set(),w=Math.min(24,parcel.bounds.width),d=Math.min(24,parcel.bounds.depth);
 rectangle(blocks,seen,o,w,d,0,p.slab);
 const midX=Math.floor(w/2),midZ=Math.floor(d/2);
 for(let x=1;x<w-1;x++)add(blocks,seen,o.x+x,o.y+1,o.z+midZ,p.trim);
 for(let z=1;z<d-1;z++)add(blocks,seen,o.x+midX,o.y+1,o.z+z,p.trim);
 const gardens=[[3,3],[w-4,3],[3,d-4],[w-4,d-4]];
 for(const [gx,gz] of gardens){
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)add(blocks,seen,o.x+gx+x,o.y+1,o.z+gz+z,p.base);
  add(blocks,seen,o.x+gx,o.y+2,o.z+gz,p.pedestal);
  for(let y=2;y<=5;y++)add(blocks,seen,o.x+gx,o.y+y,o.z+gz,p.column);
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)+Math.abs(z)<=3)add(blocks,seen,o.x+gx+x,o.y+6,o.z+gz+z,p.trim);
 }
 // Four block-built canopy trees establish a planted park layer.
 for(const [tx,tz] of [[6,6],[w-7,6],[6,d-7],[w-7,d-7]]){
  for(let y=1;y<=4;y++)add(blocks,seen,o.x+tx,o.y+y,o.z+tz,"minecraft:oak_log");
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=3;dy<=5;dy++){
   if(Math.abs(dx)+Math.abs(dz)+(dy===5?1:0)<=4)add(blocks,seen,o.x+tx+dx,o.y+dy,o.z+tz+dz,"minecraft:oak_leaves");
  }
 }
 // Low planted borders soften the promenade edges.
 for(let x=2;x<w-2;x+=2)for(const z of [2,d-3]){
  add(blocks,seen,o.x+x,o.y+2,o.z+z,"minecraft:azalea_leaves");
 }
 // A small reflecting pool, framed by stone edging, anchors the central square.
 const pondX=Math.max(4,midX-2),pondZ=Math.max(4,midZ-2);
 for(let dx=0;dx<5;dx++)for(let dz=0;dz<3;dz++){
  const edge=dx===0||dx===4||dz===0||dz===2;
  add(blocks,seen,o.x+pondX+dx,o.y+1,o.z+pondZ+dz,edge?p.trim:"minecraft:water");
 }
 // Public seating is placed beside, not across, the main promenade.
 for(const [bx,bz] of [[midX-4,midZ+2],[midX+4,midZ-2]]){
  for(let dx=-1;dx<=1;dx++)add(blocks,seen,o.x+bx+dx,o.y+2,o.z+bz,"minecraft:oak_slab");
  for(const dx of [-1,1])add(blocks,seen,o.x+bx+dx,o.y+1,o.z+bz,"minecraft:oak_fence");
  add(blocks,seen,o.x+bx,o.y+3,o.z+bz,"minecraft:lantern");
 }
 // Flowering beds and low hedges make the perimeter more than a paved plaza.
 for(const [fx,fz] of [[midX,3],[midX,d-4],[3,midZ],[w-4,midZ]]){
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   if(Math.abs(dx)+Math.abs(dz)>1)continue;
   add(blocks,seen,o.x+fx+dx,o.y+2,o.z+fz+dz,"minecraft:flowering_azalea_leaves");
  }
 }
 // Four low pergola shelters frame the central promenade.
 for(const [px,pz] of [[2,midZ],[w-3,midZ],[midX,2],[midX,d-3]]){
  for(let y=2;y<=4;y++)for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])add(blocks,seen,o.x+px+dx,o.y+y,o.z+pz+dz,p.column);
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Math.abs(dx)===2||Math.abs(dz)===2)add(blocks,seen,o.x+px+dx,o.y+5,o.z+pz+dz,p.beam);
 }
 return blocks;
}
export function createCityBuildingBlueprint(districtId,parcel,origin){
 const style=districtId==="futuristic"?"futurist":districtId,p=PALETTES[style];
 if(!p||!parcel||!parcel.bounds||!origin||![origin.x,origin.y,origin.z].every(Number.isInteger))return null;
 if(parcel.type==="park")return parkBlueprint(p,parcel,origin);
 if(!["landmark","civic","residential","commercial","utility"].includes(parcel.type))return null;
 const width=Math.min(16,parcel.bounds.width),depth=Math.min(16,parcel.bounds.depth);
 const height=Math.max(8,Math.min(48,parcel.height||12));
 const blocks=[],seen=new Set(),o=origin;
 // Foundation plinth, floor plates and a structured exterior envelope.
 rectangle(blocks,seen,o,width,depth,0,p.slab);
 for(let y=1;y<=height;y++){
  for(let x=0;x<width;x++)for(const z of [0,depth-1]){
   const door=y<=3&&x>=Math.floor(width/2)-1&&x<=Math.floor(width/2);
   const window=(y%4===2)&&(x%4===1||x%4===2);
   if(window)add(blocks,seen,o.x+x,o.y+y,o.z+z,"minecraft:light_blue_stained_glass_pane");
   else if(!door)add(blocks,seen,o.x+x,o.y+y,o.z+z,(x===0||x===width-1)?p.column:p.base);
  }
  for(let z=1;z<depth-1;z++)for(const x of [0,width-1]){
   const window=(y%4===2)&&(z%4===1||z%4===2);
   if(window)add(blocks,seen,o.x+x,o.y+y,o.z+z,"minecraft:light_blue_stained_glass");
   else add(blocks,seen,o.x+x,o.y+y,o.z+z,p.base);
  }
  if(y%5===0&&y<height){
   rectangle(blocks,seen,o,width,depth,y,p.slab);
   ring(blocks,seen,o,width,depth,y+1,p.trim);
  }
 }
 // Simple interior fit-out: room dividers, clear doorways and ceiling lights.
 for(let floor=1;floor<height;floor+=5){
  const wallTop=Math.min(height-1,floor+3);
  const midX=Math.floor(width/2),midZ=Math.floor(depth/2);
  for(let y=floor;y<=wallTop;y++){
   for(let z=2;z<depth-2;z++)if(Math.abs(z-midZ)>1)add(blocks,seen,o.x+midX,o.y+y,o.z+z,p.base);
   for(let x=2;x<width-2;x++)if(Math.abs(x-midX)>1)add(blocks,seen,o.x+x,o.y+y,o.z+midZ,p.base);
  }
  for(const [lx,lz] of [[Math.max(2,Math.floor(width/4)),Math.max(2,Math.floor(depth/4))],[Math.min(width-3,Math.floor(width*3/4)),Math.min(depth-3,Math.floor(depth*3/4))]]){
   const lightY=Math.min(height-1,floor+3);
   add(blocks,seen,o.x+lx,o.y+lightY,o.z+lz,"minecraft:sea_lantern");
  }
 }
 // Furnish each floor with compact vanilla utility clusters. Fixtures stay
 // clear of the central circulation cross and the exterior entrance.
 const fixtures = parcel.type==="residential"
  ? ["minecraft:barrel","minecraft:bookshelf","minecraft:lantern","minecraft:crafting_table"]
  : parcel.type==="commercial"
   ? ["minecraft:barrel","minecraft:lectern","minecraft:lantern","minecraft:bookshelf"]
   : parcel.type==="utility"
    ? ["minecraft:furnace","minecraft:crafting_table","minecraft:barrel","minecraft:lantern"]
    : ["minecraft:bookshelf","minecraft:lectern","minecraft:lantern","minecraft:barrel"];
 for(let floor=1;floor<height;floor+=5){
  const spots=[[2,2],[width-3,2],[2,depth-3],[width-3,depth-3]];
  for(let i=0;i<spots.length;i++){
   const [fx,fz]=spots[i];
   add(blocks,seen,o.x+fx,o.y+floor,o.z+fz,fixtures[i]);
  }
 }
 // Programme-specific street frontage: recessed entrance, glazed lobby and balconies.
 // The two-block entrance is kept clear through the first three storeys.
 for(let y=1;y<=3;y++)for(const x of [Math.floor(width/2)-1,Math.floor(width/2)]){
  for(const z of [0,depth-1])add(blocks,seen,o.x+x,o.y+y,o.z+z,"minecraft:air");
 }
 // Interior stairwell: a compact, repeated stair stack gives each floor a readable route.
 const stairX=width-3,stairZ=depth-3;
 for(let floor=1;floor<height;floor+=5){
  for(let step=0;step<4;step++){
   const sy=floor+step;
   if(sy<height)add(blocks,seen,o.x+stairX,o.y+sy,o.z+stairZ-step,"minecraft:stone_brick_stairs");
  }
 }
 // Residential and commercial floors receive inset balconies and safe-looking rail lines.
 if(parcel.type==="residential"||parcel.type==="commercial"){
  for(let floor=5;floor<height;floor+=5){
   const balconyY=floor+1;
   for(let x=2;x<width-2;x++)add(blocks,seen,o.x+x,o.y+balconyY,o.z+1,p.slab);
   for(let x=2;x<width-2;x++)add(blocks,seen,o.x+x,o.y+balconyY+1,o.z+1,"minecraft:iron_bars");
   for(let x=2;x<width-2;x+=2)add(blocks,seen,o.x+x,o.y+balconyY+1,o.z+2,p.trim);
  }
 }
 // Civic and landmark roofs gain a service core, while utility buildings gain visible plant.
 if(["landmark","civic","utility"].includes(parcel.type)){
  const roofY=height+3,roofCx=Math.floor(width/2),roofCz=Math.floor(depth/2);
  for(let x=roofCx-1;x<=roofCx+1;x++)for(let z=roofCz-1;z<=roofCz+1;z++)
   add(blocks,seen,o.x+x,o.y+roofY,o.z+z,p.base);
  for(const [dx,dz] of [[-2,0],[2,0],[0,-2],[0,2]]){
   add(blocks,seen,o.x+roofCx+dx,o.y+roofY+1,o.z+roofCz+dz,"minecraft:lightning_rod");
  }
 }
 // Public-facing lobby lighting is repeated at ground level for legibility at night.
 for(const x of [Math.floor(width/2)-2,Math.floor(width/2)+1]){
  add(blocks,seen,o.x+x,o.y+4,o.z+1,"minecraft:lantern");
 }
 // Architectural corner piers and a continuous crown cornice.
 for(const [x,z] of [[1,1],[width-2,1],[1,depth-2],[width-2,depth-2]])
  for(let y=1;y<=height+2;y++)if(y%5!==0)add(blocks,seen,o.x+x,o.y+y,o.z+z,p.column);
 ring(blocks,seen,o,width,depth,height+1,p.beam);
 ring(blocks,seen,o,width,depth,height+2,p.trim);
 // Roof terrace, central raised pavilion and parapet.
 rectangle(blocks,seen,o,width-4,depth-4,height+2,p.slab);
 ring(blocks,seen,o,width-4,depth-4,height+3,p.trim,0);
 const cx=Math.floor(width/2),cz=Math.floor(depth/2);
 for(let y=height+3;y<=height+6;y++){
  for(let x=cx-2;x<=cx+2;x++)for(const z of [cz-2,cz+2])add(blocks,seen,o.x+x,o.y+y,o.z+z,p.column);
  for(let z=cz-1;z<=cz+1;z++)for(const x of [cx-2,cx+2])add(blocks,seen,o.x+x,o.y+y,o.z+z,p.column);
 }
 for(let x=cx-3;x<=cx+3;x++)for(let z=cz-3;z<=cz+3;z++)if(Math.abs(x-cx)===3||Math.abs(z-cz)===3)add(blocks,seen,o.x+x,o.y+height+7,o.z+z,p.beam);
 // District-specific roof language makes the six settlements read as distinct places.
 if(style==="medieval"){
  // Pitched timber gables and corner watch turrets.
  for(const [gx,gz] of [[2,2],[width-3,2],[2,depth-3],[width-3,depth-3]]){
   for(let level=0;level<3;level++)for(let offset=-level;offset<=level;offset+=Math.max(1,2-level)){
    add(blocks,seen,o.x+gx+offset,o.y+height+3+level,o.z+gz,p.beam);
    add(blocks,seen,o.x+gx,o.y+height+3+level,o.z+gz+offset,p.beam);
   }
   add(blocks,seen,o.x+gx,o.y+height+6,o.z+gz,"minecraft:lantern");
  }
  for(let x=2;x<width-2;x+=2){
   add(blocks,seen,o.x+x,o.y+height+3,o.z+1,"minecraft:oak_fence");
   add(blocks,seen,o.x+x,o.y+height+3,o.z+depth-2,"minecraft:oak_fence");
  }
 }else if(style==="floral"){
  // A glass conservatory ridge and planted roof beds.
  for(let x=3;x<width-3;x++){
   add(blocks,seen,o.x+x,o.y+height+4,o.z+3,"minecraft:glass");
   add(blocks,seen,o.x+x,o.y+height+4,o.z+depth-4,"minecraft:glass");
  }
  for(const [gx,gz] of [[3,3],[width-4,3],[3,depth-4],[width-4,depth-4]]){
   add(blocks,seen,o.x+gx,o.y+height+3,o.z+gz,"minecraft:azalea_leaves");
   add(blocks,seen,o.x+gx,o.y+height+4,o.z+gz,"minecraft:flowering_azalea_leaves");
  }
 }else if(style==="coastal"){
  // A rooftop beacon and open timber lookout deck.
  ring(blocks,seen,{x:o.x+2,y:o.y,z:o.z+2},width-4,depth-4,height+4,"minecraft:oak_fence",0);
  const beaconX=Math.floor(width/2),beaconZ=Math.floor(depth/2);
  for(let y=height+4;y<=height+8;y++)add(blocks,seen,o.x+beaconX,o.y+y,o.z+beaconZ,"minecraft:oak_fence");
  add(blocks,seen,o.x+beaconX,o.y+height+9,o.z+beaconZ,"minecraft:lantern");
 }else if(style==="industrial"){
  // Vent stacks, exposed service runs and rooftop plant housings.
  for(const [vx,vz] of [[3,3],[width-4,3],[3,depth-4],[width-4,depth-4]]){
   for(let y=height+3;y<=height+7;y++)add(blocks,seen,o.x+vx,o.y+y,o.z+vz,"minecraft:iron_bars");
   add(blocks,seen,o.x+vx,o.y+height+8,o.z+vz,"minecraft:iron_block");
  }
  for(let x=2;x<width-2;x+=3){
   add(blocks,seen,o.x+x,o.y+height+3,o.z+2,"minecraft:chain");
   add(blocks,seen,o.x+x,o.y+height+3,o.z+depth-3,"minecraft:chain");
  }
 }else if(style==="futurist"){
  // A clean luminous crown with paired antenna masts.
  for(const [ax,az] of [[3,3],[width-4,3],[3,depth-4],[width-4,depth-4]]){
   add(blocks,seen,o.x+ax,o.y+height+4,o.z+az,"minecraft:sea_lantern");
   for(let y=height+5;y<=height+8;y++)add(blocks,seen,o.x+ax,o.y+y,o.z+az,"minecraft:iron_bars");
  }
 }else if(style==="classical"){
  // Formal roof balustrade and symmetrical corner finials.
  ring(blocks,seen,o,width,depth,height+3,"minecraft:stone_brick_wall",1);
  for(const [fx,fz] of [[2,2],[width-3,2],[2,depth-3],[width-3,depth-3]]){
   add(blocks,seen,o.x+fx,o.y+height+4,o.z+fz,"minecraft:stone_brick_wall");
   add(blocks,seen,o.x+fx,o.y+height+5,o.z+fz,"minecraft:lantern");
  }
 }
 // Programme-specific silhouettes: stepped tower, civic portico, or commercial canopy.
 if(parcel.type==="landmark"||parcel.type==="civic"){
  const crown=Math.max(2,Math.floor(height/8));
  for(let level=1;level<=crown;level++){const inset=level*2;if(width-2*inset<4||depth-2*inset<4)break;ring(blocks,seen,o,width,depth,height+2+level,p.beam,inset);}
  if(parcel.type==="civic"){
   for(let x=2;x<width-2;x+=3)for(let y=1;y<=5;y++)add(blocks,seen,o.x+x,o.y+y,o.z+1,p.column);
   rectangle(blocks,seen,o,width-2,2,6,p.slab);
  }
 }else if(parcel.type==="commercial"){
  for(let x=1;x<width-1;x++)for(let z=1;z<=3;z++)add(blocks,seen,o.x+x,o.y+4,o.z+z,p.beam);
 }
 return blocks.length<=MAX_CITY_BUILDING_BLOCKS?blocks:null;
}
