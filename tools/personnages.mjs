// Prépare les corps du créateur de personnage : maillage allégé, texture 1024, et une carte des zones à reteinter
// (1 peau, 2 cheveux et barbe, 3 haut, 4 bas, 5 chaussures, 6 jambes nues), déduite du squelette et des couleurs d'origine.
//   node tools/personnages.mjs [nom…]     data/personnages/<source>.glb -> tiles/personnages/<nom>.glb + index.json
// Modèles : Grab3D, CC0 (https://grab3d.com/models/characters/).
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,quantize,resample,simplify,weld} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import draco from 'draco3dgltf';
import sharp from 'sharp';
import {writeFileSync} from 'node:fs';
const CORPS={tim:'man-in-t-shirt',noa:'man-base-character',costume:'businessman',prof:'teacher',papi:'elderly-man',rocker:'guitarist',pull:'woman-in-sweater',sport:'female-athlete',tailleur:'business-woman',mamie:'elderly-woman'};
// Bas de la veste, en fraction de la taille, quand haut et bas ont la même couleur.
const OURLET={costume:.475,tailleur:.487,prof:.44,rocker:.505},FIN={costume:1,papi:1,pull:1,mamie:1};
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});await MeshoptSimplifier.ready;
const N=1024,mediane=L=>{const f=k=>L.map(q=>q[k]).sort((a,b)=>a-b)[L.length>>1];return [f(0),f(1),f(2)]};
const lum=c=>.3*c[0]+.59*c[1]+.11*c[2],chroma=(a,b)=>{const s=(a[0]+a[1]+a[2])||1,t=(b[0]+b[1]+b[2])||1;return Math.hypot(a[0]/s-b[0]/t,a[1]/s-b[1]/t,a[2]/s-b[2]/t)};
const ecart=(a,b)=>chroma(a,b)*260+Math.abs(lum(a)-lum(b))*.5,index={};
for(const [nom,source] of Object.entries(CORPS)){
 if(process.argv.length>2&&!process.argv.includes(nom))continue;
 const doc=await io.read('data/personnages/'+source+'.glb'),root=doc.getRoot();
 for(const e of root.listExtensionsUsed())if(e.extensionName==='KHR_draco_mesh_compression')e.dispose();
 const compte=()=>root.listMeshes()[0].listPrimitives()[0].getIndices().getCount()/3;
 await doc.transform(weld());const avant=compte();await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,(FIN[nom]?38000:20000)/avant),error:FIN[nom]?.004:.012}),resample(),prune());
 const prim=root.listMeshes()[0].listPrimitives()[0],mat=prim.getMaterial(),skin=root.listSkins()[0],os=skin.listJoints().map(j=>j.getName());
 const groupe=os.map(n=>/head|neck/i.test(n)?'tete':/Hand/.test(n)?'main':/ForeArm/.test(n)?'avant':/Foot|Toe/.test(n)?'pied':/Hips|Leg/.test(n)?'jambe':'buste');
 const base=mat.getBaseColorTexture(),px=await sharp(base.getImage()).resize(N,N).removeAlpha().raw().toBuffer();
 const P=prim.getAttribute('POSITION').getArray(),U=prim.getAttribute('TEXCOORD_0').getArray(),J=prim.getAttribute('JOINTS_0').getArray(),W=prim.getAttribute('WEIGHTS_0'),I=prim.getIndices().getArray(),w=[];
 const dom=new Array(P.length/3);let y0=1e9,y1=-1e9;for(let i=0;i<dom.length;i++){W.getElement(i,w);let b=0;for(let k=1;k<4;k++)if(w[k]>w[b])b=k;dom[i]=groupe[J[i*4+b]];y0=Math.min(y0,P[i*3+1]);y1=Math.max(y1,P[i*3+1])}
 const H=y1-y0,grp=new Array(N*N),py=new Float32Array(N*N),pz=new Float32Array(N*N),pxx=new Float32Array(N*N);
 for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]],u=v.map(i=>[U[i*2]*N,U[i*2+1]*N]),d=(u[1][1]-u[2][1])*(u[0][0]-u[2][0])+(u[2][0]-u[1][0])*(u[0][1]-u[2][1]);if(Math.abs(d)<1e-9)continue;
  const g=v.map(i=>dom[i]);for(let y=Math.max(0,Math.floor(Math.min(...u.map(q=>q[1])))-1);y<=Math.min(N-1,Math.max(...u.map(q=>q[1]))+1);y++)for(let x=Math.max(0,Math.floor(Math.min(...u.map(q=>q[0])))-1);x<=Math.min(N-1,Math.max(...u.map(q=>q[0]))+1);x++){
   const a=((u[1][1]-u[2][1])*(x+.5-u[2][0])+(u[2][0]-u[1][0])*(y+.5-u[2][1]))/d,b=((u[2][1]-u[0][1])*(x+.5-u[2][0])+(u[0][0]-u[2][0])*(y+.5-u[2][1]))/d,c=1-a-b;const m=Math.min(a,b,c),k=y*N+x;if(m<-.35||m<0&&grp[k])continue;
   grp[k]=g[a>b?(a>c?0:2):(b>c?1:2)];const q=f=>a*P[v[0]*3+f]+b*P[v[1]*3+f]+c*P[v[2]*3+f];py[k]=(q(1)-y0)/H;pz[k]=q(2)/H;pxx[k]=q(0)/H}}
 const col=k=>[px[k*3],px[k*3+1],px[k*3+2]],prend=f=>{const L=[];for(let k=0;k<N*N;k+=3)if(grp[k]&&f(k))L.push(col(k));return L};
 // Bord des pièces d'habit : la peinture d'origine y laisse des traits clairs. On les remplace par la couleur juste à l'intérieur.
 {let sain=grp.map(g=>!!g);for(let n=0;n<4;n++){const s=sain.slice();for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const k=y*N+x;if(sain[k]&&!(sain[k-1]&&sain[k+1]&&sain[k-N]&&sain[k+N]))s[k]=false}sain=s}
  for(let k=0;k<N*N;k++)if(grp[k]&&['tete','main'].includes(grp[k]))sain[k]=true;
  for(let n=0;n<6;n++){const s=sain.slice();for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const k=y*N+x;if(sain[k]||!grp[k])continue;const v=[k-1,k+1,k-N,k+N].find(i=>sain[i]&&grp[i]===grp[k]);if(v===undefined)continue;s[k]=true;for(let j=0;j<3;j++)px[k*3+j]=px[v*3+j]}sain=s}}
 // Repères de couleur : joues et front pour la peau, poitrine pour le haut, cuisses pour le bas.
 let zmax=-1;for(let k=0;k<N*N;k++)if(grp[k]==='tete'&&pz[k]>zmax)zmax=pz[k];
 const peau=mediane(prend(k=>grp[k]==='main')),haut=mediane(prend(k=>grp[k]==='buste'&&py[k]>.66&&py[k]<.76)),bas=mediane(prend(k=>grp[k]==='jambe'&&py[k]>.3&&py[k]<.42));
 const pied=mediane(prend(k=>grp[k]==='pied'&&py[k]<.035));
 const Z=Buffer.alloc(N*N),som=[0,0,0,0,0,0,0].map(()=>[0,0]);
 for(let k=0;k<N*N;k++){if(!grp[k])continue;const c=col(k),dp=ecart(c,peau),dc=chroma(c,peau),l=lum(c),lp=lum(peau);let z=0;
  const estPeau=dc<.095&&l>lp*.5&&l<lp*1.6,mx=Math.max(...c),mn=Math.min(...c),chaud=c[0]>=c[1]&&c[1]>=c[2]*.92&&mx-mn>mx*.14;
  // Nez et lèvres rougis : c'est de la peau, pas le pull.
  const rougi=pz[k]>zmax*.5&&py[k]>.85&&py[k]<.93&&c[0]>105&&(c[0]-c[1])/c[0]>.3;
  const levres=grp[k]==='tete'&&nom==='pull'&&pz[k]>zmax*.55&&c[0]>c[1]*1.15&&c[2]>c[0]*.22&&l>40;
  if(grp[k]==='tete')z=rougi||levres||estPeau&&!(l<lp*.6&&py[k]>.93)?1:py[k]<.845?3:2;
  else if(grp[k]==='main')z=chaud||estPeau?1:3;
  else if(grp[k]==='avant')z=estPeau&&ecart(c,peau)<ecart(c,haut)*1.3?1:3;
  else if(grp[k]==='pied'&&['mamie','sport'].includes(nom)&&estPeau&&py[k]>.045)z=1;
  else if(grp[k]==='pied')z=!['noa','papi','mamie'].includes(nom)&&py[k]>.03&&(py[k]>.075||ecart(c,bas)<ecart(c,pied)*.8)?4:5;
  else if(nom==='noa'&&(py[k]<.27||py[k]<.4&&estPeau))z=py[k]<.045?5:6;
  else if(OURLET[nom]&&!(estPeau&&py[k]>.8))z=py[k]>OURLET[nom]?3:4;
  else if(nom==='noa'&&py[k]>.52&&py[k]<.79&&Math.abs(pxx[k])<.1)z=3;
  else if(estPeau&&ecart(c,peau)<Math.min(ecart(c,haut),ecart(c,bas)))z=1;
  else z=grp[k]==='buste'?(py[k]<.5?4:3):py[k]<.44?4:ecart(c,haut)<ecart(c,bas)?3:4;
 // Chemise blanche sous une veste : elle reste blanche.
  if(OURLET[nom]||nom==='papi'||nom==='mamie'){if(z===3&&l>135&&mx-mn<46&&l>lum(haut)*1.7)z=0}
  // Cheveux longs qui descendent sur les épaules.
  if(nom==='sport'&&z===3&&py[k]>.74&&l<34)z=2;
  // Blanc de l'œil : jamais teinté.
  if(grp[k]==='tete'&&z===2&&pz[k]>zmax*.4&&py[k]<.955&&py[k]>.915&&Math.max(...c)-Math.min(...c)<36&&l>95)z=0;
  Z[k]=z;som[z][0]+=l;som[z][1]++}
 // Lissage : une tache isolée prend la zone de ses voisines.
 for(let n=0;n<2;n++){const c=Buffer.from(Z);for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){const k=y*N+x;if(!c[k])continue;const v=[0,0,0,0,0,0,0];for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)v[c[k+b*N+a]]++;v[0]=0;const m=v.indexOf(Math.max(...v));if(v[c[k]]<v[m]*.5)Z[k]=m}}
 // Autour de chaque pièce du patron, couleur et zone débordent de quelques points : sinon les coutures laissent des points clairs sur les habits.
 for(let n=0,bord=grp.map(q=>!!q);n<7;n++){const suite=bord.slice();for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const k=y*N+x;if(bord[k])continue;const v=[k-1,k+1,k-N,k+N].find(i=>bord[i]);if(v===undefined)continue;suite[k]=true;Z[k]=Z[v];for(let j=0;j<3;j++)px[k*3+j]=px[v*3+j]}bord=suite}
 const zones=await sharp(Z.map(z=>z*40),{raw:{width:N,height:N,channels:1}}).resize(512,512,{kernel:'nearest'}).png({palette:true}).toBuffer();
 base.setImage(await sharp(px,{raw:{width:N,height:N,channels:3}}).jpeg({quality:84}).toBuffer()).setMimeType('image/jpeg');
 const nor=mat.getNormalTexture();if(nor)nor.setImage(await sharp(nor.getImage()).resize(512,512).jpeg({quality:80}).toBuffer()).setMimeType('image/jpeg');
 const mr=mat.getMetallicRoughnessTexture()||doc.createTexture('zones');mr.setName('zones').setImage(zones).setMimeType('image/png');mat.setMetallicRoughnessTexture(mr).setMetallicFactor(1).setRoughnessFactor(1).setEmissiveTexture(null).setOcclusionTexture(null);
 await doc.transform(prune(),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeWeight:8}));const b=await io.writeBinary(doc);writeFileSync('tiles/personnages/'+nom+'.glb',b);
 index[nom]={lum:som.map(([a,n])=>n?Math.round(a/n):0),parts:som.map(q=>q[1])};console.log(nom,Math.round(avant),'->',compte(),Math.round(b.length/1024)+' Ko',root.listAnimations().map(a=>a.getName()).join(),JSON.stringify(index[nom]),peau,haut,bas)
}
if(process.argv.length<=2)writeFileSync('tiles/personnages/index.json',JSON.stringify(index));
