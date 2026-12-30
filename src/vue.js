// Vue à la troisième personne : la souris dirige la caméra, les touches dirigent le personnage par rapport à elle.
// La caméra n'est jamais tournée par une touche de marche. Elle évite les murs, ignore poteaux et troncs,
// et ce qui passe entre elle et le personnage (feuillage, mât, store, parasol) s'efface en trame.
var vueSeule=false;                                  // lu par obstacle() : ne garder que les murs
const vue={sens:1,zoom:1,verrou:false,voulu:false,px:X,py:playerLevel,pz:Z,cote:.42,fov:55,feuille:1,leve:0,trou:new Float32Array(4),trou2:new Float32Array(3),axe:new Float32Array(4),tronc:new Float32Array(4),actif:false};
try{const s=JSON.parse(localStorage.getItem('morges.vue')||'{}');if(s.sens>.1&&s.sens<4)vue.sens=s.sens;if(s.zoom>=0&&s.zoom<4)vue.zoom=s.zoom}catch{}
const VUE_PIED=[2.6,4.05,5.9,0],VUE_AUTO=[5.7,7.1,9.6];
function vueGarder(){try{localStorage.setItem('morges.vue',JSON.stringify({sens:vue.sens,zoom:vue.zoom}))}catch{}}
{
 // Trame d'effacement, dans toutes les matières sauf l'ombre portée : elle ne coûte rien quand rien ne gêne.
 for(const k in T.ShaderLib){T.ShaderLib[k].uniforms.uTrou={value:vue.trou};T.ShaderLib[k].uniforms.uTrou2={value:vue.trou2};T.ShaderLib[k].uniforms.uAxe={value:vue.axe};T.ShaderLib[k].uniforms.uTronc={value:vue.tronc}}
 T.ShaderChunk.clipping_planes_pars_fragment+=`
#if !defined(DEPTH_PACKING)&&!defined(DISTANCE)&&!defined(SANS_TROU)
uniform vec4 uTrou,uAxe,uTronc;uniform vec3 uTrou2;
#endif
`;
 T.ShaderChunk.clipping_planes_fragment=`
#if !defined(DEPTH_PACKING)&&!defined(DISTANCE)&&!defined(SANS_TROU)
{
 float vz=1./gl_FragCoord.w;
 #ifdef FEUILLAGE
  float vlim=uTrou.w+uTrou2.z;
 #else
  float vlim=uTrou.w;
  // Tronc de l'arbre gênant : bande le long de son axe à l'écran, à sa profondeur.
  if(uTronc.w>0.){
   vec2 va=uAxe.zw-uAxe.xy,vb=gl_FragCoord.xy-uAxe.xy;float vt=clamp(dot(va,vb)/max(1.,dot(va,va)),0.,1.);
   float vp=1./mix(uTronc.x,uTronc.y,vt);
   if(length(vb-va*vt)<uTronc.z*uTronc.w/vp&&abs(vz-vp)<.5)discard;
  }
 #endif
 if(vz<vlim){
  vec2 vd=(gl_FragCoord.xy-uTrou.xy)*uTrou.z;
  #ifdef FEUILLAGE
   float vk=length(vd)/uTrou2.x;if(vz<uTrou2.y)vk=0.;
  #else
   float vk=length(vd*vec2(1.55,1.));
  #endif
  if(vk<1.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(.5,1.,vk))discard;
 }
}
#endif
`+T.ShaderChunk.clipping_planes_fragment;
 // Exemptés : le personnage, et les grandes surfaces (sols, façades) que la caméra évite déjà.
 const exempt=m=>{m.defines={...m.defines,SANS_TROU:''};m.needsUpdate=true};
 for(const m of [...materialBank.values(),meadowMaterial])exempt(m);
 scene.traverse(o=>{if(o.isMesh&&/^(Trottoir|Pavés|Bordure|Pavage|Béton|Chaussée)/.test(o.name)&&o.material.isMaterial)exempt(o.material)});
 hero.g.traverse(o=>{for(const m of o.material?[].concat(o.material):[]){m.defines={...m.defines,SANS_TROU:''};m.needsUpdate=true}});
 leafMat.defines={...leafMat.defines,FEUILLAGE:''};leafMat.needsUpdate=true
}
// Touche C : proche, normale, éloignée, première personne, vue d'en haut.
function vueSuivante(){
 if(camHigh){camHigh=false;vue.zoom=0}else if(vue.zoom>=(car?2:3)){camHigh=true;vue.zoom=1}else vue.zoom++;
 vueGarder();tell(camHigh?'Vue d’en haut':['Caméra proche','Caméra normale','Caméra éloignée','Première personne'][vue.zoom])
}
function vueTourner(dx,dy,k=.0021){
 if(abs(dx)>420||abs(dy)>420)return;                 // saut parasite du pointeur
 bearing+=dx*k*vue.sens;if(abs(bearing)>40)bearing=Math.atan2(sin(bearing),cos(bearing));
 pitch=clamp(pitch+dy*k*.86*vue.sens,-.95,1.28);freeCam=1.6
}
const vueCurseur=()=>!!mode||laserGame.running()||[...document.querySelectorAll('#meetings,#phone,#pocket,#liaison')].some(e=>!e.hidden);
function vueVerrouiller(){
 if(vueCurseur()||vue.verrou||!$('view').requestPointerLock)return;
 vue.voulu=true;try{const p=$('view').requestPointerLock();p?.catch?.(()=>{})}catch{}
}
document.addEventListener('pointerlockchange',()=>{
 vue.verrou=document.pointerLockElement===$('view');drag=null;document.body.classList.toggle('souris',vue.verrou);
 if(!vue.verrou&&!vueCurseur()&&vue.voulu&&document.hasFocus()&&!vue.lache)overlay('pause');   // Échap ouvre la pause
 vue.lache=false
});
document.addEventListener('mousemove',e=>{if(vue.verrou&&!mode)vueTourner(e.movementX,e.movementY)});
// Un menu, une discussion ou le téléphone rendent le curseur ; la touche ou le clic qui les ferme le reprend.
setInterval(()=>{if(vue.verrou&&vueCurseur()){vue.lache=true;document.exitPointerLock()}},90);
for(const t of ['keyup','click'])addEventListener(t,e=>{if(vue.voulu&&!vue.verrou&&e.key!=='Escape'&&e.key!=='Alt'&&!vueCurseur()&&!e.target?.closest?.('header,#tools,#nav,#action,#pad'))setTimeout(vueVerrouiller,0)});
addEventListener('keydown',e=>{
 if(e.repeat||mode||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target?.tagName))return;
 if(e.key==='Alt'){e.preventDefault();if(vue.verrou){vue.lache=true;vue.voulu=false;document.exitPointerLock()}}
});
$('view').addEventListener('contextmenu',e=>e.preventDefault());
{
 const l=document.createElement('label');l.style.cssText='display:flex;gap:12px;align-items:center;justify-content:space-between;padding:9px 4px;font-size:14px';
 l.innerHTML='Sensibilité de la souris <input type="range" min=".3" max="2.6" step=".05" style="flex:1;max-width:210px;accent-color:#ffd84a">';
 const i=l.querySelector('input');i.value=vue.sens;i.oninput=()=>{vue.sens=+i.value;vueGarder()};$('quality').after(l);
 const c=document.createElement('style');c.textContent='body.souris #view{cursor:none}';document.head.append(c)
}
// Un arbre coupe-t-il la ligne entre la caméra et le personnage ?
function vueArbre(x,y,z){
 const a=min(x,X)-3,b=max(x,X)+3,c=min(z,Z)-3,d=max(z,Z)+3,ux=x-X,uz=z-Z,l=ux*ux+uz*uz||1;let q=null,m=9;
 for(let i=Math.floor(a/20);i<=Math.floor(b/20);i++)for(let j=Math.floor(c/20);j<=Math.floor(d/20);j++)for(const o of grid.get(i*10000+j)||[]){
  if(o.p||o.r!==.39)continue;
  const r=min(2.9,o.h/3.6)+.2,t=clamp(((o.x-X)*ux+(o.z-Z)*uz)/l,0,1);
  if(hypot(X+ux*t-o.x,Z+uz*t-o.z)<r&&(o.x-X)*ux+(o.z-Z)*uz>-.4*r&&y-playerLevel<o.h+1){const d=hypot(X+ux*t-o.x,Z+uz*t-o.z);if(d<m){m=d;q=o}}
 }
 return q
}
function vueMur(x,y,z,r=.2){
 if(y>roofAbove(x,z,playerLevel)-.23||groundY(x,z)>y-.24)return true;
 vueSeule=true;const m=obstacle(x,z,r,max(.02,y-playerLevel));vueSeule=false;return m
}
function vueCamera(dt){
 const dedans=roofAbove(X,Z,playerLevel)<1000,haut=camHigh&&!dedans,galerie=hypot(X+184,Z+389)<16;
 const saut=hypot(X-vue.px,Z-vue.pz)>3.5||abs(playerLevel-vue.py)>2.5;
 if(saut){vue.px=X;vue.py=playerLevel;vue.pz=Z}
 // Le pivot suit avec un léger retard : départs, arrêts et marches d'escalier restent doux.
 const e=1-Math.exp(-dt*(car?17:15));vue.px+=(X-vue.px)*e;vue.pz+=(Z-vue.pz)*e;vue.py+=(playerLevel-vue.py)*(1-Math.exp(-dt*(car?12:10)));
 const trop=hypot(X-vue.px,Z-vue.pz)/(car?1.5:.55);if(trop>1){vue.px=X+(vue.px-X)/trop;vue.pz=Z+(vue.pz-Z)/trop}
 if(car&&freeCam<=0&&!drag&&!haut){                   // au volant, la vue revient derrière la voiture quand on lâche la souris
  const k=min(1,abs(speed)/3.5);bearing=steer(bearing,heading,1-Math.exp(-dt*3.4*k));pitch+=(.17-pitch)*(1-Math.exp(-dt*1.6*k))
 }
 const oeil=!car&&!haut&&vue.zoom===3,libre=haut?21:car?VUE_AUTO[min(2,vue.zoom)]+abs(speed)*.055:oeil?.01:VUE_PIED[vue.zoom];
 const h=car?1.5:1.5,ex=cos(bearing),ez=sin(bearing);
 // Épaule droite : le personnage reste un peu à gauche du centre, comme la route devant lui reste visible.
 let cote=haut||car||oeil?0:.42;
 while(cote>.02&&vueMur(X+ex*cote,playerLevel+h,Z+ez*cote,.24))cote-=.1;
 cote=max(0,cote);vue.cote+=(cote-vue.cote)*(1-Math.exp(-dt*(cote<vue.cote?22:5)));if(saut)vue.cote=cote;
 const c=vue.cote;
 const mesure=a=>{const k=cos(a),i=sin(bearing)*k,j=-cos(bearing)*k,y=-sin(a);for(let t=.08;t<libre;t+=.14)if(vueMur(X+ex*c-i*t,playerLevel+h-y*t,Z+ez*c-j*t))return max(.02,t-.16);return libre};
 // Dos à un mur, la vue s'élève au-dessus du personnage au lieu de lui rentrer dedans.
 const angle=haut?1.14:clamp(pitch,-.95,1.28);let leve=0,want=mesure(angle);
 if(!haut&&!oeil&&!dedans&&want<min(2.1,libre))for(const q of [.3,.6,.9]){if(angle+q>1.32)break;const g=mesure(angle+q);if(g>want+.25){want=g;leve=q}if(want>=2.1)break}
 if(want<1.3&&leve){leve=0;want=mesure(angle)}            // adossé : la vue reste à l'épaule
 vue.leve+=(leve-vue.leve)*(1-Math.exp(-dt*(leve>vue.leve?9:3)));if(saut)vue.leve=leve;
 const elev=angle+vue.leve,cx=cos(elev),fx=sin(bearing)*cx,fz=-cos(bearing)*cx,fy=-sin(elev);
 if(vue.leve>.02)want=min(want,mesure(elev));
 // Un mur rapproche la vue aussitôt ; elle ne recule ensuite que doucement.
 distCam=saut||distCam>want+.5?(saut?want:max(want,distCam-dt*30)):distCam+(want-distCam)*(1-Math.exp(-dt*(want<distCam?24:3.6)));
 const pres=!car&&(oeil||distCam<.5||distCam<1.6&&galerie);
 if(pres){
  hero.g.visible=false;camera.position.set(X,vue.py+1.64,Z)
 }else camera.position.set(vue.px+ex*c-fx*distCam,vue.py+h-fy*distCam,vue.pz+ez*c-fz*distCam);
 const p=camera.position;camera.lookAt(p.x+fx,p.y+fy,p.z+fz);
 // Le champ s'ouvre un peu à la course et avec la vitesse.
 const base=W<H?72:pres?64:55,fov=base+(car?clamp(abs(speed)-6,0,26)*.42:clamp(speed-2.6,0,3)*1.7);
 vue.fov+=(fov-vue.fov)*(1-Math.exp(-dt*4.5));if(saut)vue.fov=fov;
 if(abs(camera.fov-vue.fov)>.02){camera.fov=vue.fov;camera.updateProjectionMatrix()}
 for(const npc of peds)for(const child of npc.g.children)child.visible=hypot(npc.g.position.x-p.x,npc.g.position.z-p.z)>(galerie?1.48:.65);
 // Zone à dégager : autour du personnage, en pixels, et jusqu'à quelle profondeur.
 const arbre=!pres&&vueArbre(p.x,p.y,p.z);vue.feuille+=((arbre?9:.9)-vue.feuille)*(1-Math.exp(-dt*7));if(arbre)vue.arbre=arbre;vue.fondu=clamp((vue.fondu||0)+(arbre?dt:-dt)*5,0,1);
 vue.actif=!haut&&!pres;
 const v=vueCamera.v||(vueCamera.v=new T.Vector3()),d=(X-p.x)*fx+(playerLevel+1.1-p.y)*fy+(Z-p.z)*fz;
 camera.updateMatrixWorld();v.set(X,playerLevel+(car?.9:1.08),Z).project(camera);
 const px=H*gl.getPixelRatio();vue.cible=[(v.x+1)*.5*W*gl.getPixelRatio(),(v.y+1)*.5*px,2*Math.tan(camera.fov*pi/360)*max(.5,d)/px/(car?1.35:.82),d-(car?2.75:.7)];
 vue.pied=null;const o=vue.arbre;
 if(o&&vue.fondu>.02&&!pres){                         // axe du tronc à l'écran
  const g=groundY(o.x,o.z),A=(o.x-p.x)*fx-p.y*fy+(o.z-p.z)*fz,r=W*gl.getPixelRatio();let bas=g+.1,sommet=g+o.h*.62;
  if(fy<-.001)sommet=min(sommet,(.16-A)/fy);else if(fy>.001)bas=max(bas,(.16-A)/fy);         // garder ce qui est devant l'objectif
  if(sommet>bas+.05){
   const q=a=>{v.set(o.x,a,o.z).project(camera);return [(v.x+1)*.5*r,(v.y+1)*.5*px,1/(A+a*fy)]},a=q(bas),b=q(sommet);
   vue.pied=[a[0],a[1],b[0],b[1],a[2],b[2],(.16+o.h*.013)*px/(2*Math.tan(camera.fov*pi/360)),vue.fondu]
  }
 }
 vue.pres=pres
}
// L'effacement ne vaut que pour l'image du joueur, pas pour les reflets ni les vues de contrôle.
function vueTrou(oui){
 vue.trou[3]=vue.tronc[3]=vue.trou2[2]=0;if(!oui)return;
 if(vue.actif&&vue.cible[3]>.3){
  vue.trou.set(vue.cible);vue.trou2[0]=vue.feuille/(car?1.35:.82);vue.trou2[1]=min(1.5,vue.cible[3]);vue.trou2[2]=(vue.fondu||0)*3.2;
  if(vue.pied){vue.axe.set(vue.pied.slice(0,4));vue.tronc.set(vue.pied.slice(4))}
 }else if(vue.pres){vue.trou.set([0,0,1e3,.9]);vue.trou2[0]=1;vue.trou2[1]=.9}
}
