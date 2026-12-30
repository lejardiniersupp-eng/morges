// Clôtures, murets et murs de soutènement relevés dans le nuage laser swisstopo 2025 (usine/limites_rue.py).
// Tracé, hauteur et teinte sont mesurés ; le dessin du grillage et des lattes est générique.
{
 const grille=[],lots=new Map(),lot=(x,z)=>{const k=Math.floor(x/96)+'/'+Math.floor(z/96);if(!lots.has(k))lots.set(k,{p:[],uv:[],c:[]});return lots.get(k)};
 const mailles=new Map(),maille=(x,z)=>{const k=Math.floor(x/96)+'/'+Math.floor(z/96);if(!mailles.has(k))mailles.set(k,{p:[],uv:[]});return mailles.get(k)};
 const alea=(x,z)=>{const s=sin(x*7.13+z*3.71)*9173.31;return s-Math.floor(s)};
 const hex=rgb=>{const l=.3*rgb[0]+.59*rgb[1]+.11*rgb[2],f=clamp(l,96,190)/max(12,l);return '#'+rgb.map(v=>Math.round(min(235,(l+(v-l)*.8)*f)).toString(16).padStart(2,'0')).join('')};
 for(const [h,plein,rgb,p] of mesures.clotures||[]){
  const [x0,z0,x1,z1]=[p[0],p[1],p.at(-2),p.at(-1)],l=hypot(x1-x0,z1-z0),g=alea(x0,z0),col=hex(rgb);
  // Un dessus net et régulier est un muret ou un panneau ; des points étagés, un grillage ou des barreaux.
  const genre=plein>.62?(h<1.35?'muret':'panneau'):h<1.12?'lisse':plein>.42&&g<.45?'lattes':'grillage';
  const n=max(1,Math.round(l/2.5)),at=(t,y,o=0)=>{const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;return [x-(z1-z0)/l*o,groundY(x,z)+y,z+(x1-x0)/l*o]};
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,A=at(a,0),B=at(b,0);addVerge([A[0],A[1],A[2]],[B[0],B[1],B[2]],.09,h);
   if(genre==='muret'){beam(at(a,h/2-.15),at(b,h/2-.15),.26,h+.3,col);beam(at(a,h+.03),at(b,h+.03),.34,.07,'#c9c5ba')}
   else if(genre==='panneau')beam(at(a,h/2-.1),at(b,h/2-.1),.1,h+.2,col);
   else if(genre==='lisse'){pole(at(a,-.1),h+.1,.07,'#6d7577');beam(at(a,h-.05),at(b,h-.05),.06,.06,'#7d8587');beam(at(a,h*.5),at(b,h*.5),.05,.05,'#7d8587')}
   else if(genre==='lattes'){pole(at(a,-.1),h+.1,.09,'#6f5a42');for(const y of [.28,.82])beam(at(a,h*y,.04),at(b,h*y,.04),.05,.08,'#7a6349');const k=Math.round(l/n/.16);for(let j=0;j<k;j++)beam(at(a+(b-a)*(j+.2)/k,h*.52),at(a+(b-a)*(j+.8)/k,h*.52),.025,h*.92,j%3?'#8b7355':'#7f684c')}
   else{
    pole(at(a,-.1),h+.12,.055,'#49544e');beam(at(a,h),at(b,h),.03,.03,'#49544e');
    const m=maille(A[0],A[2]),q=[at(a,.03),at(b,.03),at(b,h),at(a,h)],w=l/n;for(const [j,u,v] of [[0,0,0],[1,w,0],[2,w,h],[0,0,0],[2,w,h],[3,0,h]]){m.p.push(...q[j]);m.uv.push(u/.5,v/.5)}
   }
  }
  if(genre!=='muret'&&genre!=='panneau')pole(at(1,-.1),h+.1,.06,genre==='lattes'?'#6f5a42':'#49544e')
 }
 {
  const t=canvas(128),c=t.getContext('2d');c.strokeStyle='#4d5a52';c.lineWidth=2.4;c.beginPath();for(let i=0;i<=128;i+=16){c.moveTo(i,0);c.lineTo(i,128)}for(let i=0;i<=128;i+=42.67){c.moveTo(0,i);c.lineTo(128,i)}c.stroke();
  const map=new T.CanvasTexture(t);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;const mat=new T.MeshLambertMaterial({map,transparent:true,alphaTest:.12,side:T.DoubleSide,depthWrite:false});
  for(const g of mailles.values()){const m=displayBlock(buffer(g),mat);m.name='Grillages relevés';m.userData.noShadow=true}
 }
 // Murs de soutènement : du pied au terrain du haut, en altitude réelle.
 const pierre=(rgb,k)=>{const l=.3*rgb[0]+.59*rgb[1]+.11*rgb[2],f=clamp(l,118,186)/max(12,l);return new T.Color(...rgb.map(v=>min(1,(l+(v-l)*.55)*f*k/255))).convertSRGBToLinear().toArray()};
 for(const [rgb,p] of mesures.soutiens||[]){
  const pied=pierre(rgb,.74),haut=pierre(rgb,1.05),dalle=pierre(rgb,1.22);let s=0;
  for(let i=4;i<p.length;i+=4){
   const [ax,az,al,ah,bx,bz,bl,bh]=p.slice(i-4,i+4),l=hypot(bx-ax,bz-az);if(l<.05)continue;const nx=-(bz-az)/l*.17,nz=(bx-ax)/l*.17,g=lot(ax,az),A=ah+.1,B=bh+.1,a0=min(al,groundY(ax,az))-.4,b0=min(bl,groundY(bx,bz))-.4;
   const quad=(q,u,ca,cb)=>{for(const j of [0,1,2,0,2,3]){g.p.push(...q[j]);g.uv.push(...u[j]);g.c.push(...(j<2?ca:cb))}},u0=s/2.4,u1=(s+l)/2.4;
   // Les deux pans partagent la même coupe au coude. Limiter la pointe
   // des angles aigus, sans rajouter de faces à chaque raccord.
   function joint(j){
    if(j<4||j+4>=p.length)return [nx,nz];
    const u=p[j]-p[j-4],v=p[j+1]-p[j-3],m=p[j+4]-p[j],n=p[j+5]-p[j+1],
     L=hypot(u,v),K=hypot(m,n);
    if(min(L,K)<.05)return [nx,nz];
    const q=.17/max(.55,1+(u*m+v*n)/(L*K));
    return [-q*(v/L+n/K),q*(u/L+m/K)]
   }
   const [ux,uz]=joint(i-4),[vx,vz]=joint(i);
   for(const o of [1,-1]){const q=[[ax+ux*o,a0,az+uz*o],[bx+vx*o,b0,bz+vz*o],[bx+vx*o,B,bz+vz*o],[ax+ux*o,A,az+uz*o]];quad(q,[[u0,a0/2.4],[u1,b0/2.4],[u1,B/2.4],[u0,A/2.4]],pied,haut)}
   quad([[ax+ux*1.15,A,az+uz*1.15],[bx+vx*1.15,B,bz+vz*1.15],[bx-vx*1.15,B,bz-vz*1.15],[ax-ux*1.15,A,az-uz*1.15]],[[u0,.1],[u1,.1],[u1,.25],[u0,.25]],dalle,dalle);
   if(i===4||i===p.length-4){
    const fermer=(x,z,h,H,u,v)=>quad([[x+u,h,z+v],[x-u,h,z-v],[x-u,H,z-v],[x+u,H,z+v]],
     [[0,h/2.4],[.14,h/2.4],[.14,H/2.4],[0,H/2.4]],pied,haut);
    if(i===4)fermer(ax,az,a0,A,ux,uz);
    if(i===p.length-4)fermer(bx,bz,b0,B,vx,vz)
   }
   addVerge([ax,min(al,groundY(ax,az))+.4,az],[bx,min(bl,groundY(bx,bz))+.4,bz],.17,max(.5,(ah-al+bh-bl)/2-.35));s+=l
  }
 }
 for(const g of lots.values()){const m=displayBlock(buffer(g),matiereMur);m.name='Murs relevés'}
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
