// Place de l'Hôtel-de-Ville relevée sur des photos libres (Wikimedia Commons), redressées au mètre sur les murs swissBUILDINGS3D :
// hôtel de ville et sa tour, office du tourisme (ancien Casino), arcades de l'autre côté. Aucune image reprise.
// Non photographiés, donc estimés d'après le reste du même bâtiment : pignon du kiosque côté Grand-Rue, façade de la banque côté rue.
// Les murs eux-mêmes sont décrits comme les maisons de la rue (COTES_RUE.hdv, sud, office, officeS, arc, banqueS).
const GAL=3; // profondeur du passage couvert, m
{
 const {V,P,S,E,D,B,M}=RZ;
 // Moellons de molasse : quelques pierres plus claires ou plus sombres, hors des fenêtres.
 const pierres=(a,b,y0,y1,et,teintes,graine)=>{let n=graine;const r=()=>(n=n*48271%2147483647)/2147483647,L=[];
  for(let y=y0,j=0;y<y1-.3;y+=.43,j++)for(let s=a+(j%2)*.45+.02;s<b-.5;){const l=min(.7+r()*.7,b-.04-s);if(r()<.42&&!et.some(([p,q,C,w])=>y+.43>p-.2&&y<q+.4&&C.some(c=>abs((c[0]??c)-s-l/2)<w/2+l/2+.42)))L.push([s+.01,s+l-.01,y+.01,y+.41,.006,teintes[Math.floor(r()*teintes.length)]]);s+=l}return L};
 const MOL=['#a68f70','#b9a486','#a99a80','#9d8568','#b49f84'];
 // Galerie : mur extérieur percé d'arcs, piles épaisses, plafond. arcs : [axe, largeur, clé].
 const galerie=(at,w,arcs,h,creux,o={})=>{
  const F=.17,I=F-.62,mur=o.mur,fonce=o.fonce,A=[...arcs].sort((p,q)=>p[0]-q[0]);
  for(const [d,c] of [[F,mur],[I,fonce]]){const Q=(p,r,b,t)=>r-p>.004&&face(at(p,d,b),at(r,d,b),at(r,d,t),at(p,d,t),c);let s=0;
   for(const [m,l,k] of A){Q(s,m-l/2,creux,h);const R=l/2,y=k-R,n=12;for(let i=0;i<n;i++){const a=pi-i*pi/n,b=pi-(i+1)*pi/n,x=m+cos(a)*R,z=m+cos(b)*R;face(at(x,d,y+sin(a)*R),at(z,d,y+sin(b)*R),at(z,d,h),at(x,d,h),c)}s=m+l/2}Q(s,w,creux,h)}
  let s=0;const bords=[];
  for(const [m,l,k] of A){const R=l/2,y=k-R,n=12;bords.push([s,m-R]);s=m+R;
   for(const x of [m-R,m+R])face(at(x,I,creux),at(x,F,creux),at(x,F,y),at(x,I,y),o.tableau);
   for(let i=0;i<n;i++){const a=pi-i*pi/n,b=pi-(i+1)*pi/n,p=[m+cos(a)*R,y+sin(a)*R],q=[m+cos(b)*R,y+sin(b)*R];face(at(p[0],I,p[1]),at(p[0],F,p[1]),at(q[0],F,q[1]),at(q[0],I,q[1]),o.tableau);
    if(o.arc){const e=.24,P=(t,r)=>[m+cos(t)*(R+r),y+sin(t)*(R+r)],[A0,A1,B1,B0]=[P(a,0),P(a,e),P(b,e),P(b,0)];face(...[A0,A1,B1,B0].map(([x,z])=>at(x,F+.03,z)),i%2?o.arc:o.arc2||o.arc)}}}
  bords.push([s,w]);
  for(const [p,r] of bords)if(r-p>.05){for(const [d0,d1] of [[F,F+.05],[I-.05,I]])for(const [x,z] of [[p,r]]){const d=d0===F?d1:d0;face(at(x,d,creux),at(z,d,creux),at(z,d,.42),at(x,d,.42),o.socle);face(at(x,d0,.42),at(z,d0,.42),at(z,d1,.42),at(x,d1,.42),o.socle)}
   const n=max(1,Math.ceil((r-p)/.5));for(let i=0;i<n;i++){const [x,,z]=at(p+(r-p)*(i+.5)/n,(F+I)/2,0);terraceObstacles.push([x,z,.34])}}
  face(at(0,I,h-.03),at(w,I,h-.03),at(w,F-GAL,h-.03),at(0,F-GAL,h-.03),o.plafond||'#e6e0d2');
  for(let t=1.2;t<w-.6;t+=2.8)for(const e of [0]){const d=(I+F-GAL)/2;face(at(t-.16,d-.16,h-.045),at(t+.16,d-.16,h-.045),at(t+.16,d+.16,h-.045),at(t-.16,d+.16,h-.045),'#fff3d2')}
 };
 // ---- Arcades. N° 79 : maison basse à large avant-toit ; maison jaune à volets gris ; banque.
 const dalle={plafond:'#e2dccd'};
 rue('arc',0,13.73,{mur:'#ddd2bd',enc:'#c9bda6',vol:'#ddd8cb',cad:'#efece2',h:10.2,dy:0,r0:3.75,recul:GAL,av:1.9,pl:1.1,bois:'#e0cfae',rive:'#3d434c',toit:'#7a5a48',
  et:[[4.6,6.4,[2.9,5.9,8.9,11.9],.95,'v'],[7.9,9.7,[2.9,5.9,8.9,11.9],.95,'v']],cor:[[3.75,.18,.12],[7,.16,.1]],
  apres:({at,w,creux})=>galerie(at,w,[[2.55,2.15,3.05],[5.45,2.15,3.15],[8.45,2.25,3.25],[11.55,2.25,3.35]],3.75,creux,{mur:'#d9cfba',fonce:'#cfc5b0',tableau:'#c6bca6',socle:'#cfc8b8',...dalle}),
  rez:[[0,7,'kiosque',[M(0,7,0,3.75,'#e6e0d2'),V(.6,2.9,.5,2.7,'#5a4636',2),P(3.05,4,0,2.7,'#5a4636'),V(4.15,6.4,.5,2.7,'#5a4636',2)]],
   [7,13.73,'vide',[M(7,13.73,0,3.75,'#e6e0d2'),P(8.1,9.2,0,2.6,'#6b4a36',1,{s:'bois',e:'#cfc5b0'}),V(10.4,12.4,.8,2.6,'#5a4636',2,1,{s:'rideau'})]]]});
 rue('arc',13.73,23.95,{mur:'#dcc79e',enc:'#cbb68c',vol:'#8d97a3',cad:'#efece2',h:12.5,dy:0,r0:3.9,recul:GAL,av:.95,pl:.2,bois:'#e2d6bd',rive:'#4a4d50',
  et:[[5,6.7,[16.25,18.95,22],.95,'cvb',{lar:0,hb:.12}],[7.95,9.65,[16.25,18.95,22],.95,'cvb',{hb:.12}],[10.45,11.75,[16.25,18.95,22],.9,'v']],cor:[[3.9,.18,.12],[7.35,.16,.1],[10,.14,.09]],ch:[13.73],gout:[23.75],
  bl:[16.25,18.95,22].flatMap(t=>[[t-.75,t+.75,4.6,4.88,.03,'#d2bd92'],[t-.75,t+.75,7.6,7.83,.03,'#d2bd92']]),
  apres:({at,w,creux})=>galerie(at,w,[[1.75,1.35,3.4],[4.75,2.65,3.5],[8.05,1.5,3.65]],3.9,creux,{mur:'#c9bb9c',fonce:'#bfb193',tableau:'#b3a588',socle:'#cfc9ba',arc:'#cdbf9f',arc2:'#c2b494',...dalle}),
  rez:[[13.73,23.95,'medical',[M(13.73,23.95,0,3.9,'#e2dac8'),V(14.6,16.6,.8,2.7,'#5a4636',2,1,{s:'depoli'}),P(17.6,19,0,2.7,'#6b4a36',2,{s:'bois',e:'#cbbd9f'}),V(20.2,23,.8,2.7,'#5a4636',3,1,{s:'depoli'}),B(19.2,19.5,1.4,1.9,.17,.2,'#c9ccca')]]]});
 rue('arc',23.95,38,{mur:'#e3d9c4',enc:'#cfc4ab',vol:'#8d9aa0',cad:'#efece2',h:14.5,dy:0,r0:3.95,recul:GAL,av:.95,pl:.2,cons:16,bois:'#e2dac6',rive:'#4a4d50',
  et:[[4.9,6.6,[26.05,28.85,31.55,34.35],1,'b',{hb:.5}],[8.3,10.2,[26.05,28.85,[31.5,1.2,'B'],34.35],1,'b',{hb:.5,lar:1}],[11.6,13,[26.05,28.85,31.55,34.35],1,'']],cor:[[3.95,.2,.13],[7.5,.16,.1],[11,.14,.09]],ch:[23.95,38],
  apres:({at,w,creux})=>{galerie(at,w,[[2.1,2.2,3.4],[4.9,2.2,3.4],[7.6,2.2,3.4],[10.4,2.2,3.4]],3.95,creux,{mur:'#d3c8b0',fonce:'#c9beA6'.toLowerCase(),tableau:'#bfb49c',socle:'#c9c3b4',arc:'#d8cdb5',arc2:'#cdc2a9',...dalle});
   const [a,y,b]=at(6.25,.25,3.68),[c,,d]=at(6.25,1.25,3.68);sign('BCV',a,y,b,Math.atan2(c-a,d-b),1.5,.36,'#23734b')},
  rez:[[23.95,38,'banque',[M(23.95,38,0,3.95,'#dfd6c2'),V(24.7,27,.4,2.9,'#5a5f60',2),V(27.4,29.6,.4,2.9,'#5a5f60',2),P(30.2,32,0,2.9,'#5a5f60',2),V(32.6,34.8,.4,2.9,'#5a5f60',2),['boite',35.3,36.4,.7,1.9,.17,.3,'#23734b','','',0,0,'simple',''],['boite',35.45,36.25,1.25,1.7,.3,.32,'#2b3a40','','',0,0,'simple','']]]]});
 // ---- Pignon de la banque côté rue (estimé) : le passage y débouche par un arc.
 rue('banqueS',0,20.3,{mur:'#e3d9c4',enc:'#cfc4ab',vol:'#8d9aa0',cad:'#efece2',h:14.5,dy:0,r0:3.95,av:.95,pl:.2,cons:22,bois:'#e2dac6',rive:'#4a4d50',
  et:[[4.9,6.6,[2.4,6.3,10.2,14.1,18],1,'b',{hb:.5}],[8.3,10.2,[2.4,6.3,10.2,14.1,18],1,'b',{hb:.5,lar:1}],[11.6,13,[2.4,6.3,10.2,14.1,18],1,'']],cor:[[3.95,.2,.13],[7.5,.16,.1],[11,.14,.09]],ch:[0,20.3],
  apres:({at,creux})=>galerie(at,3.9,[[2.15,2.1,3.4]],3.95,creux,{mur:'#d3c8b0',fonce:'#c9bea6',tableau:'#bfb49c',socle:'#c9c3b4',arc:'#d8cdb5',arc2:'#cdc2a9'}),
  rez:[[3.9,20.3,'banque',[M(3.9,20.3,0,3.95,'#d3c8b0'),V(5.2,7.4,.6,3.1,'#5a5f60',2,1,{f:.8,e:'#cfc4ab'}),V(9.1,11.3,.6,3.1,'#5a5f60',2,1,{f:.8,e:'#cfc4ab'}),V(13,15.2,.6,3.1,'#5a5f60',2,1,{f:.8,e:'#cfc4ab'}),P(17.1,18.9,0,3.1,'#5a5f60',2,{f:.8,e:'#cfc4ab'})]]]});
 // ---- Pignon nord du n° 79 (estimé) : kiosque et sortie du passage sur la Grand-Rue.
 rue('place',0,10.95,{mur:'#ddd2bd',enc:'#c9bda6',vol:'#ddd8cb',cad:'#efece2',h:10.2,dy:0,r0:3.75,av:1.1,pl:.4,bois:'#e0cfae',rive:'#3d434c',toit:'#7a5a48',
  et:[[4.6,6.4,[1.9,5.4,8.9],.95,'v'],[7.9,9.6,[1.9,5.4,8.9],.95,'v']],cor:[[3.75,.18,.12],[7,.16,.1]],
  apres:({at,w,creux})=>galerie((t,d,h)=>at(t+w-3.2,d,h),3.2,[[1.6,2.1,3.15]],3.75,creux,{mur:'#d9cfba',fonce:'#cfc5b0',tableau:'#c6bca6',socle:'#cfc8b8'}),
  rez:[[0,7.75,'kiosque',[M(0,7.75,0,3.75,'#d9cfba'),V(.6,2.9,.4,2.8,'#3a3f45',2),P(3.05,4.1,0,2.8,'#3a3f45'),V(4.25,7.2,.4,2.8,'#3a3f45',3),E(.6,7.2,2.95,3.45,'#1f6fb0','#ffffff','k kiosk'),['presentoir',5.2,5.9,0,1.5,.6,1.1,'#8d9294','#c8453b','#3d6fa5',0,0,'tourniquet','']]]]});
 // ---- Office du tourisme, ancien Casino : six arcs sur la place, quatre sur la rue.
 const blanc={mur:'#f0eee8',enc:'#d8d3c8',vol:'#7f9998',cad:'#e9e6dc',h:12.9,dy:0,r0:5,av:.8,pl:.15,bois:'#e6e2d8',rive:'#4a4d50',toit:'#6b5a50'};
 const travees=(L,b)=>({et:[[5.55,7.25,L,1,'v',{fleurs:1}],[9.2,11.2,L,1,'v']],bl:L.flatMap(t=>[[t-.7,t+.7,7.4,8,.05,'#ddd8cd'],[t-1,t+1,8,8.14,.2,'#cfcabf']]).concat([[0,b,11.9,12.35,.05,'#d8d3c8']]),cor:[[5,.2,.13]],ch:[0,b]});
 const vitres=(L,porte)=>[M(0,99,0,5,'#d9d3c8'),['corniche',0,99,2.85,2.97,0,.05,'#c9c3b7','','',0,0,'',''],...L.map((t,i)=>i===porte?P(t-1.1,t+1.1,0,4.1,'#7a5236',2,{f:1.1,s:'bois',e:'#c9c3b7',l:.3}):V(t-1.1,t+1.1,.12,4.1,'#5a6a6a',2,3,{f:1.1,e:'#c9c3b7',l:.3}))];
 const borne=(L,b)=>L.map(p=>p[2]===99?p.map((v,i)=>i===2?b:v):p);
 {const L=[2.2,5.66,9.12,12.58,16.04,19.5];rue('office',0,22.75,{...blanc,...travees(L,22.75),gout:[.9],rez:[[0,22.75,'voyages',[...borne(vitres(L,5),22.75),E(14.95,17.1,2.2,2.75,'#d9d3c8','#c8322d','morges','vitrine',{p:1})]]]})}
 {const L=[2.6,6.8,11,15.2];rue('officeS',0,17.75,{...blanc,...travees(L,17.75),rez:[[0,17.75,'voyages',borne(vitres(L,-1),17.75)]]})}
 // ---- Hôtel de ville, côté place : de part et d'autre de la tour.
 {const et=[[4.7,6.5,[4],1.5],[8,9.4,[4],1.5]],base={mur:'#b09a7c',enc:'#8f7a60',cad:'#6b4a36',h:10.6,dy:.25,r0:3.9,av:1.1,pl:.1,bois:'#7f5b50',rive:'#75493f',toit:'#5a463c'};
  rue('hdv',0,8.94,{...base,et:et.map(([a,b,c,w])=>[a,b,c,w,'m',{lar:1,fleurs:1,nr:3,nv:4}]),cor:[[3.9,.14,.09],[7.5,.16,.1]],bl:pierres(0,8.94,4.1,10,et,MOL,77),
   rez:[[0,8.94,'galerie',[M(0,8.94,0,4.15,'#b09a7c','#968263','pierre'),P(2.4,3.3,0,2.3,'#6b4a30',1,{f:.44,s:'bois',e:'#8f7a60'}),B(5.4,8.88,0,.85,.17,.24,'#d9d3c2'),V(5.6,7.3,.95,2.9,'#6b4a36',2,2,{f:.7,e:'#8f7a60'})]]]});
  const es=[[4.9,6.6,[2.45],2.25],[8.1,9.7,[2.45],2.25]];
  rue('sud',0,4.48,{...base,et:es.map(([a,b,c,w],i)=>[a,b,c,w,'m',{men:[1/3,2/3],nr:4,nv:6,fleurs:i?1:0}]),cor:[[3.9,.14,.09],[7.5,.16,.1]],bl:pierres(0,4.48,4.1,10,es,MOL,31),gout:[.12],
   rez:[[0,4.48,'galerie',[M(0,4.48,0,4.15,'#b09a7c','#968263','pierre'),B(0,1.35,0,.6,.17,.22,'#d9d3c2'),P(1.5,2.8,0,2.6,'#9a6a34',1,{f:.64,s:'bois',e:'#8f7a60'})]]]})}
 // Mêmes moellons sur la Grand-Rue.
 for(const q of maisonsRue)if(q.c==='place'&&q.a>10&&q.b<32){const et=q.et.map(([a,b,L,w])=>[a,b,L,w]);q.bl=(q.bl||[]).concat(pierres(0,q.b-q.a,4.7,q.h-.4,et,MOL,q.a*9|0))}
}
// Volumes officiels : les murs remplacés par une galerie disparaissent, et le contour de l'immeuble recule pour laisser passer les piétons.
function ouvrirArcades(){
 const L=[...COTES_RUE.arc,...COTES_RUE.banqueS,50].map(q=>typeof q==='number'?shops.fronts[q]:q);let n=0;
 for(const m of volumesRue){const [C,t,mur]=m;for(let i=0;i<mur;i+=3)for(const [x,z,u,v] of L){const l=hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l;
  if([0,1,2].every(k=>{const j=t[i+k]*3,X=C[j]-x,Z=C[j+1]-z,s=X*a+Z*b;return s>-.6&&s<l+.6&&abs(Z*a-X*b)<.75})){t[i+1]=t[i+2]=t[i];n++;break}}}
 // La tour officielle cède la place à la tour dessinée pierre à pierre.
 for(const [C,t] of volumesRue)for(let i=0;i<t.length;i+=3)if([0,1,2].every(k=>{const j=t[i+k]*3;return hypot(C[j]-97.2,C[j+1]+194)<3.75})){t[i+1]=t[i+2]=t[i];n++}
 const h=city.houses.find(h=>{const p=h[1];for(let i=0;i<p.length;i+=2)if(hypot(p[i]-116.4,p[i+1]+193.9)<.4)return true;return false});
 if(h){const p=h[1],o=[];let fait=false;for(let i=0;i<p.length;i+=2){const pres=[[98.8,-210.1],[116.4,-193.9],[126,-184.2],[126.9,-184.5]].some(([x,z])=>hypot(p[i]-x,p[i+1]-z)<.6);
   if(!pres)o.push(p[i],p[i+1]);else if(!fait){fait=true;o.push(98.8+.72*GAL,-210.1-.69*GAL,116.4+.69*GAL,-193.9-.72*GAL,126.9+.69*GAL,-184.5-.72*GAL)}}h[1].splice(0,h[1].length,...o)}
 mesures.massifs=mesures.massifs.filter(([x,z])=>hypot(x-97.7,z+215.5)>3&&hypot(x-117.5,z+179.5)>1.5); // le couvert du platane avait été lu comme une haie
 city.trees.push([97.9,-215.3,8.5]);
 if(mesures.commerces?.rue)mesures.commerces.rue=mesures.commerces.rue.filter(q=>!(q[0]==='panneau'&&hypot(q[1]-102,q[2]+191)<8)&&!(q[0]==='bancomat'&&hypot(q[1]-131.3,q[2]+189)<4)&&!(q[0]==='lettres'&&hypot(q[1]-85,q[2]+203)<3));
 return n
}
ajusterToits();
const mursOuverts=ouvrirArcades();
const zonesDallees=[[88,-204,101.2,-213.4,130.2,-186.2,118.6,-172.3]]; // ni herbe ni feuilles sur ces pavés
// Tour octogonale d'escalier, portail Renaissance, mobilier de la place. Appelé par src/solRue.js, qui fournit la pose des dalles.
function dessinerPlaceVille({tourne,fin,BOIS}){
 const cx=97.2,cz=-194,sol=(x,z)=>walkSurface(x,z)??groundY(x,z),y0=sol(98.8,-198.2),AP=3.06,R=AP/cos(pi/8),a0=Math.atan2(-.906,.42); // un pan porte le portail
 const coin=(i,k=0)=>[cx+cos(a0+(i-.5)*pi/4)*(R+k),cz+sin(a0+(i-.5)*pi/4)*(R+k)];
 const pan=(i,t,d,h)=>{const [x,z]=coin(i),[u,v]=coin(i+1),a=a0+i*pi/4;return [x+(u-x)*t+cos(a)*d,y0+h,z+(v-z)*t+sin(a)*d]};
 const L=2*R*sin(pi/8),Q=(i,a,b,h0,h1,d,c)=>face(pan(i,a/L,d,h0),pan(i,b/L,d,h0),pan(i,b/L,d,h1),pan(i,a/L,d,h1),c);
 const ombre=(h,k)=>'#'+[1,3,5].map(i=>clamp(Math.round(parseInt(h.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
 const bloc=(i,a,b,h0,h1,d0,d1,c)=>{Q(i,a,b,h0,h1,d1,c);for(const [h,k] of [[h1,1.05],[h0,.62]])face(pan(i,a/L,d0,h),pan(i,b/L,d0,h),pan(i,b/L,d1,h),pan(i,a/L,d1,h),ombre(c,k));for(const t of [a,b])face(pan(i,t/L,d0,h0),pan(i,t/L,d1,h0),pan(i,t/L,d1,h1),pan(i,t/L,d0,h1),ombre(c,.82))};
 const HT=18.2-y0,T6=['#a68f70','#b09a7c','#b9a486','#a99a80','#9d8568','#a3917a'];let g=4177;const r=()=>(g=g*48271%2147483647)/2147483647;
 for(let i=0;i<8;i++){
  Q(i,0,L,-.6,HT,0,'#a8937a');
  for(let h=0,j=0;h<HT-.2;h+=.43,j++)for(let s=(j%2)*-.4;s<L;){const l=.7+r()*.6,a=max(0,s),b=min(L,s+l);if(b-a>.12&&r()<.6)Q(i,a+.012,b-.012,h+.012,min(HT,h+.418),.008,T6[Math.floor(r()*6)]);s+=l}
  for(const [h,e,d] of [[4.55,.16,.1],[7.95,.16,.1],[11.55,.16,.1],[HT-2.75,.2,.14]]){const c='#8f7a60',A=k=>coin(i,k*1.08),B=k=>coin(i+1,k*1.08),P=(q,y)=>[q[0],y0+y,q[1]];face(P(A(d),h),P(B(d),h),P(B(d),h+e),P(A(d),h+e),c);face(P(A(0),h+e),P(B(0),h+e),P(B(d),h+e),P(A(d),h+e),ombre(c,1.08));face(P(A(0),h),P(B(0),h),P(B(d),h),P(A(d),h),ombre(c,.6))}
  // Petites baies du haut sur tous les pans, baies d'escalier en hélice sur les pans visibles.
  const baie=(h0,h1,l)=>{const m=L/2;bloc(i,m-l/2-.13,m+l/2+.13,h0-.13,h0,0,.09,'#8f7a60');for(const [a,b] of [[m-l/2-.12,m-l/2],[m+l/2,m+l/2+.12]])bloc(i,a,b,h0,h1,0,.05,'#8f7a60');bloc(i,m-l/2-.12,m+l/2+.12,h1,h1+.13,0,.05,'#8f7a60');Q(i,m-l/2,m+l/2,h0,h1,.02,'#2c343a');for(let k=1;k<4;k++)Q(i,m-l/2,m+l/2,h0+(h1-h0)*k/4-.013,h0+(h1-h0)*k/4+.013,.03,'#6b4a36');for(const t of [-l/2+.03,0,l/2-.03])Q(i,m+t-.02,m+t+.02,h0,h1,.031,'#6b4a36')};
  baie(HT-1.75,HT-.75,.72);if(i===0){baie(5.15,6.5,.66);baie(8.75,10.4,.66);baie(12.2,13.4,.6)}if(i===7){baie(6.3,7.3,.55)}if(i===1)baie(9.6,10.7,.5);
  // Toit : corniche de bois, huit pans de tuiles ocre, arêtiers de cuivre.
  const S=y0+HT,A=coin(i,.62),B=coin(i+1,.62),a=coin(i),b=coin(i+1),top=[cx,S+8.4,cz],bas=[[A[0],S+.12,A[1]],[B[0],S+.12,B[1]]];
  face([a[0],S,a[1]],[b[0],S,b[1]],[B[0],S-.12,B[1]],[A[0],S-.12,A[1]],'#6f5d4c');face([A[0],S-.12,A[1]],[B[0],S-.12,B[1]],bas[1],bas[0],'#4a4f50');
  const N=10,X=(p,k)=>{const e=k/N,f=(1-e)*(1-.22*min(1,e*5));return [cx+(p[0]-cx)*f,p[1]+(top[1]-p[1])*e,cz+(p[2]-cz)*f]};
  for(let k=0;k<N;k++)face(X(bas[0],k),X(bas[1],k),X(bas[1],k+1),X(bas[0],k+1),k%2?'#b39a72':'#a98f68');for(const [k,l] of [[0,1],[1,2],[2,N-.3]])beam(X(bas[0],k),X(bas[0],l),.15,.13,'#7f958f')
 }
 pole([cx,y0+HT+7.9,cz],1.7,.07,'#7f958f');
 // Portail : deux colonnes, arc clavé, fronton à volutes et boules, sur le pan 0.
 {const m=L/2,C='#cdbd96',O='#b8a780',i=0;Q(i,m-1.22,m+1.22,-.5,3.55,.03,'#c3b48f');
  for(let h=0;h<3.4;h+=.42)for(const e of [-1,1])bloc(i,m+e*1.32-.2,m+e*1.32+.2,h+.01,h+.41,0,.05+.02*(h*10%2),h*50%3>1?'#ded6c0':'#cfc3a4');
  for(const e of [-1,1]){const P=(h)=>pan(i,(m+e*.98)/L,.34,h);bloc(i,m+e*.98-.24,m+e*.98+.24,-.5,.85,0,.56,O);const k=[[.85,1,.2],[1,1.08,.17],[2.72,2.86,.17],[2.86,2.98,.22]];pole(P(1.02),1.75,.27,C);const [x,y,z]=P(1);const J=8;for(let j=0;j<J;j++){const a=j*tau/J,b=(j+1)*tau/J;face([x+cos(a)*.16,y,z+sin(a)*.16],[x+cos(b)*.16,y,z+sin(b)*.16],[x+cos(b)*.14,y+1.78,z+sin(b)*.14],[x+cos(a)*.14,y+1.78,z+sin(a)*.14],C)}bloc(i,m+e*.98-.2,m+e*.98+.2,.85,1,.12,.54,C);bloc(i,m+e*.98-.2,m+e*.98+.2,2.78,2.98,.12,.54,C);terraceObstacles.push([P(0)[0],P(0)[2],.28])}
  bloc(i,m-1.3,m+1.3,2.98,3.18,0,.5,C);bloc(i,m-1.22,m+1.22,3.18,3.45,0,.42,'#c6b78f');bloc(i,m-1.36,m+1.36,3.45,3.6,0,.62,C);
  // Porte de bois sous un arc à claveaux.
  const w=.52,k=2.3,n=10;Q(i,m-w,m+w,-.4,k-w,.05,'#5f4128');for(let j=0;j<n;j++){const a=pi-j*pi/n,b=pi-(j+1)*pi/n,F=(t,e,d)=>pan(i,(m+cos(t)*(w+e))/L,d,k-w+sin(t)*(w+e));face(F(a,0,.05),F(b,0,.05),pan(i,m/L,.05,k-w),pan(i,m/L,.05,k-w),'#5f4128');face(F(a,0,.12),F(b,0,.12),F(b,.24,.12),F(a,.24,.12),j%2?'#d8caa6':'#bfae86')}
  for(let h=0;h<k-w;h+=.3)for(const e of [-1,1])bloc(i,m+e*(w+.12)-.12,m+e*(w+.12)+.12,h+.01,h+.29,0,Math.round(h/.3)%2?.12:.09,Math.round(h/.3)%2?'#d8caa6':'#bfae86');Q(i,m-.015,m+.015,-.4,k-w,.056,'#3f2a1a');
  // Fronton : tympan courbe, volutes, deux boules.
  const J=12;for(let j=0;j<J;j++){const s=-1+2*j/J,t=-1+2*(j+1)/J,Y=u=>3.6+.86*Math.pow(cos(u*pi/2),.7)+.05;face(pan(i,(m+s*.82)/L,.3,3.6),pan(i,(m+t*.82)/L,.3,3.6),pan(i,(m+t*.82)/L,.3,Y(t)),pan(i,(m+s*.82)/L,.3,Y(s)),C);face(pan(i,(m+s*.82)/L,.05,Y(s)),pan(i,(m+t*.82)/L,.05,Y(t)),pan(i,(m+t*.82)/L,.42,Y(t)),pan(i,(m+s*.82)/L,.42,Y(s)),O)}
  Q(i,m-.32,m+.32,3.72,4.2,.315,'#b3a27a');for(const e of [-1,1]){const [x,y,z]=pan(i,(m+e*1.06)/L,.32,3.85);pole([x,y-.25,z],.12,.16,O);for(let a=0;a<4;a++)for(let j=0;j<10;j++){const f=q=>-pi/2+q*pi/4,p=(q,u)=>[x+cos(u*tau/10)*cos(f(q))*.22,y+.08+sin(f(q))*.22,z+sin(u*tau/10)*cos(f(q))*.22];face(p(a,j),p(a,j+1),p(a+1,j+1),p(a+1,j),C)}}
  // Marche, drapeau aux couleurs de la ville : bandes rouge et blanche.
  bloc(i,m-1.1,m+1.1,-.5,.12,0,.9,'#c9c3b4')}
 // Potence et cloche sur le pan de droite.
 {const p=(d,h)=>pan(0,.92,d,h);beam(p(0,11.05),p(1,11.05),.06,.06,'#2b2d2e');beam(p(0,11.6),p(1,11.05),.04,.04,'#2b2d2e');const [x,y,z]=p(.7,10.6);for(let j=0;j<8;j++){const a=j*tau/8,b=(j+1)*tau/8;face([x+cos(a)*.22,y,z+sin(a)*.22],[x+cos(b)*.22,y,z+sin(b)*.22],[x+cos(b)*.1,y+.36,z+sin(b)*.1],[x+cos(a)*.1,y+.36,z+sin(a)*.1],'#3f4a45')}}
 for(let i=0;i<8;i++){const [x,z]=coin(i,-.7);terraceObstacles.push([x,z,.95])}
 // Statue blanche à l'angle de la Grand-Rue, entre les deux étages.
 {const x=89.55,z=-203.05,y=sol(89.8,-203.6)+.25;pole([x,y+5.55,z],.35,.5,'#9d8568');pole([x,y+5.9,z],.95,.3,'#efece4');pole([x,y+6.85,z],.2,.12,'#efece4');pole([x,y+7,z],.28,.22,'#f3f0e8');beam([x-.2,y+6.55,z+.1],[x+.1,y+6.3,z-.28],.1,.12,'#efece4')}
 // Bacs de rosiers au pied de la tour.
 for(const i of [6,7]){const p=pan(i,.5,.55,0),y=sol(p[0],p[2]);beam([p[0]-.35,y+.22,p[2]],[p[0]+.35,y+.22,p[2]],.55,.44,'#6f6a60');for(let j=0;j<16;j++){const a=r()*tau,k=r()*.45,h=.5+r()*.95;pole([p[0]+cos(a)*k,y+h-.15,p[2]+sin(a)*k],.3,.28,j%3?'#4a6d3b':'#3c5a32');if(r()>.4)pole([p[0]+cos(a)*k*1.2,y+h,p[2]+sin(a)*k*1.2],.12,.12,'#c25a8a')}terraceObstacles.push([p[0],p[2],.55])}
 // Banc rond et platane à l'angle nord des arcades ; panneau de plan ; bornes devant la rue.
 const pose=(x,z)=>({at:(a,b,h)=>[x+a,sol(x,z)+.03+h,z+b]});
 {const P=pose(97.9,-215.3);for(let i=0;i<5;i++){const q=.95+i*.1;tourne(P,q,q+.085,.46,.46,22,BOIS[i%3])}tourne(P,1.44,1.44,.38,.46,22,'#5f4d3a');for(let i=0;i<10;i++){const a=i*tau/10,c=cos(a),s=sin(a);beam(P.at(c*.98,s*.98,.21),P.at(c*1.4,s*1.4,.21),.08,.42,'#6b6a68')}terraceObstacles.push([97.9,-215.3,1.5])}
 {const P=pose(116.6,-177.8);for(const b of [-.62,.62])beam(P.at(b*.7,b*.72,1.1),P.at(b*.7+.01,b*.72,1.1),.1,2.2,'#5c6264');face(P.at(-.46,-.47,.75),P.at(.46,.47,.75),P.at(.46,.47,2.1),P.at(-.46,-.47,2.1),'#dfe6e2');face(P.at(-.41,-.44,.95),P.at(.45,.44,.95),P.at(.45,.44,1.75),P.at(-.41,-.44,1.75),'#8fb08a');terraceObstacles.push([116.6,-177.8,.6])}
 {const x=112.6,z=-182.6,y=sol(x,z);beam([x-.75,y+.42,z-.72],[x+.75,y+.42,z+.72],.5,.84,'#b9b3a4');beam([x-.7,y+.92,z-.67],[x+.55,y+.92,z+.53],.36,.16,'#c6c0b1');for(const e of [-.5,0,.5])terraceObstacles.push([x+e,z+e*.96,.4])}
 for(let i=0;i<5;i++){const t=(i+.6)/5.2,x=118.7+(127.4-118.7)*t,z=-172.4+(-183.9+172.4)*t,P=pose(x,z);tourne(P,.09,.09,-.05,.85,8,'#3a3f42');tourne(P,.09,.03,.85,.93,8,'#5c6264');terraceObstacles.push([x,z,.14])}
}
