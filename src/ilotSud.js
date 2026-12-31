// Îlot Sud, place de la Gare 1 : plan, sols praticables et relief. Le dessin est dans src/ilotSudDessin.js.
// Sources : plans, coupe et façades des architectes (Pool Fehlmann + Magizan, publiés sur swiss-arc.ch), calés à 0,5 m près
// sur les contours officiels ; altitudes swissSURFACE3D ; marches, bacs et marquages lus sur SWISSIMAGE 10 cm. Aucune image reprise.
// Repère (t,d) de la gare : t vers Lausanne, d vers le lac. Repère « plan » : pixels du plan publié, 8,75 cm chacun.
const ilotDuPlan=(x,y)=>[.0873934*x-.00485056*y-9.08685,.00485056*x+.0873934*y+50.01783];
const ilotAuPlan=(t,d)=>{const a=t+9.08685,b=d-50.01783,k=.0873934**2+.00485056**2;return [(.0873934*a+.00485056*b)/k,(.0873934*b-.00485056*a)/k]};
const ilotMonde=(x,y)=>{const [t,d]=ilotDuPlan(x,y);return [-207.7966+.70710678*(t+d),-463.5261+.70710678*(d-t)]};
const ilotDans=(p,x,y)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])d=!d;return d};
const ILOT={
 contour:[[43,38],[800,38],[940,557],[740,612],[43,614]],
 cour:[[285,223],[497,223],[680,273],[680,442],[497,471],[260,464],[225,391]],
 // Murs du rez-de-chaussée : deux corps séparés par les passages couverts de la rue de la Gare et de la rue Centrale.
 nord:[[80,310],[80,101],[773,101],[773,110],[815,110],[848,222],[720,262],[660,240],[497,202],[270,202],[262,228],[215,347]],
 sud:[[46,348],[195,384],[212,418],[233,457],[250,487],[497,492],[703,462],[703,300],[857,260],[937,557],[768,602],[766,556],[707,552],[706,611],[46,611]],
 // Bord haut des marches, dans le repère (t,d,altitude de la place).
 bord:[[8.3,45.75,5.98],[17.3,45.68,6.3],[23.2,45.72,6.45],[33.9,45.9,6.69],[39.9,46.05,6.83],[56.6,46.95,6.9],[60.2,41.95,6.9],[61,26,6.87]],
 volees:[0,2,4,5,6],giron:.42,contremarche:.155,recul:4.3,
 bacs:[[3,45.1,8.3,46.4],[17.3,44.85,23.2,47.5],[33.9,44.9,39.9,47.9],[60.1,20.6,62.9,25.9]]
};
// Niveau bas : rue de livraison, portique, cour et passages (swissSURFACE3D, m au-dessus de 372).
function ilotBas(t,d){
 const s=gareLigne([[-9,5.45],[-2,5.6],[4,5.7],[10,5.8],[20,5.88],[30,5.92],[40,5.98],[50,6.02],[60,6.12],[66,6.2]],t);
 if(d<53)return t>59.5?s+(gareLigne([[24,6.32],[44,6.3],[53,6.13]],d)-s)*clamp((t-59.5)/1.5,0,1):s;
 const o=5.38,c=s+(5.93-s)*clamp((d-54)/9,0,1);
 const y=o+(c-o)*clamp((t+5+(d>79?-.03*(d-79):0))/9,0,1),sud=ilotAuPlan(t,d);
 return y+(gareLigne([[-9,5.3],[48,5.32],[62,5.6],[70,6]],t)-y)*clamp((sud[1]-555+max(0,sud[0]-740)*.27)/40,0,1) // la rue du Sablon est plus basse que la cour
}
// Position par rapport au bord des marches : [recul vers le bas (+) ou vers la place (-), altitude du bord, numéro du tronçon].
function ilotBordure(t,d){
 let r=null,m=1e9;
 for(let i=1;i<ILOT.bord.length;i++){
  const [a,b,h]=ILOT.bord[i-1],[c,e,k]=ILOT.bord[i],L=hypot(c-a,e-b),u=(c-a)/L,v=(e-b)/L,s=(t-a)*u+(d-b)*v,n=(d-b)*u-(t-a)*v,f=clamp(s,0,L),q=hypot(t-a-u*f,d-b-v*f);
  if(q<m){m=q;r=[n>0?q:-q,h+(k-h)*f/L,i-1,s,L]}
 }
 return r
}
const ilotEmprise=(t,d)=>t> -9&&t<72&&d>19&&d<112;
const ilotMarche=(e,h,bas)=>max(bas,h-ILOT.contremarche*(Math.floor(e/ILOT.giron)+1));
function ilotZone(x,z){ // 'place' au bord des marches, 'marches', ou null
 const [t,d]=stationLocal(x,z);if(t<3||t>65||d<25||d>51)return null;
 const [e,h,i,s,L]=ilotBordure(t,d);
 if(e<=0)return e> -ILOT.recul&&s>0&&s<L?{type:'place',e,h}:null;
 if(!ILOT.volees.includes(i)&&s>0&&s<L)return null;
 const bas=ilotBas(t,d);if(e>2.6||t<8.3||d<26)return null;
 return h-ILOT.contremarche*(Math.floor(e/ILOT.giron)+1)>bas-.02?{type:'marches',e,h,bas}:null
}
function ilotLevel(x,z){
 const q=ilotZone(x,z);if(!q)return null;
 if(q.type==='marches')return ilotMarche(q.e,q.h,q.bas);
 return q.h+(groundY(x,z)-q.h)*clamp(-q.e/ILOT.recul,0,1)**4
}
function ilotRoof(x,z,y){
 const [t,d]=stationLocal(x,z);if(!ilotEmprise(t,d)||d<52||y>12)return 0;
 const [a,b]=ilotAuPlan(t,d);if(!ilotDans(ILOT.contour,a,b)||ilotDans(ILOT.cour,a,b))return 0;
 return a<81&&b<348||b<111?12.97:9.2
}
const ilotDur=(x,z)=>{const [t,d]=stationLocal(x,z);return ilotEmprise(t,d)&&d>36&&(d<54||ilotDans([[17,38],[826,38],[968,574],[752,640],[17,640]],...ilotAuPlan(t,d)))}; // ni herbe ni feuilles
// Étages en surplomb du portique et de la cour, pour la caméra ; voitures tenues à l'écart des marches.
function ilotObstacle(x,z,r,y,base){
 const [t,d]=stationLocal(x,z);if(!ilotEmprise(t,d))return false;
 if(d<51)return r>.7&&y<1&&ilotZone(x,z)?.type==='marches';
 const [a,b]=ilotAuPlan(t,d);
 if(r>.7&&y<1)return ilotDans(ILOT.contour,a,b);
 const h=y+base;if(y===0||h<9.1||h>17.9)return false;
 return ilotDans(ILOT.contour,a,b)&&!ilotDans(ILOT.cour,a,b)&&(h>12.9||!(a<81&&b<348||b<111))
}
{
 // ---- Relief : le modèle de terrain date du chantier, fouille ouverte. Rendu au niveau d'aujourd'hui.
 for(let x=-190;x<-68;x+=2)for(let z=-516;z<-378;z+=2){
  const [t,d]=stationLocal(x,z),k=(z+2280)/2*1961+(x+2060)/2,h=altitudes[k]/100;
  if(t>60.4&&t<80&&d>12&&d<56){const m=6.32+(d>44?-.012*(d-44):0),f=clamp((d-12)/9,0,1)*clamp((80-t)/6,0,1);if(h>m)altitudes[k]=Math.round(100*(h+(m-h)*f));if(t>63.5)continue}
  // Rue Centrale, refaite après le chantier : plane, vers 6 m.
  if(d>=56&&d<106&&t>58&&t<84){const [a]=ilotAuPlan(t,d),b=ilotAuPlan(t,d)[1],e=a-(800+(b-38)*.27);if(e>14)altitudes[k]=Math.round(100*(h+(6.03-h)*clamp((84-t)/5,0,1)*clamp((106-d)/5,0,1)))}
  if(!ilotEmprise(t,d))continue;
  const [a,b]=ilotAuPlan(t,d),bati=ilotDans([[26,20],[816,20],[956,565],[745,628],[26,630]],a,b);
  if(d<51.5||!bati){
   if(d>54||t<2.4)continue;
   const [e,u]=ilotBordure(t,d);
   if(e> -1.4)altitudes[k]=Math.round(100*(ilotBas(t,d)-(e<2.2&&t>8?.02:0)));
   else if(e> -10)altitudes[k]=Math.round(100*(u+(h-u)*clamp((-e-6)/4,0,1)))
  }else altitudes[k]=Math.round(100*ilotBas(t,d))
 }
 // ---- Données d'avant : volumes, contours, devantures et relevés d'arbres pris pour des haies.
 const ici=(x,z,m=0)=>{const [t,d]=stationLocal(x,z),[a,b]=ilotAuPlan(t,d);return ilotEmprise(t,d)&&ilotDans([[43-m,38-m],[800+m,38-m],[940+m*1.3,557+m*.5],[740,612+m*1.2],[43-m,614+m]],a,b)};
 for(const m of models)if(m[1].length&&ici(m[0][0],m[0][1],8)&&m[0].every((v,i)=>i%3||ici(v,m[0][i+1],12)))m[1]=[];
 for(const h of city.houses){const p=h[1];let k=p[0]>-1000;for(let i=0;i<p.length&&k;i+=2)k=ici(p[i],p[i+1],12);if(k)h[1]=[-9000,-9000,-9000,-8999,-8999,-9000]}
 const plat=p=>p.flatMap(([x,y])=>ilotMonde(x,y).map(v=>+v.toFixed(3)));
 for(const [p,h] of [[ILOT.nord,24],[ILOT.sud,12]]){const q=[h,plat(p),null,[]];q.bounds=bounds(q[1]);city.houses.push(q)}
 for(const v of city.ways)if(v[0]==='path'){let k=true;for(let i=0;i<v[2].length&&k;i+=2){const [t,d]=stationLocal(v[2][i],v[2][i+1]);k=t>-9&&t<68&&d>15&&d<112}if(k)v[2]=[-9000,-9000,-9000,-8999]}
 const surPlace=(x,z)=>{const [t,d]=stationLocal(x,z);return t>-9&&t<66&&d>36&&d<54||ici(x,z,6)};
 mesures.massifs=mesures.massifs.filter(q=>!surPlace(q[0],q[1]));
 mesures.sol=mesures.sol.filter(q=>{const p=q[2];let x=0,z=0;for(let i=0;i<p.length;i+=2){x+=p[i]*2/p.length;z+=p[i+1]*2/p.length}return !surPlace(x,z)});
 mesures.solaires=(mesures.solaires||[]).filter(([[q]])=>!ici((q[0]+q[6])/2,(q[2]+q[8])/2));
 for(const k of ['panels','doors'])if(survey[k])survey[k]=survey[k].filter(q=>!ici(q[0],q[1],14));
 const C=mesures.commerces;
 if(C){
  garderCommerces(q=>!ici(q[0],q[1],14));
  for(const k of ['etages','terrasses'])if(C[k])C[k]=C[k].filter(q=>!ici(q[0],q[1],14))
 }
 // ---- Arbres : bacs des marches, angle est de la place (hauteurs swissSURFACE3D) et cour.
 const arbre=(t,d,h)=>{const [x,,z]=stationPoint(t,d,0);city.trees.push([x,z,h])};
 city.trees=city.trees.filter(([x,z])=>!ici(x,z)&&hypot(...stationLocal(x,z).map((v,i)=>v-[61.4,22][i]))>2);
 for(const q of [[5.6,45.75,6.6],[20.2,46.1,6.2],[36.9,46.3,5.2],[52.4,43.4,7.4],[58,40.2,6.4],[61.5,22.4,6.6]])arbre(...q);
 for(const [x,y,h] of [[366,277,5],[418,283,4.2],[347,310,3.6],[562,316,4],[601,388,5],[340,413,4.4],[407,396,4.6]])arbre(...ilotDuPlan(x,y),h)
}
// ---- Peinture du sol : enrobé, béton, plages beiges, cases de livraison.
function ilotPaving(c,x,z,w,h){
 if(x> -66||x+w< -192||z> -376||z+h< -520)return;
 c.save();c.translate(-207.7966,-463.5261);c.rotate(-pi/4);
 const aire=(col,pts)=>{c.fillStyle=col;c.beginPath();pts.forEach(([t,d],i)=>i?c.lineTo(t,d):c.moveTo(t,d));c.closePath();c.fill()};
 const trait=(col,e,pts,dash=[])=>{c.strokeStyle=col;c.lineWidth=e;c.lineCap='butt';c.setLineDash(dash);c.beginPath();pts.forEach(([t,d],i)=>i?c.lineTo(t,d):c.moveTo(t,d));c.stroke();c.setLineDash([])};
 const beige='#bda785',P=ILOT.contour.map(q=>ilotDuPlan(...q));
 aire('#747371',[[-3.4,33],[-2,41],[60.8,41],[60.8,26],[67,20],[69,57.6],[-5.4,53.6]]);
 // Plages beiges, reprises une à une de la photo.
 for(const q of [[[-.4,33.6],[6.2,35.6],[5.6,38.9],[-1.6,38.9]],[[5.4,28],[8.6,29.8],[6,33.9],[2.4,32.6]],[[6.4,37.3],[13.6,37.2],[13.6,39.8],[7,38.9]]])aire('#8f8878',q);
 aire(beige,[[49.2,45.9],[49.2,41.3],[52,39.7],[56.3,39.7],[59.9,42],[56.6,46.6]]);
 aire('#7d7b77',[[8.3,41.45],[17.3,41.38],[56.8,42.6],[56,41.8],[56.7,26],[61,26],[60.2,42],[56.6,47],[17.3,45.8],[8.3,45.8]]);
 // Rue de livraison entre les marches et le portique : ligne pointillée, triangles, deux cases jaunes.
 aire('#6d6c6b',[[-5.4,48.2],[3,46.6],[57.5,49.2],[62.6,42.6],[63,26],[69,24],[69,57.4],[60.6,57.2],[-5.4,53.5]]);
 const blanc='#e3e1d8',jaune='#cda84a',ligne=[[8.4,47.25],[17.3,47.35]],l2=[[23.4,47.6],[33.8,47.95]],l3=[[40,48.2],[57.3,48.95],[62,42.7],[62.9,26.2]];
 for(const q of [ligne,l2,l3])trait(blanc,.34,q,[.1,.52]);
 for(let i=0;i<7;i++){const t=-2.8+i*.88,d=47.5-i*.28;aire(blanc,[[t-.27,d-.12],[t+.25,d-.28],[t+.12,d+.33]])}
 for(const [a,b,e] of [[17.7,22.9,47.75],[34.3,39.5,48.15]]){trait(jaune,.13,[[a,e],[a,e+2.45],[b,e+2.6],[b,e+.1],[a,e]]);c.save();c.translate((a+b)/2,e+1.5);c.rotate(pi/2);c.fillStyle=blanc;c.font='bold .52px Arial';c.textAlign='center';c.fillText('LIVR.',0,0);c.restore()}
 // Pied des façades sur rue : trottoir, là où la carte laissait de l'herbe.
 aire('#7f7d79',[[17,38],[826,38],[968,574],[752,640],[17,640]].map(q=>ilotDuPlan(...q)));
 // Dalle de béton du portique, des passages et de la cour, joints de la photo.
 aire('#a9a59b',[P[0],P[1],P[2],P[3],P[4]]);
 const J=ps=>trait('#85827a',.035,ps.map(q=>ilotDuPlan(...q)));
 for(let q=80;q<800;q+=80)J([[q,38],[q,101]]);J([[43,70],[808,70]]);
 for(let q=120;q<340;q+=78)J([[43,q],[80,q]]);
 for(const [p,q] of [[[285,223],[330,280]],[[404,223],[420,250]],[[497,223],[455,280]],[[600,250],[570,270]],[[680,273],[615,305]],[[680,350],[655,364]],[[680,442],[600,428]],[[588,459],[552,442]],[[497,471],[515,420]],[[398,468],[413,442]],[[281,465],[283,440]],[[225,391],[285,392]],[[250,314],[287,322]],[[322,362],[375,340]],[[440,310],[455,335]],[[534,400],[570,415]]])J([p,q]);
 aire('#c2ad86',[[474,277],[529,287],[534,401],[496,394],[455,335]].map(q=>ilotDuPlan(...q)));
 for(let i=0;i<260;i++){const [t,d]=ilotDuPlan(50+(i*61.7)%840,42+(i*37.1)%560);c.fillStyle=i%2?'rgba(40,38,34,.05)':'rgba(255,252,240,.06)';c.fillRect(t,d,.4+(i%5)*.4,.2+(i%3)*.25)}
 c.restore()
}
