// Sol de la Grand-Rue relevé sur la photo aérienne swisstopo à 10 cm : voie en pavés de 5,4 m, double rang de dalles grises en caniveau,
// grandes dalles brunes jusqu'aux façades. Mobilier vu de dessus (fontaines, bancs, banc rond) ou recoupé avec les photos de rue (lampadaires).
let surVoieRue=()=>false; // vrai sur les pavés de la voie et ses caniveaux : aucune terrasse n'y déborde
if(maisonsRue.length){
 const AXE=shops.axes[0],lin=h=>new T.Color(h).toArray();
 // Point de l'ancien axe : abscisse depuis la place, écart vers le lac.
 const surAxe=(s,d)=>{let i=1,r=s;for(;i<AXE.length-1;i++){const l=hypot(AXE[i][0]-AXE[i-1][0],AXE[i][1]-AXE[i-1][1]);if(r<=l)break;r-=l}
  const [x,z]=AXE[i-1],[u,v]=AXE[i],l=hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l;return [x+a*r-b*d,z+b*r+a*d]};
 // Bord côté lac de la voie pavée ; au milieu, la courbe à 10 m de l'arbre rond.
 const bord=[...[[0,1.55],[10,1.2],[22,.7],[33,.3],[45,.1],[52,.6],[65,1.2],[85,1.95],[97,2.2],[112,1.9],[130,1.2],[140,.8],[150,.5],[160,.4],[170,.6],[180,1],[188,1.3]].map(q=>surAxe(...q)),
  [145.6,-290],[150.5,-294.4],[154,-297.5],[155.9,-300.9],[156.5,-304.1],[158,-307.5],...[[222,3],[230,2.9],[245,2.8],[262,2.6],[270,2.5],[280,2.3],[300,2.2],[315,2.6],[330,2.9],[340,2.7],[350,1.9],[357,1.35]].map(q=>surAxe(...q))];
 // Courbe passant par les points, puis un repère tous les 1,5 m : x, z, direction, abscisse.
 const fin=[];for(let i=0;i<bord.length-1;i++){const a=bord[max(0,i-1)],b=bord[i],c=bord[i+1],d=bord[min(bord.length-1,i+2)],n=max(2,Math.round(hypot(c[0]-b[0],c[1]-b[1])/1.5));
  for(let k=0;k<n;k++){const t=k/n,h=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);fin.push([h(0),h(1)])}}
 fin.push(bord.at(-1));
 let S=0;const rep=fin.map(([x,z],i)=>{const a=fin[max(0,i-1)],b=fin[min(fin.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);if(i)S+=hypot(x-fin[i-1][0],z-fin[i-1][1]);return {x,z,u:(b[0]-a[0])/l,v:(b[1]-a[1])/l,s:S}});
 const VOIE=5.4,RIGOLE=.92,pt=(r,d)=>[r.x-r.v*d,r.z+r.u*d]; // d vers le lac
 // Distance du bord à la façade, en suivant la perpendiculaire ; ouverture de rue : largeur courante.
 const facade=(r,sens)=>{let best=null;for(const c of ['lac','mont','place'])for(const m of mursRue[c]){const nx=-r.v*sens,nz=r.u*sens,k=nx*m.bz-nz*m.bx;if(abs(k)<.3)continue;const X=m.x-r.x,Z=m.z-r.z,t=(X*m.bz-Z*m.bx)/k,q=(X*nz-Z*nx)/k;if(t>0&&t<14&&q>-.1&&q<m.s1-m.s0+.1&&(best===null||t<best))best=t}return best};
 // Pose un quadrilatère sur le relief exact : découpe aux deux triangles de chaque maille de 2 m.
 const coupe=(P,n,m,c)=>{const o=[];let a=P.at(-1);if(!a)return o;let e=a[0]*n+a[1]*m-c;for(const b of P){const f=b[0]*n+b[1]*m-c;if((f<0)!==(e<0)){const t=e/(e-f);o.push(a.map((v,i)=>v+t*(b[i]-v)))}if(f>=0)o.push(b);a=b;e=f}return o};
 const poser=(g,Q,haut)=>{const xs=Q.map(q=>q[0]),zs=Q.map(q=>q[1]);
  for(let x=Math.floor(min(...xs)/2)*2;x<max(...xs);x+=2)for(let z=Math.floor(min(...zs)/2)*2;z<max(...zs);z+=2){const c=coupe(coupe(coupe(coupe(Q,1,0,x),-1,0,-x-2),0,1,z),0,-1,-z-2);
   for(const s of [-1,1]){const t=coupe(c,s,s,(x+z+2)*s);for(let k=2;k<t.length;k++)for(const j of [0,k,k-1]){const [X,Z,U,V]=t[j];g.p.push(X,groundY(X,Z)+haut,Z);g.uv.push(U,V)}}}};
 // Textures : graine fixe, raccord sur les quatre bords. Porphyre brun-rouge, joints clairs ; dalles grises des caniveaux.
 const texture=(l,h,f)=>{const s=canvas(l,h),c=s.getContext('2d');let n=9241;f(c,()=>((n=n*16807%2147483647)/2147483647));const m=new T.CanvasTexture(s);m.wrapS=m.wrapT=T.RepeatWrapping;m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m};
 const pierre=(c,r,x,y,w,h,ray,L)=>{const teinte=r();c.fillStyle=`hsl(${teinte<.7?10+r()*12:22+r()*12},${teinte<.12?3+r()*3:7+r()*9}%,${L+r()*12}%)`;
  for(const o of [0,-1024])if(!o||x+w>1024){c.beginPath();c.roundRect(x+o,y,w,h,ray);c.fill();c.save();c.clip();c.fillStyle='rgba(255,244,225,.15)';c.fillRect(x+o,y,w,2.4);c.fillStyle='rgba(20,12,8,.24)';c.fillRect(x+o,y+h-3,w,3);c.restore()}};
 const grain=(c,r,n)=>{for(let i=0;i<n;i++){c.fillStyle=r()>.5?'rgba(250,232,205,.10)':'rgba(30,20,14,.13)';c.fillRect(r()*1024,r()*1024,1+r()*2.2,1+r()*2.2)}};
 // Rangs en travers de la rue : u = travers, v = longueur.
 const paves=texture(1024,1024,(c,r)=>{c.fillStyle='#a29a8e';c.fillRect(0,0,1024,1024);const R=21,h=1024/R;for(let j=0;j<R;j++){let x=r()*40;const fin=x+1024;while(x<fin-8){const w=min(fin-x,44+r()*30),l=fin-x-w<30?fin-x:w;pierre(c,r,x+2.6,j*h+2.6,l-5.2,h-5.2,7,33);x+=l}}grain(c,r,26000)});
 const dalles=texture(1024,1024,(c,r)=>{c.fillStyle='#a69d90';c.fillRect(0,0,1024,1024);const R=10,h=1024/R;for(let j=0;j<R;j++){let x=r()*120;const fin=x+1024;while(x<fin-8){const w=min(fin-x,110+r()*120),l=fin-x-w<90?fin-x:w;pierre(c,r,x+2.2,j*h+2.2,l-4.4,h-4.4,3,34);x+=l}}grain(c,r,30000)});
 const rigole=texture(256,1024,(c,r)=>{c.fillStyle='#3a3734';c.fillRect(0,0,256,1024);for(const [x,w,n,L] of [[9,138,3,60],[152,100,4,52]])for(let j=0;j<n;j++){const h=1024/n;c.fillStyle=`hsl(${32+r()*14},${4+r()*4}%,${L+r()*7}%)`;c.fillRect(x,j*h+2.5,w,h-5);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(x,j*h+2.5,3,h-5)}
  for(let i=0;i<9000;i++){c.fillStyle=r()>.5?'rgba(255,255,255,.12)':'rgba(20,20,20,.13)';c.fillRect(r()*256,r()*1024,1+r()*1.6,1+r()*1.6)}});
 const couche=(nom,map,U,V,haut,bornes)=>{let g={p:[],uv:[]},dep=0;const vider=()=>{if(!g.p.length)return;const m=displayBlock(buffer(g),new T.MeshLambertMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.name=nom;m.castShadow=false;m.userData.noShadow=true;g={p:[],uv:[]}};
  for(let i=1;i<rep.length;i++){const a=rep[i-1],b=rep[i],A=bornes(a),B=bornes(b);if(A&&B){const Q=[[a,A[0]],[a,A[1]],[b,B[1]],[b,B[0]]].map(([r,d])=>[...pt(r,d),(d-A[2])/U,r.s/V]);poser(g,Q,haut)}if(b.s-dep>60){vider();dep=b.s}}vider()};
 const larg=rep.map(r=>[1,-1].map(s=>facade(r,s)));const cote=(r,k)=>{const i=rep.indexOf(r),v=larg[i][k];if(v!==null)return max(v,larg[i-1]?.[k]??0,larg[i+1]?.[k]??0)+.3;let p=null,q=null;for(let j=1;j<14&&(p===null||q===null);j++){p??=larg[i-j]?.[k]??null;q??=larg[i+j]?.[k]??null}return p===null&&q===null?7:min(9,max(p??0,q??0))+.6};
 couche('Grand-Rue · pavés',paves,3,3,.03,r=>[-VOIE,0,0]);
 couche('Grand-Rue · caniveau',rigole,RIGOLE,2.7,.031,r=>[0,RIGOLE,0]);
 couche('Grand-Rue · caniveau',rigole,-RIGOLE,2.7,.031,r=>[-VOIE-RIGOLE,-VOIE,-VOIE]);
 couche('Grand-Rue · dalles',dalles,3.4,3.4,.03,r=>[RIGOLE,max(RIGOLE+.05,cote(r,0)),0]);
 couche('Grand-Rue · dalles',dalles,3.4,3.4,.03,r=>[-max(VOIE+RIGOLE+.05,cote(r,1)),-VOIE-RIGOLE,0]);

 // Place de l'Hôtel-de-Ville : mêmes grandes dalles brunes, jusqu'au fond des arcades.
 if(typeof dessinerPlaceVille==='function'){const W=[[88.4,-203.4],[93.4,-198.2],[98.4,-193],[101.2,-189],[109.8,-180.8],[118.5,-172.6]],K=[[101.2,-212.8],[107,-207.3],[112.8,-201.6],[116.4,-198.2],[122.4,-192.6],[129.2,-186.4]],g={p:[],uv:[]},uv=([x,z])=>[x,z,(x*.69+z*.72)/3.4,(z*.69-x*.72)/3.4];
  for(let i=1;i<W.length;i++)poser(g,[W[i-1],K[i-1],K[i],W[i]].map(uv),.027);
  const m=displayBlock(buffer(g),new T.MeshLambertMaterial({map:dalles,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.name='Place de l’Hôtel-de-Ville · dalles';m.castShadow=false;m.userData.noShadow=true}

 // Mobilier. Repère local : a le long de la rue, b vers le lac.
 const poste=(s,d)=>{const [x,z]=surAxe(s,d);let r=rep[0],k=1e9;for(const q of rep){const e=hypot(q.x-x,q.z-z);if(e<k){k=e;r=q}}const y=walkSurface(x,z)??groundY(x,z);return {x,z,at:(a,b,h)=>[x+r.u*a-r.v*b,y+.03+h,z+r.v*a+r.u*b]}};
 const tourne=(P,R0,R1,h0,h1,n,col,f=1)=>{for(let i=0;i<n;i++){const a=i*tau/n+pi/n,b=(i+1)*tau/n+pi/n;face(P.at(cos(a)*R0,sin(a)*R0*f,h0),P.at(cos(b)*R0,sin(b)*R0*f,h0),P.at(cos(b)*R1,sin(b)*R1*f,h1),P.at(cos(a)*R1,sin(a)*R1*f,h1),col)}};
 // Lampadaire : fût noir à pied renflé, cône de verre, large disque penché. Les bannières d'été sont unies, sans texte.
 const NOIR='#1d2022';
 const lampadaire=(s,d,banniere)=>{const P=poste(s,d);tourne(P,.13,.13,-.05,.62,10,NOIR);tourne(P,.13,.06,.62,.72,10,NOIR);tourne(P,.06,.048,.72,3.86,8,NOIR);tourne(P,.05,.2,3.86,4.12,12,'#e9e6d8');
  const D=(a,h)=>P.at(cos(a)*.43,sin(a)*.43,h+cos(a)*.055);for(let i=0;i<20;i++){const a=i*tau/20,b=(i+1)*tau/20;face(P.at(0,0,4.13),D(a,4.13),D(b,4.13),P.at(0,0,4.13),'#dcd9cc');face(P.at(0,0,4.23),D(a,4.19),D(b,4.19),P.at(0,0,4.23),'#2b2f32');face(D(a,4.13),D(b,4.13),D(b,4.19),D(a,4.19),NOIR)}
  if(banniere){beam(P.at(0,0,3.7),P.at(0,.78,3.7),.03,.03,NOIR);beam(P.at(0,0,2.3),P.at(0,.78,2.3),.025,.025,NOIR);face(P.at(0,.1,2.3),P.at(0,.76,2.3),P.at(0,.76,3.68),P.at(0,.1,3.68),banniere)}
  terraceObstacles.push([P.x,P.z,.16])};
 // Quatre sont situés sur les photos (155,7 ; 208,5 ; 244 ; 285) ; les autres reprennent leur rythme d'environ 40 m.
 for(const q of [[37,1.6],[76,2.9],[116,3.1],[155.4,1.9],[211,4.2],[244,4],[286,-3.9,'#5b62a8'],[325,4,'#5b62a8']])lampadaire(...q);
 // Fontaines : bassin octogonal allongé, garni de plantes, colonne au centre.
 const fontaine=(s,d,L,W,H,obelisque)=>{const P=poste(s,d),c=.45,O=k=>{const l=L/2+k,w=W/2+k,e=c+k*.4;return [[-l+e,-w],[l-e,-w],[l,-w+e],[l,w-e],[l-e,w],[-l+e,w],[-l,w-e],[-l,-w+e]]};
  const mur=(k0,h0,k1,h1,col)=>{const A=O(k0),B=O(k1);for(let i=0;i<8;i++){const j=(i+1)%8;face(P.at(...A[i],h0),P.at(...A[j],h0),P.at(...B[j],h1),P.at(...B[i],h1),col)}};
  mur(.1,-.12,.1,.1,'#a9a498');mur(.1,.1,0,.16,'#bcb7aa');mur(0,.16,0,.62,'#b5b0a3');mur(0,.62,.08,.68,'#c3beb1');mur(.08,.68,.08,.8,'#c6c1b4');mur(.08,.8,-.16,.8,'#cfcabd');mur(-.16,.8,-.16,.55,'#8f8a7e');
  const F=O(-.16);for(let i=1;i<7;i++)face(P.at(...F[0],.66),P.at(...F[i],.66),P.at(...F[i+1],.66),P.at(...F[0],.66),'#3f4a2c');
  let g=Math.round(s*7)+3;const r=()=>((g=g*16807%2147483647)/2147483647);for(let i=0;i<46;i++){const a=(r()-.5)*(L-.75),b=(r()-.5)*(W-.7);if(abs(a)<.3&&abs(b)<.3)continue;const h=.16+r()*.24,e=.1+r()*.1,q=['#4f6b34','#5f7d3c','#3f5a30','#6f8a48'][Math.floor(r()*4)];for(const [x,y] of [[e,0],[0,e],[e*.7,e*.7],[e*.7,-e*.7]])face(P.at(a-x,b-y,.64),P.at(a+x,b+y,.64),P.at(a+x*1.25,b+y*1.25,.66+h),P.at(a-x*1.25,b-y*1.25,.66+h),q);if(r()>.6)beam(P.at(a-.035,b,.7+h),P.at(a+.035,b,.7+h),.07,.07,['#c9553f','#e6d8df','#d7a13a'][Math.floor(r()*3)])}
  if(obelisque){ // fontaine à obélisque du bas de la rue : socle mouluré, fût carré évasé, pomme de pin
   const K=[[.62,.55,1.12,'#a9a59a'],[.72,1.12,1.22,'#b8b4a8'],[.6,1.22,1.34,'#a9a59a']],C=(r,h)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>P.at(a,b,h)),T4=(r0,r1,h0,h1,c)=>{const A=C(r0,h0),B=C(r1,h1);for(let i=0;i<4;i++)face(A[i],A[(i+1)%4],B[(i+1)%4],B[i],i%2?c:'#8f8d86')};
   for(const [r,a,b,c] of K){T4(r,r,a,b,c);face(...C(r,b),'#bdb9ad')}T4(.45,.27,1.34,H-.42,'#a09d94');face(...C(.27,H-.42),'#8a877f');tourne(P,.12,.2,H-.42,H-.3,8,'#7a766e');tourne(P,.2,.2,H-.3,H-.2,8,'#6f6b63');tourne(P,.2,0,H-.2,H,8,'#7a766e');face(P.at(.46,-.14,1.62),P.at(.46,.14,1.62),P.at(.43,.14,1.95),P.at(.43,-.14,1.95),'#c4c0b4')
  }else{
  tourne(P,.27,.27,.55,1.02,8,'#b7b2a5');tourne(P,.27,.17,1.02,1.12,8,'#c4bfb2');tourne(P,.17,.145,1.12,H-.3,8,'#b9b4a7');tourne(P,.145,.25,H-.3,H-.16,8,'#c4bfb2');tourne(P,.25,.25,H-.16,H-.07,8,'#cac5b8');tourne(P,.25,0,H-.07,H,8,'#d0cbbe')}
  for(const e of [-1,0,1]){const [x,,z]=P.at(e*(L-W)/2,0,0);terraceObstacles.push([x,z,W/2+.06])}};
 // Un étal du marché photographié en 2026 avait été lu comme un grillage en travers de la voie.
 const surVoie=(x,z,m=3)=>rep.some(r=>{const d=(z-r.z)*r.u-(x-r.x)*r.v;return abs((x-r.x)*r.u+(z-r.z)*r.v)<1&&d>-VOIE-RIGOLE-m&&d<RIGOLE+m});
 surVoieRue=surVoie;
 mesures.clotures=(mesures.clotures||[]).filter(([,,,p])=>!surVoie((p[0]+p.at(-2))/2,(p[1]+p.at(-1))/2));
 mesures.objets=(mesures.objets||[]).filter(o=>!(o[0]==='fontaine'&&hypot(o[1]-206.8,o[2]+372.5)<4));
 fontaine(41.9,2.5,3.1,2.2,3.9,true);fontaine(158.2,3,3.3,1.9,2.1);fontaine(299,4.8,4,1.9,2.18);
 // Bancs doubles à lattes, dos à dos, en travers du trottoir.
 const BOIS=['#8d7459','#7f684f','#967d62'];
 const banc=(s,d)=>{const P=poste(s,d);for(const e of [-.78,.78])for(const k of [-1,1]){beam(P.at(k*.08,e,.2),P.at(k*.58,e,.2),.12,.42,'#8b8a86');beam(P.at(k*.1,e,.42),P.at(k*.2,e,.86),.09,.05,'#55565a')}
  for(const k of [-1,1]){for(let i=0;i<5;i++){const a=k*(.2+i*.095);beam(P.at(a,-1,.45),P.at(a,1,.45),.075,.035,BOIS[i%3])}for(let i=0;i<4;i++){const a=k*(.13+(i%2)*.004+.02*(3-i));beam(P.at(a,-1,.56+i*.09),P.at(a,1,.56+i*.09),.03,.07,BOIS[(i+1)%3])}}
  for(const e of [-.6,0,.6]){const [x,,z]=P.at(0,e,0);terraceObstacles.push([x,z,.5])}};
 for(const q of [[146,2.4],[170.7,2.4],[239,4.6],[284.7,3.6]])banc(...q);
 // Banc rond autour de l'arbre du grand magasin.
 {const y=(walkSurface(146.2,-303.2)??groundY(146.2,-303.2))+.03,P={at:(a,b,h)=>[146.2+a,y+h,-303.2+b]};
  for(let i=0;i<6;i++){const r=1.02+i*.1;tourne(P,r,r+.085,.46,.46,24,BOIS[i%3]);tourne(P,r+.085,r+.085,.42,.46,24,'#5f4d3a')}for(let i=0;i<4;i++)tourne(P,.98-i*.015,.97-i*.015,.54+i*.1,.62+i*.1,24,BOIS[i%3]);
  for(let i=0;i<12;i++){const a=i*tau/12,c=cos(a),s=sin(a);beam(P.at(c*1.02,s*1.02,.22),P.at(c*1.56,s*1.56,.22),.08,.44,'#6b6a68')}terraceObstacles.push([146.2,-303.2,1.62])}
 // Pignon blanc nu de l'angle face au grand magasin : une petite baie et une descente d'eau.
 {const at=pignonNu([161.82,-302.46],[177.7,-286.78],12,'#ecebe6',[152,-300]),y=groundY(162.5,-304);const R=(a,b,h0,h1,d,c)=>face(at(a,d,y+h0),at(b,d,y+h0),at(b,d,y+h1),at(a,d,y+h1),c);
  R(4.1,5.9,.55,2.55,.3,'#9aa19f');R(4.25,5.75,.7,2.4,.32,'#39444a');R(4.97,5.03,.7,2.4,.335,'#9aa19f');for(const [a,b] of [[.2,.3]]){R(a,b,.1,9.2,.2,'#a9aeaf')}}
 if(typeof dessinerPlaceVille==='function')dessinerPlaceVille({tourne,BOIS});
 for(const [k,g] of pieces){const o=displayBlock(buffer(g),streetMat);o.name='Grand-Rue · mobilier';pieces.delete(k)}
}
