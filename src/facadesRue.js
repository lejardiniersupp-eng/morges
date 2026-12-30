// Maisons de la Grand-Rue relevées une à une sur des photos de rue libres, redressées au mètre sur les murs swissBUILDINGS3D.
// Aucune image reprise : seules les cotes, les formes et les teintes sont notées (données : src/maisonsRue.js).
// Un côté de rue est une suite de murs mis bout à bout ; s = mètres depuis son début, de gauche à droite vu de la rue ; h = mètres au-dessus du pavé.
const COTES_RUE={
 lac:[4,5,6,7,8,9,0,1,2,3,12,13,14,15,16,10,11,51,52,53,54,55,56,57,47,48,49],
 mont:[58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34],
 place:[50,39,40,41,42,43,44,45,46,35,36,37,38],
 // Place de l'Hôtel-de-Ville : murs donnés par leurs deux bouts, de gauche à droite vu de la place (src/placeVille.js).
 hdv:[[95.4,-196.12,89.25,-202.62]],sud:[[102,-188.35,98.9,-191.6]],office:[[118.35,-172.7,101.9,-188.4]],officeS:[[106.1,-159.9,118.35,-172.7]],
 arc:[[98.78,-210.14,109,-201],[109,-201,116.4,-193.9],[116.4,-193.9,126.3,-183.88]],banqueS:[[126.3,-183.88,140.4,-198.6]]
};
const mursRue={},maisonsRue=[];
for(const c in COTES_RUE){
 let s=0;mursRue[c]=COTES_RUE[c].map(i=>{let [x,z,u,v,nx,nz]=Array.isArray(i)?i:shops.fronts[i];const w=hypot(u-x,v-z);let bx=(u-x)/w,bz=(v-z)/w;if(bx*nz-bz*nx<0){[x,z]=[u,v];bx=-bx;bz=-bz}
  s+=w;return {i,s0:s-w,s1:s,x,z,bx,bz,nx:-bz,nz:bx}})
}
// Point d'un côté de rue : abscisse, avancée vers la rue, hauteur absolue.
function pointRue(c,s,d,y){const M=mursRue[c];let m=M[0];for(const k of M)if(s>=k.s0-1e-6)m=k;const t=s-m.s0;return [m.x+m.bx*t+m.nx*d,y,m.z+m.bz*t+m.nz*d]}
const pointMur=(m,s,d,y)=>{const t=s-m.s0;return [m.x+m.bx*t+m.nx*d,y,m.z+m.bz*t+m.nz*d]};
// Un ancien front est remplacé quand les maisons relevées couvrent presque tout son mur.
const frontReleve=i=>{for(const c in mursRue)for(const m of mursRue[c])if(m.i===i){let l=0;for(const q of maisonsRue)if(q.c===c)l+=max(0,min(q.b,m.s1)-max(q.a,m.s0));return l>(m.s1-m.s0)*.8}return false};
// Recul d'un point devant le mur de la rue le plus proche ; sans mur en face, rien ne gêne.
const reculMurRue=(x,z)=>{let r=99;for(const c in mursRue)for(const m of mursRue[c]){const t=(x-m.x)*m.bx+(z-m.z)*m.bz,d=(x-m.x)*m.nx+(z-m.z)*m.nz;if(t>-.2&&t<m.s1-m.s0+.2&&d>-3&&d<r)r=d}return r};
// Un commerce est repris par la maison relevée devant laquelle il se trouve.
const maisonDevant=(x,z,nx,nz)=>{for(const c in mursRue)for(const m of mursRue[c]){const t=(x-m.x)*m.bx+(z-m.z)*m.bz,d=(x-m.x)*m.nx+(z-m.z)*m.nz;if(t>-.2&&t<m.s1-m.s0+.2&&abs(d)<1.2&&nx*m.nx+nz*m.nz>.7){const s=m.s0+t;return maisonsRue.find(q=>q.c===c&&q.rez&&s>=q.a-.2&&s<=q.b+.2)?[c,s]:null}}return null};

// Pièces du rez, dans le vocabulaire de vraies.js. t part du bord gauche de la maison.
const RZ={
 V:(a,b,h0,h1,cadre='#3a4043',nb=1,rg=1,o={})=>['fenetre',a,b,h0,h1,o.f||0,o.l||0,cadre,o.e||'',o.k||'',nb,rg,o.s||'salle',''],
 P:(a,b,h0,h1,cadre='#3a4043',nb=1,o={})=>['porte',a,b,h0,h1,o.f||0,o.l||0,cadre,o.e||'',o.k||'',nb,1,o.s||'vitree',''],
 S:(a,b,bas,haut,av,col,o={})=>['store',a,b,bas,haut,0,av,col,o.r||'',o.c||'',o.p||1,o.lam??20,o.s||'droit',o.t||''],
 E:(a,b,h0,h1,fond,encre,txt='',s='bandeau',o={})=>['enseigne',a,b,h0,h1,0,o.d||0,fond,encre,o.f||'',o.p||1,o.sp||0,s,txt],
 D:(t,h0,h1,l,fond,encre,txt='',s='',o={})=>['drapeau',t,0,h0,h1,0,l,fond,encre,'',1,0,s,txt],
 B:(a,b,h0,h1,d0,d1,c)=>['boite',a,b,h0,h1,d0,d1,c,'','',0,0,'simple',''],
 M:(a,b,h0,h1,c,j='',s='uni')=>['mur',a,b,h0,h1,0,0,c,j,'',0,0,s,''],
 C:(a,b,h0,h1,d,c)=>['corniche',a,b,h0,h1,0,d,c,'','',0,0,'',''],
 L:(a,b,h0,h1,d,c,c2='')=>['pilier',a,b,h0,h1,0,d,c,c2,'',0,0,'carre',''],
 J:(a,b,h0,h1,d0,d1,c,f='',l='')=>['jardiniere',a,b,h0,h1,d0,d1,c,f,l,0,0,'',''],
 T:(t,d,c1='#3b3f41',c2='#3b3f41',nb=2,style='',siege='metal')=>['table',t,0,0,0,d,0,c1,c2,'',nb,0,style,siege],
 O:(t,d,c='#efe9dc',l=2.8,s='carre')=>['parasol',t,0,0,2.6,d,l,c,'','',0,0,s,''],
 A:(t,d,h=1,c='#6b4a2f')=>['chevalet',t,0,0,h,d,0,c,'#23282a','',0,0,'',''],
 K:(t,d,h=1.2,c='#6b6f6e',s='boule')=>['pot',t,0,0,h,d,0,c,'#48683c','',0,0,s,'']
};

// Volumes officiels proches de la rue, gardés le temps de caler les façades dessus.
const volumesRue=models.filter(m=>{for(let i=0;i<m[0].length;i+=3)if(m[0][i]>0&&m[0][i]<270&&m[0][i+1]>-460&&m[0][i+1]< -120)return true;return false});
// Avancée du mur officiel devant l'alignement noté, à une abscisse et une hauteur : premier mur rencontré depuis la rue.
function avanceeMur(k,s,y){
 const [x,,z]=pointMur(k,s,3,0),[u,,v]=pointMur(k,s,2,0),dx=u-x,dz=v-z;let best=null; // un pas = 1 m vers la maison
 for(const [C,t,mur] of volumesRue)for(let i=0;i<mur;i+=3){
  const a=t[i]*3,b=t[i+1]*3,d=t[i+2]*3,ax=C[a]-x,az=C[a+1]-z;if(ax*ax+az*az>2500)continue;
  const e1=[C[b]-C[a],C[b+2]-C[a+2],C[b+1]-C[a+1]],e2=[C[d]-C[a],C[d+2]-C[a+2],C[d+1]-C[a+1]],h=[-dz*e2[1],dz*e2[0]-dx*e2[2],dx*e2[1]],q=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(abs(q)<1e-7)continue;
  const S=[-ax,y+372-C[a+2],-az],f=1/q,m=f*(S[0]*h[0]+S[1]*h[1]+S[2]*h[2]);if(m<0||m>1)continue;
  const k=[S[1]*e1[2]-S[2]*e1[1],S[2]*e1[0]-S[0]*e1[2],S[0]*e1[1]-S[1]*e1[0]],n=f*(dx*k[0]+dz*k[2]);if(n<0||m+n>1)continue;
  const l=f*(e2[0]*k[0]+e2[1]*k[1]+e2[2]*k[2]);if(l>.8&&l<4.8&&(best===null||l<best))best=l
 }
 return best===null?null:3-best
}
// Repère d'une maison : une droite calée sur son mur officiel, jamais derrière lui.
function reperer(q){
 const w=q.b-q.a,k0=mursRue[q.c].find(k=>(q.a+q.b)/2<=k.s1)||mursRue[q.c].at(-1),m=pointMur(k0,(q.a+q.b)/2,1,0),y=groundY(m[0],m[2]),D=[];
 for(let i=0;i<=16;i++){const t=.2+(w-.4)*i/16,L=[3.2,5.5,7.5].map(h=>avanceeMur(k0,q.a+t,y+h)).filter(v=>v!==null);if(L.length){const p=pointMur(k0,q.a+t,max(...L),0);D.push([t,p[0],p[2]])}}
 const A=pointMur(k0,q.a,0,0),B=pointMur(k0,q.b,0,0);let ux=B[0]-A[0],uz=B[2]-A[2],l=hypot(ux,uz);ux/=l;uz/=l;let nx=-uz,nz=ux,o0=0,o1=0;
 if(nx*(m[0]-A[0])+nz*(m[2]-A[2])<0){nx=-nx;nz=-nz}
 if(D.length>3){ // droite des moindres carrés, puis poussée devant le point le plus avancé
  const E=D.map(([t,x,z])=>[t,(x-A[0])*nx+(z-A[2])*nz]),n=E.length,mt=E.reduce((s,e)=>s+e[0],0)/n,md=E.reduce((s,e)=>s+e[1],0)/n,k=clamp(E.reduce((s,e)=>s+(e[0]-mt)*(e[1]-md),0)/E.reduce((s,e)=>s+(e[0]-mt)**2,1e-6),-.32,.32),r=max(...E.map(e=>e[1]-md-k*(e[0]-mt)));
  o0=md-k*mt+min(r,.7);o1=o0+k*w;q.sonde=E.map(e=>e[1].toFixed(2)).join(' ')}
 const P=[A[0]+nx*o0,A[2]+nz*o0],Q=[B[0]+nx*o1,B[2]+nz*o1];ux=(Q[0]-P[0])/w;uz=(Q[1]-P[1])/w;l=hypot(ux,uz);nx=-uz/l;nz=ux/l;if(nx*(m[0]-P[0])+nz*(m[2]-P[1])<0){nx=-nx;nz=-nz}
 return {x:P[0],z:P[1],ux,uz,nx,nz}
}
// Inscrit une maison : toutes les abscisses sont données le long du côté de rue, puis ramenées au bord gauche de la maison ou du commerce.
// Sur ce tronçon, les murs mitoyens officiels sont à 1,5 m des photos : les abscisses suivent le relevé officiel.
const CORRIGE={mont:[[212,212],[226.8,225.05],[231.9,230.35],[241.9,241.9]]};
function rue(c,a,b,q){
 const K=CORRIGE[c],juste=s=>{if(K)for(let i=1;i<K.length;i++)if(s>K[i-1][0]&&s<=K[i][0])return K[i-1][1]+(s-K[i-1][0])*(K[i][1]-K[i-1][1])/(K[i][0]-K[i-1][0]);return s};
 const M=mursRue[c];b=min(b,M[M.length-1].s1);const a0=juste(a),x=t=>juste(t)-a0,P=(p,s)=>{const r=[...p];r[1]=juste(r[1])-juste(s);if(!['drapeau','table','parasol','pot','chevalet','statue'].includes(r[0]))r[2]=juste(r[2])-juste(s);return r};
 const dy=q.dy||0,r0=(q.r0??3)+dy,Y=y=>y+dy;
 maisonsRue.push({...q,c,a:a0,b:juste(b),h:q.h+dy,r0,cor:q.cor?.map(([y,...r])=>[Y(y),...r]),et:(q.et||[]).map(([y,z,L,...r])=>[Y(y),Y(z),L.map(t=>Array.isArray(t)?[x(t[0]),...t.slice(1)]:x(t)),...r]),
  ch:q.ch?.map(x),gout:q.gout?.map(x),bl:q.bl?.map(([s,t,h0,h1,...r])=>[x(s),x(t),Y(h0),Y(h1),...r]),bal:q.bal?.map(([s,t,h0,h1])=>[x(s),x(t),Y(h0),Y(h1)]),luc:q.luc?.map(([t,l,h0,h1,...r])=>[x(t),l,Y(h0),Y(h1),...r]),
  rez:q.rez?.map(([s,t,scene,L])=>[juste(s),juste(t),scene,(L.some(p=>p[0]==='mur'&&p[4]-p[3]>2&&p[2]-p[1]>(t-s)*.8)?L:[RZ.M(s,t,0,3,q.mur),...L]).map(p=>{const r=P(p,s);if(r[0]==='mur'&&r[4]-r[3]>2&&r[2]-r[1]>(t-s)*.8)r[4]=r0;return r})])})
}
// Les toits officiels viennent se poser sur les façades relevées : chaque point de bord de toit prend la hauteur de corniche de sa maison.
function ajusterToits(){
 for(const q of maisonsRue){q.repere=reperer(q);const r=q.repere,w=q.b-q.a,X=t=>groundY(r.x+r.ux*t+r.nx*.9,r.z+r.uz*t+r.nz*.9);q.sol=[.1,.5,.9].map(k=>X(w*k)).sort((a,b)=>a-b)[1];q.sommet=q.sol+q.h}
 // Deux maisons mitoyennes se touchent : le jour laissé par un pli de l'alignement est partagé entre elles.
 for(const q of maisonsRue){const n=maisonsRue.find(m=>m.c===q.c&&abs(m.a-q.b)<.02);if(!n)continue;const r=q.repere,k=n.repere,w=q.b-q.a,l=n.b-n.a,e=(k.x-r.x-r.ux*w)*r.ux+(k.z-r.z-r.uz*w)*r.uz;if(abs(e)>1.2)continue;r.ux*=1+e/2/w;r.uz*=1+e/2/w;const f=k.ux*r.ux+k.uz*r.uz,g=e/2*(f<0?-1:1);k.x-=k.ux*g;k.z-=k.uz*g;k.ux*=1+g/l;k.uz*=1+g/l}
 for(const [C] of volumesRue)for(let i=0;i<C.length;i+=3){
  let m=null,cout=4.6;const y=C[i+2]-372;
  for(const q of maisonsRue){const r=q.repere,w=q.b-q.a,dx=C[i]-r.x,dz=C[i+1]-r.z,t=dx*r.ux+dz*r.uz,d=dx*r.nx+dz*r.nz,hors=max(0,-t,t-w);if(hors>1.7||d<-.9||d>2.6||y<q.sol+5.2)continue;const k=abs(y-q.sommet)+hors*2;if(k<cout){cout=k;m=[q,d]}}
  if(!m){for(const q of maisonsRue){const r=q.repere,dx=C[i]-r.x,dz=C[i+1]-r.z,t=dx*r.ux+dz*r.uz,d=dx*r.nx+dz*r.nz;if(t>-.4&&t<q.b-q.a+.4&&d>-.02&&d<2.6&&y>q.sol+5.2){C[i]-=r.nx*(d+.06);C[i+1]-=r.nz*(d+.06);break}}continue}
  const [q,d]=m,e=max(0,d+.06);C[i]-=q.repere.nx*e;C[i+1]-=q.repere.nz*e;C[i+2]=q.sommet+.2+372
 }
 // Haut du mur officiel après réglage, au tiers et aux deux tiers de la façade.
 for(const q of maisonsRue){const k=mursRue[q.c].find(k=>(q.a+q.b)/2<=k.s1)||mursRue[q.c].at(-1),haut=f=>{let h=-9;for(let y=-3;y<3.6;y+=.3){const d=avanceeMur(k,q.a+(q.b-q.a)*f,q.sommet+y);if(d!==null)h=y}return h},A=[.3,.7].map(haut);q.manque=min(...A);q.trop=max(...A)}
}
// Étages, corniches, avant-toit, lucarnes. Une travée : [centre, largeur éventuelle] ; une rangée : [bas, haut, travées, largeur, signes, réglages].
// signes : v volets ouverts, f fermés, b garde-corps, B balcon, t tablette sur consoles, c cintre, r croisillons, s store, m meneau, g volet gauche seul, d droit seul, n sans encadrement.
function dessinerMaisonRue(q){
 const {c,a,b,h:H}=q,w=b-a,E=.17,r0=q.repere||=reperer(q),lieu=(t,d,y)=>[r0.x+r0.ux*t+r0.nx*d,y,r0.z+r0.uz*t+r0.nz*d],sol=(t,d=.9)=>{const [x,,z]=lieu(t,d,0);return walkSurface(x,z)??groundY(x,z)};
 const pentes=[w*.1,w*.5,w*.9].map(t=>sol(t)).sort((p,r)=>p-r),y0=pentes[1],creux=min(-.15,pentes[0]-y0-.15),at=(t,d,h)=>lieu(t,d,y0+h);
 const ombre=(h,k)=>'#'+[1,3,5].map(i=>clamp(Math.round(parseInt(h.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
 const Q=(p,r,h0,h1,d,col)=>face(at(p,d,h0),at(r,d,h0),at(r,d,h1),at(p,d,h1),col);
 // Boîte sans dos : devant, dessus, dessous, côtés.
 const bloc=(p,r,h0,h1,d0,d1,col)=>{Q(p,r,h0,h1,d1,col);const o=ombre(col,.82);face(at(p,d0,h1),at(r,d0,h1),at(r,d1,h1),at(p,d1,h1),ombre(col,1.05));face(at(p,d0,h0),at(r,d0,h0),at(r,d1,h0),at(p,d1,h0),ombre(col,.62));for(const t of [p,r])face(at(t,d0,h0),at(t,d1,h0),at(t,d1,h1),at(t,d0,h1),o)};
 const R=q.r0??3.6,mur=q.mur,enc=q.enc||ombre(mur,.9),cad=q.cad||'#efece4';
 // Mur percé : bandes entre les rangées, trumeaux entre les baies.
 const pan=(p,r,h0,h1,col=mur)=>{if(r-p>.005&&h1-h0>.005)Q(p,r,h0,h1,E,col)};
 const rangs=(q.et||[]).map(([y,z,L,l,sg='',o={}])=>({y,z,o,sg,B:L.map(t=>Array.isArray(t)?[t[0]-(t[1]??l)/2,t[0]+(t[1]??l)/2,t[2]??sg]:[t-l/2,t+l/2,sg]).sort((p,r)=>p[0]-r[0])})).sort((p,r)=>p.y-r.y);
 let bas=R;
 for(const r of rangs){pan(0,w,bas,r.y);let s=0;for(const [p,u] of r.B){pan(s,p,r.y,r.z);s=u}pan(s,w,r.y,r.z);bas=r.z}
 pan(0,w,bas,H);
 // Retours : la tranche du mur se ferme sur la maison voisine, et au-dessus d'elle.
 for(const t of [0,w])face(at(t,-1.2,q.recul?R:creux),at(t,E,q.recul?R:creux),at(t,E,H),at(t,-1.2,H),ombre(mur,.86));
 let n=0;
 for(const r of rangs)for(const [p,u,sg] of r.B){
  const o={enc,cad,vol:q.vol,...r.o},l=u-p,k=r.z-r.y,G=.055,a7=sg.includes('c')?min(l/2,o.fl??l*.16):0,m=(p+u)/2;n++;
  const hautA=t=>a7?r.z-a7+a7*Math.sqrt(max(0,1-((t-m)/(l/2))**2)):r.z;
  // Tableaux de la baie, vitrage en deux tons, rideau parfois.
  face(at(p,G,r.y),at(p,E,r.y),at(p,E,r.z),at(p,G,r.z),ombre(o.enc,.8));face(at(u,G,r.y),at(u,E,r.y),at(u,E,r.z),at(u,G,r.z),ombre(o.enc,.74));face(at(p,G,r.z),at(u,G,r.z),at(u,E,r.z),at(p,E,r.z),ombre(o.enc,.6));face(at(p,G,r.y),at(u,G,r.y),at(u,E,r.y),at(p,E,r.y),ombre(o.enc,.95));
  if(a7){const K=8;for(let j=0;j<K;j++){const s=p+l*j/K,t=p+l*(j+1)/K;face(at(s,E,hautA(s)),at(t,E,hautA(t)),at(t,E,r.z),at(s,E,r.z),o.enc)}}
  if(sg.includes('f')){Q(p,u,r.y,r.z,G+.03,o.vol||'#8a9a92');for(let s=p;s<u-.05;s+=l/2){for(let h=r.y+.1;h<r.z-.08;h+=.19)Q(s+.06,s+l/2-.06,h,h+.045,G+.034,ombre(o.vol||'#8a9a92',.78))}Q(m-.012,m+.012,r.y,r.z,G+.036,ombre(o.vol||'#8a9a92',.6))}
  else{
   Q(p,u,r.y,r.y+k*.45,G,'#27323a');Q(p,u,r.y+k*.45,r.z,G,n*7%5===0?'#5d707d':'#43545f');
   if(n*11%4===1)for(const s of [0,1])Q(s?u-l*.27:p+.05,s?u-.05:p+l*.27,r.y+.05,r.z-.05,G+.004,'#c9c6bb');
   const e=.055,F=G+.012,V=(s,t,x,z)=>Q(s,t,x,z,F,o.cad);V(p,p+e,r.y,r.z);V(u-e,u,r.y,r.z);V(p,u,r.y,r.y+e);V(p,u,r.z-e,r.z);
   const nv=o.nv??(l>1.7?3:l>.62?2:1);for(let j=1;j<nv;j++)V(p+l*j/nv-.035,p+l*j/nv+.035,r.y,r.z);
   const nr=o.nr??(sg.includes('r')?4:0);for(let j=1;j<nr;j++)V(p,u,r.y+k*j/nr-.014,r.y+k*j/nr+.014);if(sg.includes('r')&&l>.8)for(let j=0;j<nv;j++)V(p+l*(j+.5)/nv-.012,p+l*(j+.5)/nv+.012,r.y,r.z);
   if(o.im)V(p,u,r.z-o.im-.03,r.z-o.im+.03)
  }
  if(sg.includes('m')){for(const t of o.men||[.5]){const s=p+l*t;bloc(s-.09,s+.09,r.y,r.z,G,E+.03,o.enc)}}
  // Encadrement en saillie, tablette, larmier.
  const x=o.le??.15,z=E+.035;
  if(!sg.includes('n')){for(const [s,t] of [[p-x,p],[u,u+x]])bloc(s,t,r.y,r.z,E,z,o.enc);bloc(p-x,u+x,r.z,r.z+x,E,z,o.enc);if(o.lar)bloc(p-x-.08,u+x+.08,r.z+x,r.z+x+.09,E,z+.09,o.enc)}
  bloc(p-x-.03,u+x+.03,r.y-.1,r.y,E,z+.07,sg.includes('n')?ombre(o.enc,1):o.enc);
  if(sg.includes('t'))for(const t of [p-.04,u+.04])bloc(t-.06,t+.06,r.y-.32,r.y-.1,E,z+.06,o.enc);
  // Volets rabattus, à lames.
  const vl=o.vl??l*.5,vz=E+.065;
  for(const g of [-1,1])if(sg.includes('v')||sg.includes(g<0?'g':'d')){const e=sg.includes('n')?.02:x,s=g<0?p-e-vl:u+e,t=s+vl;bloc(s,t,r.y+.02,r.z-.01,E+.02,vz,o.vol||'#7d9087');const lame=ombre(o.vol||'#7d9087',.74);for(const [h0,h1] of [[r.y+.1,r.y+k*.48],[r.y+k*.54,r.z-.1]])for(let h=h0;h<h1-.05;h+=.19)Q(s+.05,t-.05,h,h+.06,vz+.004,lame)}
  if(sg.includes('s')){const col=o.sto||'#d9a83a';face(at(p-.04,E+.03,r.z),at(u+.04,E+.03,r.z),at(u+.04,E+.72,r.z-.62),at(p-.04,E+.72,r.z-.62),col);Q(p-.04,u+.04,r.z-.76,r.z-.6,E+.72,ombre(col,.94))}
  if(sg.includes('b')){const fer=o.fer||'#2e3133',D=E+.13,hb=o.hb??.42;for(const h of [r.y+.05,r.y+hb])Q(p-.06,u+.06,h,h+.03,D,fer);const K=max(3,Math.round((l+.12)/.13));for(let j=0;j<=K;j++){const s=p-.06+(l+.12)*j/K;Q(s-.009,s+.009,r.y+.05,r.y+hb,D,fer)}}
  if(sg.includes('B')){const fer=o.fer||'#2e3133',D=E+(o.pb??.75),e=.3;bloc(p-e,u+e,r.y-.16,r.y,E,D+.05,o.enc);for(const t of [p-e+.15,u+e-.15])bloc(t-.08,t+.08,r.y-.5,r.y-.16,E,E+.45,o.enc);for(const h of [r.y+.06,r.y+.95])bloc(p-e,u+e,h,h+.04,D-.03,D,fer);for(let s=p-e;s<=u+e;s+=.12)Q(s-.01,s+.01,r.y+.06,r.y+.95,D,fer);for(const t of [p-e,u+e]){beam(at(t,E,r.y+.97),at(t,D,r.y+.97),.04,.04,fer);for(let d=E+.12;d<D;d+=.14)pole(at(t,d,r.y),.95,.02,fer)}}
  if(o.fleurs&&n%o.fleurs===0){bloc(p,u,r.y-.02,r.y+.16,E+.05,E+.27,'#6b4d38');for(let s=p+.06;s<u;s+=.14){bloc(s-.07,s+.07,r.y+.12,r.y+.26+.05*cos(s*9),E+.03,E+.3,'#4a6d3b');bloc(s-.045,s+.045,r.y+.22,r.y+.33+.05*cos(s*7),E+.05,E+.29,Math.round(s*50)%2?'#c33b38':'#d8574a')}}
 }
 // Bandeaux de pierre, chaînes d'angle, plaques de couleur, balustrades.
 for(const [y,e=.16,d=.05,col] of q.cor||[])bloc(0,w,y,y+e,E,E+d,col||enc);
 for(const t of q.ch||[]){let j=0;for(let y=R;y<H-.3;y+=.42,j++){const l=j%2?.34:.5;bloc(t<w/2?t:t-l,t<w/2?t+l:t,y+.01,y+.41,E,E+.025,enc)}}
 for(const [p,r,h0,h1,d,col] of q.bl||[])bloc(p,r,h0,h1,E,E+d,col);
 for(const [p,r,h0,h1] of q.bal||[]){bloc(p,r,h0,h0+.09,E,E+.13,enc);bloc(p,r,h1-.09,h1,E,E+.13,enc);const K=max(2,Math.round((r-p)/.24));for(let j=0;j<K;j++){const s=p+(r-p)*(j+.5)/K;bloc(s-.05,s+.05,h0+.09,h1-.09,E+.02,E+.1,ombre(enc,1.03));bloc(s-.075,s+.075,h0+(h1-h0)*.28,h0+(h1-h0)*.5,E+.01,E+.12,enc)}}
 for(const t of q.gout||[]){pole(at(t,E+.09,q.gy??0),H-(q.gy??0),.1,q.cgout||'#5e5148')}
 // Avant-toit : lambris, planche de rive et chéneau.
 const av=q.av??.9,bois=q.bois||'#d8d2c4',rive=q.rive||'#4d4a47';
 if(av>.05){face(at(0,E,H-(q.pl??.35)),at(w,E,H-(q.pl??.35)),at(w,av,H),at(0,av,H),bois);const L=ombre(bois,.86);for(let j=1;j<4;j++){const k=j/4,d=E+(av-E)*k,y=H-(q.pl??.35)*(1-k);face(at(0,d,y-.006),at(w,d,y-.006),at(w,d+.03,y-.001),at(0,d+.03,y-.001),L)}
  if(q.cons)for(let j=0;j<q.cons;j++){const t=w*(j+.5)/q.cons;beam(at(t,E,H-.62),at(t,av-.12,H-.1),.12,.16,ombre(bois,.92))}
  bloc(0,w,H,H+.2,av-.12,av+.06,rive);for(const t of [0,w])face(at(t,E,H-(q.pl??.35)),at(t,av,H),at(t,av,H+.2),at(t,E,H+.2),ombre(bois,.85));face(at(0,-.4,H+.42),at(w,-.4,H+.42),at(w,av,H+.2),at(0,av,H+.2),q.toit||'#7d5a48')}
 else bloc(0,w,H-.12,H+.12,E,E+.16,enc);
 // Maison plus haute que le volume officiel : son propre pan de toit et ses pignons.
 if(q.trop>.35)face(at(0,.06,H+.2),at(w,.06,H+.2),at(w,.02,H+q.trop+.35),at(0,.02,H+q.trop+.35),q.toit||'#7d5a48'); // mur officiel plus haut que la maison : habillé en toit
 if((q.manque??9)<-.4){const p=5.5,z=H+.42+p*.68,col=q.toit||'#7d5a48';face(at(0,-.35,H+.42),at(w,-.35,H+.42),at(w,-p,z),at(0,-p,z),col);for(const t of [0,w]){face(at(t,E,H),at(t,-p,H-3.2),at(t,-p,z),at(t,-.35,H+.42),ombre(mur,.84));face(at(t,E,H-3.2),at(t,-p,H-3.2),at(t,-p,H),at(t,E,H),ombre(mur,.84))}}
 // Lucarnes : [centre, largeur, bas, haut, genre, recul]. Le corps recule dans le toit.
 for(const [t,l,h0,h1,g='p',re=.7] of q.luc||[]){
  const D=-re,z=D-3.2,p=t-l/2,r=t+l/2,mu=q.cluc||'#6d625a',tu=q.toit||'#7d5a48',hp=g==='p'?min(.62*l*.5+.12,.8):g==='c'?.3:.12,he=h1-hp;
  for(const s of [p,r])face(at(s,D,h0-.7),at(s,z,h0-.7),at(s,z,he),at(s,D,he),ombre(mu,.85));
  Q(p,r,h0-.7,he,D,mu);Q(p+.14,r-.14,h0+.08,he-.08,D+.02,'#3b4a54');for(const s of [p+.14,t-.02,r-.18])Q(s,s+.05,h0+.05,he-.05,D+.028,q.cadl||'#e6e2d8');for(const h of [h0+.05,he-.1])Q(p+.12,r-.12,h,h+.05,D+.028,q.cadl||'#e6e2d8');
  if(g==='p'){face(at(p,D,he),at(r,D,he),at(t,D,h1),at(p,D,he),mu);for(const s of [p-.16,r+.16]){face(at(s,D+.2,he-.08),at(t,D+.2,h1+.08),at(t,z,h1+.08),at(s,z,he-.08),tu);beam(at(s,D+.2,he-.08),at(t,D+.2,h1+.08),.07,.1,ombre(tu,.7))}}
  else if(g==='c'){const K=6,X=j=>p-.1+(l+.2)*j/K,Y=j=>he+hp*sin(j*pi/K);for(let j=0;j<K;j++){face(at(X(j),D+.16,Y(j)),at(X(j+1),D+.16,Y(j+1)),at(X(j+1),z,Y(j+1)),at(X(j),z,Y(j)),tu);face(at(X(j),D+.01,he-.02),at(X(j+1),D+.01,he-.02),at(X(j+1),D+.01,Y(j+1)),at(X(j),D+.01,Y(j)),mu)}}
  else bloc(p-.12,r+.12,he,h1,z,D+.2,ombre(tu,.8))
 }
 return {at,w,y0,creux,sol,u:r0.ux,v:r0.uz,nx:r0.nx,nz:r0.nz}
}
// Pignon sans fenêtre : les triangles du mur officiel, de A vers B sur L mètres, reçoivent un enduit uni juste devant la texture générique.
function pignonNu(A,B,L,col,dehors){
 const l=hypot(B[0]-A[0],B[1]-A[1]),u=(B[0]-A[0])/l,v=(B[1]-A[1])/l,n=[];
 for(const [C,t,mur] of volumesRue)for(let i=0;i<mur;i+=3){
  const P=[0,1,2].map(k=>{const j=t[i+k]*3,x=C[j]-A[0],z=C[j+1]-A[1];return [x*u+z*v,C[j+2]-372,z*u-x*v]});if(P.some(q=>abs(q[2])>.7||q[0]<-.6||q[0]>l+.6)||abs((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[2][0]-P[0][0])*(P[1][1]-P[0][1]))<.02)continue;
  let Q=P;const O=[];for(let k=0;k<Q.length;k++){const a=Q[k],b=Q[(k+1)%Q.length];if(a[0]<=L)O.push(a);if((a[0]<L)!==(b[0]<L)){const s=(L-a[0])/(b[0]-a[0]);O.push(a.map((q,i)=>q+s*(b[i]-q)))}}
  if(O.length>2)n.push(O)}
 const c=(dehors[0]-A[0])*-v+(dehors[1]-A[1])*u>0?1:-1,at=(t,d,y)=>[A[0]+u*t-v*d*c,y,A[1]+v*t+u*d*c];
 for(const O of n)for(let i=2;i<O.length;i++){const q=O[0],r=O[i-1],s=O[i];const X=e=>at(e[0],e[2]*c+.05,e[1]);face(X(q),X(r),X(s),X(q),col)}
 return at
}
