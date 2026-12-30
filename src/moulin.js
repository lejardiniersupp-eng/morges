// True OSM paths, bridge decks and stairs; all vertices are baked in game space.
const moulinBatches=new Map(),moulinRails=[];
function moulinBatch(x,z){const k=Math.floor(x/120)+':'+Math.floor(z/120);if(!moulinBatches.has(k))moulinBatches.set(k,{p:[],c:[]});return moulinBatches.get(k)}
function moulinTri(g,a,b,c,color){const col=new T.Color(color).toArray();for(const p of [a,b,c]){g.p.push(...p);g.c.push(...col)}}
function moulinQuad(g,a,b,c,d,color){moulinTri(g,a,b,c,color);moulinTri(g,a,c,d,color)}
function moulinBox(a,b,w,h,color,rise=0,base=null){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1,nx=-dz/len*w/2,nz=dx/len*w/2;
 const ya=(base?base[0]:groundY(a[0],a[1]))+rise,yb=(base?base[1]:groundY(b[0],b[1]))+rise;
 const q=[[a[0]+nx,ya,a[1]+nz],[a[0]-nx,ya,a[1]-nz],[a[0]-nx,ya+h,a[1]-nz],[a[0]+nx,ya+h,a[1]+nz],[b[0]+nx,yb,b[1]+nz],[b[0]-nx,yb,b[1]-nz],[b[0]-nx,yb+h,b[1]-nz],[b[0]+nx,yb+h,b[1]+nz]],g=moulinBatch((a[0]+b[0])/2,(a[1]+b[1])/2);
 for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])moulinQuad(g,q[f[0]],q[f[1]],q[f[2]],q[f[3]],color)
}
function moulinAt(f,t){
 const p=f.p,y=f.y;let lens=[],total=0;for(let i=1;i<p.length;i++){let n=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);lens.push(n);total+=n}
 let target=Math.max(0,Math.min(1,t))*total,acc=0;
 for(let i=0;i<lens.length;i++){if(target<=acc+lens[i]||i===lens.length-1){let u=lens[i]?Math.max(0,Math.min(1,(target-acc)/lens[i])):0;return [p[i][0]+(p[i+1][0]-p[i][0])*u,y[i]+(y[i+1]-y[i])*u,p[i][1]+(p[i+1][1]-p[i][1])*u]}acc+=lens[i]}
 return [p[0][0],y[0],p[0][1]]
}
function moulinProject(f,x,z){
 let total=f.length||0,acc=0,best=null;
 for(let i=1;i<f.p.length;i++){const a=f.p[i-1],b=f.p[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l))):0,px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={d,t:(acc+t*l)/(total||1)};acc+=l}
 return best
}
function moulinRailPoint(f,t,side,up=0){
 const p=moulinAt(f,t),e=t>.985?moulinAt(f,t-.015):moulinAt(f,t+.015),sgn=t>.985?-1:1,dx=(e[0]-p[0])*sgn,dz=(e[2]-p[2])*sgn,l=Math.hypot(dx,dz)||1,w=(f.width||1.8)*.5;
 const x=p[0]-dz/l*side*w,z=p[2]+dx/l*side*w,y=p[1]+up;
 return [x,y,z]
}
function moulinProfileY(f,t,stairs=false){
 let y=moulinAt(f,t)[1];
 if(stairs){const n=Math.max(2,Math.ceil((f.length||1)/.72),Math.ceil(Math.abs(f.y[f.y.length-1]-f.y[0])/.16));const step=Math.min(n-1,Math.floor(Math.max(0,Math.min(.999999,t))*n));y=f.y[0]+(f.y[f.y.length-1]-f.y[0])*step/n}
 return y
}
function moulinBuild(){
 const decks=moulin.bridges||[],stairs=moulin.stairs||[];
 for(const f of decks){
  const count=Math.max(1,Math.ceil((f.length||1)/.36)),planks=5,width=f.width||1.8;
  for(let i=0;i<count;i++)for(let j=0;j<planks;j++){
   const t0=i/count,t1=(i+1)/count,s0=-width/2+width*j/planks,s1=-width/2+width*(j+1)/planks;
   const a=moulinAt(f,t0),b=moulinAt(f,t1),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len;
   const at=(q,s)=>[q[0]+nx*s*.994,q[1]+.045*Math.sin(Math.PI*(q===a?t0:t1)),q[2]+nz*s*.994];
   const g=moulinBatch((a[0]+b[0])/2,(a[2]+b[2])/2),tone=['#79664f','#8b765b','#806b52','#765d43','#897257'][(i*37+j*91)%5];
   moulinQuad(g,at(a,s0),at(b,s0),at(b,s1),at(a,s1),tone);
  }
  for(let side of [-1,1]){
   const postCount=Math.max(2,Math.ceil((f.length||1)/1.45));
   for(let i=0;i<=postCount;i++){
    const t=i/postCount,p=moulinRailPoint(f,t,side,0);
    moulinBox([p[0],p[2]],[p[0]+.01,p[2]],.095,1.02,'#50575a',0,[p[1],p[1]]);
    moulinRails.push([p[0],p[2]]);
   }
   for(const up of [.56,1.02])for(let i=1;i<=postCount;i++){
    const a=moulinRailPoint(f,(i-1)/postCount,side,up),b=moulinRailPoint(f,i/postCount,side,up),g=moulinBatch((a[0]+b[0])/2,(a[2]+b[2])/2),dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*.035,nz=dx/l*.035;
    moulinBox([a[0],a[2]],[b[0],b[2]],.065,.07,'#596164',up,[a[1]-up,b[1]-up]);
   }
  }
 }
 for(const f of stairs){
  const count=Math.max(2,Math.ceil((f.length||1)/.72),Math.ceil(Math.abs(f.y[f.y.length-1]-f.y[0])/.16)),width=f.width||1.65;
  for(let i=0;i<count;i++){
   const t0=i/count,t1=(i+1)/count,a=moulinAt(f,t0),b=moulinAt(f,t1),y0=f.y[0]+(f.y[f.y.length-1]-f.y[0])*t0,y1=f.y[0]+(f.y[f.y.length-1]-f.y[0])*t1;
   const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1,nx=-dz/len*width/2,nz=dx/len*width/2;
   const p0=[a[0]+nx,y0+.03,a[2]+nz],p1=[b[0]+nx,y0+.03,b[2]+nz],p2=[b[0]-nx,y0+.03,b[2]-nz],p3=[a[0]-nx,y0+.03,a[2]-nz],g=moulinBatch((a[0]+b[0])/2,(a[2]+b[2])/2);
   moulinBox([a[0],a[2]],[b[0],b[2]],width,f.wood?1.65:.67,f.wood?'#6f6556':'#756f61',f.wood?-1.63:-.65,[y0,y0]);
   moulinQuad(g,p0,p1,p2,p3,f.wood?'#87745a':i%2?'#8b877e':'#969188');
   moulinQuad(g,p1,p2,[p2[0],y1+.03,p2[2]],[p1[0],y1+.03,p1[2]],'#6c6a63');
  }
  // Low side rails make steep mapped steps readable and remain collidable.
  if(Math.abs(f.rise||0)>1.8)for(const side of [-1,1]){
  const a=moulinRailPoint(f,0,side,.72),b=moulinRailPoint(f,1,side,.72);moulinRails.push([a[0],a[2],b[0],b[2]]);
   moulinBox([a[0],a[2]],[b[0],b[2]],.07,.07,'#5b6162',0,[a[1],b[1]]);
   const posts=Math.ceil(f.length/1.9);
   for(let j=0;j<=posts;j++){
    const c=moulinRailPoint(f,j/posts,side,0);
    moulinBox([c[0],c[2]],[c[0]+.052,c[2]],.052,.91,'#535a5a',-.18,[c[1],c[1]])
   }
  }
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
 for(const [key,g] of moulinBatches){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geo.computeVertexNormals();const mesh=displayBlock(geo,mat);mesh.name='Passerelles et escaliers OSM '+key}
}
// Lower only the local terrain under the surveyed geometry so the DEM cannot hide treads.
for(const f of [...moulin.stairs,...moulin.bridges]){
 const [left,top,right,bottom]=bounds(f.p.flat()),stair=moulin.stairs.includes(f);
 for(let x=Math.floor(left/2)*2-4;x<=right+4;x+=2)for(let z=Math.floor(top/2)*2-4;z<=bottom+4;z+=2){
  const {t,d}=moulinProject(f,x,z);
  if(d>3.2)continue;
  const k=(x+2060)/2+(z+2280)/2*1961;
  let y=moulinAt(f,t)[1]-(stair?.17:.21);
  let bias=clamp((3.2-d)/1.43,0,1);
  altitudes[k]=Math.round(altitudes[k]*(1-bias)+bias*min(altitudes[k],100*y))
 }
}
moulinBuild();

function moulinSurface(x,z){
 for(const f of (moulin.stairs||[])){const q=moulinProject(f,x,z);if(q&&q.d<=(f.width||1.65)/2+.2)return moulinProfileY(f,q.t,true)}
 for(const f of (moulin.bridges||[])){const q=moulinProject(f,x,z);if(q&&q.d<=(f.width||1.8)/2+.2)return moulinProfileY(f,q.t,false)+.12*Math.sin(Math.PI*q.t)}
 return null
}
function moulinY(x,z){return moulinSurface(x,z)}
function moulinRoadCut(x,z,r=0){for(const f of (moulin.bridges||[])){const q=moulinProject(f,x,z);if(q&&q.d<=(f.width||1.8)/2+r)return true}return false}
function moulinBlocked(x,z,r=.25){
 for(let p of moulinRails){
  if(p.length===2&&(p[0]-x)**2+(p[1]-z)**2<(r+.072)**2)return true;
  if(p.length===4){const dx=p[2]-p[0],dz=p[3]-p[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/l)):0;if((x-p[0]-dx*t)**2+(z-p[1]-dz*t)**2<(r+.1)**2)return true}
 }
 for(const f of (moulin.bridges||[]))if(hypot(x-f.p[0][0],z-f.p[0][1])<f.length+3)for(const side of [-1,1])for(let i=1;i<=Math.ceil((f.length||1)/1.45);i++){
  const a=moulinRailPoint(f,(i-1)/Math.ceil((f.length||1)/1.45),side,.5),b=moulinRailPoint(f,i/Math.ceil((f.length||1)/1.45),side,.5),dx=b[0]-a[0],dz=b[2]-a[2],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/l)):0;
  if((x-a[0]-dx*t)**2+(z-a[2]-dz*t)**2<(r+.1)**2)return true
 }
 for(const f of (moulin.stairs||[]))if(Math.abs(f.rise||0)>1.8)for(const side of [-1,1]){
  const a=moulinRailPoint(f,0,side,.72),b=moulinRailPoint(f,1,side,.72),dx=b[0]-a[0],dz=b[2]-a[2],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/l)):0;
  if((x-a[0]-dx*t)**2+(z-a[2]-dz*t)**2<(r+.1)**2)return true
 }
 return false
}
