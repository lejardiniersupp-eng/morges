// 3D, flush pedestrian crossings built from the filtered and counted
// passagePoints prepared in access.js. Load after verges.js.
const traverseesRoadY=groundY;
const traverseesClamp=(v,a,b)=>max(a,min(b,v));
const traverseesCrossings=passagePoints.map((p,index)=>{
 const width=p.w||5.2,count=p.unmarked?0:p.count||max(2,Math.round(width));
 const tangent=[cos(p.a),sin(p.a)],normal=[-tangent[1],tangent[0]],depth=p.depth||3.9;
 return {p,index,width,count,depth,tangent,normal};
});

// Surveyed OSM footway= crossing endpoints in the Rue de la Gare area:
// ways 927629712, 152839244, 1548227800 and 1548227814. Molliau is keyed to
// the known crossing point from Chantiers.md; its curb positions follow road width.
const traverseesKnownEnds=[
 {center:[-181.13,-413.395],ends:[[-178.54,-415.86],[-183.72,-410.93]]},
 {center:[-184.815,-429.390],ends:[[-180.20,-424.60],[-189.40,-434.20]]},
 {center:[-195.450,-430.970],ends:[[-197.70,-428.40],[-193.20,-433.50]]},
 {center:[-203.790,-421.710],ends:[[-205.60,-419.80],[-202.00,-423.60]]},
 {center:[-186.710,-407.750],ends:[[-185.10,-409.40],[-188.30,-406.10]]},
];
const traverseesMolliauRef=[-1250.2,437.83];

const traverseesPaintGeo={position:[],uv:[],index:[]};
const peintureUseeGeo={position:[],uv:[],index:[]};
const peintureRecenteGeo={position:[],uv:[],index:[]};
const traverseesRampGeo={position:[],uv:[],index:[]};
const gareTactile={position:[],uv:[],index:[]};
const traverseesEdgeGeo={position:[],uv:[],index:[]};
const traverseesRampAreas=[];
function traverseesRect(target,cx,cz,tangent,normal,along,across,length,width,lift,step=.48){
 // Découpe exacte sur les deux triangles de chaque cellule du relief de 2 m.
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
  const a=along+u*length/2,b=across+v*width/2;
  return [cx+a*tangent[0]+b*normal[0],cz+a*tangent[1]+b*normal[1]]
 });
 const xs=corners.map(q=>q[0]),zs=corners.map(q=>q[1]);
 const clip=(poly,n,m,c)=>{
  const out=[];let a=poly.at(-1);if(!a)return out;
  let da=a[0]*n+a[1]*m-c;
  for(let b of poly){
   let db=b[0]*n+b[1]*m-c;
   if((db<0)!==(da<0)){let t=da/(da-db);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}
   if(db>=0)out.push(b);
   a=b;da=db
  }
  return out
 };
 for(let x=Math.floor(min(...xs)/2)*2;x<max(...xs);x+=2)for(let z=Math.floor(min(...zs)/2)*2;z<max(...zs);z+=2){
  const cell=clip(clip(clip(clip(corners,1,0,x),-1,0,-x-2),0,1,z),0,-1,-z-2);
  for(let sign of [-1,1]){
   let tri=clip(cell,sign,sign,(x+z+2)*sign);if(tri.length<3)continue;
   const base=target.position.length/3;
   for(let [u,v] of tri){
    const rel=(u-cx)*normal[0]+(v-cz)*normal[1];
    target.position.push(u,groundY(u,v)+(typeof lift==='function'?lift(rel):lift),v);target.uv.push(u*.23,v*.23)
   }
   for(let k=2;k<tri.length;k++)target.index.push(base,base+k,base+k-1)
  }
 }
}
function traverseesMesh(data,material,name){
 if(!data.position.length)return null;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.position,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));geo.setIndex(data.index);geo.computeVertexNormals();
 const mesh=displayBlock(geo,material);mesh.name=name;mesh.userData.noShadow=true;mesh.castShadow=false;mesh.receiveShadow=true;
 data.index.length=data.uv.length=data.position.length=0;return mesh;
}

// Batches are culled independently outside the visible neighbourhood.
const traverseesTiles=new Map();
for(const cross of traverseesCrossings){
 const k=Math.floor(cross.p.x/192)+','+Math.floor(cross.p.z/192);
 if(!traverseesTiles.has(k))traverseesTiles.set(k,[]);
 traverseesTiles.get(k).push(cross)
}
function buildPaintedCrossings(crossings){
for(const q of crossings){
 const {p,width,count,depth,tangent,normal}=q;
 if(p.unmarked)continue;
 if(p.source===149&&p.x>371.51){
  traverseesRect(traverseesRampGeo,371.51,-733.925,tangent,normal,0,0,6.14,1.58,.044);
  traverseesRampAreas.push({cx:371.51,cz:-733.925,tangent,normal,length:6.14,width:1.58,ramp:()=>.044});
 }
 // Comparaison 2023/2026. Au Petit-Bois le jaune a pâli, alors que les
 // nouvelles traversées de Vufflens et de Jules-Muret ressortent nettement.
 const peinture=p.rive===106||p.rive===192||p.rive===236?peintureUseeGeo:
   p.rive===150||hypot(p.x-615.91,p.z+1507.46)<.3||hypot(p.x-789.19,p.z+1859.89)<.3?
   peintureRecenteGeo:traverseesPaintGeo;
 if(p.rangs){
  // Bandes à leur place mesurée ; les lignes de guidage relient les bandes voisines.
  for(const [i,s] of p.rangs.entries()){
   const ends=p.extremites?.[i];
   if(ends){
    const [a,b]=ends;
    traverseesRect(peinture,p.x,p.z,tangent,normal,(a+b)/2,s,b-a,.5,.037);
    continue
   }
   // Chanel : les bandes raccourcissent sur les deux rives de l'embouchure évasée.
   const d=p.source===135?max(1.45,depth-max(0,abs(s)-2.2)*1.17):depth;
   traverseesRect(peinture,p.x,p.z,tangent,normal,(d-depth)*.5,s,d,.5,.037)
  }
  if(p.guidage)for(let i=1;i<p.rangs.length;i++){
   const e=p.rangs[i]-p.rangs[i-1];if(e>1.35)continue;
   if(p.gare){
    for(const t of [-.31,-.245,-.18,.18,.245,.31])traverseesRect(traverseesPaintGeo,p.x,p.z,tangent,normal,t,(p.rangs[i]+p.rangs[i-1])/2,.036,e-.49,.039)
   }else for(const t of [-.62,0,.62])traverseesRect(traverseesPaintGeo,p.x,p.z,tangent,normal,t,(p.rangs[i]+p.rangs[i-1])/2,.16,max(.1,e-.5),.036)
  }
  continue
 }
 const groups=p.island?[[-(width+p.island)/4,(width-p.island)/2,p.left],[(width+p.island)/4,(width-p.island)/2,p.right]]:[[0,width,count]];
 for(const [off,span,n] of groups){
  const interval=min(1,(span-.12)/n);
  for(let i=0;i<n;i++){
   const across=off+(i-(n-1)*.5)*interval;
   // Oblique edge stripes at the flared junction on Route du Molliau.
   if(p.source===7&&(i===0||i===n-1)){
    for(let j=0;j<12;j++){
     const length=depth*(.41+.4*(i===0?j:11-j)/11);
     traverseesRect(traverseesPaintGeo,p.x,p.z,tangent,normal,(length-depth)/2,across+interval*.502*((j+.5)/12-.5),length,interval*.502/12,.037)
    }
   }else traverseesRect(traverseesPaintGeo,p.x,p.z,tangent,normal,0,across,depth,interval*.502,.037);
  }
 }
}

traverseesMesh(traverseesPaintGeo,traverseesPaintMat,'Zébras jaunes en relief');
traverseesMesh(peintureUseeGeo,peintureUseeMat,'Marquage patiné');
traverseesMesh(peintureRecenteGeo,peintureRecenteMat,'Marquage récent');
}
const traverseesGrain=canvas(128),traverseesGrainCtx=traverseesGrain.getContext('2d');
traverseesGrainCtx.fillStyle='#ebb52f';traverseesGrainCtx.fillRect(0,0,128,128);
let traverseesSeed=71923;const traverseesRand=()=>((traverseesSeed=traverseesSeed*16807%2147483647)/2147483647);
for(let i=0;i<570;i++){
 const x=traverseesRand()*128,y=traverseesRand()*128,r=.25+traverseesRand()*.85;
 traverseesGrainCtx.fillStyle=traverseesRand()>.54?'rgba(255,247,193,.42)':'rgba(130,102,31,.22)';
 traverseesGrainCtx.beginPath();traverseesGrainCtx.ellipse(x,y,r*1.4,r*.65,traverseesRand()*3,0,tau);traverseesGrainCtx.fill();
}
const traverseesPaintMap=new T.CanvasTexture(traverseesGrain);
traverseesPaintMap.colorSpace=T.SRGBColorSpace;traverseesPaintMap.wrapS=traverseesPaintMap.wrapT=T.RepeatWrapping;
const traverseesPaintMat=new T.MeshStandardMaterial({map:traverseesPaintMap,color:0xffffff,roughness:.88,side:T.DoubleSide});
function peintureDeVoirie(fatigue){
 const map=canvas(384),g=map.getContext('2d');
 g.fillStyle=fatigue?'#d7b35e':'#ffbe13';g.fillRect(0,0,384,384);
 for(let j=0;j<14200;j++){
  const x=traverseesRand()*384,y=traverseesRand()*384,r=.24+traverseesRand()*1.24;
  g.fillStyle=traverseesRand()>.51?'#ffeda388':fatigue?'#775f3f76':'#b3822d54';
  g.fillRect(x,y,r*1.12,r);
 }
 if(fatigue){
  g.globalCompositeOperation='destination-out';
  // Petits éclats de peinture, laissant réapparaître l'enrobé au-dessous.
  for(let j=0;j<7700;j++){
   const r=traverseesRand()**3*2.5+.47;
   g.fillRect(traverseesRand()*384,traverseesRand()*384,r*1.33,r);
  }
 }
 const t=new T.CanvasTexture(map);t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=6;
 return new T.MeshStandardMaterial({map:t,alphaTest:fatigue?.53:0,roughness:fatigue?.96:.84,side:T.DoubleSide})
}
const peintureUseeMat=peintureDeVoirie(true),peintureRecenteMat=peintureDeVoirie(false);
const traverseesRampMat=new T.MeshStandardMaterial({color:0x999384,roughness:.91,side:T.DoubleSide});
const traverseesEdgeMat=new T.MeshStandardMaterial({color:0xc1b8a5,roughness:.9,side:T.DoubleSide});

function traverseesAddRamp(cross,side,endPoint){
 const {p,width,tangent,normal}=cross;
 const signed=(endPoint[0]-p.x)*normal[0]+(endPoint[1]-p.z)*normal[1];
 const sign=signed<0?-1:1,edgeDist=width*.5-.08;
 const offset=p.source===94?.11-sign*.59:0;
 const cx=p.x+normal[0]*sign*(edgeDist+.52)+tangent[0]*offset,cz=p.z+normal[1]*sign*(edgeDist+.52)+tangent[1]*offset;
 const length=3.95,rampWidth=.91;
 // Au milieu, les deux raccords restent à fleur de chaussée.
 const flush=p.source===140&&sign===1||p.source===146&&sign===-1;
 const ramp=flush?()=>.033:s=>.031+.072*clamp(.5+sign*s/rampWidth,0,1);
 if(p.gare&&p.guidage){
  for(let j=-7;j<=7;j++)traverseesRect(gareTactile,cx,cz,tangent,normal,j*.062-offset,0,.034,.86,s=>ramp(s)+.012);
 }
 traverseesRect(traverseesRampGeo,cx,cz,tangent,normal,0,0,length,rampWidth,ramp);
 traverseesRampAreas.push({cx,cz,tangent,normal,length,width:rampWidth,ramp});
 for(const u of [-1.98,1.98])traverseesRect(traverseesEdgeGeo,cx,cz,tangent,normal,u,0,.15,rampWidth,s=>ramp(s)+.014);
 traverseesRect(traverseesEdgeGeo,cx,cz,tangent,normal,0,-sign*.392,length,.115,s=>ramp(s)+.005);
}

for(const known of traverseesKnownEnds){
 const match=traverseesCrossings.map(q=>[hypot(q.p.x-known.center[0],q.p.z-known.center[1]),q]).sort((a,b)=>a[0]-b[0])[0];
 if(!match||match[0]>2.2)continue;
 for(const [side,end] of known.ends.entries())traverseesAddRamp(match[1],side,end);
}
{
 const match=traverseesCrossings.map(q=>[hypot(q.p.x-traverseesMolliauRef[0],q.p.z-traverseesMolliauRef[1]),q]).sort((a,b)=>a[0]-b[0])[0];
 if(match&&match[0]<3){
  const q=match[1],reach=q.width*.5+1.02;
  for(const sign of [-1,1]){
   const end=[q.p.x+q.normal[0]*sign*reach,q.p.z+q.normal[1]*sign*reach];
   traverseesAddRamp(q,sign,end);
  }
 }
}

for(const group of traverseesTiles.values())buildPaintedCrossings(group);
traverseesMesh(gareTactile,new T.MeshStandardMaterial({color:'#f6f5ed',roughness:.84,side:T.DoubleSide}),'Bandes tactiles et repères du refuge');
traverseesMesh(traverseesRampGeo,traverseesRampMat,'Raccords abaissés des traversées');
traverseesMesh(traverseesEdgeGeo,traverseesEdgeMat,'Bordures de rampes piétonnes');
// Accessible ramp elevations only. The underlying carriageway remains continuous.
function traverseesY(x,z){
 for(const r of traverseesRampAreas){
  const dx=x-r.cx,dz=z-r.cz;
  if(abs(dx)>3||abs(dz)>3)continue;
  let along=dx*r.tangent[0]+dz*r.tangent[1],across=dx*r.normal[0]+dz*r.normal[1];
  if(abs(along)<=r.length*.5&&abs(across)<=r.width*.5)return groundY(x,z)+r.ramp(across)
 }
 return null
}
