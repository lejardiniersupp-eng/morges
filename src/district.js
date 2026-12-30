// Commercial streets: swisstopo frontage lines, OSM activity classes, unbranded shop windows.
function centralLink(){
 const f=centralPoint;
 for(let side of [-1,1]){
  let n=.4+side*4.31;
  const at=(s,y,d=0)=>f(s,n+side*d,y);
  for(let [i,j,top] of [[-21,-8.7,4.39],[31.1,35.1,4.19]])beam(at(i,top-.13,2.25),at(j,top-.13,2.25),4.75,.26,'#afa99f');
  for(let k=-19;k<39;k+=1.5){
   const y=centralFloor(k);
   const retail=side<0&&k>10&&k<31;
   let top=k<-9?4.32:k>32?4.19:3.99;
   beam(at(k,(top+.2)*.5),at(k+1.5,(top+.2)*.5),.44,top-.2,retail?'#536c76':'#c8bca7');
   beam(at(k,.82,-.224),at(k+1.5,.82,-.224),.072,.48,'#82796b');
   beam(at(k,.2,-.249),at(k,top,-.249),.06,.05,'#aaa092');
   if(retail){
    pole(at(k,.6,-.31),3.1,.102,'#ad9476');
    beam(at(k,1.62,-.305),at(k+1.5,1.62,-.305),.054,.19,'#ced6d2');
    beam(at(k,3.19,-.32),at(k+1.5,3.19,-.32),.06,.37,'#f6a331')
   }else{
    for(let h=1.11;h<top;h+=.47)beam(at(k,h,-.229),at(k+1.5,h,-.229),.042,.019,'#998d7c');
    pole(at(k,.5,-.224),top-.5,.024,'#afa494')
   }
   if(k<-9||k>30){
    pole(at(k,top),1.06,.068,'#5c6364');
    beam(at(k,top+1),at(k+1.5,top+1),.067,.062,'#62676a')
   }
   if(!retail){
    beam(at(k,y+.93,-.43),at(k+1.5,centralFloor(k+1.5)+.93,-.43),.058,.064,'#626563');
    pole(at(k,y+.13,-.43),.8,.046,'#67696b')
   }
  }
  for(let s=-8;s<31;s+=3.8){
   let n=.4+side*2.84;
   beam(f(s,n,3.69),f(s+2.39,n,3.69),.21,.06,'#fff9dd')
  }
 }
 for(let [s,angle,str] of [[-9.08,-2.129,'Centre   ·   Grand-Rue    ↑'],[31.83,1.012,'Gare    ↑']]){
  let p=f(s,.4,3.5);
  sign(str,...p,angle,3.37,.51,'#25455b');
  beam(f(s,-3.95,3.76),f(s,4.75,3.76),.18,.28,'#676b66')
 }
 // Metal-framed entrance on the northern side of the shopping arcade.
 sign('Commerces',...f(20,-3.53,3.17),-.56,3.4,.52,'#ed8a2c','#ffffff');
 // Several independently spaced aluminium cladding panels and continuous glazing.
}
centralLink();
const shopMaterials=new Map();
function shopTexture(type,accent){
 let key=type+accent;
 if(shopMaterials.has(key))return shopMaterials.get(key);
 const sheet=canvas(480,384),c=sheet.getContext('2d');
 function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 const dark='#273a43';
 let g=c.createLinearGradient(0,0,0,384);g.addColorStop(0,'#15232a');g.addColorStop(.6,'#77624d');g.addColorStop(1,'#302c26');rect(g,0,0,480,384);
 for(let i=0;i<7;i++)rect('#ffe9b2',14+i*68,16,34,6);
 if(type==='restaurant'||type==='café'||type==='hôtel'||type==='restauration'){
  // Tables, banquette, appliques et cadres derrière la vitre.
  rect('#674635',0,32,480,142);
  for(let x of [64,301]){
   rect('#2c2116',x,55,115,90);rect('#d8ba8c',x+4,59,107,82);
   rect('#574942',x+12,67,91,66);rect('#9b6b49',x+19,103,76,23)
  }
  rect('#4d231c',0,170,480,100);
  for(let i=0;i<19;i++)rect('#773d2c',i*26,177,22,65);
  for(let x of [110,361]){
   let glow=c.createRadialGradient(x,92,1,x,92,83);
   glow.addColorStop(0,'#fff8bbdd');glow.addColorStop(1,'#ffb01800');
   rect(glow,x-83,9,166,166);rect('#211610',x-2,0,4,70);
   c.fillStyle='#ffdda2';c.beginPath();c.arc(x,93,28,Math.PI,tau);c.fill();
   rect('#fef2cf',x-26,92,52,6);
   rect('#271f18',x-7,247,14,104);rect('#ae8050',x-99,232,198,16);
   rect('#ede0ba',x-97,228,194,5);rect('#536440',x-8,193,16,35);
   for(let j=-1;j<=1;j++){rect('#af7047',x+j*10-6,184+5*j,13,13)}
   for(let s of [-1,1]){
    rect('#ddd4ba',x+46*s,208,13,18);rect('#3b2418',x+s*73-25,252,50,52);
    for(let t of [-20,20])rect('#3b2418',x+s*73+t,298,5,81)
   }
  }
 }else if(type==='coiffure'){
  rect('#75635a',0,21,480,310);
  for(let i=0;i<3;i++){
   const x=79+i*160;
   rect('#382d27',x-57,49,114,166);rect('#bfad84',x-52,54,104,156);
   rect('#8e9d9d',x-48,58,96,149);
   rect('#493329',x-77,201,154,14);rect('#ceb398',x-77,201,154,4);
   for(let j=0;j<5;j++)rect(j%2?'#b3915e':'#423730',x-68+j*9,182+(j%3)*3,7,19);
   rect('#c2b398',x-5,257,10,68);rect('#242121',x-41,322,82,9);
   rect('#312726',x-48,218,96,53);rect('#443834',x-24,194,48,19);
   for(let j=-3;j<=3;j++)rect('#594540',x+j*12-4,223,9,39);
   for(let k of [-1,1])rect('#c1b191',x+k*51-4,243,9,34)
  }
 }else if(type==='parfumerie'){
  rect('#472d22',0,36,480,348);
  for(let j=0;j<3;j++){
   const y=157+j*84;
   rect('#e1bb8e',4,y,475,7);
   for(let i=0;i<9;i++){
    const t=i*51+20,k=(i+j*7)%5,b=23+7*k;
    rect(['#b78458','#d4b16f','#b0796a','#e3d7c2','#8aa094'][k],t,y-b,32,b);
    rect('#f9eed2',t+6,y-b+7,20,13);rect('#413b31',t+9,y-b-9,14,9);
    rect('#ffefd4',t+3,y-b+2,2,b-4)
   }
  }
 }else if(type==='pharmacie'){
  rect('#dfe0d4',0,32,480,334);
  for(let i=0;i<4;i++){
   const y=102+i*60;
   rect('#829490',0,y,480,6);
   for(let j=0;j<16;j++){
    const h=23+(j*7+i*13)%19;
    rect('#f4f2e9',j*30,y-h,27,h);
    rect(['#6ca36f','#7baccc','#b79382','#5b8690'][(j+i)%4],j*30,y-h+7,27,7)
   }
  }
  rect('#759551',0,293,480,59);rect('#e9ead8',148,90,184,152);
  rect('#6e9e46',221,103,38,124);rect('#6e9e46',178,146,124,38)
 }else if(type==='librairie'||type==='optique'){
  for(let j=0;j<5;j++){
   let y=75+j*59;rect('#d1b486',0,y,480,6);
   for(let i=0;i<(type==='librairie'?26:7);i++){
    if(type==='librairie'){
     let h=26+(i*17+j*19)%22;
     rect(['#ac5946','#d4ae7a','#493634','#c4b69d','#767e8d','#24514d'][(i*7+j*9)%6],i*18+5,y-h,15,h);
     rect('#fff8d88a',i*18+5,y-h+6,15,3)
    }else{
     let x=34+i*68;
     c.strokeStyle=j%2?'#edce89':'#f1efdf';c.lineWidth=2;
     for(let s of [-1,1]){c.beginPath();c.ellipse(x+s*12,y-13,10,8,0,0,tau);c.stroke()}
     rect('#f1dfaa',x-3,y-16,6,2)
    }
   }
  }
 }else if(type==='boucherie'||type==='boulangerie'||type==='pâtisserie'){
  rect('#764d39',0,35,480,152);
  for(let j=0;j<9;j++)for(let k=0;k<5;k++)rect(j%2?'#ac805c':'#bf8663',j*58-22*(k%2),40+k*26,54,21);
  rect('#352929',55,53,370,82);
  for(let x of [115,240,365]){rect('#efe2bc',x-2,0,3,61);rect('#ffeaac',x-29,59,58,8)}
  for(let i=0;i<19;i++)ctxItem(i*24+22,164,8,20,i);
  rect('#653b2c',0,187,480,167);
  for(let k=0;k<3;k++){
   rect('#edce96',0,194+k*50,480,6);
   for(let j=0;j<9;j++)ctxItem(24+j*54,221+k*50,22,13,j+k)
  }
  function ctxItem(x,y,a,b,i){
   c.fillStyle=type==='boucherie'?['#bc6946','#923e31','#d98665'][i%3]:['#ca8748','#ecac64','#b1682d'][i%3];
   c.beginPath();c.ellipse(x,y,a,b,-.17,0,tau);c.fill();rect('#ffdfb1',x-a*.42,y-b*.42,a,.15*b)
  }
 }else if(type==='mercerie'){
  rect('#846651',0,0,480,384);
  for(let j=0;j<5;j++){
   const y=88+j*59;
   rect('#452f24',0,y-47,480,49);rect('#d4b698',0,y,480,6);
   for(let i=0;i<15;i++){
    let x=13+31*i;
    rect('#e7dcbe',x,y-38,23,36);
    rect(['#923947','#e2c098','#7f9663','#518390','#bc7967','#c1b4a4'][(i+j*5)%6],x+1,y-35,21,30);
    rect('#ffffff38',x+3,y-35,5,30)
   }
  }
 }else if(['mode','chaussures','sport','grand magasin','boutique'].includes(type)){
  for(let i=0;i<3;i++){
   let x=80+i*151;
   rect('#191b21',x-36,323,72,7);rect('#acaaa3',x-3,174,6,150);
   c.fillStyle='#c6bfb0';c.beginPath();c.ellipse(x,90,20,27,0,0,tau);c.fill();
   c.fillStyle=[accent,'#c4b8a5','#33455b'][i];c.beginPath();
   for(let [u,v] of [[-19,117],[-39,124],[-55,176],[-37,182],[-29,163],[-39,251],[39,251],[29,163],[37,182],[55,176],[39,124],[19,117],[0,137]])c.lineTo(x+u,v);
   c.closePath();c.fill()
  }
 }else{
  for(let j=0;j<4;j++){
   let y=95+j*64;
   rect('#362b23',0,y,480,12);rect('#cfb898',0,y,480,3);
   for(let q=0;q<20;q++){
    let h=13+((q*11+j*3)%26);
    rect([accent,'#ded1b2','#d1ac63','#76452b','#dadace','#535a48'][(q*11+j*5)%6],q*24+1,y-h,15,h)
   }
  }
 }
 let glass=c.createLinearGradient(0,0,240,380);
 glass.addColorStop(0,'#accada60');glass.addColorStop(.55,'#80a1b43b');glass.addColorStop(.56,'#34445560');glass.addColorStop(1,'#abbfc050');rect(glass,0,0,480,384);
 for(let i=0;i<6;i++){rect('#e9f0fa26',i*93,0,68,139);rect('#293c4d4a',i*93+7,24,45,60)}
 rect(dark,0,0,480,9);rect(dark,0,371,480,13);rect(dark,234,0,10,384);
 let tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false});shopMaterials.set(key,mat);return mat
}
function shopPane(at,a,b,y,h,mat){
 const A=at(a,.31,y),B=at(b,.31,y);
 let q=new T.Mesh(new T.PlaneGeometry(b-a,h),mat);
 q.position.set((A[0]+B[0])*.5,(A[1]+B[1])*.5,(A[2]+B[2])*.5);
 q.rotation.y=Math.atan2(A[2]-B[2],B[0]-A[0]);q.name='Vitrine';scene.add(q);
 q.geometry.translate(0,0,0);q.updateMatrix();q.geometry.applyMatrix4(q.matrix);q.position.set(0,0,0);q.rotation.y=0;q.geometry.computeBoundingSphere();renderBlocks.push(q)
}
// Grand-Rue 19 à 23. L'axe t croît vers le sud-ouest, la façade donne sur la rue.
function vitrinesImpaires(id,at,w,band,vertical){
 const white='#efece4',metal='#343a3a',dark='#243a34',brass='#bd9e65',wood='#bd8c58';
 const frame=[white,white,dark][id],base=['#cfb8a9','#79503f','#243431'][id];
 const a=.19,b=w-.19,l=id===0?b-1.12:a,r=l+1.12;
 const left=id===0?a:r,right=id===0?l:b;
 band(0,w,.195,1.72,.137,3.83,base);
 band(a,b,.25,1.53,.091,2.9,'#25343b');
 const kind=['mode','restaurant','coiffure'][id];
 shopPane(at,left+.055,right-.055,1.44,2.17,shopTexture(kind,base));
 for(const t of [a,b,id===0?l:r])vertical(t,.353,.05,2.89,.088,frame);
 for(const y of [.34,2.55,2.93])band(a,b,.349,y,.068,.081,frame);
 // Impostes de verre, porte fine à poignée tirante et seuil en pierre.
 for(let k=1;k<4;k++)vertical(a+k*(b-a)/4,.34,2.58,.33,.05,frame);
 band(l+.045,r-.045,.33,1.31,.06,2.43,id===0?'#754c35':frame);
 band(l+.129,r-.129,.373,1.43,.04,2.07,'#415358');
 band(l+.12,r-.12,.403,1.53,.037,.053,frame);
 vertical(r-.19,.465,.91,.44,.042,id===0?brass:metal);
 band(l,r,.41,.095,.32,.099,'#b5afa6');
 band(left,right,.325,.19,.11,.29,id===2?dark:base);
 if(id===0){
  const n=Math.ceil((b-a)/.265),step=(b-a)/n;
  for(let j=0;j<n;j++){
   const t=a+step*j,u=t+step,cloth=j%2?'#f5f0e4':'#e8e2d6';
   face(at(t,.25,3.47),at(u,.25,3.47),at(u,1.51,2.98),at(t,1.51,2.98),cloth);
   band(t,u,1.51,2.916,.029,.144,cloth);
   for(let k=0;k<6;k++){
    const hem=k=>at(t+step*k/6,1.51,2.845-.078*sin(k*pi/6));
    face(hem(k),hem(k+1),at((t+u)/2,1.51,2.85),hem(k),cloth)
   }
  }
  const [x,y,z]=at(w-.11,.81,0),h=groundY(x,z);
  pole([x,h,z],.54,.43,'#373c38');
  for(let j=0;j<7;j++)pole([x+.08*sin(j*4),h+.48+j*.143,z+.06*cos(j*4)],.235,.42-.039*j,j%2?'#475535':'#34482d');
  terraceObstacles.push([x,z,.22])
 }else if(id===1){
  band(a,b,.45,3.36,.38,.215,'#696864');
  for(const t of [a+.48,b-.48]){
   beam(at(t,.28,3.59),at(t,.91,3.4),.043,.052,metal);
   band(t-.15,t+.15,.91,3.38,.19,.096,'#383b38');
   band(t-.127,t+.127,.91,3.325,.15,.024,'#fff0c0')
  }
  // Une table accolée à la baie laisse la porte et le milieu de la rue libres.
  const t=(left+right)/2;
  for(let j=-2;j<=2;j++)band(t-.97,t+.97,1.23+j*.121,.855,.113,.052,j%2?'#d5a876':wood);
  for(const d of [.68,1.78]){
   band(t-1,t+1,d,.54,.312,.061,wood);
   for(const i of [-.69,.69]){
    vertical(t+i,d,-.08,.6,.081,metal);
    vertical(t+i,1.23+(d-1.23)*.39,.06,.78,.066,metal)
   }
  }
  for(const i of [-.67,0,.67])for(const d of [.84,1.56]){
   const [x,,z]=at(t+i,d,0);terraceObstacles.push([x,z,.36])
  }
 }else{
  const n=Math.ceil(w/.14);
  for(let i=0;i<n;i++)band(i*w/n,(i+1)*w/n,.409,3.33,.19,.17,i%2?'#497062':white);
  band(a,b,.36,3.11,.138,.234,dark);
  for(let j=1;j<3;j++)vertical(left+j*(right-left)/3,.353,.32,2.25,.071,dark)
 }
}

function bourg(){
 const pigments=['#e9d7bd','#e6d5cc','#eee5d4','#d8caba','#dbaf93','#d6d6c6','#f5ebdb','#d9c8ae','#e3c29d'];
 const blinds=['#39544d','#546875','#6e4938','#8c6a61','#e5ded1','#444c4a','#566a5f'];
 const accent={pharmacie:'#177451','optique':'#254685',mode:'#594f52',restaurant:'#993b26','café':'#1a426d',glaces:'#d27b73',sport:'#236785','grand magasin':'#8a1636',alimentation:'#ed852e',boulangerie:'#ab6230',coiffure:'#353638','hôtel de ville':'#5d5250',boutique:'#3d5551'};
 for(let [id,[x,z,u,v,dx,dz,type,street,eave]] of shops.fronts.entries()){
  if(frontReleve(id))continue; // maison relevée au mètre : src/maisonsRue.js
  let w=hypot(u-x,v-z),bx=(u-x)/w,bz=(v-z)/w;
  const mid=groundY((x+u)*.5,(z+v)*.5);
  const at=(t,n,y)=>[x+t*bx+n*dx,mid+y,z+t*bz+n*dz];
  const band=(a,b,n,y,th,h,col)=>beam(at(a,n,y),at(b,n,y),th,h,col);
  const vertical=(t,n,y,h,th,col)=>pole(at(t,n,y),h,th,col);
  const vu=survey.fronts[id]?null:mesures.commerces?.etagesRue?.[id],data=vu?{...streetDetails[id],paint:vu.paint||streetDetails[id]?.paint,shutter:vu.shutter}:streetDetails[id],dept=[17,18,19,87].includes(id);
  if(data?.activity)type=tradeNames[data.activity]||data.activity;
  const info=survey.fronts[id];
  if(info?.[4])type=info[4];
  const paint=data?.paint||info?.[0]||pigments[(id*7+3)%pigments.length],shutter=data?.shutter||info?.[1]||blinds[(id*13+2)%blinds.length],rgb=dept?'#36383b':data?.rim||info?.[5]|| (info?.[2]==='stone'?'#675544':info?'#95654a':accent[type]||['#43546a','#87463a','#78583f'][id%3]);
  if(street&&min(x,u)<85){
   if(mesures.commerces)continue; // devantures réelles : src/commerces.js
   // Continuous aluminium cladding on the north side rather than Old Town shutters.
   if(max(x,u)<50)continue;
   if(dz>0){
    band(0,w,.23,3.65,1.7,.38,'#76736b');
    band(0,w,.36,3.12,.18,.62,'#db8d36');
    for(let j=0;j<3;j++){
     let a=j*w/3,b=(j+1)*w/3;
     shopPane(at,a+.1,b-.1,1.63,2.35,shopTexture(type,'#c78232'));
     vertical(a,.42,-.2,3.87,.2,'#bdbab1')
    }
   }
   continue
  }
  let h=clamp(eave-mid-.34,8.6,16.2),levels=id===0||id===1?3:id===4?2:id===6||id===7||id===9||id===27||id===28||id===29?3:info?.[3]?info[3]-1:clamp((data?.levels>1?data.levels-1:Math.round((h-3.8)/3.14)),1,min(4,Math.floor((h-3.78)/2.38)||1)),dy=(h-3.78)/levels,count=id===1?3:id===27?6:id===8?2:id===4||id===6||id===7||id===9?4:id===29?3:id===33||id===28?2:max(1,Math.floor(w/2.42));
  band(0,w,.04,(h-.45)/2,.16,h+.52,paint);
  if(id===27){
   band(0,w*.6,.135,(h-.45)/2,.02,h+.52,'#e1d9c7');
   vertical(w*.6,.21,3.6,h-3.6,.119,'#bdb09c')
  }
  band(0,w,.18,3.72,.33,.23,'#e6dece');
  band(0,w,.17,h,.41,.19,'#654c3d');
  band(0,w,.125,h-.24,.22,.24,'#e5d9c3');
  vertical(.05,.225,.1,h-.18,.089,'#73685d');
  for(let j=0;j<levels;j++)for(let i=0;i<count;i++){
   let a=(i+.5)*w/count,y=3.92+j*dy+dy*.47,r=min(.56,w/count*.199),wh=min(dy*.67,1.81);
   if(id===27)a=i<4?(i+.5)*w*.15:(.6+(i-3.5)*.2)*w;
   if(id===8&&j===levels-1){
    band(a-.48,a+.48,.47,y-.64,.35,.18,'#7c493b');
    for(let k=-3;k<=3;k++)vertical(a+.12*k,.48,y-.58,.16+.07*cos(k*5),.125,k%2?'#ae4741':'#5c723b')
   }
   band(a-r-.095,a+r+.095,.151,y,.16,wh+.17,'#eee3ca');
   band(a-r,a+r,.246,y,.06,wh,'#364751');
   band(a-.026,a+.026,.292,y,.055,wh,'#eee7d5');
   band(a-r,a+r,.288,y+wh*.19,.052,.05,'#ddd7c6');
   band(a-r-.14,a+r+.14,.24,y-wh/2-.07,.4,.097,'#eee4ce');
   if(!dept&&info?.[2]!=='stone'&&vu?.shutter!=='')for(let side of [-1,1]){
    let q=a+side*(r*1.53+.108);
    band(q-r*.46,q+r*.46,.208,y,.117,wh,id===27?(i<4?'#6c838e':'#f5eedf'):shutter);
    for(let t of [-.38,0,.38])band(q-r*.44,q+r*.44,.277,y+t*wh,.031,.057,'#494a40')
   }
   if(!dept&&(info?.[2]==='shutter'||id===33)){
    band(a-r-.09,a+r+.09,.44,y-wh*.21,.06,.058,'#423a34');
    for(let t=-.49;t<.55;t+=.122)vertical(a+t,.44,y-wh*.5,.56,.024,'#534a43')
   }
   if(!info&&!data?.paint&&(j+id*3+i)%7===0){
    band(a-r,a+r,.44,y-wh*.45,.35,.18,'#624532');
    for(let k=0;k<6;k++)vertical(a-r+.12+k*.16,.44,y-wh*.44,.21,.15,k%2?'#9a343b':'#465e38')
   }
  }
  if(id<3){vitrinesImpaires(id,at,w,band,vertical);continue}
  if([8,9,27].includes(id)){vitrinesTemple(id,at,w,dx,dz,h,type,rgb);continue}
  if([4,5,6,7,28,29,33,34].includes(id)){templeShops(id,at,w,dx,dz,h,type,rgb);continue}
  if(info?.[2]==='stone'||type==='hôtel de ville'||id===65){
   band(0,w,.21,1.6,.16,3.8,paint);
   let n=max(1,Math.round(w/3.7));
   for(let j=0;j<n;j++){
    let cx=(j+.5)*w/n,r=w/n*.4,col='#433b35';
    band(cx-r,cx+r,.32,1.04,.13,2.34,col);
    for(let t=0;t<20;t++){
     const q=k=>at(cx+r*cos(k*pi/20),.39,2.18+1.16*sin(k*pi/20));
     face(at(cx,.39,2.18),q(t),q(t+1),at(cx,.39,2.18),col);
     beam(q(t),q(t+1),.19,.19,'#eadac0')
    }
    for(let side of [-1,1])vertical(cx+side*r,.39,-.1,2.4,.19,'#eadac0');
    if(id!==65){band(cx-r+.14,cx+r-.14,.43,1.21,.095,2.1,'#4e5b5d');vertical(cx,.52,.1,2.23,.082,'#cdbda1')}
   }
   continue
  }
  if(mesures.commerces)continue; // le rez-de-chaussée est dessiné par src/commerces.js
  let n=max(1,Math.round(w/3.2));
  band(.01,w-.01,.19,1.53,.17,3.44,'#343c40');
  for(let j=0;j<n;j++){
   let a=w*j/n,b=w*(j+1)/n;
   if(j===0&&n>1){
    band(a+.14,b-.15,.288,1.43,.097,2.79,'#394951');
    vertical((a+b)/2,.39,.02,2.81,.062,'#b3b3a8');
    for(let q of [-.15,.15])vertical((a+b)/2+q,.41,.87,.58,.036,'#e2d8be')
   }else shopPane(at,a+.12,b-.12,1.63,2.45,shopTexture(type,rgb));
   band(a,a+.11,.307,1.42,.23,3.01,'#dbd1bf')
  }
  band(0,w,.32,3.35,.21,.72,rgb);
  if(!dept||id===18)signsLayer.place(id===64?'hôtel':id===79?'musée':type,at(w/2,.458,3.45),dx,dz,w-.41,.51);
  if(dept&&id!==87){
   band(0,w,.27,3.73,.29,.35,'#404245');
   band(0,w,.38,2.93,.24,.04,'#ffeac3');
   for(let a of id===18?[1.3,w-1.3]:[w*.5]){
    beam(at(a,.24,7.23),at(a,1.8,7.39),.048,.042,'#393b3d');
    face(at(a,.49,7.25),at(a,1.69,7.38),at(a,1.69,4.16),at(a,.49,4.33),'#302f33');
    beam(at(a,1.63,4.22),at(a,.51,4.39),.024,.042,'#e9d9b5')
   }
  }
  if(type==='boucherie'){
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    let a=.25+j*.34;
    band(a,a+.32,.44,1.42-k*.27,.09,.26,'#8a3026');
    band(a+.05,a+.25,.51,1.49-k*.27,.04,.024,'#382b23')
   }
  }
  if(type==='pharmacie'){
   band(w-.45,w-.24,1.12,3.01,.62,.22,'#4de57d');
   vertical(w-.37,1.12,2.61,.84,.205,'#4de57d')
  }
  if(!dept&&type!=='coiffure'&&(id%3!==0||type==='café'||type==='boucherie'||info?.[4]==='optique')&&type!=='librairie'){
   const cloth=type==='boucherie'?'#f2e6cb':info?.[5]||(id%4===0?'#ede4cd':rgb);
   face(at(.12,.34,3.32),at(w-.12,.34,3.32),at(w-.12,1.62,2.73),at(.12,1.62,2.73),cloth);
   band(.12,w-.12,1.62,2.61,.07,.24,cloth);
   if(type==='boucherie'||(!info&&id%4===0))for(let j=.25;j<w-.36;j+=.5){
    face(at(j,.35,3.345),at(j+.24,.35,3.345),at(j+.24,1.62,2.747),at(j,1.62,2.747),rgb);
    band(j,j+.24,1.666,2.61,.035,.24,rgb)
   }
   for(let a of [.21,w-.21])beam(at(a,.3,2.11),at(a,1.58,2.69),.043,.046,'#5a5b59')
  }
  if(['café','restaurant','glaces'].includes(type)&&w>4){
   for(let a=1.28;a<w-.95;a+=2.17){
    vertical(a,2.2,0,.79,.08,'#39413e');band(a-.38,a+.38,2.2,.77,.72,.067,'#bca37b');
    for(let side of [-1,1]){
     let k=a+side*.63;
     vertical(k,2.2,-.11,.59,.13,'#464842');
     band(k-.196,k+.196,2.2,.45,.41,.065,'#895237');
     band(k+side*.18,k+side*.23,2.2,.69,.42,.4,'#76442d')
    }
   }
  }
 }
 if(maisonsRue.length)return; // sol, lampadaires, fontaines et bancs relevés : src/solRue.js
 const axis=shops.axes[0];let distance=0;
 for(let i=1;i<axis.length;i++){
  const [x,z]=axis[i-1],[u,v]=axis[i],l=hypot(u-x,v-z);
  for(;distance<l;distance+=25){
   const at=(s,y,t=0)=>{let a=x+((u-x)*(distance+t)-(v-z)*s)/l,b=z+((v-z)*(distance+t)+(u-x)*s)/l;return [a,groundY(x+(u-x)*distance/l,z+(v-z)*distance/l)+y,b]};
   for(let side of [1,-1]){
    let q=side*3.69;
    pole(at(q,-.34),5.82,.109,'#354345');pole(at(q,-.25),1.1,.21,'#404546');
    for(let n=0;n<8;n++){
     const arc=j=>at(q-side*.81*(1-cos(j*pi/16)),4.65+.81*sin(j*pi/16));
     beam(arc(n),arc(n+1),.091,.084,'#344043')
    }
    beam(at(q-side*.8,5.46),at(q-side*1.19,5.46),.07,.08,'#344043');
    beam(at(q-side*.81,5.4),at(q-side*1.22,5.4),.33,.10,'#ece9d6');
    face(at(q,5.25),at(q+side*.86,5.25),at(q+side*.86,3.29),at(q,3.48),side===1?'#ae4c4a':'#d9933d');
    for(let t of [-.16,.16])pole(at(q,1.64,t),.41,.396,'#3d5830');
    for(let t of [-.24,0,.24])pole(at(q-.12,1.74,t),.18,.20,'#a83c43')
   }
  }
  distance-=l
 }
}
function localCommerce(){
 const accents={pharmacie:'#197c50','café':'#245263',restaurant:'#813423',mode:'#575859',coiffure:'#443c37',boulangerie:'#ad6538',alimentation:'#d88439',banque:'#476275','grand magasin':'#922443','optique':'#235579',fleurs:'#47704e',glaces:'#a75860'};
 for(const [x,z,ux,uz,nx,nz,w,type,model] of mesures.commerces?[]:survey.panels){
  // Le panorama du 27 montre des baies de bureaux sans étalage, et non
  // la boutique que le générateur avait distribuée sur cette face.
  if(model===1998&&type==='restaurant'&&abs(x-234.9114)<.1)continue;
  if(model===1664&&abs(x+217.2661)<.2)continue;
  if(model===1722&&x< -165&&x> -199&&z< -378&&z> -393)continue;
  let mid=groundY(x+nx,z+nz),r=w/2,col=accents[type]||'#475961';
  const at=(q,d,h)=>[x+q*ux+d*nx,mid+h,z+q*uz+d*nz];
  const line=(u,v,y,d,t,h,c)=>beam(at(u,d,y),at(v,d,y),t,h,c);
  const post=(u,d,y,h,t,c)=>pole(at(u,d,y),h,t,c);
  line(-r,r,1.34,.087,.19,3.3,'#343939');
  line(-r,r,.08,.19,.29,.27,'#a29b8f');
  line(-r,r,2.94,.23,.39,.41,col);
  line(-r-.08,r+.08,3.2,.33,.76,.11,'#bcb7aa');
  signsLayer.place(type,at(0,.456,2.94),nx,nz,w-.22,.5);
  const door=-r+1.24;
  line(-r+.085,door,1.33,.231,.06,2.53,'#536770');
  line(-r+.13,door-.04,1.94,.27,.02,.08,'#b5bab9');
  post(door-.14,.32,.82,.58,.052,'#e2d7c9');
  for(const t of [-r,door,r])post(t,.234,-.12,2.9,.115,'#d9d3c8');
  let n=w>5?2:1;
  for(let j=0;j<n;j++){
   let a=door+(r-door)*j/n,b=door+(r-door)*(j+1)/n;
   shopPane(at,a+.055,b-.055,1.47,2.41,shopTexture(type,col));
   post(b,.31,.04,2.69,.087,'#c6beb1')
  }
  if(type==='pharmacie'){line(r-.82,r-.14,3.03,.48,.17,.21,'#48f989');post(r-.48,.47,2.68,.68,.21,'#48f989')}
  if(['restaurant','café','boulangerie','glaces','fleurs'].includes(type)){
   const n=Math.ceil(w/.38);
   for(let i=0;i<n;i++){
    let a=-r+w*i/n,b=a+w/n,c=i%2?col:'#f4e7d2';
    face(at(a,.37,3.1),at(b,.37,3.1),at(b,1.67,2.56),at(a,1.67,2.56),c);
    line(a,b,2.47,1.66,.055,.18,c)
   }
   for(let t of [-r+.07,r-.07])beam(at(t,.24,2.08),at(t,1.64,2.55),.05,.047,'#454747')
  }
 }
}
bourg();
localCommerce();
signsLayer.bake();
// The tower and lantern use the ridge, eaves and spire levels of the surveyed temple.
function temple(){
 const f=(a,d,y)=>[261.48+a*.275-d*.961,y,-456.97-a*.961-d*.275];
 const stone='#eee2c3',edge='#c4b597';
 for(let t of [-9.15,-5.18,-3.62,3.62,5.18,9.15]){
  let d=abs(t)>5.5?3.92:4.95;
  pole(f(t,d,1.82),13.82,.68,stone);
  for(let h of [2.4,3.28,14.78,15.33])beam(f(t-.58,d,h),f(t+.58,d,h),1.01,.34,edge)
 }
 for(let y of [15.36,16.25])beam(f(-10.02,4.56,y),f(10.02,4.56,y),1.36,.46,stone);
 beam(f(-1.47,5.15,4.65),f(1.47,5.15,4.65),.34,5.2,'#564033');
 for(let side of [-1,1])beam(f(0,5.26,10.88),f(3.81*side,5.26,8.86),.48,.53,stone);
 let p=(a,r,y)=>[261.48+r*sin(a),y,-456.97+r*cos(a)];
 let levels=[[16.2,5.84],[16.75,5.78],[17.1,5.31],[22.6,5.14],[23,5.42],[23.49,5.15],[29.95,5.1],[30.42,5.58],[30.85,5.6],[31.4,5.77],[31.8,5.04],[32.4,4.66],[34.6,4.48],[36.8,3.53],[38.55,1.21],[39.39,.88],[40.7,.72],[41.1,1.01],[42.2,.42],[45.21,.02]];
 for(let i=0;i<32;i++){
  let a=i*tau/32,b=a+tau/32;
  for(let j=1;j<levels.length;j++){
   let [y,r]=levels[j-1],[h,s]=levels[j];
   face(p(a,r,y),p(b,r,y),p(b,s,h),p(a,s,h),j>14?'#49736d':j>9?(i%4===0?'#985d44':'#81412e'):j%2?stone:edge);
   if(i%4===0&&j>=10&&j<15)beam(p(a,r+.035,y),p(a,s+.035,h),.095,.12,'#d7c7a2')
  }
 }
 for(let k=0;k<4;k++){
  let a=-1.85+pi*.5*k,gate=(t,d,y)=>[261.48+sin(a)*d+cos(a)*t,y,-456.97+cos(a)*d-sin(a)*t];
  for(let t of [-2.23,2.23])pole(gate(t,4.92,17.1),12.71,.71,stone);
  beam(gate(-1.01,5.16,21.6),gate(1.01,5.16,21.6),.16,5.36,'#494338');
  for(let i=0;i<11;i++)beam(gate(-1,5.27,19.22+i*.35),gate(1,5.27,19.22+i*.35),.14,.12,'#a99e8b');
  stationClock(...gate(0,5.31,27.48),a,3.64)
 }
}
temple();
for(const [key,g] of pieces){displayBlock(buffer(g),streetMat);pieces.delete(key)}
