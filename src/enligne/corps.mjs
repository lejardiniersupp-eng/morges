// Corps en 3D d'un joueur : charge le modèle, reteinte la peau, les cheveux et les habits, pose les accessoires, anime la marche.
// Modèles Grab3D (CC0) préparés par tools/personnages.mjs ; la carte des zones est rangée dans la texture de métal.
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {nettoyer} from './apparence.mjs';
const modeles=new Map(),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lire=(img,n)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(img,0,0,n,n);return [c,x]};
export function chargerCorps(nom,url){
 if(!modeles.has(nom)){const p=new GLTFLoader().loadAsync(url).then(g=>{let mat;g.scene.traverse(o=>{if(o.isMesh)mat=o.material});g.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g.scene,true);
   g.haut=b.max.y-b.min.y;g.bas=b.min.y;g.zones=lire(mat.metalnessMap.image,512)[1].getImageData(0,0,512,512).data;
   // Les pas restent sur place : le déplacement vient du jeu.
   for(const clip of g.animations)for(const t of clip.tracks)if(t.name==='Hips.position'){const v=t.values,n=v.length;for(const j of [0,2]){const d=v[n-3+j]-v[j];for(let i=0;i<n;i+=3)v[i+j]-=d*i/(n-3)}}
   return g});p.catch(()=>modeles.delete(nom));modeles.set(nom,p)}
 return modeles.get(nom)
}
function teindre(g,mat,cfg,lum){
 const [toile,x]=lire(mat.map.image,1024),cibles=[null,cfg.peau,cfg.cheveux,cfg.haut,cfg.bas,cfg.chaussures||(cfg.corps==='noa'?'#33373d':''),cfg.peau];
 // « Jeune homme » porte un short et le modèle est pieds nus : ses chaussures sont posées plus bas, le pied dessous prend leur couleur.
 if(cibles.some(Boolean)){const im=x.getImageData(0,0,1024,1024),d=im.data,C=cibles.map(h=>h?rgb(h):null),Z=g.zones;
  for(let y=0,i=0;y<1024;y++)for(let u=0;u<1024;u++,i+=4){const z=Math.round(Z[((y>>1)*512+(u>>1))*4]/40),c=C[z];if(!c)continue;
   const l=.3*d[i]+.59*d[i+1]+.11*d[i+2],m=lum[z===6?1:z]||110;
   // Le grain et les plis de la matière d'origine restent : seule la teinte moyenne change.
   const clair=(c[0]*.3+c[1]*.59+c[2]*.11),f=z===1?.86:m<70?.62:.8,q=(l/m-1)*f,k=Math.max(.25,1+(q>0?q*(clair>170?.35:.75):q)),e=clair<50?(l-m)*.12:0;
   if(z===1||z===6){const r=l>1?d[i]/l:1,b=l>1?d[i+2]/l:1,rm=1.24,bm=.8;d[i]=c[0]*k*(1+(r/rm-1)*.5);d[i+1]=c[1]*k;d[i+2]=c[2]*k*(1+(b/bm-1)*.3)}
   else{d[i]=c[0]*k+e;d[i+1]=c[1]*k+e;d[i+2]=c[2]*k+e}}
  x.putImageData(im,0,0)}
 const t=new T.CanvasTexture(toile);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=4;return t
}
// Rend {g, animer(dt, vitesse), liberer()} ; g est posé les pieds au sol et regarde vers le nord (-z) comme les autres habitants.
export async function creerCorps(perso,actifs){
 const cfg=nettoyer(perso),g=await chargerCorps(cfg.corps,actifs.corps[cfg.corps]),lum=actifs.zones[cfg.corps].lum,rig=clone(g.scene),s=cfg.taille/g.haut,racine=new T.Group();
 racine.add(rig);rig.rotation.y=Math.PI;rig.scale.set(s*cfg.carrure,s,s*(1+(cfg.carrure-1)*1.15));rig.position.y=-g.bas*s;
 let mat;rig.traverse(o=>{if(!o.isMesh)return;const m=o.material.clone();m.map=teindre(g,o.material,cfg,lum);m.metalnessMap=m.roughnessMap=null;m.metalness=0;m.roughness=.86;m.envMapIntensity=.48;o.material=mat=m;o.castShadow=o.receiveShadow=true;o.frustumCulled=false});
 rig.updateMatrixWorld(true);
 // Repère droit accroché à un os, en unités de hauteur du corps.
 const accroche=n=>{const os=rig.getObjectByName(n);if(!os)return null;const p=new T.Group();os.add(p);p.quaternion.copy(os.getWorldQuaternion(new T.Quaternion())).invert().multiply(rig.getWorldQuaternion(new T.Quaternion()));p.scale.setScalar(1/os.getWorldScale(new T.Vector3()).y*cfg.taille);return p};
 const tete=accroche('Head'),dos=accroche('Spine01')||accroche('Spine'),aux=[];
 const piece=(p,geo,c,x,y,z,o={})=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:o.r??.8,metalness:0,transparent:!!o.t,opacity:o.t||1,side:o.d?2:0}));m.position.set(x,y,z);if(o.rx)m.rotation.x=o.rx;if(o.s)m.scale.set(...o.s);m.castShadow=!o.t;p.add(m);aux.push(m);return m};
 // Boîte de la tête mesurée sur le modèle, pour poser chapeau et lunettes au bon endroit.
 const COIFFE=['papi','mamie'].includes(cfg.corps)?'aucun':cfg.coiffe;
 if(tete&&(COIFFE!=='aucun'||cfg.lunettes!=='aucun')){
  const boite=mesurerTete(g),{x0,x1,y0,y1,z0,z1}={...boite.b,y1:boite.b.y1-({pull:.052,sport:.012,mamie:.05,rocker:.004}[cfg.corps]||0)*g.haut,z0:boite.b.z0+({sport:.05,mamie:.012,pull:.012}[cfg.corps]||0)*g.haut},o=boite.o,H=g.haut,cx=(x0+x1)/2-o.x,cz=(z0+z1)/2-o.z,l=(x1-x0)/H,p=(z1-z0)/H,h=(y1-o.y)/H,X=cx/H,Z=cz/H,c=cfg.couleurCoiffe,R=Math.min(.056,Math.max(l,p*.86)/2);
  if(COIFFE==='casquette'){piece(tete,new T.SphereGeometry(R*1.13,22,12,0,Math.PI*2,0,Math.PI/2),c,X,h-R*.86,Z,{s:[1,.98,1.14],d:1});piece(tete,new T.CylinderGeometry(R*.98,R*.98,.009,22,1,false,-Math.PI/2,Math.PI),c,X,h-R*.98,Z+R*1.02,{s:[1,1,1.12],rx:.22});piece(tete,new T.SphereGeometry(R*.1,8,6),c,X,h+R*.26,Z)}
  else if(COIFFE==='bonnet'){piece(tete,new T.SphereGeometry(R*1.12,22,12,0,Math.PI*2,0,Math.PI*.52),c,X,h-R*.8,Z,{s:[1,1.06,1.13],d:1});piece(tete,new T.TorusGeometry(R*1.09,R*.13,8,26),c,X,h-R*.82,Z,{rx:Math.PI/2,s:[1,1.13,1]});piece(tete,new T.SphereGeometry(R*.24,10,8),'#f0ede4',X,h+R*.42,Z)}
  else if(COIFFE==='chapeau'){piece(tete,new T.CylinderGeometry(R*.92,R*1.06,R*1.05,22),c,X,h-R*.12,Z,{s:[1,1,1.12]});piece(tete,new T.CylinderGeometry(R*1.7,R*1.7,.007,28),c,X,h-R*.7,Z,{s:[1,1,1.08]});piece(tete,new T.CylinderGeometry(R*1.075,R*1.085,R*.2,22),'#1c1a18',X,h-R*.56,Z,{s:[1,1,1.12]})}
  if(cfg.lunettes!=='aucun'){const y=h-(y1-y0)/H*.455,z=(z1-o.z)/H-.016,sol=cfg.lunettes==='soleil',e=l*.215,r=l*.155;for(const k of [-1,1]){const v=piece(tete,new T.CircleGeometry(r*.96,20),sol?'#0c0e10':'#bcd4de',X+k*e,y,z,{t:sol?.93:.2,r:.15,d:1});v.scale.y=.8;const m=piece(tete,new T.TorusGeometry(r,.0014,6,24),'#17181a',X+k*e,y,z);m.scale.y=.8;piece(tete,new T.BoxGeometry(.0024,.003,p*.55),'#17181a',X+k*l*.47,y+.002,z-p*.27)}piece(tete,new T.BoxGeometry(l*.13,.0026,.003),'#17181a',X,y+.003,z)}
 }
 if(cfg.corps==='noa')for(const c of ['Left','Right']){const p=accroche(c+'Foot'),f=mesurerPied(g,c);if(!p)continue;const k=cfg.chaussures||'#33373d',q=new T.Group();q.rotation.y=f.a;p.add(q);
   // Basket : [avancée du talon au bout, largeur, hauteur], puis semelle claire. Largeur et longueur suivent le pied.
   const L=f.z1-f.z0+.009,W=(f.x1-f.x0)/2+.001,cx=(f.x0+f.x1)/2,forme=(S,bas)=>{const V=[],I=[],M=14;for(const [t,w,h] of S)for(let i=0;i<=M;i++){const a=Math.PI*i/M,x=Math.cos(a),y=Math.sin(a);V.push(cx+Math.sign(x)*Math.abs(x)**.62*w*W,bas-f.haut+y**.62*h,f.z0-.004+t*L)}for(let r=0;r<S.length-1;r++)for(let i=0;i<M;i++){const o=r*(M+1)+i,n=o+M+1;I.push(o,o+1,n,o+1,n+1,n)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(V,3));G.setIndex(I);G.computeVertexNormals();return G};
   piece(q,forme([[0,.02,.02],[.012,.5,.043],[.06,.7,.05],[.16,.76,.052],[.3,.76,.05],[.42,.8,.044],[.55,.9,.036],[.68,.97,.03],[.8,.95,.026],[.9,.78,.022],[.96,.52,.017],[.99,.25,.011],[1,.02,.004]],.006),k,0,0,0,{d:1});
   piece(q,forme([[-.008,.02,.004],[0,.5,.011],[.05,.76,.0125],[.2,.82,.0125],[.45,.86,.0125],[.68,1.03,.0125],[.82,1,.0125],[.92,.8,.0125],[.98,.5,.012],[1.01,.22,.01],[1.018,.02,.004]],0),k==='#f2f0ea'?'#c9c6be':'#e4e1d8',0,0,0,{d:1})}
 if(dos&&cfg.sac==='dos'&&cfg.corps!=='rocker'){
  // Dos et poitrine mesurés sur le modèle : le sac touche, les bretelles longent le torse.
  const c=cfg.couleurCoiffe,q=mesurerTete(g),H=g.haut,o=q.dos,y=v=>v-o.y/H,z=v=>(v-o.z)/H,b=(e,f,p,x,yy,zz,k=c)=>piece(dos,new T.BoxGeometry(e,f,p),k,x,yy,zz);
  b(.15,.18,.06,0,y(.7),z(q.arriere)-.032);b(.115,.075,.026,0,y(.66),z(q.arriere)-.074);b(.13,.03,.066,0,y(.795),z(q.arriere)-.03);
  for(const k of [-1,1]){let p=null;for(const [h,t] of q.torse){const a=new T.Vector3(k*.055,y(h),z(t)+.004);if(p){const m=b(.019,a.distanceTo(p)+.006,.006,0,0,0,'#23262a');m.position.copy(a).add(p).multiplyScalar(.5);m.rotation.x=Math.atan2(a.z-p.z,a.y-p.y)}p=a}b(.019,.006,Math.abs(q.torse.at(-1)[1]-q.arriere)/H+.02,k*.055,p.y,(p.z+z(q.arriere))/2,'#23262a')}}
 const mixer=new T.AnimationMixer(rig),A=n=>g.animations.find(a=>a.name===n),marche=mixer.clipAction(A('walk')),course=mixer.clipAction(A('run')),debout=mixer.clipAction(g.repos??=poserDebout(A('walk'),g.scene));
 for(const a of [marche,course,debout])a.play();debout.time=Math.random()*5;marche.time=Math.random();course.weight=marche.weight=0;
 const animer=(dt,v)=>{v=Math.abs(v);const f=Math.min(1,Math.max(0,(v-2.35)/1.85)),m=Math.min(1,v/.82);course.weight=m*f;marche.weight=m-course.weight;debout.weight=1-m;marche.timeScale=Math.min(1.55,Math.max(.28,v/1.35));course.timeScale=Math.min(1.33,Math.max(.74,v/4.8));mixer.update(Math.min(.1,Math.max(0,dt)));rig.position.y=-g.bas*s};
 animer(.01,0);
 return {g:racine,cfg,taille:cfg.taille,animer,liberer(){racine.removeFromParent();mixer.stopAllAction();mat?.map?.dispose();mat?.dispose();for(const m of aux){m.geometry.dispose();m.material.dispose()}}}
}
// Position debout : buste et bras à la moyenne d'un cycle de marche, jambes et bassin du modèle au repos (tendues, pieds à plat) ; la poitrine respire et la tête bouge un peu.
function poserDebout(pas,modele){
 const D=6,N=24,ligne=[],e=new T.Euler(),r=new T.Quaternion(),q=new T.Quaternion(),b=new T.Quaternion();
 const bouge={Spine01:s=>[.012*Math.sin(s*2),0,.008*Math.sin(s)],Spine02:s=>[.014*Math.sin(s*2+.4),0,0],Head:s=>[.02*Math.sin(s*2+1),.09*Math.sin(s),0],LeftArm:s=>[.02*Math.sin(s*2),0,0],RightArm:s=>[.02*Math.sin(s*2+.6),0,0]};
 for(const t of pas.tracks){const [os,quoi]=t.name.split('.'),n=t.times.length,k=t.values.length/n,m=new Array(k).fill(0);
  for(let i=0;i<n;i++){let s=1;if(k===4){let d=0;for(let j=0;j<4;j++)d+=t.values[i*4+j]*t.values[j];s=d<0?-1:1}for(let j=0;j<k;j++)m[j]+=s*t.values[i*k+j]/n}
  if(/^Hips$|Leg$|Foot$|Toe/.test(os)&&quoi!=='scale')modele.getObjectByName(os)[quoi].toArray(m);
  if(quoi!=='quaternion'){ligne.push(new T.VectorKeyframeTrack(t.name,[0,D],[...m,...m]));continue}
  b.fromArray(m).normalize();const T0=[],V=[];
  for(let i=0;i<=N;i++){T0.push(i/N*D);q.copy(b);if(bouge[os])q.multiply(r.setFromEuler(e.set(...bouge[os](i/N*Math.PI*2))));V.push(q.x,q.y,q.z,q.w)}
  ligne.push(new T.QuaternionKeyframeTrack(t.name,T0,V))}
 return new T.AnimationClip('repos',D,ligne)
}
// Pied nu mesuré sur le modèle, dans l'axe cheville-orteils, en hauteurs de corps.
function mesurerPied(g,cote){
 const f=(g.pieds??={});if(f[cote])return f[cote];
 const o=new T.Vector3(),t=new T.Vector3(),v=new T.Vector3(),H=g.haut;g.scene.getObjectByName(cote+'Foot').getWorldPosition(o);g.scene.getObjectByName(cote+'ToeBase').getWorldPosition(t);
 const a=Math.atan2(t.x-o.x,t.z-o.z),r={a,haut:(o.y-g.bas)/H,x0:9,x1:-9,z0:9,z1:-9};
 g.scene.traverse(m=>{if(!m.isSkinnedMesh)return;const os=m.skeleton.bones.map(q=>q.name===cote+'Foot'||q.name===cote+'ToeBase'),P=m.geometry.attributes.position,J=m.geometry.attributes.skinIndex,W=m.geometry.attributes.skinWeight;
  for(let i=0;i<P.count;i++){let s=0;for(const k of ['getX','getY','getZ','getW'])if(os[J[k](i)])s+=W[k](i);if(s<.6)continue;m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);if((v.y-g.bas)/H>.05)continue;const x=(v.x-o.x)/H,z=(v.z-o.z)/H,X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);r.x0=Math.min(r.x0,X);r.x1=Math.max(r.x1,X);r.z0=Math.min(r.z0,Z);r.z1=Math.max(r.z1,Z)}});
 return f[cote]=r
}
function mesurerTete(g){
 if(g.boiteTete)return g.boiteTete;
 const b={x0:9,x1:-9,y0:9,y1:-9,z0:9,z1:-9},v=new T.Vector3();let o=new T.Vector3(),dos=new T.Vector3(),arriere=0,torse=[.62,.66,.7,.74,.78,.805].map(h=>[h,-9]);
 g.scene.traverse(m=>{if(!m.isSkinnedMesh)return;const os=m.skeleton.bones.map(q=>/^head/i.test(q.name)),P=m.geometry.attributes.position,J=m.geometry.attributes.skinIndex,W=m.geometry.attributes.skinWeight;
  for(let i=0;i<P.count;i++){m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);const h=(v.y-g.bas)/g.haut,u=Math.abs(v.x)/g.haut;if(u<.085&&h>.6&&h<.82){if(h<.78)arriere=Math.min(arriere,v.z);if(u>.035)for(const t of torse)if(Math.abs(h-t[0])<.022)t[1]=Math.max(t[1],v.z)}let s=0;for(const k of ['getX','getY','getZ','getW'])if(os[J[k](i)])s+=W[k](i);if(s<.7)continue;b.x0=Math.min(b.x0,v.x);b.x1=Math.max(b.x1,v.x);b.y0=Math.min(b.y0,v.y);b.y1=Math.max(b.y1,v.y);b.z0=Math.min(b.z0,v.z);b.z1=Math.max(b.z1,v.z)}
  g.scene.getObjectByName('Head').getWorldPosition(o);(g.scene.getObjectByName('Spine01')||g.scene.getObjectByName('Spine')).getWorldPosition(dos)});
 dos.y-=g.bas;return g.boiteTete={b,o,dos,arriere,torse}
}
