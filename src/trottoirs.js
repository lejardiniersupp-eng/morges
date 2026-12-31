// Surfaces levées à partir des trottoirs OSM, indépendantes des chemins et sentiers.
// Le même maillage sert à l'affichage et à l'appui du joueur et des passants.
const sidewalkCells=new Map(),walkKey=(x,z)=>Math.floor(x/8)*10000+Math.floor(z/8);
function walkSurface(x,z){
 const cell=sidewalkCells.get(walkKey(x,z));if(!cell)return null;
 for(const q of cell){
  let dx=x-q.x,dz=z-q.z,u=(dx*q.vz-dz*q.vx)*q.inv,v=(dz*q.ux-dx*q.uz)*q.inv;
  if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)return q.h+u*q.du+v*q.dv
 }
 return null
}
function sidewalkLift(x,z,drive){
 let amount=drive?.068:.139;
 for(const p of passagePoints){
  const dx=x-p.x,dz=z-p.z;
  if(abs(dx)>13||abs(dz)>13)continue;
  const s=dz*cos(p.a)-dx*sin(p.a);
  // La traversée 178 est décalée de plusieurs mètres entre ses rives.
  // Abaisser chaque bord au droit des bandes et non face à l'autre rive.
  let centre=p.source===178?-.96-.38*clamp(s,-4.5,4.5):0;
  // Les deux parties d'une traversée en biais peuvent être décalées de
  // plusieurs mètres. Raccorder chaque rive au milieu de sa barre terminale.
  if(p.rive&&p.extremites&&p.rangs?.length){
   const j=s<0?0:p.rangs.length-1,ext=p.extremites[j];
   if(ext)centre=(ext[0]+ext[1])*.5*clamp(abs(s)/max(.35,abs(p.rangs[j])),0,1)
  }
  const tangent=abs(dx*cos(p.a)+dz*sin(p.a)-centre);
  const outward=abs(s)-p.w/2;
  if(outward>2.7||tangent>3.65)continue;
  const cart=abs(p.x+199.93)<.1&&abs(p.z+706.72)<.1;
  const wide=p.releve||p.abaisse||p.gare||p.source===81||p.source===12;
  const distance=max(0,tangent-(wide?2.36:cart?2.18:1.86),outward-(wide?.79:cart?.58:.32));
  const lip=p.unmarked?.022:wide?.027:cart?.029:.038;
  amount=min(amount,lip+(.139-lip)*clamp(distance/(cart?1.72:1.43),0,1))
 }
 return amount
}
{
 const groups=new Map();
 const group=(x,z,type)=>{
  const key=[Math.floor(x/112),Math.floor(z/112),type].join('/');
  if(!groups.has(key))groups.set(key,{type,p:new Flot,uv:new Flot,c:new Flot});
  return groups.get(key)
 };
 const emit=(g,p,r=1,u=p[0]/3.7,v=p[2]/3.7)=>{
  g.p.push(...p);g.uv.push(u,v);g.c.push(r,r,r)
 };
 for(let [kind,coords,ids,rim] of trottoirs.mesh){
  const vertices=[];
  for(let i=0;i<coords.length;i+=3){
   const x=coords[i]/100,z=coords[i+1]/100;
   vertices.push([x,groundY(x,z)+sidewalkLift(x,z,coords[i+2]),z])
  }
  for(let i=0;i<ids.length;i+=3){
   let a=vertices[ids[i]],b=vertices[ids[i+1]],c=vertices[ids[i+2]];
   const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],det=ux*vz-uz*vx;
   if(abs(det)<1e-6)continue;
   const g=group(a[0],a[2],kind);
   emit(g,a);emit(g,det<0?b:c);emit(g,det<0?c:b);
   const q={x:a[0],z:a[2],ux,uz,vx,vz,inv:1/det,h:a[1],du:b[1]-a[1],dv:c[1]-a[1]};
   for(let ix=Math.floor(min(a[0],b[0],c[0])/8);ix<=Math.floor(max(a[0],b[0],c[0])/8);ix++)
   for(let iz=Math.floor(min(a[2],b[2],c[2])/8);iz<=Math.floor(max(a[2],b[2],c[2])/8);iz++){
    const k=ix*10000+iz;
    if(!sidewalkCells.has(k))sidewalkCells.set(k,[]);
    sidewalkCells.get(k).push(q)
   }
  }
  for(let i=0;i<rim.length;i+=3){
   const a=vertices[rim[i]],b=vertices[rim[i+1]],curb=rim[i+2],g=group(a[0],a[2],2);
   const ax=b[0]-a[0],az=b[2]-a[2],l=hypot(ax,az);
   if(l<.01)continue;
   let alpha=curb?.9:.59;
   for(const [p,v,u] of [[a,0,0],[a,1,0],[b,1,l],[a,0,0],[b,1,l],[b,0,l]]){
    emit(g,[p[0],p[1]-(v?0:.28),p[2]],alpha*(v?1:.35),u,v)
   }
   if(!curb)continue;
   const inset=(p,s)=>[p[0]+s*az/l,p[1]+.005,p[2]-s*ax/l];
   const r=.065,scale=.85+.13*abs(sin(a[0]*4.6+a[2]));
   for(let [p,s,u] of [[a,r,0],[b,r,l],[b,-r,l],[a,r,0],[b,-r,l],[a,-r,0]])emit(g,inset(p,s),scale,u,(1+s/r)*.5)
  }
 }
 function pavingTexture(type){
  const map=canvas(384),c=map.getContext('2d');
  c.fillStyle=['#878683','#797369','#b8b2a4','#897e70','#cdcac1'][type];c.fillRect(0,0,384,384);
  let s=34829;const random=()=>((s=s*16807%2147483647)/2147483647);
  if(type===0){
   // Granulats fins et irréguliers sur le trottoir en enrobé gris.
   for(let i=0;i<8400;i++){
    const r=.46+random()**3*1.84,x=random()*384,y=random()*384;
    c.fillStyle=random()>.46?'#524f4b54':'#d9d4c654';
    c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r*.8);c.lineTo(x+r,y-.2);c.lineTo(x+.33*r,y+r*.7);c.fill()
   }
  }
  if(type===1){
   for(let y=0;y<12;y++)for(let x=-1;x<6;x++){
    c.fillStyle=['#bab3a4','#aca694','#b4aea1','#b9afa1'][Math.floor(random()*4)];
    c.fillRect(x*64+(y%2)*32,y*32,62.8,30.8)
   }
  }
  for(let i=0;i<22000;i++){
   c.fillStyle=random()>.5?'#352d2326':'#f9faf42d';
   c.fillRect(384*random(),384*random(),.45+random()*2,.5+random()*1.3)
  }
  if(type===3){
   // Pavés plus petits et plus chauds sur la terrasse, joints décalés.
   c.fillStyle='#897e70';c.fillRect(0,0,384,384);
   for(let j=0;j<24;j++)for(let k=-1;k<16;k++){
    const x=k*24+(j%2)*12,y=j*16;
    c.fillStyle='hsl('+(25+random()*11)+',14%,'+(59+14*random())+'%)';
    c.beginPath();c.roundRect(x+.42,y+.48,23,15,1.35);c.fill();
    c.fillStyle='#f6efdb61';c.fillRect(x+1,y+1,21,.81)
   }
   for(let j=0;j<12700;j++){
    c.fillStyle=random()>.5?'#ffffed29':'#3b312e2b';c.fillRect(random()*384,random()*384,1.18,.92)
   }
  }
  if(type===2){
   // Chanfrein clair de la pierre et petits impacts le long du caniveau.
   for(let i=0;i<2900;i++){
    c.fillStyle=random()<.52?'#60534161':'#fffcec80';
    c.fillRect(random()*384,random()*384,.5+random()*2.7,.8+random()*2)
   }
   c.fillStyle='#796f64';c.fillRect(0,0,4,384);
   c.fillStyle='#fffdf673';c.fillRect(0,0,384,18);c.fillRect(0,365,384,19);
   c.fillStyle='#fff8e633';c.fillRect(5,0,3,384)
  }
  if(type===4)for(let i=0;i<384;i+=2){
   c.fillStyle='rgba(86,83,79,'+(.025+random()*.075)+')';
   c.fillRect(0,i,384,.9)
  }
  const tex=new T.CanvasTexture(map);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6;
  return new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide})
 }
 const materials=[0,1,2,3,4].map(pavingTexture);
 for(let g of groups.values()){
  let m=displayBlock(buffer(g),materials[g.type]);m.name=['Trottoir en enrobé','Pavés de trottoir','Bordure de pierre','Pavage de terrasse','Béton clair de l’allée'][g.type];
  m.userData.noShadow=true;m.receiveShadow=true
 }
 trottoirs.mesh.length=0
}
