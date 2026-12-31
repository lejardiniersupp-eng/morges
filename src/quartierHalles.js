// Quartier des Halles, de l'autre côté de la rue Centrale : trois immeubles d'Aeby Perneger & Associés (2020).
// Sources : plans des étages publiés sur swiss-arc.ch, calés à 0,3 m près sur les contours officiels ; toits et retraits
// mesurés sur swissSURFACE3D ; travées, matières et teintes lues sur les photos publiées. Aucune image reprise.
// Coordonnées dans le repère (t,d) de la gare, altitudes moins 372. Dessin : src/quartierHallesDessin.js.
const HALLES={
 // Bâtiment 1, béton nervuré brun : deux ailes au sol, réunies au-dessus du passage à partir du deuxième étage.
 brun:[[74.8,37.2],[120.84,27.24],[184.29,30.45],[183.53,47.19],[122.64,43.78],[94.59,49.85],[104.45,95.44],[88.16,98.96]],
 aileO:[[74.8,37.2],[89.01,34.13],[93.37,44.19],[94.59,49.85],[104.45,95.44],[88.16,98.96]],
 aileN:[[102.81,31.14],[120.84,27.24],[184.29,30.45],[183.53,47.19],[122.64,43.78],[106.24,47.33]],
 niveauxBruns:[6.3,10.85,13.85,16.9,19.9,22.9,25.85],
 // Bâtiment 2, balustrades blanches : logements, crèche et école, avec un passage au rez.
 blanc:[[118.27,69],[154.82,69.39],[203.46,58.87],[197.47,31.15],[212.3,31.85],[220.6,70.2],[156.8,84],[118.16,83.83]],
 blancO:[[118.27,69],[154.82,69.39],[195.54,60.58],[198.65,74.95],[156.8,84],[118.16,83.83]],
 blancE:[[203.46,58.87],[197.47,31.15],[212.3,31.85],[220.6,70.2],[206.57,73.23]],
 niveauxBlancs:[6.1,9.25,12.35,15.45,18.55,21.65],
 // Bâtiment 3, le long des voies : socle, puis étages en longues bandes, plus haut côté gare.
 rail:[[80.88,-6.98],[179.13,-2.18],[221.32,-7.51],[225,7.32],[180.53,13.03],[78.34,8.13]],
 railHaut:[[80.88,-6.98],[142.8,-3.95],[142.8,11.22],[78.34,8.13]],
 socle:[[79.48,-15.09],[220.35,-8.13],[222.25,4.48],[179.54,9.57],[78.91,5.28]],
 niveauxRail:[10.9,14,17.1,20.2,23.3,26.4,29.5,32.6,35.7]
};
const hallesDans=(p,x,z)=>ilotDans(p,...stationLocal(x,z)),hallesPres=(x,z)=>{const [t,d]=stationLocal(x,z);return t>72&&t<228&&d>-17&&d<101};
// Pied des façades et passages : enrobé jusqu'aux murs, ni herbe ni feuilles.
function hallesDur(x,z){
 if(!hallesPres(x,z))return false;const [t,d]=stationLocal(x,z);
 return [HALLES.brun,HALLES.blanc,HALLES.rail].some(p=>ilotDans(p,t,d)||p.some(([a,b],i)=>{const q=p[(i+1)%p.length],u=q[0]-a,v=q[1]-b,f=clamp(((t-a)*u+(d-b)*v)/(u*u+v*v),0,1);return hypot(t-a-u*f,d-b-v*f)<4.4}))
}
function hallesPaving(c,x,z,w,h){
 if(x>30||x+w< -190||z> -400||z+h< -640)return;
 c.save();c.translate(-207.7966,-463.5261);c.rotate(-pi/4);c.fillStyle=c.strokeStyle='#747371';c.lineJoin='round';c.lineWidth=9;
 for(const p of [HALLES.brun,HALLES.blanc,HALLES.rail]){c.beginPath();p.forEach(([t,d],i)=>i?c.lineTo(t,d):c.moveTo(t,d));c.closePath();c.fill();c.stroke()}
 c.restore()
}
// Étages au-dessus des passages et du trottoir couvert côté voies.
function hallesRoof(x,z,y){
 if(!hallesPres(x,z)||y>9)return 0;
 if(hallesDans(HALLES.brun,x,z)&&!hallesDans(HALLES.aileO,x,z)&&!hallesDans(HALLES.aileN,x,z))return 13.5;
 if(hallesDans(HALLES.blanc,x,z)&&!hallesDans(HALLES.blancO,x,z)&&!hallesDans(HALLES.blancE,x,z))return 8.9;
 return hallesDans(HALLES.rail,x,z)&&!hallesDans(HALLES.socle,x,z)?10.5:0
}
function hallesObstacle(x,z,r,y,base){
 if(y===0||!hallesPres(x,z))return false;
 const h=y+base,[t]=stationLocal(x,z);
 return h>13.4&&h<26&&hallesDans(HALLES.brun,x,z)||h>8.8&&h<22.6&&hallesDans(HALLES.blanc,x,z)||h>10.4&&h<(t<142.8?36:30.2)&&hallesDans(HALLES.rail,x,z)
}
{
 const W=(t,d)=>{const [x,,z]=stationPoint(t,d,0);return [+x.toFixed(3),+z.toFixed(3)]},plat=p=>p.flatMap(q=>W(...q));
 const large=(x,z)=>{const [t,d]=stationLocal(x,z);return [HALLES.brun,HALLES.blanc,HALLES.rail,HALLES.socle].some(p=>[[0,0],[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>ilotDans(p,t+a,d+b)))};
 // Sol au pied des façades : le modèle de terrain garde des creux du chantier. Niveau swissSURFACE3D, raccordé à 7 m.
 for(let x=-190;x<30;x+=2)for(let z=-640;z<-400;z+=2){
  const [t,d]=stationLocal(x,z);if(t<74||t>230||d<-6||d>102)continue;
  let m=1e9;for(const p of [HALLES.brun,HALLES.blanc,HALLES.rail]){if(ilotDans(p,t,d)){m=0;break}for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[j],u=p[i][0]-a,v=p[i][1]-b,f=clamp(((t-a)*u+(d-b)*v)/(u*u+v*v),0,1);m=min(m,hypot(t-a-u*f,d-b-v*f))}}
  if(m>7||d<2&&m>0)continue;
  const k=(z+2280)/2*1961+(x+2060)/2,y=gareLigne([[24,6.42],[50,6.5],[64,6.4],[84,6.15],[90,6],[100,5.92]],d),h=altitudes[k]/100;
  altitudes[k]=Math.round(100*(y+(h-y)*clamp((m-3)/4,0,1)))
 }
 // Anciens volumes et contours remplacés, reconnus à leurs sommets.
 const milieu=(p,k)=>{let t=0,d=0;for(let i=0;i<p.length;i+=k){const q=stationLocal(p[i],p[i+1]);t+=q[0]*k/p.length;d+=q[1]*k/p.length}return [t,d]},pres=(q,L)=>L.some(([t,d])=>hypot(q[0]-t,q[1]-d)<1.5);
 for(const m of models)if(m[1].length&&m[0].length>40&&pres(milieu(m[0],3),[[121,52],[189,62],[138,2]]))m[1]=[];
 const cote=(p,q)=>p[0]>-1000&&p.some((v,i)=>i%2===0&&hypot(...stationLocal(v,p[i+1]).map((c,j)=>c-q[j]))<.4);
 for(const h of city.houses)if(cote(h[1],[74.8,37.1])||cote(h[1],[118.4,68.7])||cote(h[1],[79.5,-14.8]))h[1]=[-9000,-9000,-9000,-8999,-8999,-9000];
 for(const [p,h] of [[HALLES.aileO,19],[HALLES.aileN,19],[HALLES.blancO,15],[HALLES.blancE,15],[HALLES.socle,8.4]]){const q=[h,plat(p),null,[]];q.bounds=bounds(q[1]);city.houses.push(q)}
 for(const k of ['panels','doors'])if(survey[k])survey[k]=survey[k].filter(q=>!large(q[0],q[1]));
 // Côté voies, le rez est en retrait sous les étages : les devantures reculent avec lui.
 const C=mesures.commerces;
 if(C){
  for(const q of C.d){
   // Bar de l'aile ouest : son adresse est dans l'aile, sa façade donne sur le passage.
   if(q[6]==='Central Station'){const p=W(91.19,39.16);q[0]=p[0];q[1]=p[1];q[2]=.368;q[3]=-.93;continue}
   const [t,d]=stationLocal(q[0],q[1]);if(t<76||t>226||d<7||d>16||q[2]<0)continue;
   const [a,b]=t<179.54?[[78.91,5.28],[179.54,9.57]]:[[179.54,9.57],[222.25,4.48]],L=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,s=clamp((t-a[0])/u,q[4]/2+.3,L-q[4]/2-.3),p=W(a[0]+u*s,a[1]+v*s);
   q[0]=p[0];q[1]=p[1];q[2]=+(.70710678*(-v+u)).toFixed(3);q[3]=+(.70710678*(u+v)).toFixed(3)
  }
  if(C.etages)C.etages=C.etages.filter(q=>{const [t,d]=stationLocal(q[0],q[1]);return !(t>72&&t<228&&d>-17&&d<101&&large(q[0],q[1]))})
 }
}
