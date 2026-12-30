// Vignes et fruitiers palissés : rangs mesurés sur la photo 2026 (usine/vignes.py), posés autour du joueur.
let feuillageHaie=null,matiereMur=null;
const VIGNE={tuile:32,portee:135,rangs:new Map(),vives:new Map()};
for(const [x0,z0,x1,z1,haut] of mesures.vignes||[]){
 const l=hypot(x1-x0,z1-z0),n=Math.ceil(l/8);
 // Chaque rang est rangé dans les tuiles qu'il traverse.
 let t0=0,cle=null;
 const cote=t=>Math.floor((x0+(x1-x0)*t)/VIGNE.tuile)+':'+Math.floor((z0+(z1-z0)*t)/VIGNE.tuile);
 const range=(a,b,k)=>{if((b-a)*l<.6)return;if(!VIGNE.rangs.has(k))VIGNE.rangs.set(k,[]);VIGNE.rangs.get(k).push([x0+(x1-x0)*a,z0+(z1-z0)*a,x0+(x1-x0)*b,z0+(z1-z0)*b,haut])};
 for(let i=0;i<n*4;i++){const t=(i+.5)/(n*4),k=cote(t);if(cle===null)cle=k;if(k!==cle){range(t0,i/(n*4),cle);t0=i/(n*4);cle=k}}
 range(t0,1,cle);
 gardenIndexSeg(gardenLineGrid,{a:[x0,z0],b:[x1,z1],kind:'hedge',demi:haut?.32:.14},.7)
}
const vigneBois=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function vigneTuile(cle){
 const p=[],uv=[],c=[],bp=[],bc=[],alea=(x,z)=>{const s=sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};
 const face=(a,b,d,e,ua,ub,va,vb,ca,cb)=>{p.push(...a,...b,...d,...a,...d,...e);uv.push(ua,va,ub,va,ub,vb,ua,va,ub,vb,ua,vb);c.push(...ca,...ca,...cb,...ca,...cb,...cb)};
 const piquet=(x,z,y,h,r,col)=>{for(const [dx,dz] of [[r,0],[0,r]]){const a=[x-dx,y,z-dz],b=[x+dx,y,z+dz],d=[x+dx*.8,y+h,z+dz*.8],e=[x-dx*.8,y+h,z-dz*.8];bp.push(...a,...b,...d,...a,...d,...e);for(let i=0;i<6;i++)bc.push(...col)}};
 const vert=k=>[.36*k,.56*k,.17*k];
 for(const [x0,z0,x1,z1,haut] of VIGNE.rangs.get(cle)){
  const l=hypot(x1-x0,z1-z0),n=max(1,Math.round(l/2)),nx=-(z1-z0)/l,nz=(x1-x0)/l,bas=haut?.75:.62,sommet=haut?2.9:1.72,demi=haut?.42:.21;
  let avant=null;
  for(let i=0;i<=n;i++){
   const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,y=groundY(x,z),r=alea(x,z),q=alea(z,x);
   const w=demi*(.8+r*.5),s=sommet*(.92+q*.15),b=bas*(.9+r*.3),v=.82+q*.34;
   const ici={g:[[x+nx*w,y+b,z+nz*w],[x+nx*w*.7,y+s,z+nz*w*.7]],d:[[x-nx*w,y+b,z-nz*w],[x-nx*w*.7,y+s,z-nz*w*.7]],u:l*i/n/1.5,v};
   if(avant){
    const f=vert(.62*v),h=vert(1.12*v),k=(sommet-bas)/1.5;
    face(avant.g[0],ici.g[0],ici.g[1],avant.g[1],avant.u,ici.u,0,k,f,h);
    face(ici.d[0],avant.d[0],avant.d[1],ici.d[1],ici.u,avant.u,0,k,f,h);
    face(avant.g[1],ici.g[1],ici.d[1],avant.d[1],avant.u,ici.u,k,k+.3,h,h)
   }
   avant=ici;
   // Un cep tous les deux mètres dessinés, un piquet tous les six.
   if(i<n)piquet(x+(x1-x0)/n*.5,z+(z1-z0)/n*.5,y-.05,bas+.12,haut?.045:.03,[.13,.085,.055]);
   if(i%3===0||i===n)piquet(x,z,y-.05,sommet+.16,.035,[.36,.33,.29])
  }
 }
 if(!p.length)return [];
 const faire=(pos,col,mat,nom,tuv)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  if(tuv)g.setAttribute('uv',new T.Float32BufferAttribute(tuv,2));
  g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=nom;m.receiveShadow=true;scene.add(m);return m
 };
 return [faire(p,c,feuillageHaie,'Rangs de vigne',uv),faire(bp,bc,vigneBois,'Ceps et piquets')]
}
function vigneView(x,z,tout=false){
 const t=VIGNE.tuile,portee=eco?70:VIGNE.portee,n=Math.ceil(portee/t),cx=Math.floor(x/t),cz=Math.floor(z/t),dist=(i,j)=>hypot((i+.5)*t-x,(j+.5)*t-z);
 let manque=[];
 for(let i=cx-n;i<=cx+n;i++)for(let j=cz-n;j<=cz+n;j++){
  const k=i+':'+j,d=dist(i,j);if(d<portee&&VIGNE.rangs.has(k)&&!VIGNE.vives.has(k))manque.push([d,k])
 }
 // Une tuile par image au plus, la plus proche d'abord : pas d'à-coup.
 manque.sort((a,b)=>a[0]-b[0]);for(const [,k] of tout?manque:manque.slice(0,1))VIGNE.vives.set(k,vigneTuile(k));
 for(const [k,ms] of VIGNE.vives){
  const [i,j]=k.split(':').map(Number),d=dist(i,j);
  if(d>portee+t){for(const m of ms){scene.remove(m);m.geometry.dispose()}VIGNE.vives.delete(k);continue}
  if(ms[0])ms[0].castShadow=d<46;if(ms[1])ms[1].visible=d<72
 }
}
