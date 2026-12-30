// Passages piétons relevés bande par bande sur la photo aérienne swisstopo 2026 (usine/integrer.py).
// Chargé après refuges.js et avant traversees.js : corrige passagePoints sur place.
{
// Marquages manquants recoupés sur SWISSIMAGE 2026 et dans les panoramas.
// s est mesuré depuis l'axe d'origine (avant le recentrage par mesures.js).
// Les bornes sont situées hors de la bande de marche. La largeur d'un
// refuge n'est donc pas déduite du nombre de bandes manquant sur la photo.
const profilsPlantees = [
 // Rives nord et est. Les coordonnées s et les extrémités t sont celles
 // de l'orthophoto, avant recentrage. Le 7e champ distingue l'aérien seul.
 [-1,419.98,-1173.62,[-10.34,-9.36,-8.35,-7.34,-6.35,-5.34,-4.37,-1.57,-.64,.37,1.36,2.37,3.4,4.35,5.36,6.36,7.36,8.35],[[-2.97,2.3]],
  [[-.64,1.04],[-2.08,1.04],[-2,1.12],[-2,1.12],[-1.92,1.2],[-1.92,1.28],[-1.92,1.28],
   [-1.6,1.44],[-1.56,1.44],[-1.6,1.52],[-1.6,1.52],[-1.6,1.6],[-1.52,1.6],[-1.44,1.6],[-1.44,1.68],[-1.36,1.68],[-1.32,1.76],[-1.32,1.76]],'aerien'],
 [178,883.29,-1169.97,[-2.50,-1.49,-.51,.5,1.52,2.5,3.5,4.5,5.5,6.5],[],
  [[-1.18,2.6],[-1.55,2.25],[-1.98,1.94],[-2.34,1.47],[-2.65,1.05],[-3.06,.69],[-3.55,.36],[-4,.04],[-4.32,-.34],[-4.64,-.70]]],
 [77,-8.3,-297.74,[-2.42,-1.45,-.49,.47,1.46,2.42,3.45,4.46],[],
  [[-2.58,1.51],[-2.51,1.74],[-2.32,1.94],[-2.14,2.18],[-1.92,2.43],[-1.55,1.68],[-1.18,1.94],[-.88,2.14]],'aerien'],
 [117,-677.23,-177.14,[-6.34,-5.35,-4.29,-3.29,-2.29,-1.25,1.33,2.34,3.32,4.3,5.3,6.34,7.36],[[.04,2.08]],
  [[-.08,1.91],[-1.2,1.85],[-1.28,1.76],[-1.28,1.76],[-1.35,1.71],[-1.35,1.6],[-1.6,1.36],[-1.66,1.36],[-1.68,1.28],[-1.78,1.21],[-1.86,1.14],[-1.44,1.04],[.25,.99]],'aerien'],
 [159,-597.4,-928.94,[-4.08,-3,-2.02,-1.02,0,.99,2,3,3.98,4.96],[],
  [[.42,1.58],[-1.08,1.58],...Array(8).fill([-2.42,1.57])]],
 [32,-1228.32,-541.93,[-3.47,-2.47,-1.49,-.49,.52,1.5,2.48,3.47,4.48],[],
  [[-1.74,2.14],[-1.77,2.07],[-1.84,2.02],[-1.87,1.88],[-1.96,1.74],[-2,1.58],[-2.06,1.35],[-2.08,.28],[-2.08,-1.48]],'aerien'],
 // Tolochenaz. Ombres portées des arbres et extrémités découpées.
 [50,-1543.66,-127.32,[-1.82,-.61,.62,1.82,3.03],[],{4:[-1.48,1.52]}],
 [59,-1591.28,-97.57,[-3.18,-2.14,-.99,.08,1.12,2.14,3.31],[],
  [[-2.51,.41],[-2.32,.83],[-2.04,1.24],[-1.82,1.45],[-1.57,1.66],[-1.35,1.72],[1.08,1.82]]],
 [-1,-1579.14,-106.81,[-3.3,-2.2,-1.08,0,1.09,2.18,3.3],[]],
 [-1,-1606.58,16.16,[-1.46,-.5,.48,1.46,2.42,3.38,4.34],[]],
 // Lausanne, les deux dernières sous l'ombre du bâtiment restent estimées.
 [110,249.09,-526.79,[-3.73,-2.71,-1.71,-.72,.3,1.64,2.68,3.73,4.68,5.65],[]],
 // Route de la Longeraie. Barres en biais devant le débouché triangulaire.
 [-1,-834.6,73.75,[-1.98,-.98,0,1,1.98,2.96],[],
  [[-.88,2.56],[-1.36,2.16],[-1.92,1.68],[-2.24,1.12],[-2.56,.72],[-3.12,.24]]],
 // La Gottaz : la ligne blanche passe sous la troisième barre.
 [-1,-1045.9,99.46,[-4.1,-3.09,-2.04,-1.02,0,1.02,2.04],[]],
 // source, x, z, centres s, [centre et largeur du passage entre les nez], extrémités t
 [4,-1047.18,692.4,[-8.04,-6.96,-5.96,-4.84,-3.8,-2.8,-1.72,.52,1.68,2.8,3.84,4.96,6.04,7.12],[[-.60,1.87]],
  [[.96,2.45],[-.8,2.22],[-.88,2.28],[-1.04,2.07],[-1.12,2],[-1.28,1.84],[-1.36,1.6],[-1.36,1.44],[-1.6,1.52],[-1.6,1.36],[-1.76,1.36],[-1.76,1.28],[-1.76,1.12],[-1.68,.96]]],
 [5,-1053.3,676.74,[-6.2,-5.16,-4.12,-3.12,-2.08,.32,1.52,2.72,3.84,5.12,6.32,7.52],[[-.88,1.86]],
  [[-.32,2.56],[-.64,2.4],[-.72,2.16],[-.88,1.84],[-1.28,1.84],[-1.44,1.6],[-1.6,1.44],[-1.76,1.36],[-1.84,.96],[-2.08,.96],[-2.32,.72],[-.72,.72]]],
 [22,-1502.58,-157.27,[-3.2,-2.16,-1.16,-.2,.92,2.04,3.12,4.24,5.36],[[1.58,1.93]]],
 // Cart. Trois barres lisibles en plein soleil. Celles en contre-jour
 // sont confirmées dans le panorama de 2024, leur entraxe reste estimé.
 [-1,23.85,-738.52,[-.99,-.01,.99,2.04,3.03,4.02],[]],
 [-1,-1158.98,347.22,[-6.52,-5.36,-4.2,-3,-1.8,-.6,.64,1.84,3,4.2,5.4,6.48],[],{10:[-1.52,.7],11:[-1.52,-.16]}],
 [-1,-1137.85,330.24,[-5.36,-4.16,-2.96,-1.76,-.56,.64,1.84,3.04,4.24,5.44,6.64,7.84],[]]
];
// Les rives redessinées et leurs bandes utilisent un seul repère local.
// Pour les ajouts sans index verges, apparier sur la position avant recentrage.
const rives=trottoirs.raccords||[];
for(const r of rives)if(r.bandes){
 const source=r.id<verges.zebra.length?r.id:-1;
 profilsPlantees.push([source,r.x,r.z,r.bandes.map(b=>b[0]),r.vides||[],
   r.bandes.map(b=>b.slice(1)),r.rue?'rue':'aerien'])
}
function profilPlantees(source,x,z){
 return profilsPlantees.find(([id,a,b])=>source===id && hypot(a-x,b-z)<.32)
}
mesures.ilots=[];
 const retires=new Set(mesures.retires);
 for(let i=passagePoints.length-1;i>=0;i--)if(retires.has(passagePoints[i].source))passagePoints.splice(i,1);
 // Quand l’extraction automatique n’a trouvé aucune bande sous les arbres
 // ou dans l’ombre, reprendre le point OSM et ses seules barres relevées.
 // Un futur relevé de l’usine du même ID reste prioritaire.
 // Les IDs de suivi au-delà de verges restent des ajouts sans source OSM.
 // Les rattacher à leur propre centre si un futur relevé automatique les inclut.
 const ajouts=rives.filter(r=>r.profilSeul&&!retires.has(r.id)&&!mesures.passages.some(q=>
  r.id<verges.zebra.length?q[0]===r.id:hypot(q[1]-r.x,q[2]-r.z)<.32))
  .map(r=>[r.id<verges.zebra.length?r.id:-1,r.x,r.z,r.a,Math.max(...r.bandes.map(([,a,b])=>b-a)),r.guidage||0,r.bandes.map(q=>q[0]),[]]);
 for(const [source,x0,z0,a,depth,guidage,bandes,vides] of [...mesures.passages,...ajouts]){
  if(!inPlay([x0,z0]))continue;
  const ca=cos(a),sa=sin(a),pris=s=>gardenBlocked(x0-s*sa,z0+s*ca,.36);
  // Une bande de bord qui toucherait une clôture posée à la main est retirée.
  const profil=profilPlantees(source,x0,z0),centres=profil?.[3]??bandes;
  let brut=centres.slice();
  while(brut.length>3&&pris(brut[0]-.28))brut.shift();
  while(brut.length>3&&pris(brut.at(-1)+.28))brut.pop();
  const m=(brut[0]+brut.at(-1))/2,x=x0-m*sa,z=z0+m*ca,rangs=brut.map(q=>q-m),ilots=(profil?.[4]??vides).map(([q,v])=>[q-m,v]);
  const w=rangs.at(-1)-rangs[0]+.56;
  // Les anciens passages situés dans l'emprise mesurée disparaissent au profit du relevé.
  for(let i=passagePoints.length-1;i>=0;i--){
   const p=passagePoints[i],dx=p.x-x,dz=p.z-z;
   if(!p.mesure&&(p.source===source&&source>=0||abs(dx*ca+dz*sa)<3&&abs(dz*ca-dx*sa)<w/2+1)){
    if(p.island)mesures.ilots.push({x:p.x,z:p.z,a:p.a,island:p.island});
    passagePoints.splice(i,1)
   }
  }
  const p={source,x,z,a,w,count:rangs.length,depth,rangs,guidage,mesure:true};
  const rive=rives.find(r=>source>=0?r.id===source:hypot(x0-r.x,z0-r.z)<.32);
  if(rive){p.rive=rive.id;p.abaisse=true;p.origine=rive.origine}
  if(profil){
   p.abaisse=true;
   p.releve=profil[6]!=='aerien';
   if(profil[5])p.extremites=brut.map(s=>profil[5][centres.indexOf(s)])
  }
  passagePoints.push(p);
  // Îlots refuges confirmés sur la photo : nez relevés, bornes, contournement par la droite.
  for(const [s,vide] of ilots){
   const ix=x-s*sa,iz=z+s*ca,large=min(1.9,vide-.1);
   p.w=max(p.w,w);
   if(refugeSigns.some(q=>hypot(q[0]-ix,q[2]-iz)<5))continue;
   // Les extrémités du quai central de la Vogéaz partagent un îlot
   // continu. À Dufour, le passage à plat n’a pas de borne bleue isolée.
   const sensDuNez=source===31?[1]:source===33?[-1]:source===95?[]:[-1,1];
   // À Grassiaz et aux Pâquis, seuls les contours bas sont suffisamment visibles.
   const bas=rive?.id===245||rive?.id===129||rive?.id===144||rive?.id===142;
   for(const sens of sensDuNez)refugeIsland(ix,iz,a,large,sens,!bas,bas);
   mesures.ilots.push({x:ix,z:iz,a,island:large})
  }
 }
 for(const p of passagePoints){
  if([24,172,183].includes(p.source))p.releve=true;
  if([37,105,157,163,168].includes(p.source))p.abaisse=true;
  if(p.source===37)p.extremites={8:[-.79,1.51]};
  if(p.source===163)p.extremites={0:[-2.12,-.13]};
  if(p.source===105)p.extremites=[[-1.17,1.69],[-1.45,1.68],[-1.55,1.56],[-1.63,1.51],[-1.78,1.38],[-1.8,1.23],[-.89,1.09]];
  // Conserver la provenance aérienne et le nombre relevé, indépendamment
  // du profil du raccord choisi pour le déplacement du personnage.
  if(p.source===18)p.extremites={4:[-1.5,.88],13:[-1.48,.08]};
  if([18,24,27,48,55,89,118].includes(p.source)||
     p.source===-1&&[[-1045.65,-.09],[-1052.52,.63],[-1060.69,43.64]].some(([x,z])=>hypot(x-p.x,z-p.z)<.3))
   p.abaisse=true;
  // Six bandes disjointes visibles en 2023 au 64, avant les ombres des arbres.
  if(p.rive===64||p.rive===192||p.rive===162||p.rive===220||hypot(p.x+1021.51,p.z-129.29)<.35)p.guidage=0;
  if(hypot(p.x+1185.08,p.z-144.64)<.35||hypot(p.x+1156.39,p.z-164.7)<.35)p.releve=true
 }
 // Au pied des Plantées, le relevé laser n'a pas extrait le zébra
 // dans l'ombre. Conserver le point 60 et raccourcir la barre du regard.
 for(const p of passagePoints)if(p.source===60){
  p.count=6;p.depth=3.04;p.releve=true;
  p.rangs=[-2.34,-1.33,-.32,.69,1.7,2.71];
  p.extremites={3:[-1.52,.91]}
 }
 // Les deux moitiés obliques ouest de La Tour partagent un seul refuge.
 if([133,134].every(id=>passagePoints.some(p=>p.source===id))){
  const x=-342.39,z=-752.59,a=.547,island=1.62;
  for(const d of [-1,1])refugeIsland(x,z,a,island,d,d<0);
  mesures.ilots.push({x,z,a,island})
 }
 // Louis-de-Savoie : anciens axes maintenus pour traverser à pied,
 // sans zébras depuis le réaménagement de la zone 30.
 for(const p of passagePoints)if([67,96,120,124].includes(p.source)){
  p.unmarked=true;p.count=0;
  // L'ancien profil au débouché de la zone 20 allait jusque dans la façade.
  if(p.source===120)p.w=7.92
 }
 // Un passage peint prouve que l'on peut traverser là, même si la voie est signalée privée.
 for(const p of passagePoints)if(p.mesure){
  const ca=cos(p.a),sa=sin(p.a);
  for(let i=Math.floor(p.x/10)-1;i<=Math.floor(p.x/10)+1;i++)for(let j=Math.floor(p.z/10)-1;j<=Math.floor(p.z/10)+1;j++){
   const k=i*10000+j,l=privateCells.get(k);
   if(l)privateCells.set(k,l.filter(([a,b])=>abs((a-p.x)*ca+(b-p.z)*sa)>p.depth/2+1||abs((b-p.z)*ca-(a-p.x)*sa)>p.w/2+1.2))
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
