// Rue de la Gare 19, galerie du Pont-Neuf. Plan intérieur OpenStreetMap (atrium 1368952108, couloirs
// 1368952109 et 342144557, ascenseur 10878182533), aspect d'après les vues publiques de 2017, 2019 et 2026.
// Repère : t le long de la rue vers le sud-est, d vers l'intérieur. On entre en d=0, le kebab est au fond, en face.
function snackPoint(t,d,h=0){
 const l=hypot(26.6,29.31),u=26.6/l,v=29.31/l;
 return [-184.05+u*t-v*d,5.32+h,-391.46+v*t+u*d]
}
function snackLocal(x,z){
 const l=hypot(26.6,29.31),u=26.6/l,v=29.31/l;
 x+=184.05;z+=391.46;return [u*x+v*z,-v*x+u*z]
}
const snackZone=(x,z)=>x< -170&&x> -201&&z< -365&&z> -398;
function snackOutline(){
 const path=arcadeRear.slice(),inset=[];
 for(const [t,d] of [[1.72,0],[1.72,6.1],[22,6.1],[22,9.1],[1.72,9.1],[1.72,17.4],[-4.2,17.4],[-4.2,9.5],[-4.72,9.5],[-5.2,0]]){
  const [x,,z]=snackPoint(t,d);inset.push(x,z)
 }
 path.splice(22,4,...inset);return path
}
function snackInside(x,z){
 const [t,d]=snackLocal(x,z);
 return d>=-.2&&d<=9.55&&t>=-5.3&&t<=1.72||d>9.5&&d<=17.4&&t>=-4.3&&t<=1.72||t>1.7&&t<=22&&d>=6.1&&d<=9.1
}
const snackFurniture=[];
function snackHit(x,z,r,y){
 const [t,d]=snackLocal(x,z);
 if(r>.7&&d>=-r&&d<17.5&&t> -5.3&&t<22&&(t<1.8||d>6))return true;
 return snackFurniture.some(([a,b,c,e,h])=>y<h&&hypot(t-clamp(t,a,b),d-clamp(d,c,e))<r)
}
// Pavé aligné sur la galerie : t de a à b, d de c à e, posé à la hauteur y.
function snackBox(a,b,c,e,y,h,col,hit=false){
 beam(snackPoint(a,(c+e)/2,y+h/2),snackPoint(b,(c+e)/2,y+h/2),e-c,h,col);
 if(hit)snackFurniture.push([a,b,c,e,y+h])
}
const snackFace={rue:Math.atan2(29.31,-26.6),fond:Math.atan2(-29.31,26.6),mur:Math.atan2(-26.6,-29.31),baie:Math.atan2(26.6,29.31)};
// Panneau dessiné : g trace dans un canevas de w × h pixels.
function snackPanel(t,d,y,cote,large,haut,w,h,g){
 const sheet=canvas(w,h),c=sheet.getContext('2d');g(c,w,h);
 const tex=new T.CanvasTexture(sheet);tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(large,haut),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
 m.position.set(...snackPoint(t,d,y));m.rotation.y=snackFace[cote];scene.add(m);return m
}
function snackDish(c,x,y,s,i){
 const oval=(a,b,w,h,col,r=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x+a*s,y+b*s,w*s,h*s,r,0,tau);c.fill()};
 if(i%4===3){ // gobelet et frites
  c.fillStyle='#d83a22';c.beginPath();c.moveTo(x-.5*s,y-.2*s);c.lineTo(x+.5*s,y-.2*s);c.lineTo(x+.36*s,y+.9*s);c.lineTo(x-.36*s,y+.9*s);c.fill();
  c.fillStyle='#f3c74b';for(let j=0;j<9;j++)c.fillRect(x+(-.5+j*.11)*s,y-(.62+(j*7%5)*.07)*s,.085*s,.55*s);return
 }
 oval(0,0,1,.74,'#fbf7ea');oval(0,0,.86,.6,'#e3cfa0');
 for(let j=0;j<46;j++){
  const a=j*2.4,r=.115*Math.sqrt(j);
  oval(cos(a)*r,sin(a)*r*.68,.13,.085,['#ae4221','#70a443','#98461b','#f1d7a2','#457c2e','#dc4327','#74301b'][(i+j*3)%7],a)
 }
 if(i%4===1){oval(0,-.08,.72,.4,'#d99a52',-.2);oval(0,-.16,.66,.3,'#f0c787',-.2)}
 if(i%4===2){oval(0,.12,.5,.38,'#b9722f');oval(0,-.14,.52,.34,'#d9944a');oval(0,.02,.54,.1,'#7db04a')}
}
{
 const box=snackBox,P=snackPoint,steel='#c2c8c3',green='#2c9c5b',vert='#1b7f61',dark='#233035',orange='#ff8126';
 const glass=[],pane=(a,c,b,e,y,h)=>{
  const q=[P(a,c,y),P(b,e,y),P(b,e,h),P(a,c,h)];for(const i of [0,1,2,2,3,0])glass.push(...q[i])
 };
 // Sol de grands carreaux clairs, murs blancs à filet orange et vert, plafond de lames crème.
 box(-4.3,1.72,9.5,17.4,-.6,.592,'#8d918e');
 for(let i=0;i<14;i++)for(let j=0;j<18;j++)box(-4.3+i*.43,-4.3+i*.43+.422,9.52+j*.438,9.52+j*.438+.43,-.022,.022,['#d5dad7','#cbd2cf','#dde0dc'][(i*5+j*3+i*j)%3]);
 for(let i=0;i<20;i++)box(-4.3,1.72,9.52+i*.395,9.52+i*.395+.385,3.06,.1,'#ead9b4');
 box(-4.44,-4.3,9.5,17.5,-.6,3.8,'#f0eee6',true);box(-4.44,1.86,17.4,17.54,-.6,3.8,'#f0eee6',true);box(1.72,1.86,9.5,17.5,-.6,3.8,'#f0eee6',true);
 for(const [y,h,col] of [[1.18,.1,orange],[1.29,.035,green]]){box(-4.3,-4.285,9.6,17.4,y,h,col);box(-4.3,1.72,17.385,17.4,y,h,col)}
 const lamp=new T.InstancedMesh(new T.CylinderGeometry(.11,.11,.03,16),new T.MeshBasicMaterial({color:0xfff2d2,toneMapped:false}),12);let k=0;
 for(const t of [-3.2,-1.3,.7])for(const d of [10.7,12.6,14.5,16.4])lamp.setMatrixAt(k++,new T.Matrix4().makeTranslation(...P(t,d,3.05)));
 scene.add(lamp);
 // Devanture dans l'atrium : cadre vert, soubassement orange, baie sur le comptoir, porte à droite.
 const f=9.46,F=9.6;
 for(const [a,b] of [[1.6,1.72],[-2.42,-2.3],[-3.74,-3.62]])box(a,b,f-.03,F+.03,0,3.08,green,true);
 box(-2.3,1.6,f,F,.06,.74,orange,true);box(-2.3,1.6,f-.02,F+.02,0,.07,green);box(-2.3,1.6,f-.07,F+.1,.8,.055,'#e9ece6');
 snackFurniture.push([-2.3,1.6,f,F,3]);
 pane(1.6,9.53,-2.3,9.53,.86,2.06);box(-2.3,1.6,f-.02,F+.02,1.66,.075,green);
 box(-3.62,1.6,f,F,2.04,1.04,green);
 snackPanel(-.35,f-.012,2.235,'rue',3.86,.34,1536,136,(c,w,h)=>{
  c.fillStyle='#f39a1f';c.fillRect(0,0,w,h);c.fillStyle='#cf2b1f';c.fillRect(0,0,h*1.25,h);c.fillRect(w-h*1.25,0,h*1.25,h);
  c.fillStyle='#fff4d6';c.font='italic bold 58px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('döner',h*.62,h*.53);c.fillText('grill',w-h*.62,h*.53);
  c.fillStyle='#1a7a43';c.font='bold 104px Arial';c.fillText('EVRIM KEBAB',w/2,h*.55)
 });
 snackPanel(-.35,f-.012,2.735,'rue',3.86,.61,1536,244,(c,w,h)=>{
  c.fillStyle='#1f7a45';c.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){const x=i*w/8;c.fillStyle='#e8501c';c.fillRect(x+7,8,w/8-14,h-16);c.fillStyle='#f7c23c';c.fillRect(x+15,h-52,w/8-30,30);snackDish(c,x+w/16,h*.4,72,i)}
 });
 snackPanel(-3.02,f-.012,2.55,'rue',1.14,.98,512,440,(c,w,h)=>{
  c.fillStyle='#14643a';c.fillRect(0,0,w,h);snackDish(c,w*.55,h*.42,150,1);c.fillStyle='#fff1ae';c.font='bold 74px Arial';c.textAlign='center';c.fillText('GALETTE',w/2,82);
  c.font='bold 27px Arial';for(let i=0;i<4;i++){c.fillStyle='#ffffff';c.fillText(['Assiette','Sandwich','Falafel','Salade'][i],w/2,h-108+i*30)}
 });
 // Porte vitrée vert et orange, rabattue contre les tables : le passage reste libre.
 box(-3.6,-3.55,9.62,10.72,.05,.72,orange);box(-3.61,-3.54,9.62,9.7,0,2.04,green);box(-3.61,-3.54,10.66,10.74,0,2.04,green);
 for(const y of [0,.77,1.97])box(-3.61,-3.54,9.62,10.74,y,.07,green);pane(-3.575,9.68,-3.575,10.68,.82,1.98);box(-3.53,-3.49,10.5,10.54,.95,.35,steel);
 snackFurniture.push([-3.64,-3.5,9.6,10.75,2.05]);
 // Comptoir vert perpendiculaire à la baie, vitrine de salades, bacs et pains ; la cuisine longe le mur.
 box(-.78,.02,9.6,14.7,0,.9,vert,true);box(-.8,.04,9.6,14.72,.9,.05,steel);box(-.79,-.77,9.62,14.7,0,.09,'#39423f');
 box(-.78,.55,14.62,14.72,0,1.02,vert,true);
 pane(-.74,9.65,-.74,14.6,.95,1.32);pane(-.74,14.6,-.02,14.6,.95,1.32);for(const d of [9.68,11.3,12.95,14.58])box(-.755,-.73,d-.012,d+.012,.95,.39,steel);
 box(-.76,-.3,9.65,14.6,1.32,.022,'#dbe6e2');
 const bacs=['#cfd98a','#6b2c5a','#e2762b','#d9b24a','#7ea43b','#c6402b'];
 for(let i=0;i<6;i++){box(-.66+(i%2)*.32,-.38+(i%2)*.32,9.75+Math.floor(i/2)*.5,10.2+Math.floor(i/2)*.5,.95,.055,steel);box(-.64+(i%2)*.32,-.4+(i%2)*.32,9.77+Math.floor(i/2)*.5,10.18+Math.floor(i/2)*.5,1,.03,bacs[i])}
 for(let i=0;i<4;i++){box(-.67,-.08,11.38+i*.39,11.74+i*.39,.95,.075,i===3?'#e3c08f':'#aeb5b2');if(i<3)pole(P(-.38,11.56+i*.39,1.025),.03,.05,'#454a49')}
 for(let i=0;i<9;i++)box(-.66+(i%3)*.2,-.48+(i%3)*.2,13.05+Math.floor(i/3)*.5,13.5+Math.floor(i/3)*.5,.96,.09,['#d9a463','#c98b45','#e2b87b'][i%3]);
 // Sur la vitrine : gobelets jaunes, pailles, seaux de sauce blanc, jaune et bleu.
 for(const [d,col,h] of [[11.7,'#f3d21c',.3],[11.92,'#f3d21c',.34]])pole(P(-.5,d,1.345),h,.12,col);
 for(const [d,col] of [[12.45,'#f2f1ea'],[12.85,'#f0c419'],[13.25,'#2b3f93']]){pole(P(-.48,d,1.345),.21,.25,col);pole(P(-.48,d,1.55),.14,.045,'#f4f4ef')}
 box(-.62,-.36,9.85,10.25,1.345,.14,'#c9ceca');box(-.6,-.4,10.45,10.7,1.345,.07,'#c62d22');
 // Mur de cuisine : plan inox, deux broches, hotte, carrelage, miroir et étagères de sauces.
 box(1.02,1.72,9.62,14.4,0,.9,'#aab1ae',true);box(1,1.72,9.62,14.42,.9,.04,steel);box(1.69,1.72,9.62,16.2,.94,.62,'#e9ece8');for(let i=0;i<34;i++)box(1.682,1.692,9.62+i*.2,9.632+i*.2,.94,.62,'#cdd2cd');
 box(.95,1.72,9.62,12.3,1.86,.22,'#b9bfbb');
 for(const d of [10.35,11.35]){
  box(1.34,1.6,d-.3,d+.3,.94,.9,'#686d6a');for(let j=0;j<4;j++)box(1.325,1.345,d-.24,d+.24,1.02+j*.19,.13,'#e2562a');pole(P(1.12,d,.94),.95,.03,steel);
  for(let j=0;j<13;j++){const w=.1+j*.0065;box(1.12-w,1.12+w,d-w,d+w,1.02+j*.056,.055,['#8f3d19','#b8692f','#a14b22'][j%3])}
 }
 for(let i=0;i<5;i++)snackPanel(.93,10.06+i*.83,2.46,'mur',.8,.86,384,416,(c,w,h)=>{
  c.fillStyle='#c98f45';c.fillRect(0,0,w,h);for(let j=0;j<14;j++){c.fillStyle=j%2?'rgba(255,226,160,.25)':'rgba(120,70,20,.16)';c.fillRect(j*w/14,0,w/14,h)}
  for(let j=0;j<6;j++){const x=w*(.27+.46*(j%2)),y=h*(.17+.31*Math.floor(j/2));snackDish(c,x,y,62,i+j);c.fillStyle='#f5efe0';c.fillRect(x+22,y-60,54,26)}
 });
 box(.94,1.05,9.62,13.8,2.0,.94,'#8f9592');
 snackPanel(1.67,14.05,1.86,'mur',.8,1.3,128,208,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#c9d6d3');g.addColorStop(.5,'#8fa39f');g.addColorStop(1,'#dfe6e1');c.fillStyle='#8d7a55';c.fillRect(0,0,w,h);c.fillStyle=g;c.fillRect(11,11,w-22,h-22)});
 for(const y of [1.3,1.72,2.14]){box(1.44,1.7,14.7,16.6,y,.03,'#b7bcb8');for(let i=0;i<11;i++)pole(P(1.57,14.82+i*.165,y+.03),.2,.066,['#c9301d','#f0e6cf','#d88a22','#8c2414','#e9c23a'][(i*3+(y*10|0))%5])}
 box(1.1,1.72,15,17.3,0,1.95,'#d8dcda',true);snackPanel(1.09,16.2,1.05,'mur',1.9,1.6,256,216,(c,w,h)=>{c.fillStyle='#39474d';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<14;i++){c.fillStyle=['#c62f25','#e58b23','#2f7d46','#3a5fa8','#e7e3d5'][(i*3+j)%5];c.fillRect(8+i*17.5,12+j*50,12,36)}});
 // Salle : tables de bois orangé et chaises de bistrot le long de la baie et du mur du fond.
 for(const [t,d] of [[-3.5,11.65],[-3.5,13.2],[-3.5,14.75],[-3.5,16.4],[-1.75,16.4],[-1.85,14.1]]){
  box(t-.6,t+.6,d-.35,d+.35,.72,.045,'#d98548',true);pole(P(t,d),.72,.08,dark);box(t-.3,t+.3,d-.22,d+.22,0,.035,dark);
  for(const s of [-1,1]){
   const y=d+s*.56;if(y>17.2)continue;
   for(const u of [-.3,.3]){
    box(t+u-.19,t+u+.19,y-.18,y+.18,.43,.04,'#3c9a5e',true);for(const a of [-.16,.16])for(const b of [-.15,.15])pole(P(t+u+a,y+b),b*s>0?.88:.44,.032,'#a86d3c');
    for(const h of [.62,.74,.84])box(t+u-.17,t+u+.17,y+s*.14,y+s*.165,h,.05,'#b8763f')
   }
  }
 }
 // Deux chevalets de menu devant la baie.
 for(const [t,col] of [[.75,'#f2e7cf'],[-.45,'#14643a']]){
  box(t-.3,t+.3,8.86,8.9,.05,1.02,dark,true);box(t-.3,t+.3,9.12,9.16,.05,.9,dark);
  snackPanel(t,8.85,.56,'rue',.54,.92,256,436,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#cf2b1f';c.fillRect(0,0,w,64);c.fillStyle='#fff';c.font='bold 44px Arial';c.textAlign='center';c.fillText('MENU',w/2,48);for(let j=0;j<6;j++)snackDish(c,w*(.28+.44*(j%2)),118+Math.floor(j/2)*112,46,j)})
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(glass,3));geo.computeVertexNormals();
 displayBlock(geo,new T.MeshStandardMaterial({color:0xa9cfcb,side:T.DoubleSide,transparent:true,opacity:.17,roughness:.2,depthWrite:false}));
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
