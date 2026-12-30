// Atrium du Pont-Neuf : passage ouvert sur la rue, ascenseur, agence et portes coulissantes à gauche,
// escalier tournant et grande baie à droite, kebab au fond (src/snack.js). Aspect d'après le panorama public de 2017.
const galleryDoors=[];
let galleryOpen=0;
// La largeur des deux vantaux doit rester constante dans le modèle et
// dans la collision. Fermés, les chants des deux cadres se rejoignent.
const galleryOffset=()=>.3+.66*galleryOpen;
function galleryLeafHit(x,z,r){
 if(!snackZone(x,z))return false;
 const [t,d]=snackLocal(x,z);
 return hypot(max(0,abs(t-1.79)-.018),max(0,abs(abs(d-7.6)-galleryOffset())-.3))<r
}
function updateGalleryDoors(x,z,dt){
 if(!galleryOpen&&hypot(x+188.4,z+385)>9)return;
 const [t,d]=snackLocal(x,z);
 const target=abs(t-1.79)<(galleryOpen>0?2.65:2.45)&&abs(d-7.6)<1.9?1:0;
 galleryOpen+=clamp(target-galleryOpen,-1.7*dt,2.9*dt);
 for(let [leaf,s] of galleryDoors)leaf.position.set(...snackPoint(1.79,7.6+s*galleryOffset()))
}
{
 const box=snackBox,P=snackPoint,dark='#4a4d4f',brun='#7c6250',frame='#dfe2dd',base='#8d7c64',creme='#ece6d8',inox='#cfd5d2';
 // Pierre de parement en grandes plaques, joints fins.
 const sheet=canvas(512,512),c=sheet.getContext('2d');
 let seed=813;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 c.fillStyle='#c9b592';c.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){c.fillStyle=rand()>.54?'rgba(83,62,45,.09)':'rgba(255,246,209,.11)';c.fillRect(rand()*512,rand()*512,rand()*6+1,rand()*2+.4)}
 c.strokeStyle='#7d6c55';c.lineWidth=1.6;for(let j=0;j<4;j++)for(let i=0;i<2;i++)c.strokeRect(i*256,j*128,256,128);
 const tx=new T.CanvasTexture(sheet);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 const stone={p:[],c:[],uv:[]};
 const finish=(a,b,c,d,h,j)=>{
  let len=hypot(b-a,d-c);
  for(const [s,k] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){stone.p.push(...P(a+(b-a)*s,c+(d-c)*s,h+(j-h)*k));stone.c.push(1,1,1);stone.uv.push(len*s/2.4,(h+(j-h)*k)/2.4)}
 };
 const glass=new T.MeshPhysicalMaterial({color:0x9aafb0,metalness:.12,roughness:.2,clearcoat:.8,clearcoatRoughness:.12,reflectivity:.52,side:T.DoubleSide,transparent:true,opacity:.2,depthWrite:false});
 const vitre=(a,c,b,e,y,h)=>{
  const g=new T.BufferGeometry(),q=[P(a,c,y),P(b,e,y),P(b,e,h),P(a,c,h)];g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,2,3,0].flatMap(i=>q[i]),3));g.computeVertexNormals();
  scene.add(new T.Mesh(g,glass))
 };
 const bord=d=>-5.3+.0519*d; // la façade du côté de la gare n'est pas tout à fait perpendiculaire à la rue
 // Seuil, trois nez de marche clairs et pavage brun posé en quinconce.
 for(let [d,h] of [[-.955,-.16],[-.57,-.08],[-.2,0]]){box(-1.6,1.6,d,d+.39,-.54,h+.54,'#8b7763');box(-1.6,1.6,d,d+.055,h,.005,'#eee7da')}
 box(-5.3,1.72,-.08,9.5,-.85,.83,'#4d4037');
 for(let j=0;j<27;j++)for(let i=-1;i<14;i++){
  const a=max(-5.28,-5.28+i*.54+(j%2)*.27),b=min(1.72,-5.28+i*.54+(j%2)*.27+.525);
  if(b-a>.05)box(a,b,j*.352,j*.352+.338,-.02,.02,['#ab9079','#b89b82','#a1876f','#b0957e','#c0a288'][(i*i*3+j*7+i*j+99)%5])
 }
 // Plafond de lames blanches, percé au-dessus de l'escalier.
 const trou=[-4.25,-.05,.55,4.05];
 for(let d=0;d<9.5;d+=.19){
  const dans=d>trou[2]&&d<trou[3];
  for(const [a,b] of dans?[[-5.3,trou[0]],[trou[1],1.72]]:[[-5.3,1.72]])box(a,b,d,min(9.5,d+.178),3.075,.06,creme)
 }
 box(-5.3,1.72,-.1,trou[2],3.14,.06,creme);box(-5.3,1.72,trou[3],9.5,3.14,.06,creme);box(-5.3,trou[0],trou[2],trou[3],3.14,.06,creme);box(trou[1],1.72,trou[2],trou[3],3.14,.06,creme);
 for(const [a,b,c,d] of [[trou[0]-.1,trou[0],trou[2],trou[3]],[trou[1],trou[1]+.1,trou[2],trou[3]],[trou[0],trou[1],trou[2]-.1,trou[2]],[trou[0],trou[1],trou[3],trou[3]+.1]])box(a,b,c,d,3.08,2.3,base);
 finish(trou[0]+.01,trou[0]+.01,trou[2],trou[3],3.08,5.38);finish(trou[1]-.01,trou[1]-.01,trou[2],trou[3],3.08,5.38);finish(trou[0],trou[1],trou[2]+.01,trou[2]+.01,3.08,5.38);finish(trou[0],trou[1],trou[3]-.01,trou[3]-.01,3.08,5.38);
 box(trou[0],trou[1],trou[2],trou[3],5.38,.1,creme);
 const spot=new T.MeshBasicMaterial({color:0xfff4da,toneMapped:false}),disque=new T.CylinderGeometry(.095,.095,.024,14);
 for(const t of [-4.7,-2.2,.55])for(const d of [.3,2.2,4.6,6.3,8]){if(t> trou[0]&&t<trou[1]&&d>trou[2]&&d<trou[3])continue;const m=new T.Mesh(disque,spot);m.position.set(...P(t,d,3.062));scene.add(m)}
 // Front sur l'arcade : retour de pierre à gauche, passage libre, colonne ronde, baie basse sur muret.
 box(-5.3,1.72,-.115,.15,2.42,.72,base);finish(-5.31,1.71,-.13,-.13,2.42,3.14);finish(-5.31,1.71,.16,.16,2.42,3.08);
 box(-1.95,-1.62,-.13,.2,-.3,2.76,'#a08c70',true);
 box(-5.3,-1.95,-.06,.34,-.5,.92,'#a08268',true);box(-5.32,-1.93,-.1,.38,.42,.05,'#7d6754');
 vitre(-5.25,.06,-1.95,.06,.47,2.42);for(const t of [-5.2,-4.1,-3,-2])box(t-.03,t+.03,.02,.1,.47,1.95,frame);snackFurniture.push([-5.3,-1.9,0,.12,3]);
 // Mur de gauche : pierre et plaques, ascenseur, agence de voyages, portes du centre commercial.
 box(1.72,1.95,-.1,2.15,-.6,3.7,base,true);finish(1.71,1.71,-.1,2.15,0,3.08);
 for(const [d,y,h] of [[.75,1.45,.16],[.75,1.24,.12],[.75,1.06,.1],[1.28,1.3,.44]])box(1.688,1.705,d,d+.3,y,h,'#d6d3c8');
 box(1.72,2.1,2.15,3.75,-.6,3.7,inox,true);box(1.69,1.72,2.25,3.65,0,2.16,'#b2bab8');box(1.68,1.7,2.35,3.55,2.2,.25,'#c9ceca');box(1.67,1.69,2.7,3.2,2.28,.11,dark);
 vitre(1.675,2.35,1.675,3.55,.05,2.1);for(const d of [2.33,2.93,3.53])box(1.655,1.69,d,d+.04,.02,2.12,frame);box(1.6,1.63,2.2,3.7,.86,.035,inox);box(1.67,1.7,3.62,3.7,1,.3,dark);
 box(1.72,1.95,3.75,4.05,-.6,3.7,base,true);finish(1.71,1.71,3.75,4.05,0,3.08);
 box(1.72,1.9,4.05,6.2,2.02,1.1,'#f3f1ea');box(1.66,1.72,4.1,6.15,2.06,.47,'#c5261f');
 snackPanel(1.655,5.12,2.295,'mur',1.96,.42,896,192,(c,w,h)=>{c.fillStyle='#d3281f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='italic bold 128px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('Voyages',w/2,h*.53)});
 vitre(1.72,4.08,1.72,6.17,.1,2.02);box(1.68,1.76,4.05,6.2,0,.1,frame,true);for(const d of [4.05,6.14])box(1.68,1.77,d,d+.06,0,2.03,frame);snackFurniture.push([1.68,1.8,4.05,6.2,3]);
 box(1.76,4.2,4.06,6.06,-.02,.025,'#a56a3a');box(4.2,4.3,4.05,6.1,0,2.6,'#e9ece9');box(1.8,4.2,6.02,6.08,0,2.6,'#e4e8e6');box(1.8,4.2,4.05,4.1,0,2.6,'#e4e8e6');box(1.8,4.3,4.05,6.1,2.5,.1,'#f6f4ec');
 for(let j=0;j<4;j++){box(2,2.35,4.12,4.8,.45+j*.42,.03,'#c9cdca');for(let i=0;i<4;i++)box(2.03,2.06,4.14+i*.16,4.27+i*.16,.48+j*.42,.27,['#3f88c4','#e7b23a','#d2533a','#4aa07a'][(i+j)%4])}
 snackPanel(1.9,5.45,1.05,'mur',.86,1.42,256,424,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#86c5e8');g.addColorStop(.52,'#d7eef3');g.addColorStop(.56,'#2f8fae');g.addColorStop(1,'#1d6f7f');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#efe1b8';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.8);c.quadraticCurveTo(w*.5,h*.7,w,h*.86);c.lineTo(w,h);c.fill();c.fillStyle='#fff';c.font='bold 40px Arial';c.textAlign='center';c.fillText('Évasion',w/2,70)});
 box(2.9,3.7,4.6,5.5,.7,.05,'#d9d5c8');box(3,3.6,4.7,5.4,0,.7,'#8b8f8c');
 // Bandeau blanc « Bienvenue », tulipes peintes, portes coulissantes automatiques.
 box(1.72,1.9,6.2,9.5,2.38,.74,'#f6f4ee');
 snackPanel(1.712,7.85,2.735,'mur',3.2,.66,1536,316,(c,w,h)=>{
  c.fillStyle='#f6f4ee';c.fillRect(0,0,w,h);c.fillStyle='#7b5596';c.font='bold 150px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('Bienvenue',w*.47,h*.62);
  for(const [x,y,s,col] of [[130,80,44,'#a3437c'],[1395,120,38,'#c8372e']]){c.fillStyle=col;c.beginPath();c.moveTo(x-s,y-s);c.quadraticCurveTo(x-s*.9,y+s*1.2,x,y+s*1.2);c.quadraticCurveTo(x+s*.9,y+s*1.2,x+s,y-s);c.lineTo(x+s*.45,y-s*.2);c.lineTo(x,y-s*1.2);c.lineTo(x-s*.45,y-s*.2);c.fill();c.strokeStyle='#5d9a4a';c.lineWidth=7;c.beginPath();c.moveTo(x,y+s*1.2);c.lineTo(x+8,h);c.stroke()}
 });
 for(const [a,b] of [[6.2,6.32],[6.95,7.02],[8.2,8.27],[9.02,9.14],[9.38,9.5]])box(1.7,1.82,a,b,0,2.38,frame);
 vitre(1.76,6.32,1.76,6.95,.1,2.36);vitre(1.76,8.27,1.76,9.4,.1,2.36);for(const [a,b] of [[6.2,6.98],[8.24,9.5]]){box(1.72,1.8,a,b,.04,.3,'#5f3f7d');snackFurniture.push([1.7,1.84,a,b,3])}
 box(1.7,1.84,6.2,9.5,2.3,.1,frame);box(1.7,1.73,7.45,7.75,2.32,.06,dark);
 snackPanel(1.69,9.25,1.35,'mur',.2,.9,96,432,(c,w,h)=>{c.fillStyle='#ef7d23';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(8,60,w-16,h*.55);c.fillStyle='#444';for(let i=0;i<9;i++)c.fillRect(16,86+i*22,w-34-(i%3)*10,7)});
 const rim=new T.MeshStandardMaterial({color:0xd8dcd8,roughness:.38,metalness:.4});
 for(let s of [-1,1]){
  const leaf=new T.Group();leaf.rotation.y=Math.atan2(-26.6,-29.31);
  const part=(x,y,w,h,mat,d=.036)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,0);leaf.add(mesh)};
  part(0,1.17,.56,2.2,glass,.015);for(let h of [.07,2.24])part(0,h,.6,.09,rim);for(let a of [-.28,.28])part(a,1.15,.045,2.26,rim);
  part(0,.24,.52,.25,new T.MeshLambertMaterial({color:0x5f3f7d}),.02);
  // Deux repères satinés sur le verre et une plinthe en métal brossé.
  const satin=new T.MeshStandardMaterial({color:0xe9ebe2,roughness:.73});
  for(const h of [1.09,1.14])part(0,h,.52,.022,satin,.021);
  part(0,.399,.53,.023,rim,.022);
  leaf.position.set(...P(1.79,7.6+s*galleryOffset()));scene.add(leaf);galleryDoors.push([leaf,s])
 }
 // Glissières et seuil affleurant, sans ressaut artificiel au raccord du carrelage.
 box(1.71,1.88,6.29,9.04,.004,.008,inox);
 for(const t of [1.745,1.81])box(t,t+.014,6.29,9.04,.012,.004,dark);
 // Mail intérieur : carrelage clair, devantures des deux côtés, rideau au bout de la partie ouverte.
 box(1.72,22,6.1,9.1,-.5,.49,'#8b8379');for(let i=0;i<34;i++)for(let j=0;j<5;j++)box(1.74+i*.6,1.74+i*.6+.59,6.1+j*.6,6.1+j*.6+.59,-.012,.014,['#cfc7ba','#c6bdaf','#d6cfc3'][(i*3+j*5+i*j)%3]);
 box(1.9,22,6.1,9.1,2.95,.1,'#f4f1e9');box(1.72,22.1,5.96,6.1,2.3,.7,'#efece4');box(1.72,22.1,9.1,9.24,2.3,.7,'#efece4');
 for(let i=0;i<7;i++){const m=new T.Mesh(new T.PlaneGeometry(1.2,.34),spot);m.rotation.x=pi/2;m.position.set(...P(3.6+i*2.8,7.6,2.94));scene.add(m)}
 box(22,22.12,6,9.2,0,3,'#8d9391',true);for(let i=0;i<14;i++)box(21.985,22,6.1,9.1,.1+i*.205,.025,'#6f7573');
 const commerces=[['VOYAGES','#c5261f',4.4,11.6,0],['BARBIER','#23262b',12.3,21.6,0],['CAFÉ','#6d4427',2.3,11.4,1],['TRAITEUR ITALIEN','#5a6b2e',12.1,21.6,1]];
 for(const [nom,col,a,b,cote] of commerces){
  const d=cote?9.1:6.1,s=cote?1:-1,e=d+s*1.5,lo=min(d,e),hi=max(d,e);
  box(a-.35,a,min(d,d+s*.14),max(d,d+s*.14),0,2.4,'#d8d2c5');box(b,b+.35,min(d,d+s*.14),max(d,d+s*.14),0,2.4,'#d8d2c5');
  box(a,b,min(e,e+s*.1),max(e,e+s*.1),0,2.4,['#e8dcc4','#dfe3e2','#cda977','#eee7d4'][commerces.findIndex(q=>q[0]===nom)]);box(a,b,lo,hi,-.02,.025,'#9c7a55');box(a,b,min(d,d+s*.06),max(d,d+s*.06),0,.12,dark);
  vitre(a,d+s*.03,b,d+s*.03,.12,2.3);for(let q=a;q<=b+.01;q+=(b-a)/5)box(q-.025,q+.025,min(d,d+s*.07),max(d,d+s*.07),.1,2.2,dark);
  snackFurniture.push([a-.4,b+.4,min(d,d+s*.2),max(d,d+s*.2),3]);
  // Les enseignes indiquent l'activité. L'aménagement derrière le verre
  // est une reconstitution générique, sans logo ni photo de devanture.
  const objet=(x,r,l,w,h,k,c)=>{
   const centre=d+s*r;
   box(x-l/2,x+l/2,centre-w/2,centre+w/2,h,k,c)
  };
  const pied=(x,r,h,l,k,c)=>pole(P(x,d+s*r,h),l,k,c);
  const laiton='#ac8f65',bois='#855838',blanc='#f0eade',acier='#545654';
  const n=nom==='VOYAGES'?3:4;
  for(let i=0;i<n;i++){
   const x=a+(i+.5)*(b-a)/n;
   // Plafonniers et traverse des vitrines, dans le volume des locaux.
   objet(x,.74,.67,.26,2.26,.025,'#fff5db');
   if(nom==='VOYAGES'){
    objet(x,.91,1.36,.57,.73,.061,bois);
    for(const dx of [-.58,.58])objet(x+dx,.91,.05,.51,.02,.71,acier);
    pied(x,.84,.79,.19,.042,acier);
    objet(x,.84,.52,.054,.89,.31,'#292f32');
    objet(x,.805,.47,.014,.92,.25,'#567481');
    objet(x+.39,.75,.23,.29,.8,.017,blanc);
    snackPanel(x,d+s*1.48,1.61,'fond',1.15,.84,420,304,(c,w,h)=>{
     c.fillStyle=['#87b6d1','#dda485','#92b5ad'][i];c.fillRect(0,0,w,h);
     c.fillStyle='#fff0c4';c.beginPath();c.arc(302,80,37,0,tau);c.fill();
     for(const [k,teinte] of ['#768b96','#445e65','#334f48'].entries()){
      c.fillStyle=teinte;c.beginPath();c.moveTo(0,h);
      for(let j=0;j<=14;j++)c.lineTo(j*30,116+k*49+37*sin(j*.6+i*3+k)+19*cos(j*1.72+k*3));
      c.lineTo(w,h);c.fill()
     }
     c.fillStyle='#588797';c.fillRect(0,240,w,64);
     c.fillStyle='#e6dfbf';for(let j=0;j<8;j++)c.fillRect(260-j*7,244+6*j,15+6*j,2)
    })
   }else if(nom==='BARBIER'){
    objet(x,1.44,1.07,.065,.78,1.29,'#443a31');
    objet(x,1.397,.96,.025,.84,1.17,'#a9bdc1');
    objet(x,1.21,1.42,.46,.73,.09,bois);
    for(let k=0;k<4;k++)pied(x-.53+.115*k,1.21,.82,.16+.02*(k%3),.069,[blanc,acier,bois,laiton][k]);
    pied(x,.58,0,.055,.44,acier);pied(x,.58,.05,.42,.12,'#abb0ab');
    objet(x,.58,.57,.51,.46,.13,'#392c2a');objet(x,.359,.56,.09,.56,.52,'#473735');
    objet(x,.336,.35,.089,1.08,.12,'#392c2a');
    for(const dx of [-.32,.32])objet(x+dx,.59,.066,.42,.71,.068,'#322a27')
   }else if(nom==='CAFÉ'){
    pied(x,.83,.03,.69,.075,acier);objet(x,.83,.45,.4,.015,.041,acier);
    objet(x,.83,.84,.68,.72,.055,'#be9468');
    for(const dx of [-.63,.63]){
     const p=x+dx;
     objet(p,.81,.43,.45,.43,.055,'#6b4940');
     objet(p+Math.sign(dx)*.19,.81,.051,.44,.48,.44,'#805848');
     for(const u of [-.15,.15])for(const v of [-.16,.16])pied(p+u,.81+v,.025,.41,.025,acier);
     pied(x+dx*.39,.85,.78,.085,.098,blanc)
    }
    pied(x,.83,1.63,.63,.015,acier);objet(x,.83,.32,.32,1.51,.14,laiton);
    objet(x,.83,.26,.26,1.48,.045,'#fff0bd')
   }else{
    objet(x,.93,1.95,.75,.01,.76,bois);
    for(let j=0;j<3;j++)objet(x,.546,1.94,.027,.14+.22*j,.02,'#5a392c');
    objet(x,.93,1.97,.84,.77,.058,blanc);
    for(const u of [-.88,.88])pied(x+u,.58,.8,.53,.028,acier);
    objet(x,.93,1.94,.73,1.33,.04,acier);
    vitre(x-.87,d+s*.58,x+.87,d+s*.58,.82,1.33);
    for(let j=0;j<5;j++){
     const p=x-.7+.35*j;
     objet(p,.91,.314,.53,.84,.065,'#aaa7a2');
     for(let k=0;k<3;k++)objet(p,.74+.15*k,.235,.116,.91,.063,['#b95537','#d8aa60','#839052','#e4d29f','#d27c47'][j])
    }
   }
  }
  snackPanel((a+b)/2,d-s*.012,2.64,cote?'rue':'fond',min(5,b-a-1),.46,1024,Math.round(1024*.46/min(5,b-a-1)),(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold '+h*.62+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText({VOYAGES:'VOYAGES',BARBIER:'THE BARBER HOUSE','CAFÉ':'PAUSE CAFÉ','TRAITEUR ITALIEN':'SPIZI & DELIZE'}[nom],w/2,h*.54)})
 }
 // Escalier : volée droite montant vers la rue, puis quart tournant au-dessus du passage.
 const marche=i=>{ // axe, direction
  if(i<9)return [-3.2,5.6-i*.27,0,-1];
  const a=(i-9)*.205;return [-1.7-1.5*cos(a),3.17-1.5*sin(a),sin(a),-cos(a)]
 };
 for(let i=0;i<24;i++){
  const [t,d,u,v]=marche(i),[t2,d2]=marche(i+1),h=.17+i*.172,n=[-v,u],pt=(s,r,y)=>P(t+(t2-t)*r+n[0]*s,d+(d2-d)*r+n[1]*s,y);
  beam(pt(0,-.12,h),pt(0,1.02,h),1.12,.055,brun);
  for(const s of [-.58,.58]){
   beam(pt(s,0,h-.1),pt(s,1,h+.072),.05,.26,dark);
   for(const r of [.1,.45,.8])pole(pt(s,r,h+.02+r*.17),.88,.018,dark);
   beam(pt(s,0,h+.92),pt(s,1,h+1.092),.05,.05,inox)
  }
 }
 snackFurniture.push([-3.86,-2.55,2.9,5.75,3],[-3.7,-2,1.45,3,3],[-2.3,-1.95,1.2,2.5,3]);
 pole(P(-2.5,5.75,0),2.6,.09,brun);pole(P(-2.5,5.75,2.6),.3,.15,'#fff3cf');pole(P(-1.7,3.17,0),3.4,.13,dark);
 // Côté gare : allège, traverse crème, porte battante fermée, pile de pierre avec le tableau du centre.
 for(let i=0;i<4;i++){const a=.3+i*1.95,b=a+1.9;box(bord(a),bord(a)+.09,a,b,.0,.14,frame);vitre(bord(a)+.06,a,bord(b)+.06,b,.14,2.36);box(bord(a)+.02,bord(a)+.1,b-.03,b+.03,.1,2.98,frame)}
 for(let d=.1;d<8;d+=1)beam(P(bord(d)+.1,d,2.48),P(bord(d+1)+.1,d+1,2.48),.12,.26,creme);
 box(bord(6.1)+.1,bord(6.1)+.15,6.2,7.1,1.02,.04,inox);
 box(-5.3,-3.74,8.5,9.62,-.5,3.6,base,true);finish(-5,-3.73,8.49,8.49,0,3.08);finish(-3.73,-3.73,8.49,9.5,0,3.08);
 snackPanel(-4.42,8.475,1.72,'rue',1.05,1.02,512,496,(c,w,h)=>{c.fillStyle='#eef1f3';c.fillRect(0,0,w,h);c.fillStyle='#2c4c9a';c.font='bold 62px Arial';c.textAlign='center';c.fillText('Pont-Neuf',w/2,84);c.font='bold 34px Arial';for(let j=0;j<6;j++)for(let i=0;i<2;i++){c.fillStyle=['#d5462c','#2f7d46','#35507f','#c58a1f'][(i+j)%4];c.fillRect(34+i*232,120+j*60,212,42);c.fillStyle='#fff';c.font='bold 25px Arial';c.fillText([['Marché','Niveau −1'],['Kebab','Rez'],['Barbier','Rez'],['Pharmacie','Rez'],['Chaussures','Rez'],['Parking','−1 à −3']][j][i],140+i*232,149+j*60)}});
 box(-4.9,-4,8.3,8.49,.05,1.05,'#d9dcda',true);
 // Terrasse intérieure : tables de métal, chaises vertes et rouges.
 for(const [t,d] of [[-4.15,7.35],[-2.2,7.5]]){
  box(t-.36,t+.36,d-.36,d+.36,.71,.03,'#5b636b',true);pole(P(t,d),.71,.06,inox);box(t-.25,t+.25,d-.25,d+.25,0,.03,dark);
  for(const [a,b,col] of [[-.62,0,'#d2402c'],[.62,0,'#35b34a'],[0,-.64,'#35b34a']]){
   const x=t+a,y=d+b;box(x-.2,x+.2,y-.2,y+.2,.42,.03,col,true);for(const i of [-.17,.17])for(const j of [-.17,.17])pole(P(x+i,y+j),.42,.028,'#b9bdb9');
   if(a)box(x+Math.sign(a)*.2-.015,x+Math.sign(a)*.2+.015,y-.2,y+.2,.46,.42,col);else box(x-.2,x+.2,y-.215,y-.185,.46,.42,col)
  }
 }
 displayBlock(buffer(stone),new T.MeshStandardMaterial({map:tx,roughness:.68,side:T.DoubleSide}));
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
