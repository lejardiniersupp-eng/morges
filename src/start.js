import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {clone as cloneActor} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {creerCorps} from './src/enligne/corps.mjs';
const message=msg=>document.querySelector('#load').textContent=msg;
async function start(){
 message('Morges  ·  Lecture du relief et des relevés 3D…');
 // Version légère pour les téléphones et petites tablettes (essai sur ordinateur : ?leger ; tout le détail : ?complet).
 const LEGER=/[?&]leger\b/.test(location.search)||!/[?&]complet\b/.test(location.search)&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
 // Tant que la ville se construit, la page respire entre deux modules et ignore les touches.
 let pret=false,repos=performance.now();
 for(const e of ['keydown','keyup','pointerdown','pointermove','pointerup','click','wheel','resize','blur','pagehide'])addEventListener(e,q=>{if(!pret)q.stopImmediatePropagation()},true);
 const souffle=async(part,nom)=>{if(nom)window.noteMem?.(nom);if(performance.now()-repos<90)return;message('Morges  ·  Construction de la ville '+Math.round(part*100)+' %');await new Promise(f=>{const c=new MessageChannel();c.port1.onmessage=f;c.port2.postMessage(0)});repos=performance.now()};
 // Version en ligne (serveur/) : fichiers servis à part, partie gardée sur le compte. Hors ligne, EN est nul et rien ne change.
 const EN=document.querySelector('#en-ligne')?{actifs:JSON.parse(document.querySelector('#en-ligne').textContent)}:null;
 if(EN){
  const r=await fetch('/api/moi');if(!r.ok){location.replace('/');return}
  Object.assign(EN,await r.json(),{sales:new Set()});
  EN.coffre={getItem:k=>EN.sauvegarde[k]??null,setItem(k,v){v=String(v);if(EN.sauvegarde[k]!==v){EN.sauvegarde[k]=v;EN.sales.add(k)}},removeItem(k){this.setItem(k,'')}};
  // Avant tous les autres écouteurs : quand on écrit à quelqu'un, les lettres ne commandent pas le jeu.
  addEventListener('keydown',e=>EN.touche?.(e),true);
  EN.corps=await creerCorps(EN.perso,EN.actifs)
 }
 const localStorage=EN?EN.coffre:(()=>{try{return window.localStorage}catch{return {getItem:()=>null,setItem(){},removeItem(){}}}})();
 const tag=document.querySelector('#assets'),assets=EN?{}:JSON.parse(tag.textContent);tag?.remove();
 let recus=0;
 const bytes=async name=>{
  if(EN){const r=await fetch(EN.actifs.jeu[name][0]);if(!r.ok)throw Error('Fichier manquant : '+name);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();recus+=EN.actifs.jeu[name][1];message('Morges  ·  '+Math.min(100,Math.round(recus/EN.actifs.total*100))+' %');return b}
  let stream=new Blob([Uint8Array.from(atob(assets[name]),s=>s.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));
  delete assets[name];return await new Response(stream).arrayBuffer()
 };
 const json=async n=>JSON.parse(new TextDecoder().decode(await bytes(n)));
 const jpeg=async n=>createImageBitmap(new Blob([await bytes(n)],{type:'image/jpeg'}));
 const [city,roads,models,dem,panorama,ortho,asphalt,skymap,human,extra,vehicleData]=await Promise.all([
 json('city'),json('roads'),json('buildings'),bytes('alt'),bytes('alps'),jpeg('ortho'),jpeg('asphalt'),bytes('sky'),bytes('actor'),bytes('ped'),bytes('coupe')]);
 const [shops,places,survey]=await Promise.all([json('shops'),json('places'),json('survey')]);
 message('Morges  ·  Préparation de la scène…');
 const [walker,bystander,sports]=await Promise.all([human,extra,vehicleData].map(b=>new GLTFLoader().parseAsync(b,'')));
 // Les habitants sont petits à l'écran : leurs images de 2048 points sont ramenées à 1024 (512 sur téléphone).
 [walker,bystander,sports].flatMap(g=>{const L=new Set();g.scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const t of Object.values(m))if(t?.isTexture)L.add(t.source)});const n=LEGER?512:1024;return [...L].map(s=>{const i=s.data;if(!i||!(i.width>n))return;const c=document.createElement('canvas');c.width=n;c.height=Math.round(i.height*n/i.width);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);s.data=c;i.close?.()})});
 const [footways,trottoirs]=await Promise.all([json("footways"),json("trottoirs")]);
 const [gardens,streetDetails]=await Promise.all([json('gardens'),json('street')]);
 const moulin=await json('moulin');
 const verges=await json('verges');
 const mesures=await json('mesures'),osmMesures=new Set(mesures.osm);
 // Chemins de la carte officielle 2026 absents du jeu, matière réelle des autres (usine/chemins.py).
 for(const [k,w,p,dur] of mesures.chemins.neufs){p.matiere=dur;city.ways.push([k,w,p])}
 for(const [i,dur] of mesures.chemins.matieres)city.ways[i][2].matiere=dur;
 for(const [i,p] of mesures.chemins.coupes){const w=city.ways[i];p.forEach((q,n)=>{q.matiere=w[2].matiere;if(n)city.ways.push([w[0],w[1],q])});w[2]=p[0]||[-9000,-9000,-9000,-8999]}
 // Lits des cours d'eau lus dans le relief laser (usine/eaux.py).
 for(const [i,large,p] of mesures.eaux.rivieres){city.ways[i][1]=large;city.ways[i][2]=p}
 const rues=await json('rues');for(const [i,r] of Object.entries(rues))city.ways[i][1]=r[0];
 // Largeur et axe recentré des rues, d'après les bordures mesurées (usine/voirie_surfaces.py).
 const voirie=await json('voirie');for(const [i,[w,q]] of Object.entries(voirie.rues)){const v=city.ways[i];v[1]=w;if(q){q.matiere=v[2].matiere;v[2]=q}}
 gardens.lines=verges.lines.filter(l=>!osmMesures.has(l.id)).flatMap(l=>(mesures.coupes[l.id]||[l.p]).map(p=>({...l,p})));
 for(const [i,x,z] of mesures.lampes){roads.lights[i][0]=x;roads.lights[i][1]=z}
 for(const [i,h] of mesures.arbresTailles)city.trees[i][2]=h;
 {const otes=new Set(mesures.arbresOtes);city.trees=city.trees.filter((t,i)=>!otes.has(i))}
 city.trees.push(...mesures.arbres);
 if(mesures.bateaux?.length)city.boats=mesures.bateaux;
 // Relevé laser 2025 : volumes démolis retirés, immeubles récents à leur vraie hauteur.
 for(const [i,volumes] of mesures.maisons.disparues){city.houses[i]=[0,[-9000,-9000,-9000,-8999,-8999,-9000]];for(const v of volumes)models[v][1]=[]}
 for(const [i,volumes,h] of mesures.maisons.hauteurs){
  const f=h/city.houses[i][0];city.houses[i][0]=h;
  for(const v of volumes){
   const [c,,murs,style,,y0]=models[v];
   // Les pans isolés issus du relevé portent déjà leur cote altimétrique.
   // Le facteur corrige le corps simplifié qui les supporte. L'appliquer
   // aussi aux faîtières levait certains toits de plus de vingt mètres.
   if(!murs&&style==='canopy')continue;
   for(let k=2;k<c.length;k+=3)if(c[k]>y0)c[k]=y0+(c[k]-y0)*f
  }
 }
 // Bâtiments récents : swissBUILDINGS3D 2026 et relevé laser 2025 (usine/batis.py).
 for(const v of mesures.maisons.otes||[])models[v][1]=[];
 // Toits posés sur un jardin de dalle ou une aile disparue : pans, murs et emprises retirés (usine/pans.py).
 for(const [v,tris] of mesures.maisons.pans||[]){
  const m=models[v],x=new Set(tris);if(!m[1].length)continue;let s=0;
  m[1]=m[1].filter((_,k)=>{if(x.has(Math.floor(k/3)))return false;if(k<m[2])s++;return true});m[2]=s
 }
 for(const [i,p,trous,autres] of mesures.maisons.contours||[]){
  // Molliau, passage 261. Le pavillon 2464 est déjà retiré. Sa découpe
  // laissait un triangle sur le parking, au-delà du bord de l’auvent 2360.
  // Les autres volumes, leur clôture et leurs collisions restent en place.
  const obsolete=i===2196 && p.at(-2)===-1146.25 && p.at(-1)===645.48 && mesures.maisons.otes.includes(2464);
  const m=city.houses[i];m[1]=p.length&&!obsolete?p:[-9000,-9000,-9000,-8999,-8999,-9000];m[2]=null;m[3]=trous;
  for(const [q,t] of autres)city.houses.push([m[0],q,null,t])
 }
 if(mesures.maisons.zones?.length){
  // Portes et devantures posées sur un volume démoli ou remplacé.
  const dedans=(x,z)=>mesures.maisons.zones.some(p=>{let d=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])d=!d;return d});
  for(const k of ['panels','doors'])survey[k]=survey[k].filter(q=>!dedans(q[0],q[1]))
 }
 for(const [h,p,trous,volume] of mesures.maisons.neuves||[]){city.houses.push([h,p,null,trous]);if(volume){
  // Conserver l'indice mais retirer le bloc opaque sous la toile du Moulin.
  if(volume[3]==='canopy'&&volume[0][0]===-319.11&&volume[0][1]===-532.05){
   volume[1]=[];volume[2]=0;mesures.toileMoulin=true
  }
  models.push(volume);survey.records.push([null,[]])
 }}
 /* GAME */
}
start().catch(e=>{console.error(e);message(e.clair?e.message:'Chargement impossible. '+e.message+' · Recharge la page, ou ouvre-la dans Chrome ou Edge à jour.')});
