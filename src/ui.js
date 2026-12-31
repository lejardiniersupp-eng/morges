let W,H,dpr,lastHUD=-1,lastSave=0,previous=0,wasDriving=null;
// Qualité : pleine, ou allégée sur téléphone. Si l'image saccade plusieurs secondes, elle baisse d'un cran toute seule (finesse, puis ombres, puis distance).
let eco=LEGER,cran=0,qualiteChoisie=false;
const visits=[[-179,-469.2,-1.04,.108],[-223,-448,-.909,.14],[36.72,43.7,.257,.218],[-184,-442,1.49,-.17],[48,44,-.88,.084],[112,-246,.61,.108],[-13.32,-405.38,2.129,.09],[45.8,-368.22,-1.012,.095],[153,-303,.62,.074],[185,-107,-.88,-.105],[-950,-1194,1.38,-.12],[-821,-49,-1.9,-.105],[227,-1652,0.21,-.05],[210,-280,2.125,-.33],[267,-207,-.69,-.096],[52,-170,-.15,-.24],[-181.28,-479.44,-pi/4,.049],[30.1,-149.5,2.27,-.12],[-139.71,-1249.93,2.12,.086],[-1311.7,388.8,2.309,0.079],[-1818.14,734.46,2.597,0.075],[-1575,1,-1.92,0.086],[-657.74,-646.26,0.686,0.125],[-738.26,-623.69,0.96,0.19],[-251,-481.73,-0.92,0.075],[-143,-345,-0.598,0.1],[-181.73,-393.15,-2.307,.05],[-205.86,-384.39,-2.356,.13],[-1217.36,462.8,-2.05,.097],[-163,-395,-.28,.14],[-555.1,-904.75,-.864,.17],[-685,344.4,-1.13,.155],[25.74,-60.1,2.29,.163],[260.08,-200.35,-.735,.095],[365,-740,2.28,.19],[-636,-1290,2.89,.155],[-1670.5,825.8,1.0603,.145],[-1400.4,916.4,2.6579,.158],[-1620,1032.2,-.814,.143],[-1202.3,532.8,-.451,.155],[935,-1438.5,0.813,0.16],[1081.2,-1571.05,0.869,0.19],[1237.5,-1704.26,0.88,0.18],[299.05,-1392.42,2.86,0.17],[1162.74,-1160.17,1.39,0.17],[1325.71,-1191.25,4.547,0.16],[1297.5,-1206.3,2.994,0.183],[1590.8,-1237.44,4.58,0.155],[1154.3,-1633.7,0.885,0.16],[-190.85,-416.41,2.368,.177],[-197.12,-414.95,-.82,.193],[-764.9,-619.5,2.353,.19],[-634.28,-520.31,2.035,.172],[-13.287,-1095.733,1.395,0.177],[8.036,-1098.484,0.487,0.177],[-370.183,-797.039,-2.647,0.177],[-414.989,-801.313,2.202,0.177],[124.783,-1242.207,2.073,0.177],[216.03,-400.45,1.815,-.148],[214.5,-389.2,-1.52,-.086],[-372.21,-789.83,.927,.143],[-351.07,-757.18,2.122,0.137],[-209.56,-709.26,1.974,0.173],[-1496.8,734.35,2.65,0.118],[-11.44,-321.45,0.36,0.143],[242.94,-336.11,-0.35,0.136],[205.3,-382.93,2.01,-0.115],[205,-383.1,4.25,-0.12],[97.77,-485,1.082,0.147],[-1510.598,-151.264,0.988,0.16],[200.1,-372.1,2.06,-0.154],[-1049.525,702.345,0.439,0.16],[17.117,-732.386,0.986,0.16],[-1143.598,323.315,2.449,0.16],[-957.385,702.106,0.573,0.16],[-1537.419,-131.83,4.087,.178],[-1596.508,-103.223,2.395,.178],[-1588.606,-53.319,3.128,.178],[-1612.641,20.91,.906,.178],[-834.906,82.144,.0364,.185],[-851.464,-94.308,2.4349,.185],[-1180.87,-396.968,.968,.185],[-5.517,-212.036,.875,.185],
 [-422.61,-450.70,2.034,.123],[-402.91,-414.20,.075,.109],[198.29,-363.69,2.22,.07],[-1521.64,-1482.21,-2.22,.164],[-315.45,-527.83,.13,.04]];
function travel(i){
 let [x,z,a,p]=visits[i];
 if(car&&i>=5&&![19,20,21].includes(i)){tell(TACTILE?'Zone piétonne · Descends de voiture avant de t’y rendre':'Zone piétonne · Descends avec F avant de t’y rendre');overlay('');return}
 if(car&&blocked(x,z,a)){tell('Espace insuffisant, descends de voiture');overlay('');return}
 if(!car&&occupied(x,z,.4))x+=2.45;
 X=x;Z=z;speed=corner=0;playerLevel=level(x,z);camHigh=false;distCam=9;
 bearing=heading=a;pitch=p;freeCam=0;align();mission=false;navigate(null);tipTime=0;overlay('');status()
}
$('station').onclick=()=>travel(0);
for(let el of document.querySelectorAll('[data-view]'))el.onclick=()=>travel(+el.dataset.view);
$('clean').onclick=()=>{document.body.classList.toggle('clean');overlay('')};
$('quality').textContent='Qualité graphique · '+(eco?'Fluide':'Élevée');
$('quality').onclick=()=>{
 eco=!eco;qualiteChoisie=true;cran=0;
 $('quality').textContent='Qualité graphique · '+(eco?'Fluide':'Élevée');
 gl.shadowMap.enabled=!eco;
 scene.traverse(obj=>{if(obj.material)obj.material.needsUpdate=true});resize()
};
const ctx=$('hud').getContext('2d'),mini=$('mini').getContext('2d'),atlas=$('map').getContext('2d'),labels=[];
function resize(){
 W=innerWidth;H=innerHeight;dpr=LEGER?min(devicePixelRatio,(eco?1.4:1.9)*[1,.78,.78,.62][cran]):eco?min(1,920/W,635/H):min(1.6,devicePixelRatio);
 gl.setPixelRatio(dpr);gl.setSize(W,H,false);
 camera.aspect=W/H;camera.fov=W<H?74:58;camera.updateProjectionMatrix();
 $('hud').width=W*dpr;$('hud').height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
}
// Mesure de la fluidité : moyenne lissée du temps d'image, relevée quand on joue vraiment.
let cadence=1/60,mesureDepuis=0;
function surveillerFluidite(dt){
 if(window.testAPI||qualiteChoisie||document.hidden||!dt){return}
 cadence+=(min(dt,.2)-cadence)*min(1,dt*.6);mesureDepuis+=dt;if(mesureDepuis<9||cadence<(LEGER?.036:.042))return;
 mesureDepuis=3;cadence=1/60;
 if(LEGER){if(cran>2)return;cran++;if(cran===2){gl.shadowMap.enabled=false;scene.traverse(o=>{for(const m of [o.material].flat())if(m)m.needsUpdate=true})}resize()}
 else if(!eco){$('quality').onclick();tell('Graphismes allégés pour garder un jeu fluide')}
}
function tell(msg){$('toast').textContent=msg;$('toast').style.opacity=1;tipTime=2.4}
function overlay(name){
 keys.clear();drag=null;mode=name;
 $('veil').hidden=!mode;$('atlas').hidden=name!=='map';$('menu').hidden=name!=='pause';
 if(mode==='map')mapDraw();
 save()
}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function label(c,s,x,y,size,color='white'){
 c.font='bold '+size+'px Segoe UI, sans-serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
}
function pointer(c,x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,-r);c.lineTo(r*.8,r*.86);c.lineTo(0,r*.54);c.lineTo(-r*.8,r*.86);c.closePath();c.lineWidth=r*.31;c.strokeStyle='#102238';c.stroke();c.fillStyle='white';c.fill();c.restore()
}
function drawPath(c,scale){
 if(EN)pointsJoueurs(c,scale);
 if(!aim)return;
 c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(X,Z);for(let [x,z] of route)c.lineTo(x,z);
 c.strokeStyle='#58340f';c.lineWidth=14/scale;c.stroke();c.strokeStyle='#ffde44';c.lineWidth=9/scale;c.stroke();
 c.setLineDash([7/scale,7/scale]);c.lineWidth=4/scale;c.lineTo(aim[1],aim[2]);c.stroke();c.setLineDash([]);
 circle(c,aim[1],aim[2],16/scale,'#142938');circle(c,aim[1],aim[2],11/scale,'#ffdb4b')
}
const mapScale=3/7;
let layer='cars';
const locationList={
 bus:places.bus.map(p=>[p.x,p.z,p.nom?'Bus · '+p.nom:'Arrêt de bus']),
 parking:places.parking.map(p=>[p.x,p.z,'Stationnement']),
 playground:places.playground.map(p=>[p.x,p.z,'Place de jeux']),
 ...Object.fromEntries([['shops','c'],['food','r'],['services','s']].map(([k,f])=>[k,(mesures.commerces?.carte||[]).filter(p=>p[3]===f).map(([x,z,t,,a])=>[x,z,(/[a-zà-ÿ]/.test(t)?t:t[0]+t.slice(1).toLocaleLowerCase('fr'))+(a?' · '+a:'')])]))
};
if(mesures.commerces)locationList.services.push(...mesures.commerces.rue.filter(q=>['lettres','cabine','armoire','bancomat','colis','wc'].includes(q[0])).map(([t,x,z])=>[x,z,{lettres:'Boîte aux lettres',cabine:'Boîte à livres',armoire:'Boîte à livres',bancomat:'Bancomat',colis:'Automate à colis',wc:'Toilettes'}[t]]));
const pinColor={bus:'#1775a9',parking:'#174f85',playground:'#258453',shops:'#964652',food:'#b5662a',services:'#4b4f8f'};
for(let b of document.querySelectorAll('[data-layer]'))b.onclick=()=>{
 layer=b.dataset.layer;for(let q of document.querySelectorAll('[data-layer]'))q.setAttribute('aria-pressed',String(q===b));mapDraw()
};
function mapDraw(){
 const c=atlas;labels.length=0;
 c.drawImage(paper,0,0,1680,1500);
 c.save();c.scale(mapScale,mapScale);c.translate(2060,2280);c.beginPath();trace(c,city.limit);c.rect(-2060,-2280,3920,3500);
 c.fillStyle='#10263b39';c.fill('evenodd');c.beginPath();trace(c,city.limit);c.setLineDash([16,12]);c.lineWidth=4;c.strokeStyle='white';c.stroke();c.setLineDash([]);
 if(layer==='cars')for(let p of parked)circle(c,p.x,p.z,7.3,'#da2a1d');
  for(const [x,z] of locationList[layer]||[]){
  circle(c,x,z,34,'#fff');circle(c,x,z,29,pinColor[layer]);label(c,{bus:'B',parking:'P',playground:'J',shops:'C',food:'R',services:'S'}[layer],x,z,37)
 }
 drawPath(c,mapScale);c.restore();
 if(layer==="cars")for(let i of [0,2,3,4,5,6,7,8,9,10,11,12]){
  let [name,x,z]=city.spots[i],u=(x+2060)*mapScale,v=(z+2280)*mapScale;
  name=({0:'Château',4:'La Burtignière',5:'Patinoire',6:'Gare',7:'Beausobre',8:'Hôpital',11:'Temple'})[i]||name;
  let dx=({0:122,2:-149,12:148,11:90,6:-35,5:-45})[i]||0,dy=({0:15,2:0,12:0,4:54,10:54})[i]??-50;
  c.font='bold 32px Segoe UI, sans-serif';let w=c.measureText(name).width+26;
  labels.push({u:u+dx,v:v+dy,w,x,z,name});
  c.beginPath();c.roundRect(u+dx-w/2,v+dy-24,w,48,12);c.fillStyle='#122438ef';c.fill();
  label(c,name,u+dx,v+dy,32);circle(c,u,v,17,'#102639');circle(c,u,v,9,'#ffe061')
 }
 circle(c,57,57,35,'#122438');label(c,'N',57,57,36);
 label(c,'L É M A N',1340,1210,55,'#dffaff');pointer(c,(X+2060)*mapScale,(Z+2280)*mapScale,34,heading)
}
$('map').onclick=e=>{
 let r=e.target.getBoundingClientRect(),u=(e.clientX-r.left)/r.width*1680,v=(e.clientY-r.top)/r.height*1500;
 let x=u/mapScale-2060,z=v/mapScale-2280,name='Repère';
 let mark=labels.find(m=>abs(u-m.u)<m.w/2&&abs(v-m.v)<25||hypot(m.x-x,m.z-z)<40);
 if(mark)({x,z,name}=mark);
 if(layer!=='cars'){
  let d=Infinity;
  for(let [a,b,t] of locationList[layer]){let dist=hypot(a-(u/mapScale-2060),b-(v/mapScale-2280));if(dist<d){d=dist;x=a;z=b;name=t}}
  mark=true
 }
 let n=nearest(x,z);
 if(mark||obstacle(x,z,.4)||hypot(x-nodes[2*n],z-nodes[2*n+1])>35){x=nodes[n*2];z=nodes[n*2+1]}
 mission=false;navigate([name,x,z]);overlay('');tell('GPS  ·  '+name)
};
const miniPaper=ground(-2060,-2280,3920,3500,.84,true);
function radar(){
 let c=mini,s=car?1.25:2.19;
 c.save();c.fillStyle='#b6c487';c.fillRect(0,0,380,380);c.translate(190,190);c.rotate(-bearing);c.scale(s,s);c.translate(-X,-Z);
 c.drawImage(miniPaper,-2060,-2280,3920,3500);
 for(let p of parked){
  if(p===car||hypot(p.x-X,p.z-Z)>184/s)continue;
  circle(c,p.x,p.z,10/s,'#fff');circle(c,p.x,p.z,7.3/s,'#de392b')
 }
 for(let [x,z,t] of locationList[layer]||[])if(hypot(X-x,Z-z)<175/s){
  circle(c,x,z,11/s,'white');circle(c,x,z,8/s,pinColor[layer])
 }
 drawPath(c,s);c.restore();
 pointer(c,190,190,23,heading-bearing);
 let x=190-164*sin(bearing),z=190-164*cos(bearing);circle(c,x,z,22,'#142434');label(c,'N',x,z,23)
}
let addressesOn=false;
function toggleAddresses(){
 addressesOn=!addressesOn;
 $('inspect').textContent=(addressesOn?'Masquer':'Afficher')+' les adresses · B';
 addressStatus()
}
$('inspect').onclick=()=>{overlay('');toggleAddresses()};
function addressStatus(){
 const box=$('readout');box.hidden=!addressesOn;if(!addressesOn)return;
 let best=Infinity,found;
 const fx=sin(bearing),fz=-cos(bearing);
 // Find the first crossed footprint, then select a door on that building.
 let hit=-1,depth=95;
 for(const [id,cx,cz,rings] of survey.outlines){
  if(abs(cx-X)>320||abs(cz-Z)>320)continue;
  for(const ring of rings)for(let j=2;j<ring.length;j+=2){
   const x=ring[j-2]-X,z=ring[j-1]-Z,u=ring[j]-X-x,v=ring[j+1]-Z-z;
   const den=fx*v-fz*u;if(abs(den)<.001)continue;
   const t=(x*v-z*u)/den,s=(x*fz-z*fx)/den;
   if(s>=0&&s<=1&&t>.6&&t<depth){hit=id;depth=t}
  }
 }
 for(const r of survey.points){
  const x=r[0]-X,z=r[1]-Z,along=x*fx+z*fz,lateral=abs(x*fz-z*fx);
  if(r[2]!==hit&&(along<1||along>80||lateral>along*.46+2))continue;
  const cost=r[2]===hit?hypot(along-depth,lateral*1.4)-230:along+lateral*3.3;
  if(cost<best){found=r;best=cost}
 }
 $('houseAddress').textContent=found?found[3]:'Aucune adresse proche';
 $('houseInfo').textContent=found?[found[4],found[5]?found[5]+' niveau'+(found[5]>1?'x':'')+' au RegBL':'','Volume nº '+found[2]].filter(Boolean).join(' · '):'Oriente la caméra vers un immeuble.'
}
function status(){
 addressStatus();
 if(wasDriving!==!!car){
  wasDriving=!!car;
  $('binding').innerHTML=car?'<kbd>Z S</kbd> Accélérer / reculer <kbd>Q D</kbd> Tourner <kbd>Espace</kbd> Frein à main':'<kbd>Z Q S D</kbd> Marcher <kbd>Maj</kbd> Courir <kbd>Souris</kbd> Regarder (clic) <kbd>C</kbd> Caméra';
  $('boost').textContent=car?'Frein':'Courir';$('meter').hidden=!car
 }
 updateDash(car,speed);
 let near=nearestCar();$('action').hidden=!car&&!near||!!car&&abs(speed)>3;
 $('interact').textContent=car?'Descendre':'Monter en voiture';
 if(car){$('model').textContent=['Coupé','Break','Berline'][car.id%3]+(speed<-.1?' · R':'');$('speed').textContent=Math.round(abs(speed)*3.6);$('fill').style.width=abs(speed)/32*100+'%'}
 $('mode').textContent=mission?'Circuit '+(stage+1)+' / '+stops.length:'Balade libre';
 $('tourlabel').textContent=mission?'Quitter le circuit':'Circuit';
 $('task').hidden=!aim;
 if(aim){
  if(lastNode!==nearest(X,Z))navigate(aim);
  let meters=distance+hypot(route[0][0]-X,route[0][1]-Z)+hypot(route.at(-1)[0]-aim[1],route.at(-1)[1]-aim[2]);
  $('task').textContent=aim[0]+'  ·  '+(meters>1000?(meters/1000).toFixed(1).replace('.',',')+' km':Math.round(meters)+' m')
 }
 let best=52;roadName='Morges';
 for(let [name,p] of city.streets){
  let [x,z,u,v]=p.bounds??(p.bounds=bounds(p));
  if(X<x-best||X>u+best||Z<z-best||Z>v+best)continue;
  for(let i=2;i<p.length;i+=2){
   let a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b,t=clamp(((X-a)*dx+(Z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   let d=hypot(X-a-t*dx,Z-b-t*dz);if(d<best){roadName=name;best=d}
  }
 }
 if(centralCut(X,Z)&&playerLevel<3.4)roadName='Rue Centrale · Passage piéton';
 else if(gareLieu(X,Z,playerLevel))roadName=gareLieu(X,Z,playerLevel);
 else if(stationArea(X,Z)||hypot(X+179,Z+440)<12)roadName='Place de la Gare';
 const gallery=!car&&snackZone(X,Z)&&snackInside(X,Z);
 $('street').textContent=gallery?'Rue de la Gare 19 · Galerie':roadName;$('alt').textContent=' · '+Math.round(372+playerLevel)+' m';radar();
 $('binding').style.opacity=elapsed>11&&abs(speed)>.5?0:1;
}
function guide(){
 ctx.clearRect(0,0,W,H);
 if(aim){
  let pos=route.find(([x,z])=>hypot(x-X,z-Z)>12)||aim.slice(1);
  let a=Math.atan2(pos[0]-X,Z-pos[1])-bearing;
  ctx.save();ctx.translate(W/2,H*.17);ctx.rotate(a);
  circle(ctx,0,0,23,'#122239e8');ctx.strokeStyle='#ffe150';ctx.lineWidth=4;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-10,4);ctx.lineTo(0,-8);ctx.lineTo(10,4);ctx.stroke();ctx.restore()
 }
}
function changeView(){vueSuivante()}
$('cam').onclick=changeView;$('tour').onclick=actionTour;$('action').onclick=interact;
$('clear').onclick=()=>{mission=false;navigate(null);overlay('')};
$('show').onclick=$('radar').onclick=()=>overlay('map');
$('pause').onclick=()=>overlay('pause');$('play').onclick=$('close').onclick=()=>overlay('');
$('unstick').onclick=()=>{recover();overlay('')};$('reset').onclick=reset;
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase();if(k.startsWith('arrow')||k===' ')e.preventDefault();
 if(e.repeat)return;
 if(k==='escape'||k==='p')overlay(mode?'':'pause');
 else if(k==='m')overlay(mode==='map'?'':'map');
 else if(mode)return;
 else if(k==='g')travel(0);
 else if(k==='b')toggleAddresses();
 else if(k==='h'&&!laserGame.running())document.body.classList.toggle('clean');
 else if(k==='f'||k==='e')interact();
 else if(k==='c')changeView();
 else if(k==='r')recover();
 else keys.add(k)
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
for(let el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)};
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=()=>keys.delete(el.dataset.key)
}
// Souris : un clic capture le pointeur, puis la vue tourne librement (vue.js). Au doigt : glisser.
$('view').onpointerdown=e=>{
 if(e.pointerType==='mouse'){vueVerrouiller();if(vue.verrou)return}else $('view').setPointerCapture(e.pointerId);
 drag=[e.clientX,e.clientY]
};
$('view').onpointermove=e=>{if(!drag||vue.verrou)return;vueTourner(e.clientX-drag[0],e.clientY-drag[1],.0048);drag=[e.clientX,e.clientY]};
$('view').onpointerup=$('view').onpointercancel=()=>drag=null;
let molette=0;$('view').onwheel=e=>{if(elapsed<molette)return;molette=elapsed+.14;camHigh=false;vue.zoom=clamp(min(vue.zoom,2)+Math.sign(e.deltaY),0,2);vueGarder()};
addEventListener('blur',()=>{keys.clear();drag=null;save()});addEventListener('pagehide',save);addEventListener('resize',resize);
function frame(t){
 // Integrate metres per second even during slower frames. Ignore long pauses and hidden tabs.
 let delta=(t-previous)*.001;previous=t;
 let dt=document.hidden||delta>1?0:clamp(delta,0,.5);
 sounds();
 if(!mode){
  elapsed+=dt;freeCam-=dt;tipTime-=dt;
  if(tipTime<=0)$('toast').style.opacity=0;
  let n=Math.ceil(dt*100);for(let j=0;j<n;j++)move(dt/n);
  updateGracieuseFeux(elapsed);updateWarnery(elapsed);population(dt);window.updateRencontres(dt);follow(dt);if(laserGame.running())camera.updateMatrixWorld();laserGame.update(dt);waterPass();vueTrou(true);gl.render(scene,camera);vueTrou(false);guide();
  if(elapsed-lastHUD>.1){status();lastHUD=elapsed}
  if(elapsed-lastSave>4){save();lastSave=elapsed}
 }
 surveillerFluidite(mode?0:dt);
 if(EN)ligne?.pas();
 requestAnimationFrame(frame)
}
resize();load();if(EN)entreeEnLigne(!localStorage.getItem(saveKey));
// Toutes les matières sont préparées en parallèle par la carte graphique, au lieu d'une par une à la première image.
if(gl.extensions.has('KHR_parallel_shader_compile')){
 message('Morges  ·  Mise en lumière…');gl.debug.checkShaderErrors=false;follow(.01);
 gl.compile(scene,camera);
 for(let t=performance.now();performance.now()-t<30000&&gl.info.programs.some(p=>!p.isReady());)await new Promise(f=>setTimeout(f,40))
}
previous=performance.now();pret=true;frame(performance.now());$('load').hidden=true;
