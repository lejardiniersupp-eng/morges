// Passerelle Gare–Pont-Neuf (OSM w23394747) et lit de la Morges.
const riviereBridge={a:[-206.95,-383.29],b:[-221.62,-366.65],width:3};

const riviereDX=riviereBridge.b[0]-riviereBridge.a[0],riviereDZ=riviereBridge.b[1]-riviereBridge.a[1];
const riviereLen=hypot(riviereDX,riviereDZ),riviereNX=-riviereDZ/riviereLen,riviereNZ=riviereDX/riviereLen;
const riviereEndA=groundY(...riviereBridge.a),riviereEndB=groundY(...riviereBridge.b);
const riviereRiverAxis=[[-255.9,-408.7],[-243.6,-404.2],[-231.7,-397.2],[-220.5,-386.5],[-213.5,-374.6],[-203.2,-349.2],[-201.6,-342.6],[-201.6,-335.2],[-204.9,-309.4]];
const riviereWaterY=2.94,riviereRiverHalf=3.45,riviereBankHalf=5.0;
function riviereBridgeAt(t,side=0,up=0){
 t=clamp(t,0,1);return [riviereBridge.a[0]+riviereDX*t+riviereNX*side,riviereBridgeY(t)+up,riviereBridge.a[1]+riviereDZ*t+riviereNZ*side]
}
// Courbe ajustée aux points intérieurs du modèle de surface 2025.
 // On garde les niveaux du jeu sur les berges pour éviter les marches.
function riviereBridgeY(t){
 t=clamp(t,0,1);
 return riviereEndA+(riviereEndB-riviereEndA)*t+2.48*t*(1-t)
}
function riviereRiverProject(x,z,path=riviereRiverAxis){
 let best={d:Infinity,s:0,index:0,u:0};
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(l2||1),0,1),px=a[0]+dx*u,pz=a[1]+dz*u,d=hypot(x-px,z-pz);
  if(d<best.d)best={d,s:0,index:i-1,u,px,pz,dx,dz}
 }
 return best
}
function riviereRiverWidthAt(i,count){const edge=min(i,count-1-i);return riviereRiverHalf*clamp(edge/18,0,1)}
function riviereRiverSample(path,i,side=0){
 const p=path[i],before=path[max(0,i-1)],after=path[min(path.length-1,i+1)],dx=after[0]-before[0],dz=after[1]-before[1],l=hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,w=riviereRiverWidthAt(i,path.length);
 return [p[0]+nx*side*w,p[1]+nz*side*w,nx,nz,w]
}
// Lower only the mapped channel. Smooth shoulders preserve the two paths near the bridge.
{
 const xs=riviereRiverAxis.map(p=>p[0]),zs=riviereRiverAxis.map(p=>p[1]),x0=min(...xs)-8,x1=max(...xs)+8,z0=min(...zs)-8,z1=max(...zs)+8;
 for(let x=Math.floor(x0/2)*2;x<=x1;x+=2)for(let z=Math.floor(z0/2)*2;z<=z1;z+=2){
  const q=riviereRiverProject(x,z),edge=riviereBankHalf-q.d,end=min(q.index+q.u,riviereRiverAxis.length-1-(q.index+q.u)),radial=clamp(edge/1.65,0,1),longitudinal=clamp(end/1.72,0,1),w=radial*radial*(3-2*radial)*longitudinal*longitudinal*(3-2*longitudinal);
  if(w>.002){const k=Math.round((x+2060)/2)+Math.round((z+2280)/2)*1961;if(k>=0&&k<altitudes.length)altitudes[k]=Math.round(altitudes[k]*(1-w)+100*(riviereWaterY-.48)*w)}
 }
}
// Éléments préfabriqués BFUP prévus par le préavis communal 17/6.25.
 // Teinte, largeur des joints et nombre de dalles estimés en attente d'une vue après travaux.
{
 const n=Math.ceil(riviereLen/.48),w=riviereBridge.width/2,positions=[],uvs=[],indices=[];
 const grit=canvas(512),ctx=grit.getContext('2d');
 const base=ctx.createLinearGradient(0,0,0,512);
 for(const [t,c] of [[0,'#999788'],[.09,'#b2b0a7'],[.54,'#c0bfb6'],[.91,'#b6b4aa'],[1,'#99978c']])base.addColorStop(t,c);
 ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
 // Grain irrégulier et fibres. Un seul transfert vers le canevas pour
 // éviter les moirés de la texture périodique et les 262 144 appels.
 const pixels=ctx.getImageData(0,0,512,512);
 let seed=97;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<pixels.data.length;i+=4){
  const diff=(rnd()+rnd()-1)*35;
  for(let j=0;j<3;j++)pixels.data[i+j]+=diff
 }
 ctx.putImageData(pixels,0,0);
 for(let i=0;i<2200;i++){
  ctx.fillStyle=rnd()<.5?'#69686054':'#ede9dd55';ctx.fillRect(512*rnd(),512*rnd(),.7+rnd()*1.5,.8+rnd()*2.1)
 }
 ctx.fillStyle='#52534f';ctx.fillRect(0,0,3.2,512);
 ctx.fillStyle='#e7e4d7';ctx.fillRect(3.2,0,1.6,512);
 for(const y of [14,496]){ctx.fillStyle='#7b777070';ctx.fillRect(0,y,512,2)}
 const concreteMap=new T.CanvasTexture(grit);concreteMap.colorSpace=T.SRGBColorSpace;concreteMap.wrapS=T.RepeatWrapping;concreteMap.anisotropy=8;
 for(let i=0;i<=n;i++)for(let j=0;j<=8;j++){const t=i/n,s=-w+2*w*j/8,p=riviereBridgeAt(t,s,.008);positions.push(...p);uvs.push(t*10,j/8)}
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){const a=i*9+j,b=a+9;indices.push(a,b,a+1,b,b+1,a+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();const deck=new T.Mesh(geo,new T.MeshStandardMaterial({map:concreteMap,color:0xb5b3ad,roughness:.94,side:T.DoubleSide}));deck.name='Passerelle Pont-Neuf · éléments de béton préfabriqué';deck.receiveShadow=true;scene.add(deck);
 for(let i=0;i<n;i++)beam(riviereBridgeAt(i/n,0,-.085),riviereBridgeAt((i+1)/n,0,-.085),riviereBridge.width,.17,'#55585a')
}
// Punched perforated metal infill, retained as real transparent holes in the texture.
const riviereMeshTexture=canvas(128,128),riviereMeshCtx=riviereMeshTexture.getContext('2d');
riviereMeshCtx.fillStyle='rgba(154,160,159,.72)';riviereMeshCtx.fillRect(0,0,128,128);riviereMeshCtx.globalCompositeOperation='destination-out';
for(let y=4;y<128;y+=8)for(let x=4;x<128;x+=8){riviereMeshCtx.beginPath();riviereMeshCtx.arc(x,y,1.65,0,tau);riviereMeshCtx.fill()}
riviereMeshCtx.globalCompositeOperation='source-over';const riviereMeshMap=new T.CanvasTexture(riviereMeshTexture);riviereMeshMap.colorSpace=T.SRGBColorSpace;riviereMeshMap.wrapS=riviereMeshMap.wrapT=T.RepeatWrapping;riviereMeshMap.repeat.set(1,1);
const riviereMeshMat=new T.MeshStandardMaterial({map:riviereMeshMap,color:0xb0b4b2,metalness:.24,roughness:.68,transparent:true,opacity:.74,alphaTest:.08,side:T.DoubleSide,depthWrite:false});
function riviereSideAt(t,side,up){
 const round=clamp(min(t,1-t)/.055,0,1),soft=round*round*(3-2*round),offset=side*(riviereBridge.width/2-.10)-side*.045*(1-soft),p=riviereBridgeAt(t,offset,up);return p
}
function riviereBrace(a,b,r=.027){beam(a,b,r*2,r*2,'#c3c8c8')}
function riviereBolt(p){pole(p,.061,.083,'#c8ccca')}
const riverPanels={p:[],uv:[]};
// Anthracite frames, a broad cap rail, a lower rail, posts and diagonal steel ties.
{
 const posts=12,half=riviereBridge.width/2;
 for(const side of [-1,1]){
  const railAt=(t,h)=>riviereSideAt(.015+.97*t,side,h);
  for(let i=0;i<=posts;i++){
   const t=i/posts,bottom=railAt(t,.055),top=railAt(t,1.20);pole(bottom,1.15,.105,'#343a3d');
   riviereBolt(railAt(t,.18));riviereBolt(railAt(t,1.04));
  }
  for(let i=0;i<posts;i++){
   const t0=i/posts,t1=(i+1)/posts,a=railAt(t0,.19),b=railAt(t1,.19),c=railAt(t0,1.07),d=railAt(t1,1.07);
   // Individual perforated panels sit inside each metal bay.
   for(let [p,u,v] of [[a,0,0],[b,2,0],[d,2,1],[a,0,0],[d,2,1],[c,0,1]]){
    riverPanels.p.push(...p);riverPanels.uv.push(u,v)
   }
   const a1=railAt(t0,.94),b0=railAt(t1,.22);
   riviereBrace(a1,b0,.033);
   beam(railAt(t0,.18),railAt(t1,.18),.095,.105,'#4a5052');
   beam(railAt(t0,1.08),railAt(t1,1.08),.17,.235,'#303639')
  }
  // The cap rail eases inward at both landings rather than ending in a square cut.
  for(const end of [0,1])for(let j=0;j<4;j++){
   const t0=j*pi/8,t1=(j+1)*pi/8;
   const curved=t=>riviereBridgeAt(end+(end?-1:1)*(.015-.014*sin(t)),side*1.36,.74+.34*cos(t));
   beam(curved(t0),curved(t1),.146,.124,'#303639')
  }
 }
}
// River meshes use the supplied mapped centreline and a 6.9 m shallow channel.
{
 const path=[riviereRiverAxis[0]];
 for(let j=1;j<riviereRiverAxis.length;j++){
  const [x,z]=riviereRiverAxis[j-1],[a,b]=riviereRiverAxis[j],count=Math.ceil(hypot(a-x,b-z)/.69);
  for(let i=1;i<=count;i++)path.push([x+(a-x)*i/count,z+(b-z)*i/count])
 }
 const n=path.length-1,waterP=[],bedP=[],colors=[],indices=[],bankP=[],bankC=[];
 const sample=(i,side,y)=>{const [x,z,nx,nz,w]=riviereRiverSample(path,i,side);return [x,y,z]};
 const addBankTri=(a,b,c,color)=>{const co=new T.Color(color).toArray();for(const p of [a,b,c]){bankP.push(...p);bankC.push(...co)}};
 for(let i=0;i<=n;i++){
  const p=path[i],prev=path[max(0,i-1)],next=path[min(n,i+1)],dx=next[0]-prev[0],dz=next[1]-prev[1],l=hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,cap=riviereRiverWidthAt(i,n+1);
  for(let j=0;j<=12;j++){
   const s=-1+2*j/12,off=s*riviereRiverHalf*clamp(cap/riviereRiverHalf,0,1),x=p[0]+nx*off,z=p[1]+nz*off,y=riviereWaterY+.018*Math.sin(i*.8+s*2.1);waterP.push(x,y,z);bedP.push(x,riviereWaterY-.31,z);const v=.86+.08*Math.sin(i*1.73+j*2.41);colors.push(.36*v,.34*v,.285*v)
  }
 }
 for(let i=0;i<n;i++)for(let j=0;j<12;j++){const a=i*13+j,b=a+13;indices.push(a,b,a+1,b,b+1,a+1)}
 const bedGeo=new T.BufferGeometry();bedGeo.setAttribute('position',new T.Float32BufferAttribute(bedP,3));bedGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));bedGeo.setIndex(indices);bedGeo.computeVertexNormals();const bed=new T.Mesh(bedGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));bed.name='Lit minéral de la Morges';scene.add(bed);
 const waterGeo=new T.BufferGeometry();waterGeo.setAttribute('position',new T.Float32BufferAttribute(waterP,3));waterGeo.setIndex(indices);waterGeo.computeVertexNormals();const riverMaterial=new T.ShaderMaterial({uniforms:{...surface.uniforms,mirror:{value:grain},reflections:{value:0}},vertexShader:surface.vertexShader,fragmentShader:surface.fragmentShader.replace('gl_FragColor=vec4(water,1.);','gl_FragColor=vec4(mix(water,vec3(.29,.335,.245),.64),.88);'),transparent:true,depthWrite:false,side:T.DoubleSide});const water=new T.Mesh(waterGeo,riverMaterial);water.name='Eau de la Morges sous la passerelle';scene.add(water);
 // Rock and grass shoulders follow the naturally curved bank without crossing the nearby footways.
 for(const side of [-1,1])for(let i=0;i<n;i++){
  const shore=(j,extra)=>{
   let [x,z,nx,nz]=riviereRiverSample(path,j,side);
   x+=side*extra*nx;z+=side*extra*nz;
   return [x,extra?max(groundY(x,z)+.031,riviereWaterY+.03):riviereWaterY+.015,z]
  };
  const innerA=shore(i,0),innerB=shore(i+1,0),outerA=shore(i,1.64),outerB=shore(i+1,1.64),col=['#756953','#726955','#746855','#716451'][i%4];
  if(i>34&&i<n-28&&i%2===0){
   const a=shore(i,.24),b=shore(i+1,.22);
   beam(a,b,.25+.08*sin(i*6.2),.105+.07*cos(i*2.34),['#9a8e75','#7e7764','#b2a892'][i%3])
  }
  addBankTri(innerA,innerB,outerB,col);addBankTri(innerA,outerB,outerA,col)
 }
 const bankGeo=new T.BufferGeometry();bankGeo.setAttribute('position',new T.Float32BufferAttribute(bankP,3));bankGeo.setAttribute('color',new T.Float32BufferAttribute(bankC,3));bankGeo.computeVertexNormals();const bank=new T.Mesh(bankGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}));bank.name='Rives minérales et végétalisées';scene.add(bank)
}
displayBlock(buffer(riverPanels),riviereMeshMat);
function riviereProject(x,z){
 const t=clamp(((x-riviereBridge.a[0])*riviereDX+(z-riviereBridge.a[1])*riviereDZ)/(riviereLen*riviereLen),0,1),px=riviereBridge.a[0]+riviereDX*t,pz=riviereBridge.a[1]+riviereDZ*t,s=(x-px)*riviereNX+(z-pz)*riviereNZ;
 return {t,d:hypot(x-px,z-pz),s,over:abs((x-px)*riviereDX+(z-pz)*riviereDZ)/riviereLen}
}
function riviereLevel(x,z,near=0){const q=riviereProject(x,z);return q.d<=riviereBridge.width/2+near?riviereBridgeY(q.t):null}
function riviereRoof(x,z,y){return 1e4}
function riviereHit(x,z,r,base,y){
 const q=riviereProject(x,z),feet=base+y,deck=riviereBridgeY(q.t);
 if(q.over<r+.08&&q.d<=riviereBridge.width/2+1.45){
  if(feet<deck-.55||feet>deck+1.43||q.d>riviereBridge.width/2+1.4)return false;
  // Round endcaps leave the turn towards path 971470605 clear.
  const inset=max(0,.32-min(q.t,1-q.t)*riviereLen);
  if(hypot(abs(q.s)-1.4,q.over+inset)<r+.075)return true;
  return false
 }
 const river=riviereRiverProject(x,z),endFade=clamp(min(river.index+river.u,riviereRiverAxis.length-1-(river.index+river.u)),0,1);
 if(river.d<riviereRiverHalf+r&&endFade>.05&&feet<riviereWaterY+1.42)return true;
 return null
}
// Flush the deck beams after the batch geometry has been added.
if(pieces.size)for(const [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
