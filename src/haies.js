// Haies, murs et massifs mesurés sur le relevé laser swisstopo 2025 et la photo aérienne 2026.
// Données : tiles/mesures.json (outil usine/integrer.py). Hauteur, largeur et teinte sont relevées,
// le feuillage et l'appareillage des murs sont des textures dessinées.
{
 // Les limites dessinées à la main (avec leur hauteur) priment : on n'ajoute pas une seconde haie au même endroit.
 // Au Moulin, le nuage de points englobait le fond de la toile
 // avec la haie d'angle. Conserver son retour extérieur et son accès sud.
 if(mesures.toileMoulin)for(const h of mesures.haies){
  if(h[3][0]===-315.7&&h[3][1]===-534.3){
   h[1]=.86;
   h[3]=[-312.22,-536.01,-311.57,-534.59,-310.55,-532.19,-310.62,-531.63,-311.93,-530.97,-313.69,-530.28]
  }
 }
 const manuelles=gardens.lines.filter(l=>l.height&&l.p.length>1);
 const doublee=p=>{
  let n=0,t=0;
  for(let i=2;i<p.length;i+=2)for(const f of [.1,.5,.9]){
   const x=p[i-2]+(p[i]-p[i-2])*f,z=p[i-1]+(p[i+1]-p[i-1])*f;t++;
   if(manuelles.some(l=>l.p.some((b,j)=>j&&gardenSegDist2(x,z,l.p[j-1],b)<2.6)))n++
  }
  return n>t/2
 };
 mesures.haies=mesures.haies.filter(h=>!doublee(h[3]));mesures.murs=mesures.murs.filter(h=>!doublee(h[3]));
 const tuile=96,lots=new Map();
 const lot=(x,z,genre)=>{
  const k=Math.floor(x/tuile)+'/'+Math.floor(z/tuile)+'/'+genre;
  if(!lots.has(k))lots.set(k,genre==='haie'?{genre,p:new Flot,uv:new Flot,c:new Flot,i:[]}:{genre,p:new Flot,uv:new Flot,c:new Flot});
  return lots.get(k)
 };
 const bruit=(x,z)=>{const s=sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};
 // Feuillage : les points sont partagés entre voisins, d'où un relief doux et cinq fois moins de mémoire.
 const point=(g,q,u,v,c)=>{g.p.push(...q);g.uv.push(u,v);g.c.push(...c);return g.p.length/3-1};
 const quad=(g,a,b,c,d,ua,ub,va,vb,ca,cb)=>{
  if(g.i){const n=point(g,a,ua,va,ca);point(g,b,ub,va,ca);point(g,c,ub,vb,cb);point(g,d,ua,vb,cb);g.i.push(n,n+1,n+2,n,n+2,n+3);return}
  g.p.push(...a,...b,...c,...a,...c,...d);
  g.uv.push(ua,va,ub,va,ub,vb,ua,va,ub,vb,ua,vb);
  g.c.push(...ca,...ca,...cb,...ca,...cb,...cb)
 };
 // La photo donne la teinte ; la clarté est ramenée dans une plage de plein jour (elle varie avec l'ombre portée).
 const teinte=(rgb,k,vise)=>{
  const lum=.3*rgb[0]+.59*rgb[1]+.11*rgb[2],f=vise?clamp(lum,vise[0],vise[1])/max(12,lum):1;
  // Une photo d'avril tire vers le brun : on verdit légèrement le feuillage.
  const v3=vise===feuille?[rgb[0]*.9,rgb[1]*1.07,rgb[2]*.84]:rgb;
  return new T.Color(...v3.map(v=>min(1,(lum+(v-lum)*(vise===feuille?1.15:.9))*f/255))).convertSRGBToLinear().multiplyScalar(k).toArray()
 };
 const feuille=[104,142],pierre=[120,205];
 // Points tous les 1,3 m environ, avec la normale du tracé (en onglet aux angles).
 function pas(p,ecart){
  const q=[];
  for(let i=2;i<p.length;i+=2){
   const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b,l=hypot(dx,dz),n=max(1,Math.round(l/ecart));
   for(let j=0;j<n;j++)q.push([a+dx*j/n,b+dz*j/n])
  }
  q.push([p.at(-2),p.at(-1)]);let s=0;
  return q.map(([x,z],i)=>{
   const a=q[max(0,i-1)],b=q[min(q.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1;
   if(i)s+=hypot(x-q[i-1][0],z-q[i-1][1]);
   return {x,z,nx:-dz/l,nz:dx/l,s}
  })
 }
 // Profil bombé d'une haie taillée : (décalage, hauteur) relatifs, puis assombrissement au pied.
 const profil=[[-.5,-.06,.36],[-.53,.42,.72],[-.46,.86,1],[-.24,1,1.14],[.24,1,1.14],[.46,.86,1],[.53,.42,.72],[.5,-.06,.36]];
 for(const [h,w,rgb,p] of mesures.haies){
  const pts=pas(p,LEGER?2.6:1.3),coul=profil.map(q=>teinte(rgb,q[2]*1.75,feuille));
  const anneau=pts.map(q=>{
   const base=groundY(q.x,q.z);
   return profil.map(([o,y],i)=>{
    const r=bruit(q.x+i*3.1,q.z-i*1.7)-.5,d=o*w+(i&&i<7?r*.2:0);
    const x=q.x+q.nx*d,z=q.z+q.nz*d;
    return [x,y<0?groundY(x,z)+y:base+y*h+(y>.8?r*.17:0),z]
   })
  });
  const tour=[0];for(let j=1;j<profil.length;j++)tour.push(tour[j-1]+hypot((profil[j][0]-profil[j-1][0])*w,(profil[j][1]-profil[j-1][1])*h)/1.7);
  const rangee=(g,i)=>{const n=g.p.length/3;for(let j=0;j<profil.length;j++)point(g,anneau[i][j],pts[i].s/1.7,tour[j],coul[j]);return n};
  for(let i=1,g=null,a=0;i<pts.length;i++){
   const k=lot(pts[i].x,pts[i].z,'haie');if(k!==g){g=k;a=rangee(g,i-1)}
   const b=rangee(g,i);for(let j=1;j<profil.length;j++)g.i.push(a+j-1,b+j-1,b+j,a+j-1,b+j,a+j);a=b
  }
  // Les deux bouts sont fermés.
  for(const [q,sens] of [[anneau[0],1],[anneau.at(-1),-1]]){
   const g=lot(q[0][0],q[0][2],'haie');
   for(let j=0;j<3;j++){
    const e=[q[j],q[7-j],q[6-j],q[j+1]],f=sens>0?e:[e[1],e[0],e[3],e[2]];
    quad(g,f[0],f[1],f[2],f[3],0,w/1.7,profil[j][1]*h/1.7,profil[j+1][1]*h/1.7,coul[j],coul[j+1])
   }
  }
 }
 for(const [h,w,rgb,p] of mesures.murs){
  const pts=pas(p,2),clair=teinte(rgb,1.2,pierre),pied=teinte(rgb,.78,pierre),dalle=teinte(rgb,1.35,pierre),l=w/2;
  const at=(q,o,y)=>{const x=q.x+q.nx*o,z=q.z+q.nz*o;return [x,groundY(q.x,q.z)+y,z]};
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],g=lot(b.x,b.z,'mur'),u0=a.s/2.4,u1=b.s/2.4,c=l+.045;
   quad(g,at(b,-l,-.5),at(a,-l,-.5),at(a,-l,h-.07),at(b,-l,h-.07),u1,u0,0,h/2.4,pied,clair);
   quad(g,at(a,l,-.5),at(b,l,-.5),at(b,l,h-.07),at(a,l,h-.07),u0,u1,0,h/2.4,pied,clair);
   quad(g,at(b,-c,h-.07),at(a,-c,h-.07),at(a,-c,h),at(b,-c,h),u1,u0,.9,.93,dalle,dalle);
   quad(g,at(a,c,h-.07),at(b,c,h-.07),at(b,c,h),at(a,c,h),u0,u1,.9,.93,dalle,dalle);
   quad(g,at(a,c,h),at(b,c,h),at(b,-c,h),at(a,-c,h),u0,u1,.1,.25,dalle,dalle)
  }
  for(const [q,s] of [[pts[0],1],[pts.at(-1),-1]])
   quad(lot(q.x,q.z,'mur'),at(q,-l*s,-.5),at(q,l*s,-.5),at(q,l*s,h),at(q,-l*s,h),0,w/2.4,0,h/2.4,pied,clair)
 }
 // Buissons isolés : demi-sphères bosselées, même feuillage.
 for(const [x,z,r,h,rgb] of mesures.massifs){
  const g=lot(x,z,'haie'),y=groundY(x,z),n=LEGER?6:r>1.4?9:7,m=LEGER||h<=1.9*r?3:4;
  const pt=(i,j)=>{
   // Port plein et arrondi : le pied à peine rentré, le ventre large, jamais un cône.
   const a=(i%n)*tau/n,e=j/m*pi*.5,k=.84+.3*bruit(x+(i%n)*1.3,z+j*2.7),R=r*(j===m?.12:Math.pow(cos(e*.97),.45)*(j?1:.86))*k;
   return [x+cos(a)*R,y-.05+h*sin(e)*(j===m?1:k),z+sin(a)*R]
  };
  const c=[.42,.8,1.02,1.12,1.2].map(k=>teinte(rgb,k*1.75,feuille));
  const o=g.p.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)point(g,pt(i,j),i*tau*r/n/1.7,j*h/m/1.7,c[j]);
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=o+j*(n+1)+i;g.i.push(q+1,q,q+n+1,q+1,q+n+1,q+n+2)}
 }
 function feuillage(){
  const t=canvas(512),c=t.getContext('2d');let s=9127;const al=()=>((s=s*16807%2147483647)/2147483647);
  c.fillStyle='#5c5c5c';c.fillRect(0,0,512,512);
  for(let i=0;i<9500;i++){
   const x=al()*512,y=al()*512,prof=i/9500,l=Math.round(70+prof*120+al()*62),r=3.2+al()*4.6,a=al()*pi;
   c.fillStyle=`rgb(${l},${l},${Math.round(l*.93)})`;
   for(const ox of x<12?[0,512]:x>500?[0,-512]:[0])for(const oy of y<12?[0,512]:y>500?[0,-512]:[0]){
    c.beginPath();c.ellipse(x+ox,y+oy,r,r*.46,a,0,tau);c.fill()
   }
  }
  return t
 }
 function enduit(){
  const t=canvas(512),c=t.getContext('2d');let s=4519;const al=()=>((s=s*16807%2147483647)/2147483647);
  c.fillStyle='#cfcfcb';c.fillRect(0,0,512,512);
  for(let i=0;i<150;i++){c.fillStyle=al()>.5?'rgba(255,255,250,.08)':'rgba(70,66,58,.055)';c.beginPath();c.ellipse(al()*512,al()*512,10+al()*60,8+al()*34,al()*3,0,tau);c.fill()}
  for(let i=0;i<16000;i++){c.fillStyle=al()>.5?'#ffffff26':'#2b27201f';c.fillRect(al()*512,al()*512,1+al()*1.6,1+al()*1.6)}
  c.fillStyle='rgba(60,56,49,.2)';for(let x=0;x<512;x+=256)c.fillRect(x,0,2,512);
  for(let i=0;i<26;i++){const x=al()*512,g=c.createLinearGradient(0,0,0,120+al()*170);g.addColorStop(0,'rgba(58,55,48,.17)');g.addColorStop(1,'rgba(58,55,48,0)');c.fillStyle=g;c.fillRect(x,0,3+al()*10,300)}
  return t
 }
 const mat=image=>{
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
 };
 const matieres={haie:mat(feuillage()),mur:mat(enduit())};feuillageHaie=matieres.haie;matiereMur=matieres.mur;
 for(const g of lots.values()){const m=displayBlock(buffer(g),matieres[g.genre]);m.name=g.genre==='haie'?'Haies relevées':'Murs relevés'}
 // La collision a la largeur dessinée, ni plus ni moins.
 for(const [liste,kind] of [[mesures.haies,'hedge'],[mesures.murs,'wall']])for(const [h,w,,p] of liste)
  for(let i=2;i<p.length;i+=2)gardenIndexSeg(gardenLineGrid,{a:[p[i-2],p[i-1]],b:[p[i],p[i+1]],kind,demi:w/2-.04},.7+w/2);
}
