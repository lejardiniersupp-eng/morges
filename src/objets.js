// Équipements visibles sur la photo aérienne 2026, inventoriés par usine/inventaire.py puis filtrés par
// usine/integrer.py. Emplacement, taille et teinte sont relevés ; les formes sont des modèles génériques.
// mesures.objets : [type, x, z, longueur, largeur, angle, nombre, [r,g,b]]
{
 const lots=new Map(),tuile=96;
 const lot=(x,z)=>{const k=Math.floor(x/tuile)+'/'+Math.floor(z/tuile);if(!lots.has(k))lots.set(k,{p:[],c:[]});return lots.get(k)};
 const lin=(hex,k=1)=>new T.Color(hex).multiplyScalar(k).toArray();
 const teinte=(rgb,k=1)=>new T.Color(...rgb.map(v=>v/255)).convertSRGBToLinear().multiplyScalar(k).toArray();
 const tri=(g,a,b,c,q)=>{g.p.push(...a,...b,...c);g.c.push(...q,...q,...q)};
 const face4=(g,a,b,c,d,q)=>{tri(g,a,b,c,q);tri(g,a,c,d,q)};
 // Boîte orientée : centre (x,z), demi-dimensions, base et haut absolus.
 function boite(x,z,a,l,w,y0,y1,q,toit=q){
  const g=lot(x,z),ca=cos(a),sa=sin(a),P=(s,t,y)=>[x+s*l*ca-t*w*sa,y,z+s*l*sa+t*w*ca];
  const b=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<4;i++){const u=b[i],v=b[(i+1)%4];face4(g,P(...u,y0),P(...v,y0),P(...v,y1),P(...u,y1),q.map(k=>k*(i%2?.86:1)))}
  face4(g,P(-1,-1,y1),P(1,-1,y1),P(1,1,y1),P(-1,1,y1),toit)
 }
 function cylindre(x,z,r,y0,y1,q,n=14,haut=q){
  const g=lot(x,z);
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n,A=[x+cos(a)*r,z+sin(a)*r],B=[x+cos(b)*r,z+sin(b)*r];
   face4(g,[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],q.map(k=>k*(.82+.18*cos(a))));
   tri(g,[x,y1,z],[A[0],y1,A[1]],[B[0],y1,B[1]],haut)
  }
 }
 const poteau=(x,z,y0,y1,q,r=.03)=>cylindre(x,z,r,y0,y1,q,6);
 const local=(x,z,a)=>(s,t)=>[x+s*cos(a)-t*sin(a),z+s*sin(a)+t*cos(a)];
 const eau=new T.MeshStandardMaterial({color:0x3fb4cf,roughness:.12,metalness:.1,emissive:0x0b3a47,emissiveIntensity:.35});
 const verre=new T.MeshStandardMaterial({color:0xcfe4e2,roughness:.15,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false});
 const blanc=lin('#e6e3da'),bois=lin('#8a6a48'),metal=lin('#7d8486');
 // Collision seulement pour ce qui a un vrai volume.
 const solide=(x,z,a,l,w,h)=>{
  const P=local(x,z,a);barrier([[-l,-w],[l,-w],[l,w],[-l,w]].flatMap(([s,t])=>P(s,t)),h)
 };
 // Voitures garées : une par place occupée sur la photo, à la couleur relevée. Modèle générique sans marque.
 // Un seul modèle partagé : chaque voiture ne coûte que sa place, sa longueur et sa couleur.
 const auto={peinture:{p:[],c:[]},detail:{p:[],c:[]}};
 function modeleVoiture(){
  const g=auto.peinture,d=auto.detail,haut=1.47,k=1,P=(s,t,h)=>[s,h,t];
  const q=[1,1,1],bas=[.72,.72,.72],vitre=[.018,.024,.03],noir=[.012,.012,.013],phare=[.75,.75,.7],feu=[.42,.02,.02];
  // Profil de caisse : (avancée, hauteur, demi-largeur)
  const caisse=[[2.12,.34,.78],[2.15,.62,.84],[2.02,.78,.86],[1.02,.95,.88],[-1.72,.97,.88],[-2.08,.9,.85],[-2.15,.6,.84],[-2.1,.34,.8]];
  for(let i=1;i<caisse.length;i++){const a=caisse[i-1],b=caisse[i];face4(g,P(a[0],-a[2],a[1]),P(a[0],a[2],a[1]),P(b[0],b[2],b[1]),P(b[0],-b[2],b[1]),i<3||i>5?bas:q)}
  for(const c of [-1,1]){for(let i=1;i<caisse.length-1;i++){const a=caisse[0],b=caisse[i],d=caisse[i+1],t=[P(a[0],c*a[2],a[1]),P(b[0],c*b[2],b[1]),P(d[0],c*d[2],d[1])];tri(g,...(c>0?t:t.reverse()),bas)}}
  // Habitacle vitré et pavillon peint.
  const b=[[.98,.95,.8],[.3,haut-.05,.62],[-1.32,haut-.03,.62],[-1.92,.97,.78]];
  face4(d,P(b[0][0],-b[0][2],b[0][1]),P(b[0][0],b[0][2],b[0][1]),P(b[1][0],b[1][2],b[1][1]),P(b[1][0],-b[1][2],b[1][1]),vitre);
  face4(g,P(b[1][0],-b[1][2],b[1][1]),P(b[1][0],b[1][2],b[1][1]),P(b[2][0],b[2][2],b[2][1]),P(b[2][0],-b[2][2],b[2][1]),q);
  face4(d,P(b[2][0],-b[2][2],b[2][1]),P(b[2][0],b[2][2],b[2][1]),P(b[3][0],b[3][2],b[3][1]),P(b[3][0],-b[3][2],b[3][1]),vitre);
  for(const c of [-1,1]){const t=b.map(v=>P(v[0],c*v[2],v[1]));c>0?face4(d,t[0],t[3],t[2],t[1],vitre):face4(d,t[0],t[1],t[2],t[3],vitre);
   const p=[P(-.42,c*.875,.95),P(-.54,c*.875,.95),P(-.54,c*.64,haut-.05),P(-.42,c*.64,haut-.05)];c>0?face4(g,p[0],p[1],p[2],p[3],bas):face4(g,p[3],p[2],p[1],p[0],bas);
   for(const s of [1.34,-1.3]){for(let i=0;i<8;i++){const e=i*tau/8,f=e+tau/8,R=(t,r)=>P(s+cos(t)*r/k,c*.9,.33+sin(t)*r),A=[P(s,c*.905,.33),R(e,.33),R(f,.33)],B=[P(s,c*.912,.33),R(e,.19),R(f,.19)].map((v,j)=>j?[v[0],v[1],v[2]+c*.012]:v);tri(d,...A,noir);tri(d,...B,[.3,.31,.32])}}
   for(const [s,h,e] of [[2.165,.68,phare],[-2.165,.74,feu]]){const r=s>0?1:-1;face4(d,P(s,c*.5,h-.07),P(s,c*.8,h-.07),P(s,c*.8,h+.07),P(s,c*.5,h+.07),e)}
  }
 }
 // Fourgons, camions et caravanes : volumes simples à la bonne longueur.
 function fourgon(x,z,cap,l,rgb,type){
  const y=groundY(x,z),P=local(x,z,cap),q=teinte(rgb),h=type===2?3:type===3?2.5:2.15,d=type===2?1.15:.97,cab=type===2?min(2.2,l*.3):min(1.5,l*.27),noir=[.012,.012,.013],vitre=[.02,.027,.034];
  if(type===3)boite(x,z,cap,l/2,d,y+.42,y+h,lin('#ddd9cf'));
  else{
   const [u,v]=P(-cab/2,0);boite(u,v,cap,(l-cab)/2,d,y+.4,y+h,type===2?lin('#cfd0cd'):q);
   const [a,b]=P(l/2-cab/2,0);boite(a,b,cap,cab/2,d*.97,y+.4,y+1.1,q);boite(a,b,cap,cab/2-.1,d*.93,y+1.1,y+min(h,type===2?2.5:1.95),vitre,q);
   for(const t of [-.62,.62]){const [m,n]=P(l/2-.01,t);boite(m,n,cap,.03,.14,y+.68,y+.84,[.75,.75,.7]);const [e,f]=P(-l/2+.01,t*1.25);boite(e,f,cap,.03,.08,y+.7,y+1,[.42,.02,.02])}
  }
  for(const s of type===3?[-.2]:[l/2-.85,-l/2+1])for(const t of [-d+.1,d-.1]){const [m,n]=P(s,t),g=lot(m,n),ca=cos(cap),sa=sin(cap),r=.37;
   for(let i=0;i<9;i++){const e=i*tau/9,f=e+tau/9,k=t>0?.13:-.13,R=w=>[m+cos(w)*r*ca-k*sa,y+r+sin(w)*r,n+cos(w)*r*sa+k*ca];tri(g,[m-k*sa,y+r,n+k*ca],R(e),R(f),noir)}}
  solide(x,z,cap,l/2,d,h)
 }
 const dessins={
  piscine(x,z,l,w,a,n,rgb,y){
   const P=local(x,z,a),bord=.38;
   boite(x,z,a,l/2+bord,w/2+bord,y-.3,y+.07,lin('#c9c2b2'));
   const m=new T.Mesh(new T.PlaneGeometry(l,w),eau);m.rotation.set(-pi/2,0,-a);m.position.set(x,y+.085,z);m.receiveShadow=true;
   m.updateMatrix();const g=m.geometry.applyMatrix4(m.matrix);displayBlock(g,eau).castShadow=false;
   const [u,v]=P(l/2-.3,w/2+.12);poteau(u,v,y,y+.75,metal,.025);const [u2,v2]=P(l/2-.8,w/2+.12);poteau(u2,v2,y,y+.75,metal,.025)
  },
  terrasse_dallee(){},      // peinte dans le sol par sols.js
  terrasse_bois(x,z,l,w,a,n,rgb,y){
   const nb=max(3,Math.round(w/.3)),P=local(x,z,a);
   for(let i=0;i<nb;i++){const [u,v]=P(0,-w/2+(i+.5)*w/nb);boite(u,v,a,l/2,w/nb/2-.012,y-.2,y+.09,bois.map(k=>k*(.85+.3*((i*7)%5)/5)))}
  },
  parasol(x,z,l,w,a,n,rgb,y){
   // L’inventaire donne une emprise de groupe. Répartir les toiles dans
   // celle-ci sans superposer les mâts ni repousser les tables sur la voie.
   const marche=hypot(x-189.4,z+363)<.1;
   const k=min(n||1,8,max(1,Math.floor(l/1.62))),P=local(x,z,a);
   const pas=l/k,r=min(pas*.475,w*.49,2),q=teinte(rgb),fer=lin('#495156');
   for(let i=0;i<k;i++){
    const [u,v]=P((i+.5)*pas-l/2,0),g=lot(u,v),centre=local(u,v,a);
    const h=marche?(walkSurface(u,v)??groundY(u,v)):groundY(u,v);
    const haut=h+2.22+min(.57,r*.36);
    poteau(u,v,h-.025,haut+.04,metal,.032);
    cylindre(u,v,.205,h,h+.044,fer,10);
    for(let j=0;j<8;j++){
     const bord=b=>[u+r*cos(b),h+2.22,v+r*sin(b)];
     const A=bord(a+j*tau/8),B=bord(a+(j+1)*tau/8),bas=p=>[p[0],p[1]-.105,p[2]];
     tri(g,[u,haut,v],A,B,q.map(t=>t*(j%2?.88:1)));
     face4(g,A,B,bas(B),bas(A),q.map(t=>t*.79))
    }
    cylindre(u,v,.365,h+.705,h+.746,blanc,14);
    if(!marche)continue;
    // Modèle indicatif de la terrasse du marché. Aucune collision pour
    // l'ombre ou le périmètre entier, seulement pour les meubles visibles.
    post(u,v,.365,.75);
    for(const s of [-1,1]){
     const [cx,cz]=centre(0,s*.627),[bx,bz]=centre(0,s*.81);
     boite(cx,cz,a,.202,.194,h+.411,h+.455,bois);
     boite(bx,bz,a,.2,.024,h+.62,h+.814,bois);
     for(const i of [-1,1])for(const j of [-1,1]){
      const [fx,fz]=centre(i*.168,s*(.627+j*.161));
      poteau(fx,fz,h-.026,h+(j>0?.77:.416),fer,.018)
     }
     post(cx,cz,.228,.8)
    }
   }
  },
  pergola(x,z,l,w,a,n,rgb,y){
   const P=local(x,z,a),q=teinte(rgb,.8);
   for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [u,v]=P(s*(l/2-.1),t*(w/2-.1));boite(u,v,a,.06,.06,y,y+2.4,q)}
   for(let i=0;i<=Math.round(l/.45);i++){const [u,v]=P(-l/2+i*.45,0);boite(u,v,a,.035,w/2,y+2.4,y+2.5,q)}
  },
  abri_jardin(x,z,l,w,a,n,rgb,y){
   const g=lot(x,z),P=local(x,z,a),h=2.05,q=bois.map(k=>k*.95),t=teinte(rgb,.75),e=.2;
   boite(x,z,a,l/2,w/2,y-.2,y+h,q);
   const c=(s,r,Y)=>{const [u,v]=P(s*(l/2+e),r*(w/2+e));return [u,Y,v]};
   face4(g,c(-1,-1,y+h-.05),c(1,-1,y+h-.05),c(1,0,y+h+.55),c(-1,0,y+h+.55),t);face4(g,c(1,1,y+h-.05),c(-1,1,y+h-.05),c(-1,0,y+h+.55),c(1,0,y+h+.55),t.map(k=>k*.85));
   for(const s of [-1,1]){const [u,v]=P(s*l/2,-w/2),[u2,v2]=P(s*l/2,w/2),[u3,v3]=P(s*l/2,0);tri(g,[u,y+h,v],[u2,y+h,v2],[u3,y+h+.5,v3],q)}
   const [du,dv]=P(0,w/2+.012);boite(du,dv,a,.42,.012,y,y+1.85,q.map(k=>k*.6));solide(x,z,a,l/2,w/2,h)
  },
  serre(x,z,l,w,a,n,rgb,y){
   const P=local(x,z,a),pts=[],h=1.9,q=(A,B,C,D)=>pts.push(...A,...B,...C,...A,...C,...D),c=(s,t,Y)=>{const [u,v]=P(s*l/2,t*w/2);return [u,y+Y,v]};
   q(c(-1,-1,0),c(1,-1,0),c(1,-1,h),c(-1,-1,h));q(c(1,1,0),c(-1,1,0),c(-1,1,h),c(1,1,h));q(c(-1,-1,h),c(1,-1,h),c(1,0,h+.7),c(-1,0,h+.7));q(c(1,1,h),c(-1,1,h),c(-1,0,h+.7),c(1,0,h+.7));
   q(c(-1,1,0),c(-1,-1,0),c(-1,-1,h),c(-1,1,h));q(c(1,-1,0),c(1,1,0),c(1,1,h),c(1,-1,h));
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();displayBlock(g,verre).castShadow=false;
   for(const s of [-1,0,1])for(const t of [-1,1]){const [u,v]=P(s*l/2,t*w/2);poteau(u,v,y,y+h,metal,.03)}
   solide(x,z,a,l/2,w/2,h)
  },
  trampoline(x,z,l,w,a,n,rgb,y){
   const r=clamp(max(l,w)/2,1.2,2.2);cylindre(x,z,r,y+.72,y+.78,lin('#2c6fb3'),18,lin('#2c6fb3'));cylindre(x,z,r*.84,y+.785,y+.79,lin('#17191b'),18);
   for(let i=0;i<8;i++)poteau(x+cos(i*pi/4)*r,z+sin(i*pi/4)*r,y,y+2.3,metal,.022);post(x,z,r,2.2)
  },
  aire_jeux(x,z,l,w,a,n,rgb,y){
   const P=local(x,z,a),m=min(l,w);
   const rouge=lin('#c8402f'),jaune=lin('#e0b02c'),bleu=lin('#2b6da6');
   {const [u,v]=P(-m*.18,0);for(const [s,t] of [[-.6,-.6],[.6,-.6],[.6,.6],[-.6,.6]]){const [p,q]=P(-m*.18+s,t);poteau(p,q,y,y+2.5,rouge,.05)}
    boite(u,v,a,.62,.62,y+1.2,y+1.28,bois);boite(u,v,a,.75,.75,y+2.45,y+2.52,jaune);
    const g=lot(u,v),c=(s,t,Y)=>{const [p,q]=P(-m*.18+s,t);return [p,Y,q]};face4(g,c(.62,-.27,y+1.25),c(.62,.27,y+1.25),c(2.7,.27,y+.25),c(2.7,-.27,y+.25),bleu);post(u,v,.7,2.5)}
   if(m>5){for(const s of [-1.6,1.6]){const [p,q]=P(m*.1+s,m*.3);poteau(p,q,y,y+2.2,bleu,.05)}const [u,v]=P(m*.1,m*.3);boite(u,v,a,1.65,.04,y+2.16,y+2.24,bleu);for(const s of [-.7,.7]){const [p,q]=P(m*.1+s,m*.3);boite(p,q,a,.012,.012,y+.55,y+2.2,metal);boite(p,q,a,.24,.09,y+.5,y+.54,lin('#222'))}}
  },
  potager(x,z,l,w,a,n,rgb,y){
   const nb=clamp(Math.round(w/1.2),1,8),P=local(x,z,a);
   for(let i=0;i<nb;i++){const t=-w/2+(i+.5)*w/nb;const [u,v]=P(0,t);boite(u,v,a,l/2-.2,w/nb*.33,y-.2,y+.14,lin('#6b4f37'),lin('#5a422e'));
    for(let s=-l/2+.5;s<l/2-.4;s+=.55){const [p,q]=P(s,t),h=.14+.2*abs(sin(s*3+i));cylindre(p,q,.16,y+.12,y+.12+h,lin('#5e8a3c'),5,lin('#79a64c'))}}
  },
  conteneurs(x,z,l,w,a,n,rgb,y){
   const k=clamp(n||Math.round(l/1.3),1,8),P=local(x,z,a);
   for(let i=0;i<k;i++){const [u,v]=P((i-(k-1)/2)*1.32,0);boite(u,v,a,.58,.5,y+.12,y+1.15,lin('#3a4a44'));boite(u,v,a,.61,.53,y+1.15,y+1.24,lin(['#2f7a4a','#2c5f94','#a3352c','#5b5f61'][i%4]))}
   solide(x,z,a,k*.66,.52,1.2)
  },
  banc(x,z,l,w,a,n,rgb,y){
   const k=min(n||1,6),P=local(x,z,a);
   for(let i=0;i<k;i++){const [u,v]=P((i-(k-1)/2)*2.4,0),[p,q]=P((i-(k-1)/2)*2.4,.22);boite(u,v,a,.85,.21,y+.42,y+.47,bois);boite(p,q,a,.85,.025,y+.55,y+.85,bois);for(const s of [-.7,.7]){const [c,d]=P((i-(k-1)/2)*2.4+s,0);boite(c,d,a,.03,.2,y,y+.42,metal)}post(u,v,.42,.85)}
  },
  fontaine(x,z,l,w,a,n,rgb,y){
   const r=clamp(min(l,w)/2,.7,3);cylindre(x,z,r,y-.2,y+.52,lin('#b7b2a6'),16);cylindre(x,z,r*.86,y+.5,y+.54,lin('#4aa3b8'),16);cylindre(x,z,.2,y,y+1.45,lin('#a7a297'),8);post(x,z,r,1.4)
  },
  velos(x,z,l,w,a,n,rgb,y){
   const k=clamp(n||Math.round(l/.7),2,14),P=local(x,z,a);
   for(let i=0;i<k;i++){const [u,v]=P((i-(k-1)/2)*.75,0);boite(u,v,a,.02,.4,y+.75,y+.79,metal);for(const t of [-.38,.38]){const [p,q]=P((i-(k-1)/2)*.75,t);poteau(p,q,y,y+.77,metal,.02)}
    if((i*5)%3){const c=lin(['#a8322c','#26364a','#2c7a5c','#d0a52a'][i%4]);for(const t of [-.5,.5]){const [p,q]=P((i-(k-1)/2)*.75+.18,t);boite(p,q,a,.015,.3,y+.05,y+.65,lin('#1c1d1f'))}const [p,q]=P((i-(k-1)/2)*.75+.18,0);boite(p,q,a,.02,.42,y+.5,y+.56,c);boite(p,q,a,.06,.1,y+.82,y+.87,lin('#1c1d1f'))}}
  },
  caravane(x,z,l,w,a,n,rgb,y){boite(x,z,a,l/2,w/2,y+.45,y+2.55,blanc);boite(x,z,a,l/2+.01,w/2+.01,y+1.45,y+1.95,lin('#2a3035'));for(const t of [-1,1]){const [u,v]=local(x,z,a)(0,t*w*.4);boite(u,v,a,.32,.1,y,y+.6,lin('#151515'))}solide(x,z,a,l/2,w/2,2.5)},
  panneaux_solaires(){},place_parc(){}
 };
 // Les cases de stationnement sont peintes sur le sol relevé.
 mesures.cases=mesures.objets.filter(o=>o[0]==='place_parc');
 for(const [type,x,z,l,w,a,n,rgb] of mesures.objets){if(dessins[type]&&inPlay([x,z]))dessins[type](x,z,l,w,a,n,rgb,groundY(x,z))}
 for(const [x,z,proue,l,,,terre] of mesures.bateaux||[])if(terre&&inPlay([x,z])){
  // Bateau à terre : deux berceaux sous la coque.
  const a=proue*pi/180,P=local(x,z,a),y=groundY(x,z),d=min(1.1,l*.15);solide(x,z,a,l/2,d+.15,1.6);
  for(const s of [-l*.27,l*.2]){const [u,v]=P(s,0);boite(u,v,a,.07,d,y,y+.36,bois);for(const t of [-d,d]){const [m,n]=P(s,t);boite(m,n,a,.05,.05,y,y+.85,metal)}}
 }
 // Parking de Beausobre, passage 236. Recentrer la voiture dans sa
 // rangée avant de générer ensemble son volume visible et son emprise.
 for(const q of mesures.garees||[])if(hypot(q[0]-268.5,q[1]+1827)<.09){
  q[0]=268.2;q[1]=-1828.69
 }
 const parc=new Map();
 for(const [x,z,cap,l,rgb,type=0] of mesures.garees||[])if(inPlay([x,z])){
  if(type){fourgon(x,z,cap,l,rgb,type);continue}
  const k=Math.floor(x/tuile)+'/'+Math.floor(z/tuile);if(!parc.has(k))parc.set(k,[]);parc.get(k).push([x,z,cap,l,rgb]);solide(x,z,cap,l/2,.86,1.4)
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
 for(const g of lots.values()){const m=displayBlock(buffer(g),mat);m.name='Équipements relevés'}
 modeleVoiture();
 const tole=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.25,side:T.DoubleSide}),formes=[[buffer(auto.peinture),tole,'Voitures garées'],[buffer(auto.detail),mat,'Vitres et roues garées']];
 for(const f of formes)if(!f[0].attributes.normal)f[0].computeVertexNormals();
 for(const liste of parc.values()){
  let cx=0,cz=0;for(const v of liste){cx+=v[0]/liste.length;cz+=v[1]/liste.length}
  const rayon=max(...liste.map(v=>hypot(v[0]-cx,v[1]-cz)))+3,centre=new T.Vector3(cx,groundY(cx,cz),cz);
  for(const [geo,matiere,nom] of formes){
   const m=new T.InstancedMesh(geo,matiere,liste.length),M=new T.Matrix4();
   liste.forEach(([x,z,cap,l,rgb],i)=>{
    // La voiture suit la pente de sa place.
    const ca=cos(cap),sa=sin(cap),d=1.3,av=groundY(x+ca*d,z+sa*d),ar=groundY(x-ca*d,z-sa*d),g1=groundY(x-sa*.7,z+ca*.7),g2=groundY(x+sa*.7,z-ca*.7);
    const X=new T.Vector3(ca*2*d,av-ar,sa*2*d).normalize(),Z=new T.Vector3(-sa*1.4,g1-g2,ca*1.4).normalize(),Y=Z.clone().cross(X).normalize(),k=l/4.3,h=.97+.07*sin(x*3+z);
    M.makeBasis(X.multiplyScalar(k),Y.multiplyScalar(h),Z).setPosition(x,(av+ar)/2,z);m.setMatrixAt(i,M);
    if(matiere===tole){const n=(rgb[0]+rgb[1]+rgb[2])/3;m.setColorAt(i,new T.Color(...teinte(rgb.map(v=>clamp(n+(v-n)*1.2,14,236)))))}
   });
   m.name=nom;m.receiveShadow=true;m.frustumCulled=true;m.boundingSphere=new T.Sphere(centre,rayon);m.userData.bounds={center:centre,radius:rayon};scene.add(m);renderBlocks.push(m)
  }
 }
}
// Chaque module livre ses lots par secteur : ceux de même matière sont réunis ici, pour un seul dessin au lieu de dix.
{
 const groupes=new Map(),avant=renderBlocks.length;
 for(const b of renderBlocks){
  const g=b.geometry;if(b.isInstancedMesh||!b.isMesh||Array.isArray(b.material)||b.material.transparent||g.groups.length||Object.keys(b.userData).length||b.children.length||b.parent!==scene||b.position.lengthSq()||b.rotation.x||b.rotation.y||b.rotation.z||b.scale.x!==1||b.customDepthMaterial)continue;
  if(!g.boundingSphere)g.computeBoundingSphere();const {center,radius}=g.boundingSphere;if(!(radius<140))continue;
  const cle=[b.material.uuid,b.name,b.receiveShadow,!!g.index,Object.entries(g.attributes).map(([k,a])=>k+a.itemSize+a.array.constructor.name+a.normalized).sort(),Math.floor(center.x/120),Math.floor(center.z/120)].join('|');
  if(!groupes.has(cle))groupes.set(cle,[]);groupes.get(cle).push(b)
 }
 const ote=new Set(),neufs=[];
 for(const L of groupes.values()){
  if(L.length<2)continue;const g=new T.BufferGeometry();
  for(const [k,a] of Object.entries(L[0].geometry.attributes)){
   const n=L.reduce((s,b)=>s+b.geometry.attributes[k].array.length,0),t=new a.array.constructor(n);let i=0;for(const b of L){const q=b.geometry.attributes[k].array;t.set(q,i);i+=q.length}
   const q=new T.BufferAttribute(t,a.itemSize,a.normalized);if(a.isFloat16BufferAttribute)q.isFloat16BufferAttribute=true;g.setAttribute(k,q)
  }
  if(L[0].geometry.index){
   const n=L.reduce((s,b)=>s+b.geometry.index.count,0),t=g.attributes.position.count>65535?new Uint32Array(n):new Uint16Array(n);let i=0,o=0;
   for(const b of L){const q=b.geometry.index.array;for(let k=0;k<q.length;k++)t[i++]=q[k]+o;o+=b.geometry.attributes.position.count}
   g.setIndex(new T.BufferAttribute(t,1))
  }
  g.computeBoundingSphere();const m=new T.Mesh(g,L[0].material);m.name=L[0].name;m.castShadow=true;m.receiveShadow=L[0].receiveShadow;m.visible=false;neufs.push(m);
  for(const b of L){ote.add(b);scene.remove(b);b.geometry.dispose();b.geometry.attributes={};b.geometry.index=null}
  L.length=0
 }
 const reste=renderBlocks.filter(b=>!ote.has(b));renderBlocks.length=0;for(const b of reste)renderBlocks.push(b);for(const m of neufs){scene.add(m);renderBlocks.push(m)}
 ote.clear();groupes.clear();
 console.info('Lots de dessin : '+avant+' → '+renderBlocks.length)
}
