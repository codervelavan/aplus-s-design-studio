// Metres. The renderer and diffuse transport bake read this same maquette.
// Face order follows Three's BoxGeometry (+X, -X, +Y, -Y, +Z, -Z).
export const portal = 1.88;
export const signCentre = [.20, 3.17, 2.32];
export const modelCentre = [portal, .913, -8];
export const reflectance = {lime:.77,stone:.58,graphite:.084,ash:.28,bronze:.16,ivory:.83,slate:.045};
const parts=[];
function part(id,finish,centre,size,faces,move=null,density=30) {
  parts.push({id,finish,centre,size,faces,move,density});
}
part('floor','stone',[0,-.12,1],[18,.24,30],'2',null,36);
part('left','lime',[-8.1,6,1],[.2,12,30],'0',null,18);
part('right','lime',[8.1,6,1],[.2,12,30],'1',null,20);
part('ceiling','lime',[0,11.6,1],[16,.2,30],'3',null,14);
part('return','lime',[0,5.75,16],[16,11.5,.25],'5',null,9);
part('end','lime',[0,5.75,-13],[16,11.5,.3],'4',null,24);

// The stone reveal around the portal has a concealed light in its head.
part('west','lime',[-3.58,5.75,-2],[8.84,11.5,.52],'045');
part('east','lime',[5.46,5.75,-2],[5.08,11.5,.52],'145');
part('lintel','lime',[portal,7.16,-2],[2.08,8.68,.52],'345');
part('shutter','lime',[portal,1.41,-2],[2.08,2.82,.52],'0145');
part('jamb','graphite',[.702,1.41,-2.35],[.32,2.82,3.1],'045',null,48);
part('lining','ash',[3.058,1.41,-2.35],[.32,2.82,3.1],'145',null,48);
part('soffit','graphite',[portal,2.898,-2.35],[2.72,.2,3.12],'345',null,48);
// A deep-set clerestory, two offset fins and a floating canopy control the
// view through the aperture. No second scene or skybox behind the model.
part('pier','lime',[-2.35,3.9,-12.2],[4.5,7.8,1.22],'01245');
part('fin','lime',[4.92,3.25,-11.8],[.3,6.5,2],'01245');
part('recess','lime',[6.8,3.25,-12.25],[2.96,6.5,1.08],'01245');
part('blade','lime',[-5.35,3.4,-9.6],[.4,6.8,6.4],'01245');
part('canopy','lime',[.15,5.35,-9.3],[10.6,.25,6.15],'01345');
part('plinth-foot','slate',[portal,.03,-8],[1.24,.06,1.24],'0145',null,52);
part('plinth','ivory',[portal,.441,-8],[1.45,.762,1.45],'012345',null,65);
part('plinth-reveal','bronze',[portal,.83,-8],[1.40,.016,1.4],'0145',null,52);
part('plinth-lid','ivory',[portal,.859,-8],[1.5,.042,1.5],'012345',null,80);

// Each load-bearing volume comes from one direction. The deep upright,
// projecting terrace and split crown frame the two vertical light wells.
function mass(id,finish,centre,size,move) {
  part(id,finish,centre,size,'012345',move,46);
}
mass('foot','ivory',[-1.1,1.14,1.2],[1.33,2.28,1.68],[0,-2.32,0,.48,1.32]);
mass('heel','graphite',[-.62,1.95,1.28],[1.61,1.39,1.73],[0,-2.68,0,.72,1.63]);
mass('spine','graphite',[-.44,4.69,.43],[.86,5.14,1.76],[0,-7.32,0,.62,1.94]);
mass('bridge','ivory',[-2.19,3.18,.88],[2.62,1.43,2.03],[-10,0,0,.81,1.94]);
mass('lantern','ivory',[-2.92,4.85,.27],[1.67,2.33,1.84],[-9,0,0,1.04,2.18]);
mass('well','slate',[-1.56,5.26,-.36],[1.38,2.71,1.42],[0,10,0,1.17,2.31]);
mass('sail','ash',[-2.16,6.56,.42],[2.34,.22,2.51],[-11,0,0,1.42,2.36]);
mass('post','ivory',[-2.49,6.12,.55],[.47,1.05,.42],[0,10,0,1.31,2.14]);
mass('reveal','graphite',[1.34,5.28,-.30],[.29,4.08,1.2],[0,10,0,1.15,2.41]);
mass('sill','ivory',[.62,4.4,-.19],[1.27,.49,1.3],[0,12,0,1.45,2.53]);
mass('screen','ivory',[.63,5.89,-1.12],[1.3,2.6,.16],[0,10,0,1.32,2.48]);
mass('sign','graphite',[.2,3.17,1.23],[3.96,1.06,2.18],[11,0,0,1.58,2.68]);
mass('return-wall','lime',[2.36,3.65,-.44],[2.12,1.37,1.69],[11,0,0,1.60,2.74]);
mass('pediment','ivory',[.52,7.99,-.10],[4.06,1.89,3.49],[0,6,0,1.78,3.12]);

// Deterministic shelf packing. Three padded pixels keep light off adjacent faces.
export const atlasWidth=2048;
const shelves=[],faces=[];
for(const item of parts){
  item.tiles=[];
  for (const name of item.faces) {
    const f=Number(name),axis=f>>1;
    const w=Math.max(3,Math.ceil(item.size[(axis+1)%3]*item.density));
    const h=Math.max(3,Math.ceil(item.size[(axis+2)%3]*item.density));
    const tile={w,h};
    item.tiles[f]=tile;
    faces.push(tile);
  }
}
export let atlasHeight=0;
for(const tile of faces.sort((a,b)=>b.h-a.h||b.w-a.w)){
  let row=shelves.find(s=>s.x+tile.w+6<=atlasWidth && s.height>=tile.h+6);
  if(!row){
    row={x:0,y:atlasHeight,height:tile.h+6};
    atlasHeight+=row.height;
    shelves.push(row);
  }
  tile.x=row.x+3;tile.y=row.y+3;row.x+=tile.w+6;
}
atlasHeight=Math.ceil(atlasHeight/4)*4;
export {parts};
