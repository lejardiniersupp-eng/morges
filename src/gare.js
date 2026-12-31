// Gare de Morges, état d'avant le chantier de décembre 2026. Remplace station.js (mêmes noms exportés).
// Cotes : laser swisstopo 2025, orthophoto 10 cm, contours OSM, photos publiques regardées à l'œil (aucune image copiée).
// Trois repères : (t,d) façade vitrée, t vers Lausanne et d vers le lac ; f = d-slopeD(t) le long des voies ;
// (u,v) le bâtiment historique, tourné de 0,05 rad comme les voies. Hauteurs = altitude - 372.
const stationLocal=(x,z)=>[(x+207.7966-z-463.5261)*Math.SQRT1_2,(x+207.7966+z+463.5261)*Math.SQRT1_2];
const stationPoint=(t,d,y)=>[-207.7966+.70710678*(t+d),y,-463.5261+.70710678*(d-t)];
const slopeD=t=>(t-30)*.05,stationDecks=[-22.4,-35.8,-50.45];
const stationIslands=[
 {id:937982935,bench:true,p:[[-180.19,-454.25],[-179.25,-442.16],[-181.38,-440.5],[-182.47,-452.13],[-182.07,-452.46]]},
 {id:937982936,bench:true,p:[[-173.92,-459.72],[-173.04,-448.0],[-175.44,-445.89],[-176.19,-457.61],[-175.64,-458.09]]},
 {id:937982937,bench:true,p:[[-167.85,-465.56],[-166.76,-447.89],[-168.89,-445.72],[-170.13,-463.45],[-169.69,-463.96]]},
 {id:937982938,bench:true,p:[[-161.51,-471.76],[-160.42,-454.1],[-162.54,-451.92],[-163.78,-469.64],[-163.52,-469.86]]},
 {id:937982939,bench:false,p:[[-156.89,-473.98],[-155.63,-474.6],[-153.97,-474.3],[-152.99,-473.53],[-152.69,-471.79],[-153.58,-467.84],[-154.41,-462.61],[-156.95,-460.34],[-157.77,-472.43]]},
].map(i=>({...i,local:i.p.map(([x,z])=>stationLocal(x,z))}));
// --- Cotes communes au dessin et aux déplacements ---
const gareLigne=(pts,k)=>{if(k<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(k<=pts[i][0]){const [a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(k-a)/(c-a)}return pts.at(-1)[1]};
const G={
 sol:6.55,quai:10.15,rail:9.42,demi:2.25,tranchee:1.3,
 axe:d=>41-.05*(d+5),                               // axe du passage sous voies
 yp:d=>6.55-.45*clamp((-5-d)/29,0,1),
 bord:t=>gareLigne([[-84.6,-27.7],[-61.8,-26],[-9.4,-23.1],[-9.2,-22],[-2.7,-21.4],[-1.7,-21.05],[37.6,-19.1],[38,-18.75],[79,-16.6],[229.4,-7.9]],t), // arrière du quai 1
 est:t=>-4+(t-47.6)*.07,                             // devanture des commerces de l'est
 auvent:t=>2.83-.0178*(t+2),                         // bord avant du couvert
 fond:t=>-4.75+(t-38)*.045,                          // bord arrière du couvert
 rampeG:d=>gareLigne([[-22,-9.2],[-11,-8.75],[0,-8],[4,-7.5]],d),
 rampeD:d=>gareLigne([[-22,-7.35],[-14,-6.95],[-8,-6.6],[-4,-6.2],[3.5,-5.6]],d),
 rampeY:d=>gareLigne([[-22,10.15],[-18.5,9.7],[-15.5,9.2],[-12,8.7],[-8,8.1],[-4,7.5],[4,6.6]],d)
};
// Quais 2/3 et 4/5 à l'ouest du bâtiment, au-dessus de la route : bords nord et sud relevés sur l'orthophoto.
const gareOuest=[[[[-64,-42.9],[-13,-41.05]],[[-64,-37.6],[-13,-34.87]]],[[[-62.7,-55.6],[-35.5,-56.3],[-13,-55.85]],[[-62.7,-51.1],[-35.3,-50.5],[-13,-49.35]]]];
const gareF=(t,d)=>d-slopeD(t),GC=.99875,GS=.05;
const gareUV=(t,d)=>[30+(t-30)*GC+d*GS,d*GC-(t-30)*GS];
const garePied=(x,z)=>{const [t,d]=stationLocal(x,z);return t> -64&&t<100&&d-slopeD(t)> -57.6&&d<44&&(t> -13||d< -21)?[t,d]:null};
// Escaliers et rampes des quais 2/3 et 4/5 : volée à gauche (deux fois 12 et 13 marches), rampe de 13 % à droite.
const gareVolee=t=>gareLigne([[28,1],[32.4,.52],[34,.52],[38.4,0]],t),gareRampe=t=>clamp((t-46)/30,0,1);
// Surfaces où l'on marche. Chacune : contient(t,d,f), y(t,d,f), plafond, sous terre ou non.
const gareSols=[
 {nom:'couloir',bas:1,dans:(t,d,f)=>d<=-4.7&&f>-52.1&&abs(t-G.axe(d))<G.demi,y:(t,d)=>G.yp(d),haut:(t,d)=>d>-20?8.75:8.55},
 {nom:'annexe',bas:1,dans:(t,d)=>d>-15.3&&d<-12.4&&t>41&&t<49.3,y:(t,d)=>G.yp(d),haut:()=>8.75},
 {nom:'volée 1',bas:1,dans:(t,d)=>d>-18.3&&d<-15.7&&t>28.6&&t<40.5,y:(t,d)=>6.365+3.785*clamp((36.2-t)/7.3,0,1),haut:t=>t>35?8.75:12.8},
 {nom:'palier',dans:(t,d)=>t>24.4&&t<29.2&&d<-15.7&&d>-19.3||t>25.2&&t<28.2&&d<=-19.2&&d>-21,y:()=>10.15,haut:()=>12.8},
 {nom:'salle',dans:(t,d)=>t>19.9&&t<24.25&&d>-19.3&&d<-15||t>24&&t<24.6&&d>-18.6&&d<-17,y:()=>10.15,haut:()=>12.8},
 ...[1,2].flatMap(i=>[
  {nom:'volée '+(i+1),bas:1,dans:(t,d,f)=>abs(f-stationDecks[i])<G.tranchee&&t>28&&t<43,y:(t,d)=>6.1+4.1*gareVolee(t),haut:t=>t>37.4?8.55:14},
  {nom:'rampe '+(i+1),bas:1,dans:(t,d,f)=>abs(f-stationDecks[i])<G.tranchee&&t>43&&t<76,y:(t,d)=>6.1+4.1*gareRampe(t),haut:t=>t<49?8.55:14}]),
 {nom:'quai 1',quai:0,dans:(t,d,f)=>f>-24.42&&d<G.bord(t),y:()=>10.15,haut:t=>t> -6&&t<41.7?13.7:1e4},
 {nom:'quai 2/3',quai:1,dans:(t,d,f)=>t> -13.1&&f<-32.72&&f>-38.9&&!(abs(f-stationDecks[1])<G.tranchee&&t>28&&t<76),y:()=>10.2,haut:t=>t> -19&&t<96?14.1:1e4},
 {nom:'quai 4/5',quai:2,dans:(t,d,f)=>t> -13.1&&f<-47.2&&f>-53.7&&!(abs(f-stationDecks[2])<G.tranchee&&t>28&&t<76),y:()=>10.2,haut:t=>t> -7&&t<86?14.1:1e4},
 ...[0,1].map(i=>({nom:'quai '+['2/3','4/5'][i],dans:(t,d)=>t<= -12.9&&t>(i?-62.7:-64)&&d>gareLigne(gareOuest[i][0],t)&&d<gareLigne(gareOuest[i][1],t),y:()=>10.2,haut:t=>!i&&t> -19?14.1:1e4})),
 {nom:'rampe ouest',dans:(t,d)=>d> -22.6&&d<4.4&&t>G.rampeG(d)&&t<G.rampeD(d),y:(t,d)=>G.rampeY(d)},
 {nom:'escalier couvert',dans:(t,d)=>d> -22&&d<5.7&&t> -5.45&&t<(d>-5?-2.4:-2.55)||d< -14&&d> -22&&t> -6.8&&t< -2.55,y:(t,d)=>d> -7.7?6.6:d> -13.7?6.6+3.1*(-7.7-d)/6:9.7+.45*clamp((-20.4-d)/1.3,0,1),haut:(t,d)=>d< -8&&d> -14?11.6:1e4},
 {nom:'escalier du trottoir',dans:(t,d)=>d> -.9&&d<3.7&&t> -9.95-d*.03&&t< -8.2+d*.12,y:(t,d)=>4.2+2.4*clamp((d+.4)/4,0,1)},
 {nom:'bas du mur',dans:(t,d)=>d> -4.2&&d<= -.8&&t> -12.6&&t< -8.3,y:()=>4.2},
 {nom:'haut du mur',dans:(t,d)=>d>=3.6&&d<5.6&&t> -10&&t< -5.4,y:()=>6.6},
 {nom:'avant',dans:(t,d)=>t>35.4&&t<79&&d<1.6&&d>(t<47.6?-5.25:G.est(t))||t> -2.6&&t<=35.4&&d>.1&&d<1.6,y:()=>G.sol}
];
function gareSol(t,d,near,ecart=.95){
 const f=gareF(t,d);let q=null,m=ecart;
 for(const s of gareSols)if(s.dans(t,d,f)){const e=abs(s.y(t,d,f)-near);if(e<m){m=e;q=s}}
 return q
}
// Masse construite : terre et bâtiments sous lesquels on ne circule que par les surfaces ci-dessus.
function gareMasse(t,d){
 const f=gareF(t,d);
 if(f< -57.5)return false;
 if(t> -12.5&&t<100&&f<-24.42)return true;
 if(t> -2.5&&t<79.1&&d<(t<-.1?-5:t<35.4?.1:t<47.6?-5.2:G.est(t)))return true;
 return t<= -2.5&&d<3.5&&d> -23.5&&t>G.rampeG(d)-.2
}
function gareSommet(t,d){
 const f=gareF(t,d);
 if(t> -2.2&&t<37.9&&d> -21&&d< -4.6)return t>6.6&&t<27.5?18.2:14.8;
 if(t> -.2&&t<35.5&&d>= -4.6)return 12.3;
 if(t< -2.5&&d> -23)return d< -14?9.9:8.2;
 if(f< -24.42)return (f<-32.7&&f>-38.95||f<-47.2&&f>-53.7)?10.2:9.5;
 return t>47.4&&d>G.est(t)-1.2?10.45:9.85
}
const gareBoites=[]; // obstacles posés par le dessin : [repère, a, b, c, d, bas, haut]
const stationProps=[];
const GARE_NOMS={couloir:'Gare · Passage des voies',annexe:'Gare · Consignes',palier:'Gare · Accès au quai 1',salle:'Gare · Salle d’attente','quai 1':'Gare · Quai 1','quai 2/3':'Gare · Quai 2 · 3','quai 4/5':'Gare · Quai 4 · 5','rampe ouest':'Gare · Rampe du quai 1','escalier couvert':'Gare · Escalier du quai 1'};
const gareLieu=(x,z,y)=>{const p=garePied(x,z),s=p&&gareSol(p[0],p[1],y,.7);return s?GARE_NOMS[s.nom]||(s.bas?'Gare · Accès aux quais':''):''};
const stationInside=(x,z,y)=>{if(y>9.2)return false;const p=garePied(x,z);return !!p&&!!gareSol(p[0],p[1],y,.7)?.bas};
function stationArea(x,z){
 if(x< -235||x> -150||z< -520||z> -418)return false;
 const [t,d]=stationLocal(x,z);return t>-3&&t<62&&d> -3&&d<43
}
function stationLevel(x,z,near){
 const p=garePied(x,z);if(!p||p[1]>6)return null;
 const f=gareF(...p),s=gareSol(p[0],p[1],near)||(near<5.75&&gareMasse(...p)?gareSol(p[0],p[1],10,99):null); // partie reprise sur un quai : le relief creusé est plus bas
 return s?s.y(p[0],p[1],f):null
}
function stationRoof(x,z,y){ // plafond au-dessus de quelqu'un placé à la hauteur y
 const p=garePied(x,z);if(!p)return 0;
 const [t,d]=p,s=gareSol(t,d,y,1.2);
 if(s?.haut)return s.haut(t,d);
 return y<9&&t> -3.6&&t<71.5&&d<G.auvent(t)&&d>-5.2?11.75:0
}
function stationObstacle(x,z,r,y,base){
 const p=garePied(x,z);if(!p)return null;
 const [t,d]=p,A=base+y,f=gareF(t,d);
 if(t<= -12.6&&(base<9||!gareSol(t,d,base,.8)))return null; // sous le pont, ou au bout des quais
 let uv=null;
 for(const [k,a,b,c,e,bas,haut] of gareBoites){
  let i=t,j=d;if(k===1)j=f;else if(k===2)[i,j]=uv||(uv=gareUV(t,d));
  if(i<a-r||i>b+r||j<c-r||j>e+r)continue;
  if(y?A>bas&&A<haut:haut>base+.35&&bas<base+1.7){
   const m=i<a?a-i:i>b?i-b:0,n=j<c?c-j:j>e?j-e:0;if(m*m+n*n<r*r)return true
  }
 }
 if(d>6||d>1.6&&t> -2.5)return null;
 if(t<= -12.6&&y)return false;
 if(r>.7)return gareMasse(t,d)||d<1.2?true:null;
 if(y){ // sonde de caméra : libre dans le même volume que le joueur, ou au-dessus de la masse
  const s=gareSol(t,d,base,1.3);if(s&&(!s.haut||A<s.haut(t,d)))return false;
  return gareMasse(t,d)?A<gareSommet(t,d)+.12:false
 }
 for(let i=0;i<9;i++){
  const a=i*pi/4,u=i===8?t:t+cos(a)*r,v=i===8?d:d+sin(a)*r;
  if(gareSol(u,v,base,.8))continue;
  if(t<= -12.6)return true;
  if(gareMasse(u,v)||u<= -2.5&&v<3.5&&v> -23.5&&u> -12.6)return true
 }
 return t> -12.6||f<-24?false:null
}
// Relief : creusé sous tout ce que ce module dessine, à plat devant les vitrines.
for(let x=-264;x<-130;x+=2)for(let z=-582;z<-448;z+=2){
 const [t,d]=stationLocal(x,z),f=gareF(t,d),k=(z+2280)/2*1961+(x+2060)/2;
 if(t<-13||t>100||f<-57)continue;
 let h=altitudes[k];
 if(t> -9&&t<98&&f< -25.5&&f> -56)h=min(h,570);
 else if(t> -1.6&&t<78&&d< -6.2)h=min(h,570);
 else if(t> -3&&t<79&&d< 1.7&&d>= -6.2)h=650;
 else if(t<= -1.6&&t>G.rampeG(d)+.4&&d<= -5&&d> -25)h=min(h,570);
 else if(d> -25&&d< -4&&t<= -8&&t> -13&&t<G.rampeG(d)+.4)h=t>-13.6+(d+22)*.1?450:min(h,370+(d+24)*2.2);
 else if(t> -13&&t<= -10.6&&d>= -4&&d<4)h=min(h,425);
 else if(t> -10&&t<= -1&&d>=1.6&&d<8&&(d>4.2||t>-7.6+(4-d)*.4))h=652;
 else if(t> -10.6&&t<= -3&&d< 4.2&&d> -5)h=min(h,t>G.rampeG(d)+.4?600:370);
 altitudes[k]=Math.round(h)
}
// Données d'avant : ancien volume, ses emprises et les trois devantures posées sur un mur qui n'existe pas.
{
 const centre=(p,g)=>{let t=0,d=0,n=0;for(let i=0;i<p.length;i+=g){const q=stationLocal(p[i],p[i+1]);t+=q[0];d+=q[1];n++}return [t/n,d/n]};
 for(const m of models)if(m[1].length&&m[3]==='station'||m[3]==='canopy'){const [t,d]=centre(m[0],3);if(t>0&&t<60&&d> -60&&d<0)m[1]=[]}
 for(const h of city.houses){const [t,d]=centre(h[1],2);if(t>0&&t<60&&d> -56&&d< -4)h[1]=[-9000,-9000,-9000,-8999,-8999,-9000]}
 const dedans=(x,z)=>{const [t,d]=stationLocal(x,z);return t> -4&&t<80&&d> -24&&d<1.5};
 for(const k of ['panels','doors'])if(survey[k])survey[k]=survey[k].filter(q=>!dedans(q[0],q[1]));
 // Haie du talus, trois rangs serrés, dessinée par haies.js avec les autres.
 for(const [a,b,h] of [[-12.6,-10.9,3.9],[-11.6,-10,4.4],[-10.7,-9.2,4.8]]){const p=[];for(let i=0;i<=8;i++){const [x,,z]=stationPoint(a+(b-a)*i/8,-21.6+i*2.1,0);p.push(+x.toFixed(2),+z.toFixed(2))}mesures.haies.push([h,1.3,[86,104,58],p])}
 // Chemins de la carte dont tout le tracé est dessiné ici.
 for(const v of city.ways)if(v[0]==='path'){let k=true;for(let i=0;i<v[2].length&&k;i+=2){const [t,d]=stationLocal(v[2][i],v[2][i+1]);k=t>-13&&t<82&&d>-60&&d<42.5}if(k)v[2]=[-9000,-9000,-9000,-8999]}
 if(mesures.commerces?.rue)mesures.commerces.rue=mesures.commerces.rue.filter(q=>{const [t,d]=stationLocal(q[1],q[2]);return !(t>-6&&t<80&&d>-58&&d<8)});
 for(const [t,d,h] of [[15,33.2,3.4],[21.3,34.4,3.2],[29.2,34.6,3.3],[42.4,31.2,3.8]]){const [x,,z]=stationPoint(t,d,0);city.trees.push([x,z,h])}
 const C=mesures.commerces;
 if(C){
  garderCommerces(q=>!dedans(q[0],q[1]));
  C.carte=C.carte.filter(q=>!dedans(q[0],q[1]));
  for(const [t,d,nom,g] of [[4,1,"McDonald's",'r'],[31.5,1,'SUPÉRETTE','c'],[45.4,-4.4,'Brezelkönig','r'],[50.5,-2.5,'k kiosk','c'],[61,-2,'Crocoss Café','r'],[12.4,1.6,'BANCOMATS','s'],[44.2,-13.4,'AUTOMATE À BOISSONS','s'],[45.8,-13.2,'PHOTOMATON','s'],[74,-1.4,'TOILETTES','s']]){
   const [x,,z]=stationPoint(t,d,0);C.carte.push([x,z,nom,g,'Place de la Gare 2'])
  }
 }
}
// Retire des commerces de la liste. Les façades détaillées (v) et les salles (s) sont rangées par numéro : elles suivent leur commerce.
function garderCommerces(garde){
 const C=mesures.commerces,gardes=[];C.d=C.d.filter((q,i)=>garde(q)&&gardes.push(i));
 for(const k of ['v','s'])if(C[k]){const a=C[k],n={};gardes.forEach((i,j)=>{if(a[i])n[j]=a[i]});C[k]=n}
}
// Marquages et revêtements du parvis, relevés sur l'orthophoto.
function stationPaving(c,x,z,w,h){
 if(x> -100||x+w< -232||z> -398||z+h< -530)return;
 c.save();c.translate(-207.7966,-463.5261);c.rotate(-pi/4);
 const l=(col,e,pts,dash=[])=>{c.strokeStyle=col;c.lineWidth=e;c.setLineDash(dash);c.lineCap='butt';c.beginPath();pts.forEach(([t,d],i)=>i?c.lineTo(t,d):c.moveTo(t,d));c.stroke()};
 const aire=(col,pts)=>{c.fillStyle=col;c.beginPath();pts.forEach(([t,d],i)=>i?c.lineTo(t,d):c.moveTo(t,d));c.closePath();c.fill()};
 aire('#777675',[[-3.4,-1],[79,-1],[79,9],[67,15],[67,36],[58,41.2],[-3.4,41.2]]);
 // Enrobé clair devant les commerces, enrobé des voies de taxis et des bus.
 aire('#8f8c86',[[-3.4,-1],[79,-1],[79,9],[66,16],[58,15.5],[52,14],[44,17],[43,27],[37,27],[36,12],[34.6,7.4],[8,7.8],[-3.4,8.2]]);
 aire('#737373',[[-3.4,8.2],[8,7.8],[34.6,7.4],[36,12],[37,27],[10,26.4],[3,34],[-4,34]]);
 aire('#7d7b77',[[17.4,12],[35.6,11.5],[36.8,26.6],[17.4,26.4]]);
 for(let i=0;i<260;i++){const a=(i*37.7)%82-3,b=(i*13.9)%26;c.fillStyle=i%2?'rgba(40,40,40,.06)':'rgba(255,250,240,.06)';c.fillRect(a,b,.5+(i%5)*.4,.3+(i%3)*.3)}
 const blanc='#e9e7df',jaune='#cda84a';
 l(blanc,.13,[[-3,8.2],[36,6.2]]);l(blanc,.12,[[8.6,10.2],[28.5,9.1]]);l(blanc,.12,[[8,12.7],[29.5,11.6]]);l(blanc,.12,[[32.5,6.5],[33,9.2]]);
 l(jaune,.13,[[35.5,5.8],[35.6,7],[41.6,6.7],[41.6,5.2]]);l(jaune,.12,[[18.2,12.8],[23.4,13.9]]);
 l(jaune,.13,[[46.3,11.2],[48.6,8.4],[52.4,11.4],[50.2,14.1],[46.3,11.2]]);
 // Lignes de guidage tactiles, doubles.
 const guide=(pts,dx,dy)=>{for(const s of [-.2,.2]){l('#f4f2ea',.13,pts.map(([t,d])=>[t+dx*s,d+dy*s]))}};
 guide([[42.6,4.4],[41.8,29]],1,0);guide([[42.4,4.4],[54.6,5.1],[61.8,4.9],[67,6.4],[78.5,6.9]],0,1);guide([[38,21.8],[42,21.6]],0,1);guide([[-7.9,28.4],[-8.2,33.2]],1,0);
 // Trois cases de livraison jaunes à l'est.
 for(const t of [70.8,73,75.3,77.7])l(jaune,.14,[[t,-.3],[t-.25,4.5]]);l(jaune,.14,[[70.8,-.3],[77.7,-.2]]);l(jaune,.14,[[70.55,4.4],[77.5,4.6]]);
 for(const t of [71.7,73.9,76.2]){c.save();c.translate(t,3.8);c.fillStyle=jaune;c.font='bold .5px Arial';c.textAlign='center';c.fillText('LIVR.',0,0);c.restore()}
 // Îlots de bus beiges, presque au niveau de la chaussée.
 for(const i of stationIslands){aire('#c2a987',i.local);l('#d8d2c4',.16,[...i.local,i.local[0]])}
 // Trottoir est, dalles beiges au nord des îlots.
 aire('#c2a987',[[36.6,26.6],[40.4,26.6],[36.6,31.2],[33,31]]);
 c.setLineDash([]);c.restore()
}
// ---------------------------------------------------------------------------------------------------------------
function dessinerGare(){
 const hasard=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4711);
 const reperes=[(a,c,y)=>stationPoint(a,c,y),(a,c,y)=>stationPoint(a,c+slopeD(a),y),(u,v,y)=>stationPoint(30+(u-30)*GC-v*GS,(u-30)*GS+v*GC,y)],[TD,VO,BA]=[0,1,2];
 const lots=new Map();
 // Matières : une texture dessinée, à l'échelle en mètres.
 const matiere=(nom,m,px,peindre,opts={})=>{
  const s=canvas(px,px),c=s.getContext('2d');c.scale(px/m,px/m);peindre(c,(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},m);
  const map=new T.CanvasTexture(s);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;
  const mat=new T.MeshStandardMaterial({map,roughness:.88,side:T.DoubleSide,...opts});mat.defines={...mat.defines,SANS_TROU:''};mat.name=nom;mat.userData.m=m;return mat
 };
 const bruit=(r,m,n,a,cols=['#000000','#ffffff'])=>{for(let i=0;i<n;i++){const k=.012+hasard()*.028;r(cols[i%cols.length]+a,hasard()*m,hasard()*m,k,k)}};
 const tuile=matiere('Tuiles brunes',2.4,768,(c,r,m)=>{r('#54423a',0,0,m,m);for(let j=0;j<8;j++)for(let i=0;i<10;i++){const k=hasard();r(['#5f4a40','#6a5146','#54403a','#734f42','#4c3d37'][k*5|0],i*.24+.012,j*.3+.02,.216,.28);r('rgba(20,12,8,.5)',i*.24,j*.3,.02,.3);r('rgba(255,225,200,.10)',i*.24+.07,j*.3+.02,.06,.28);r('rgba(15,10,8,.55)',i*.24,j*.3,.24,.028)}bruit(r,m,900,'22')});
 const crepi=matiere('Crépi ocre',3,512,(c,r,m)=>{r('#7d5f43',0,0,m,m);for(let i=0;i<500;i++)r(i%2?'rgba(60,40,20,.025)':'rgba(255,225,190,.025)',hasard()*m,hasard()*m,.2+hasard()*.5,.1+hasard()*.3);bruit(r,m,3000,'0a')});
 const pierre=matiere('Pierre de taille',1.6,512,(c,r,m)=>{r('#e3d9c6',0,0,m,m);for(let j=0;j<4;j++){r('#c4b9a4',0,j*.4,m,.014);r('#c9bfab',(j%2)*.8,j*.4,.012,.4)}bruit(r,m,1600,'10')});
 const lattes=matiere('Sous-face en bois',1.8,512,(c,r,m)=>{for(let i=0;i<15;i++){r(['#8a5937','#93603c','#7f5032','#9a6843'][i%4],0,i*.12,m,.12);r('#4c2f1c',0,i*.12,m,.009);for(let k=0;k<5;k++)r('rgba(60,30,10,.12)',hasard()*m,i*.12+hasard()*.1,.6,.006)}});
 const zinc=matiere('Tôle du couvert',2,512,(c,r,m)=>{r('#a9b3b3',0,0,m,m);for(let i=0;i<10;i++){r('#8d9797',i*.2,0,.02,m);r('#c3cbca',i*.2+.02,0,.025,m)}for(let i=0;i<90;i++)r('rgba(110,85,60,.09)',hasard()*m,hasard()*m,.05,.3+hasard()*.7)});
 const beton=matiere('Béton de la gare',3,512,(c,r,m)=>{r('#aaa69c',0,0,m,m);for(let i=0;i<300;i++)r(i%2?'rgba(60,55,50,.05)':'rgba(255,255,250,.05)',hasard()*m,hasard()*m,.15+hasard()*.7,.08+hasard()*.4);for(const k of [0,1.5])r('#8d8a81',k,0,.014,m);r('#8d8a81',0,0,m,.014);bruit(r,m,2600,'0c')});
 const enrobe=matiere('Enrobé des quais',3,512,(c,r,m)=>{r('#8d8b87',0,0,m,m);bruit(r,m,6000,'12');for(let i=0;i<14;i++)r('rgba(50,50,50,.10)',hasard()*m,hasard()*m,.1,.06)});
 const ballast=matiere('Ballast',2,512,(c,r,m)=>{r('#7d7267',0,0,m,m);for(let i=0;i<5200;i++){const k=.025+hasard()*.05;r(['#8f8376','#6a5f55','#9c9184','#75695e','#5a5048','#857160'][i%6],hasard()*m,hasard()*m,k,k*.8)}});
 const granit=matiere('Dalles du passage',1.8,512,(c,r,m)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(['#98958f','#918e88','#9d9a94'][(i+j*2)%3],i*.6,j*.6,.6,.6);for(let i=0;i<3;i++){r('#75726d',i*.6,0,.008,m);r('#75726d',0,i*.6,m,.008)}bruit(r,m,2600,'0e')});
 const faience=matiere('Parois du passage',2.4,512,(c,r,m)=>{r('#dcd9cf',0,0,m,m);for(let i=0;i<4;i++)r('#b3afa5',i*.6,0,.01,m);r('#b3afa5',0,1.2,m,.01);r('rgba(255,255,255,.18)',0,0,m,.6);bruit(r,m,900,'0c')});
 const dallesToit=matiere('Dalles de toiture',2,256,(c,r,m)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)r(['#bcb6a8','#b2ac9e','#c3bdaf'][(i*3+j)%3],i*.5,j*.5,.48,.48);bruit(r,m,500,'14')});
 const laque=matiere('Panneaux blancs',2,64,(c,r,m)=>r('#fbfaf6',0,0,m,m),{emissive:0xffffff,emissiveIntensity:.2,roughness:.5});
 const verre=new T.MeshStandardMaterial({name:'Vitrage de la gare',color:0x415257,roughness:.12,metalness:.3,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false});
 const vitreNoire=new T.MeshStandardMaterial({name:'Vitre sombre',color:0x27333a,roughness:.16,metalness:.4,side:T.DoubleSide});vitreNoire.defines={...vitreNoire.defines,SANS_TROU:''};
 const lumiere=new T.MeshBasicMaterial({name:'Lampes de la gare',color:0xfff1d4,toneMapped:false,side:T.DoubleSide});
 // Polygone plan ; les coordonnées de texture suivent le premier côté.
 const V3=T.Vector3,pan=(mat,...pts)=>{
  if(typeof mat==='string'){face(pts[0],pts[1],pts[2],pts[3]||pts[2],mat);return}
  if(!lots.has(mat))lots.set(mat,{p:[],uv:[]});
  const g=lots.get(mat),k=mat.userData.m||1,o=new V3(...pts[0]),a=new V3(...pts[1]).sub(o),n=new V3().crossVectors(a,new V3(...pts[2]).sub(o)).normalize();a.normalize();const b=new V3().crossVectors(n,a);
  const uv=pts.map(p=>{const q=new V3(...p).sub(o);return [q.dot(a)/k,q.dot(b)/k]});
  for(let i=2;i<pts.length;i++)for(const j of [0,i-1,i]){g.p.push(...pts[j]);g.uv.push(...uv[j])}
 };
 // Pavé dans un repère : a..b, c..e, bas..haut. faces : h haut, b bas, n/s le long de a, o/e aux bouts.
 const bloc=(k,mat,a,b,c,e,y0,y1,solide=false,faces='hbnsoe')=>{
  const P=reperes[k];
  if(faces.includes('h'))pan(mat,P(a,e,y1),P(b,e,y1),P(b,c,y1),P(a,c,y1));
  if(faces.includes('b'))pan(mat,P(a,c,y0),P(b,c,y0),P(b,e,y0),P(a,e,y0));
  if(faces.includes('s'))pan(mat,P(a,e,y0),P(b,e,y0),P(b,e,y1),P(a,e,y1));
  if(faces.includes('n'))pan(mat,P(b,c,y0),P(a,c,y0),P(a,c,y1),P(b,c,y1));
  if(faces.includes('o'))pan(mat,P(a,c,y0),P(a,e,y0),P(a,e,y1),P(a,c,y1));
  if(faces.includes('e'))pan(mat,P(b,e,y0),P(b,c,y0),P(b,c,y1),P(b,e,y1));
  if(solide)gareBoites.push([k,a,b,c,e,y0,y1])
 };
 const barre=(p,q,w,h,col)=>beam(p,q,w,h,col);
 const ANG={lac:pi/4,voies:pi*1.25,est:pi*.75,ouest:-pi/4};
 const affiches=[],affiche=(k,a,c,y,w,h,ang,px,dessin)=>{
  const s=canvas(px,Math.round(px*h/w)),g=s.getContext('2d');g.textAlign='center';g.textBaseline='middle';dessin(g,s.width,s.height);
  const q={s,o:reperes[k](a,c,y),w,h,rotation:{y:ang+(k?-.05:0)}};affiches.push(q);return q // réunies dans une seule planche à la fin
 };
 const mot=(txt,bg,fg,ital='')=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`${ital} bold ${Math.min(h*.66,w*1.55/txt.length)}px Arial`;g.fillText(txt,w/2,h*.54,w*.94)};
 const garde=(k,a,c,b,e,y,h=1.08,pas=.13,col='#4a5053',mur=true)=>{ // garde-corps à barreaux entre deux points
  const P=reperes[k],L=hypot(b-a,e-c),n=max(1,Math.round(L/1.9));
  for(const q of [.1,h])barre(P(a,c,y+q),P(b,e,y+q),.045,.045,col);
  for(let i=0;i<=n;i++){const s=i/n;pole(P(a+(b-a)*s,c+(e-c)*s,y),h,.055,col)}
  if(pas)for(let s=pas;s<L;s+=pas)pole(P(a+(b-a)*s/L,c+(e-c)*s/L,y+.1),h-.1,.018,col);
  if(mur)for(let i=0;i<Math.ceil(L/1);i++){const s0=i/Math.ceil(L),s1=(i+1)/Math.ceil(L);gareBoites.push([k,min(a+(b-a)*s0,a+(b-a)*s1)-.03,max(a+(b-a)*s0,a+(b-a)*s1)+.03,min(c+(e-c)*s0,c+(e-c)*s1)-.03,max(c+(e-c)*s0,c+(e-c)*s1)+.03,y,y+h,1])}
 };
 const blanc='#ece9e2',alu='#c9cdcb',acier='#4a5256',charbon='#3a3d40';

 // ===== 1. Bâtiment historique ===== (repère u,v)
 {
  const P=reperes[BA],U0=7.6,U1=26.35,VA=-5.6,VR=-19.5,axes=[9.62,13.35,17.08,20.81,24.54];
  const mur=(a,b,c,e,y0,y1,mat=crepi)=>bloc(BA,mat,a,b,c,e,y0,y1);
  // Murs : corps central, ailes. Le mur arrière s'ouvre sur le quai 1 devant l'escalier.
  mur(U0,U1,VA-.4,VA,6.5,18.25);mur(U0,U0+.4,VR,VA,6.5,18.25);mur(U1-.4,U1,VR,VA,12.9,18.25);mur(U0,24.2,VR,VR+.4,9.7,18.25);mur(24.2,U1,VR,VR+.4,12.75,18.25);
  mur(-1.55,U0,-6.4,-6,6.5,14.9);mur(-1.55,-1.15,-18.9,-6,6.5,14.9);mur(-1.55,U0,-18.9,-18.5,9.7,14.9);
  mur(U1,37.4,-6.4,-6,6.5,14.9);mur(37,37.4,-18.9,-6,9.7,14.9);mur(27.4,37.4,-18.9,-18.5,9.7,14.9);mur(U1,27.4,-18.9,-18.5,12.75,14.9);
  // Chaînes d'angle et bandeaux.
  for(const [a,b] of [[U0-.03,U0+.62],[U1-.7,U1+.03]]){bloc(BA,pierre,a,b,VA,VA+.05,12.2,18.2);bloc(BA,pierre,a,b,VR-.05,VR,a<20?10.15:12.9,18.2)}
  bloc(BA,pierre,U0-.05,U0,VA-.7,VA+.05,14.9,18.2);bloc(BA,pierre,U1,U1+.05,VA-.7,VA+.05,14.9,18.2);
  for(const [a,b] of [[-1.58,-.95],[36.8,37.43]]){bloc(BA,pierre,a,b,-6,-5.95,11.9,14.8);bloc(BA,pierre,a,b,-18.95,-18.9,10.15,14.8)}
  // Fenêtres : cadre de pierre, croisée, balustre bas.
  const fenetre=(u,v,s,y,w=1.16,h=1.98)=>{ // s : +1 côté lac, -1 côté voies
   const q=(a,b,lo,hi,col,ep)=>bloc(BA,col,u+a,u+b,min(v,v+s*ep),max(v,v+s*ep),lo,hi);
   q(-w/2-.17,w/2+.17,y-.17,y+h+.18,pierre,.05);q(-w/2,w/2,y,y+h,vitreNoire,.062);
   for(const a of [-w/2,-.03,w/2-.06])q(a,a+.06,y,y+h,'#f2eee4',.09);for(const b of [y,y+h*.34,y+h*.67,y+h-.05])q(-w/2,w/2,b,b+.045,'#f2eee4',.088);
   q(-w/2-.26,w/2+.26,y-.24,y-.14,'#efe7d6',.2);for(let i=0;i<9;i++)q(-w/2+.05+i*w/9,-w/2+.07+i*w/9,y,y+.42,'#2f3335',.12)
  };
  for(const u of axes){fenetre(u,VA,1,15.35);fenetre(u,VR,-1,15.35)}
  for(const v of [-9.4,-12.6,-15.8])for(const [u,s] of [[U0,-1],[U1,1]]){ // petites fenêtres des pignons du corps central
   const a=min(u,u+s*.05),b=max(u,u+s*.05);bloc(BA,pierre,a,b,v-.62,v+.62,16.1,17.7);bloc(BA,vitreNoire,a-.01,b+.01,v-.45,v+.45,16.25,17.55)
  }
  // Arcs : archivolte de pierre, vantail vitré rayonnant. haut du couvert vers 12,35 côté lac, porte entière côté quai.
  const arc=(u,v,s,R,naissance,bas)=>{
   const w=v+s*.06,g=v+s*.045,e=.24*R/.9;
   for(let i=0;i<18;i++){
    const a=i*pi/18,b=(i+1)*pi/18,X=(a,r)=>P(u+cos(a)*r,w,naissance+sin(a)*r);
    pan('#eadfca',X(a,R+e),X(b,R+e),X(b,R),X(a,R));pan(vitreNoire,P(u,g,naissance),P(u+cos(a)*R,g,naissance+sin(a)*R),P(u+cos(b)*R,g,naissance+sin(b)*R))
   }
   for(const a of [.25,.5,.75])barre(P(u,w,naissance),P(u+cos(a*pi)*R,w,naissance+sin(a*pi)*R),.05,.05,'#8d6c4a');
   if(bas<naissance){
    bloc(BA,pierre,u-R-e,u-R,min(v,v+s*.06),max(v,v+s*.06),bas,naissance);bloc(BA,pierre,u+R,u+R+e,min(v,v+s*.06),max(v,v+s*.06),bas,naissance);
    bloc(BA,vitreNoire,u-R,u+R,min(v,g),max(v,g),bas+.45,naissance);bloc(BA,'#6d4a30',u-R,u+R,min(v,g),max(v,g),bas,bas+.45);
    for(const a of [-R,-.04,R-.08])bloc(BA,'#8d6c4a',u+a,u+a+.08,min(v,v+s*.09),max(v,v+s*.09),bas,naissance);bloc(BA,'#8d6c4a',u-R,u+R,min(v,v+s*.09),max(v,v+s*.09),naissance-.06,naissance+.04)
   }
  };
  for(const u of axes){arc(u,VA,1,.88,12.12,12.12);if(u<24)arc(u,VR,-1,.88,12.3,10.15)}
  for(const u of [-.2+.9,3.3,5.9]){arc(u,-6,1,.56,12.35,12.35);arc(u,-18.9,-1,.6,12.2,10.15)}
  for(const u of [28.33,31.79,35.26]){arc(u,-6,1,.56,12.35,12.35);if(u>29)arc(u,-18.9,-1,.6,12.2,10.15)}
  // Porte du quai 1.
  bloc(BA,pierre,24,24.2,VR-.06,VR+.45,10.15,12.9);bloc(BA,pierre,27.35,27.55,-18.96,-18.45,10.15,12.9);
  gareBoites.push([BA,7,24.2,VR-.02,VR+.4,9.7,18],[BA,27.4,37.4,-19,-18.5,9.7,14.8]);
  stationClock(...P(17.08,VA+.09,14.0),pi/4-.05,1.2);stationClock(...P(17.08,VR-.09,14.05),pi*1.25-.05,1.1);
  // Avant-toits crème et gouttières.
  const debord=(a,b,c,e,A,B,C,E,y)=>{ // rectangle du mur puis rectangle du toit
   const o=[[a,c],[b,c],[b,e],[a,e]],q=[[A,C],[B,C],[B,E],[A,E]];
   for(let i=0;i<4;i++){const j=(i+1)%4;pan('#e9e0cd',P(...o[i],y-.02),P(...o[j],y-.02),P(...q[j],y-.1),P(...q[i],y-.1));pan('#8c8f8c',P(...q[i],y-.16),P(...q[j],y-.16),P(...q[j],y+.06),P(...q[i],y+.06))}
  };
  debord(U0,U1,VR,VA,6,27.95,-21.15,-3.95,18.3);debord(-1.55,U0,-18.9,-6,-2.55,U0+.1,-20,-4.95,14.9);debord(U1,37.4,-18.9,-6,U1-.1,38.35,-20,-4.95,14.9);
  // Toit central à coyau : trois anneaux puis le faîte.
  const anneaux=[[0,18.32],[1.75,19.05],[3.5,20.35]].map(([r,y])=>[[6+r,-21.15+r],[27.95-r,-21.15+r],[27.95-r,-3.95-r],[6+r,-3.95-r]].map(p=>P(...p,y)));
  for(let k=1;k<3;k++)for(let i=0;i<4;i++){const j=(i+1)%4;pan(tuile,anneaux[k-1][i],anneaux[k-1][j],anneaux[k][j],anneaux[k][i])}
  const [A,B,C,D]=anneaux[2],F0=P(14.1,-12.55,24.75),F1=P(19.85,-12.55,24.75);
  pan(tuile,A,B,F1,F0);pan(tuile,C,D,F0,F1);pan(tuile,B,C,F1);pan(tuile,D,A,F0);
  const faite='#6b5349';barre(F0,F1,.26,.2,faite);for(const [i,F] of [[0,F0],[1,F1],[2,F1],[3,F0]]){barre(anneaux[2][i],F,.24,.17,faite);barre(anneaux[1][i],anneaux[2][i],.24,.17,faite);barre(anneaux[0][i],anneaux[1][i],.24,.17,faite)}
  // Ailes, une croupe au bout.
  const aile=(e0,e1,ap,s)=>{ // e0 côté corps, e1 bout, ap abscisse de l'arêtier au faîte
   const y=14.92,Y=17.35,a=P(e0,-20,y),b=P(e1,-20,y),c=P(e1,-4.95,y),d=P(e0,-4.95,y),F=P(e0,-12.5,Y),Q=P(ap,-12.5,Y);
   pan(tuile,a,b,Q,F);pan(tuile,c,d,F,Q);pan(tuile,b,c,Q);barre(F,Q,.24,.17,faite);barre(b,Q,.24,.17,faite);barre(c,Q,.24,.17,faite)
  };
  aile(7.6,-2.55,4.6);aile(26.35,38.35,31.1);
  // Lucarnes de toit, cheminées, conduits.
  const lucarne=(u,v,y,p,w=1.15,h=1.25)=>{const e=.12;pan('#d3d6d3',P(u-w/2-.1,v+h/2+.1,y+e-p*(h/2+.1)),P(u+w/2+.1,v+h/2+.1,y+e-p*(h/2+.1)),P(u+w/2+.1,v-h/2-.1,y+e+p*(h/2+.1)),P(u-w/2-.1,v-h/2-.1,y+e+p*(h/2+.1)));pan(vitreNoire,P(u-w/2,v+h/2,y+e+.03-p*h/2),P(u+w/2,v+h/2,y+e+.03-p*h/2),P(u+w/2,v-h/2,y+e+.03+p*h/2),P(u-w/2,v-h/2,y+e+.03+p*h/2))};
  const pente=v=>20.35+(4.4)*(-7.45-v)/5.1;lucarne(12.6,-8.7,pente(-8.7),.86);lucarne(19.6,-10.6,pente(-10.6),.86,1,1.1);lucarne(3.2,-9.9,14.92+2.43*(-4.95+9.9)/7.55,.32,.95,1);lucarne(31.2,-9,14.92+2.43*4.05/7.55,.32,1.3,1.2);
  for(const [u,v,y0,y1,w] of [[13.8,-14.6,22.4,25.5,.62],[21.5,-15.2,21.4,25,.55]]){bloc(BA,beton,u-w,u+w,v-.42,v+.42,y0,y1);bloc(BA,'#6d6a64',u-w-.08,u+w+.08,v-.5,v+.5,y1,y1+.12)}
  pole(P(35.6,-12.6,16.2),1.5,.3,'#b9bcba');
  // Descente d'eau claire à droite de la façade, blocs de climatisation aux fenêtres.
  barre(P(U1+.1,VA+.12,12.4),P(U1+.13,VA+.12,12.4),.1,11.6,'#8f8a80');
  for(const u of [axes[0],axes[1],axes[3],axes[4]])bloc(BA,'#8e8c86',u-.32,u+.32,VA+.02,VA+.38,15.28,15.68);
 }

 // ===== 2. Couvert avant ===== bord de tôle sombre, sous-face de lattes
 for(let t=-3.6;t<71.4;t+=5){
  const b=min(71.5,t+5),P=reperes[TD],f=x=>x<36.7?-5.9+(x+3.6)*.028:G.fond(x);
  pan(zinc,P(t,G.auvent(t),12.36),P(b,G.auvent(b),12.36),P(b,f(b),12.36),P(t,f(t),12.36));
  pan(lattes,P(t,G.auvent(t),11.86),P(b,G.auvent(b),11.86),P(b,f(b),11.78),P(t,f(t),11.78));
  pan('#3c4347',P(t,G.auvent(t),11.84),P(b,G.auvent(b),11.84),P(b,G.auvent(b),12.42),P(t,G.auvent(t),12.42));pan('#3c4347',P(t,f(t),11.76),P(b,f(b),11.76),P(b,f(b),12.44),P(t,f(t),12.44));
  for(const u of [t+1.2,t+3.7])if(u<71)pan(lumiere,P(u-.1,.95,11.79),P(u+.1,.95,11.79),P(u+.1,1.15,11.79),P(u-.1,1.15,11.79))
 }
 for(const t of [-3.6,71.5]){const P=reperes[TD],f=t<0?-5.9:G.fond(t);pan('#3c4347',P(t,G.auvent(t),11.8),P(t,f,11.8),P(t,f,12.44),P(t,G.auvent(t),12.44))}
 for(const t of [36.9,40.35,43.8,47.35,50.9,54.4,57.9,61.4,64.9,68.4,71.2]){ // poteaux d'acier de la partie ouverte
  const d=t<42?.9:G.auvent(t)-1.25,P=reperes[TD];bloc(TD,acier,t-.1,t+.1,d-.1,d+.1,6.5,11.8,true);
  for(const s of [-1,1])barre(P(t,d,11.3),P(t,d+s*.55,11.76),.08,.12,acier);barre(P(t,G.fond(t)+.1,11.7),P(t,G.auvent(t)-.1,11.72),.12,.2,acier)
 }

 // ===== 3. Volume vitré : restaurant, panneaux blancs, supérette =====
 {
  const P=reperes[TD],S=G.sol,vitre=(a,b,y0,y1,d=0)=>pan(verre,P(a,d,y0),P(b,d,y0),P(b,d,y1),P(a,d,y1)),montant=(t,y0,y1,col=blanc,w=.07,d=0)=>bloc(TD,col,t-w/2,t+w/2,d-.06,d+.05,y0,y1),traverse=(a,b,y,col=blanc,h=.07,d=0)=>bloc(TD,col,a,b,d-.06,d+.05,y-h/2,y+h/2);
  bloc(TD,granit,.05,35.3,-5.4,-.02,S-.1,S+.02,false,'h');bloc(TD,'#e7e4dc',.05,35.3,-5.45,-5.35,S,11.8);
  // Restaurant de burgers, t 0 à 8,4.
  bloc(TD,'#5d4433',.1,8.4,-5.35,-5.25,S,11.8);
  for(const [a,b] of [[.05,1.7],[1.7,3.35],[3.35,5],[5,5.95],[7.75,8.4]]){vitre(a,b,S,9.2);montant(a,S,9.2,charbon)}
  montant(5.95,S,9.2,charbon,.1);montant(6.85,S,9.1,charbon,.06);montant(7.75,S,9.2,charbon,.1);vitre(5.95,7.75,S,9.1);traverse(.05,8.4,7.35,charbon,.05);traverse(.05,8.4,S+.06,charbon,.14);traverse(5.95,7.75,8.95,charbon,.12);
  bloc(TD,'#3d2c24',0,8.4,-.12,.1,9.2,10.12);for(let i=0;i<8;i++)bloc(TD,i%2?'#57392b':'#4a3126',0,8.42,.1,.135,9.23+i*.11,9.31+i*.11);
  for(let i=0;i<5;i++){vitre(i*1.68,(i+1)*1.68,10.12,11.78);montant(i*1.68+.03,10.12,11.8,charbon)}montant(8.36,S,11.8,charbon,.1);
  affiche(TD,6.85,.16,9.66,1.7,.52,ANG.lac,512,mot("McDonald's",'#3d2c24','#ffc72c'));affiche(TD,2.6,.15,9.66,2.3,.34,ANG.lac,512,mot('RESTAURANT','#3d2c24','#f4f1ea'));
  // Pignon ouest vitré.
  for(let i=0;i<3;i++){const a=-4.9+i*1.63,b=a+1.63;pan(verre,P(0,a,S),P(0,b,S),P(0,b,9.2),P(0,a,9.2));pan(verre,P(0,a,10.12),P(0,b,10.12),P(0,b,11.78),P(0,a,11.78));bloc(TD,charbon,-.05,.05,a-.04,a+.04,S,11.8)}bloc(TD,'#4a3126',-.1,.06,-4.9,.1,9.2,10.12);
  // Salle : comptoir, écrans de menu, tables, banquettes.
  bloc(TD,'#c9b28c',2.6,7.9,-3.6,-2.95,S,S+1.08);bloc(TD,'#3b3533',2.5,8,-3.7,-2.85,S+1.08,S+1.14);bloc(TD,'#2a2523',2.4,8.1,-4.2,-3.9,8.6,9.5);
  for(let i=0;i<5;i++)affiche(TD,3+i*1.12,-3.86,9.05,1.02,.7,ANG.lac,256,(g,w,h)=>{g.fillStyle='#2b1d16';g.fillRect(0,0,w,h);for(let k=0;k<3;k++){g.fillStyle=['#d88a35','#c94b2c','#e9c46a'][(k+i)%3];g.beginPath();g.ellipse(w*(.2+k*.3),h*.42,w*.1,h*.15,0,0,7);g.fill();g.fillStyle='#e9d4a8';g.fillRect(w*(.12+k*.3),h*.68,w*.17,h*.05);g.fillStyle='#fff';g.fillRect(w*(.14+k*.3),h*.8,w*.12,h*.05)}});
  for(const t of [.95,2.6,4.2]){bloc(TD,'#b98d5b',t-.35,t+.35,-1.15,-.55,S+.72,S+.77);pole(P(t,-.85,S),.72,.07,acier);for(const q of [-1.55,-.22])bloc(TD,'#5b7a3c',t-.24,t+.24,q-.2,q+.16,S+.4,S+.47)}
  for(const t of [1.5,4.3,7])for(const d of [-1.4,-3.2])bloc(TD,lumiere,t-.13,t+.13,d-.13,d+.13,10.02,10.08,false,'b');
  // Panneaux blancs à joints sombres au-dessus d'un bandeau vitré bas.
  bloc(TD,laque,8.45,28.7,-.1,.02,8.18,11.8);const joints=[8.45,10.15,11.8,13.45,15.15,16.85,18.55,20.25,21.95,23.65,25.35,27.02,28.7];
  for(const t of joints)bloc(TD,'#4a4d4e',t-.018,t+.018,.015,.032,8.18,11.8);
  for(let i=0;i<12;i++){const a=joints[i],b=joints[i+1];vitre(a,b,S+.12,8.14);montant(a,S,8.2);traverse(a,b,8.16);traverse(a,b,S+.07,blanc,.14);if(i%3===1){bloc(TD,blanc,a+.1,b-.1,-.03,.07,7.3,7.36);bloc(TD,'#d8d6cf',a+.12,b-.12,-.35,-.05,S+.1,7.28)}}
  bloc(TD,'#cfccc4',8.5,28.6,-1.7,-1.6,S,8.2);
  // Petit volume blanc en avancée : deux bancomats, puis l'espace billets et sa porte vitrée.
  bloc(TD,laque,11.4,13.5,.02,1,S-.02,9.05,true);bloc(TD,laque,13.5,17.45,.02,1.35,S-.02,9.35,true);bloc(TD,'#c7c9c6',11.35,17.5,.02,1.4,9.35,9.42);
  for(const t of [12,12.95]){bloc(TD,'#2d3438',t-.36,t+.36,1,1.06,7.2,8.35);bloc(TD,'#d5d8d6',t-.4,t+.4,1,1.2,8.35,8.55);affiche(TD,t,1.075,8.0,.44,.32,ANG.lac,128,(g,w,h)=>{g.fillStyle='#1d5fa8';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(w*.12,h*.2,w*.76,h*.1);for(let i=0;i<3;i++)g.fillRect(w*.12,h*(.42+i*.17),w*.4,h*.08)});for(let i=0;i<3;i++)for(let j=0;j<3;j++)bloc(TD,'#c9ccca',t-.14+i*.09,t-.08+i*.09,1.06,1.08,7.42+j*.07,7.47+j*.07);bloc(TD,'#7fc06a',t+.18,t+.28,1.06,1.09,7.55,7.62)}
  affiche(TD,12.45,1.02,8.8,1.5,.26,ANG.lac,384,mot('BANCOMAT','#efeeea','#35506b'));
  for(const [a,b] of [[15.05,16.1],[16.1,17.15]]){pan(vitreNoire,P(a,1.36,S),P(b,1.36,S),P(b,1.36,8.75),P(a,1.36,8.75));bloc(TD,alu,a-.03,a+.03,1.34,1.4,S,8.8)}bloc(TD,alu,17.12,17.18,1.34,1.4,S,8.8);bloc(TD,alu,15.02,17.18,1.34,1.4,8.75,8.85);
  affiche(TD,15.05,1.37,9.12,.3,.22,ANG.lac,64,(g,w,h)=>{g.fillStyle='#d8232a';g.fillRect(0,0,w,h)});affiche(TD,16.15,1.37,9.12,1.7,.22,ANG.lac,384,mot('BILLETS · CONSEIL','#f1f0ec','#6b6e6e'));
  // Horaires, affiches, banc.
  const horaire=(t,d,fond)=>{bloc(TD,'#5f6568',t-.5,t+.5,d-.05,d+.05,6.95,8.75,true);for(const s of [-1,1])affiche(TD,t,d+s*.056,7.85,.9,1.62,s>0?ANG.lac:ANG.voies,256,(g,w,h)=>{g.fillStyle=fond;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(w*.06,h*.12,w*.88,h*.84);g.fillStyle='#222';for(let i=0;i<34;i++){g.fillRect(w*.1,h*(.15+i*.0235),w*.1,h*.009);g.fillRect(w*.24,h*(.15+i*.0235),w*(.2+(i*7%5)*.05),h*.009);g.fillRect(w*.8,h*(.15+i*.0235),w*.06,h*.009)}});for(const q of [-.45,.45])pole(P(t+q,d,S-.05),.5,.07,'#5f6568')};
  horaire(18.4,1.5,'#f3c613');
  for(const [t,c] of [[19.9,'#b0338a'],[24.8,'#2b6f8f'],[29.8,'#d98b2b']]){bloc(TD,'#7d8385',t-.06,t+.06,4.75,6.1,6.6,8.9,true);for(const s of [-1,1])affiche(TD,t+s*.066,5.43,7.85,1.2,1.75,s>0?ANG.est:ANG.ouest,256,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(w*.5,h*.4,w*.27,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(w*.58,h*.36,w*.2,0,7);g.fill();g.fillStyle='#fff';for(let i=0;i<3;i++)g.fillRect(w*.14,h*(.72+i*.07),w*(.7-i*.17),h*.035)})}
  const banc=(t,d,L=1.9)=>{for(let i=0;i<4;i++)bloc(TD,'#4d5b45',t-L/2,t+L/2,d-.22+i*.12,d-.13+i*.12,6.98,7.02);for(let i=0;i<3;i++)bloc(TD,'#4d5b45',t-L/2,t+L/2,d-.3,d-.26,7.12+i*.13,7.21+i*.13);for(const q of [-L/2+.2,L/2-.2])bloc(TD,acier,t+q-.03,t+q+.03,d-.28,d+.24,6.5,6.98);gareBoites.push([TD,t-L/2,t+L/2,d-.3,d+.25,6.5,7.5])};
  banc(14.7,5.5);banc(22.7,5.4);
  // Supérette, grille blanche de quatre travées.
  const K=[28.7,30.5,32.3,33.85,35.3];
  for(let i=0;i<4;i++){
   const a=K[i],b=K[i+1];montant(a,S,11.8,blanc,.1);
   if(i!==1){vitre(a,b,S,8.05);traverse(a,b,8.08,blanc,.09);traverse(a,b,S+.05,blanc,.12)}else{vitre(a,b,S,9.2)}
   vitre(a,b,8.1,11.75);traverse(a,b,9.35,blanc,.1);traverse(a,b,10.2);if(i%2){traverse(a,b,11.2);traverse(a,b,11.5,blanc,.05)}traverse(a,b,11.78,blanc,.12)
  }
  montant(35.25,S,11.8,blanc,.12);montant(31.4,S,9.2,alu,.06);traverse(30.5,32.3,9.2,alu,.16);
  affiche(TD,31.4,.12,9.72,1.8,.62,ANG.lac,512,(g,w,h)=>{g.fillStyle='#e8e9e7';g.fillRect(0,0,w,h);g.fillStyle='#ea5b0c';g.font=`bold ${h*.42}px Arial`;g.fillText('SUPÉRETTE',w/2,h*.36,w*.9);g.fillStyle='#6d7274';g.font=`bold ${h*.27}px Arial`;g.fillText('7 jours sur 7',w*.6,h*.76)});
  bloc(TD,laque,35.3,35.42,-5.2,.06,S-.05,11.82);bloc(TD,'#454a4d',35.42,35.95,.35,.5,8.95,9.65);affiche(TD,35.7,.52,9.3,.5,.62,ANG.lac,96,(g,w,h)=>{g.fillStyle='#ea5b0c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(w*.2,h*.42,w*.6,h*.16);g.fillRect(w*.42,h*.25,w*.16,h*.5)});
  // Rayons, caisse, fruits, lampes de la supérette.
  for(const d of [-1.6,-2.9,-4.2])for(let k=0;k<4;k++){bloc(TD,'#d9dad6',29.1+(d<-2?0:3.6),d<-2?34.9:35,d-.2,d+.2,S+.1+k*.45,S+.14+k*.45);for(let t=29.15+(d<-2?0:3.6);t<34.7;t+=.17){const q=hasard();bloc(TD,['#c9442f','#e6b83c','#3f7f4a','#3c6ea3','#e8e4da','#8a4f7d','#d97a2a'][q*7|0],t,t+.13,d-.12,d+.14,S+.14+k*.45,S+.3+k*.45+q*.12)}}
  bloc(TD,'#c9c7c0',29,30.3,-1.5,-.75,S,S+.95);bloc(TD,'#33373a',29.5,29.9,-1.25,-1,S+.95,S+1.3);for(let i=0;i<3;i++)bloc(TD,lumiere,29,35,-1.3-i*1.4,-1.22-i*1.4,9.7,9.74,false,'b');bloc(TD,'#f2f1ed',28.75,35.25,-5.3,-.1,9.78,9.86,false,'hb');
  bloc(TD,'#e9e8e3',28.62,28.7,-5.3,0,S,11.8);bloc(TD,'#e9e8e3',8.4,8.48,-5.3,0,S,11.8);
  // Terrasse du restaurant : bacs de bois et haies taillées en pointe, deux grands parasols carrés.
  const bac=(a,b,c,e)=>{bloc(TD,'#a5663a',a,b,c,e,6.5,7.12,true);for(let i=0;i<4;i++)bloc(TD,'#6f4226',a-.01,b+.01,c-.01,e+.01,6.6+i*.14,6.62+i*.14);const L=b-a>e-c;for(let q=.3;q<(L?b-a:e-c);q+=.55){const t=L?a+q:(a+b)/2,d=L?(c+e)/2:c+q,h=.95+hasard()*.2;{const X=(a,q,y)=>P(t+cos(a)*q,d+sin(a)*q,y);for(let k=0;k<3;k++)for(let i=0;i<8;i++){const a=i*pi/4+k*.3,b=a+pi/4,q0=.27*(1-k*.27),q1=q0*.42,y0=7.05+h*k*.3,y1=y0+h*.42;pan(['#3f5e32','#4a6d39','#365329','#527740'][(i+k)%4],X(a,q0,y0),X(b,q0,y0),X(b,q1,y1),X(a,q1,y1))}}}};
  bac(-3.2,4.9,5.55,6.05);bac(-3.4,-2.9,1.6,6.05);gareBoites.push([TD,-3.3,4.9,5.5,6.1,6.5,8.1]);
  for(const t of [-1.2,2.7]){pole(P(t,3.6,6.5),2.75,.08,alu);gareBoites.push([TD,t-.1,t+.1,3.5,3.7,6.5,9]);const y=9.05;for(const [a,b] of [[[-1.7,-1.7],[1.7,-1.7]],[[1.7,-1.7],[1.7,1.7]],[[1.7,1.7],[-1.7,1.7]],[[-1.7,1.7],[-1.7,-1.7]]]){pan('#e9e4d8',P(t+a[0],3.6+a[1],y),P(t+b[0],3.6+b[1],y),P(t,3.6,y+.55));pan('#ddd7c9',P(t+a[0],3.6+a[1],y-.2),P(t+b[0],3.6+b[1],y-.2),P(t+b[0],3.6+b[1],y),P(t+a[0],3.6+a[1],y))}}
  for(const [t,d] of [[-1.9,2.4],[-.3,4.5],[1.6,2.5],[3.6,4.4],[3.9,2.3]]){bloc(TD,'#9b7a55',t-.35,t+.35,d-.35,d+.35,7.24,7.28);pole(P(t,d,6.5),.75,.07,acier);gareBoites.push([TD,t-.3,t+.3,d-.3,d+.3,6.5,7.3]);for(const s of [-1,1]){bloc(TD,'#4c4f50',t+s*.68-.2,t+s*.68+.2,d-.2,d+.2,6.96,7);bloc(TD,'#4c4f50',t+s*.88-.02,t+s*.88+.02,d-.2,d+.2,7,7.4);for(const q of [-.17,.17])pole(P(t+s*.68+q,d,6.5),.46,.03,acier)}}
 }

 // ===== 4. Entrée du passage et passage sous voies =====
 {
  const P=reperes[TD],S=G.sol,C=(s,d,y)=>P(G.axe(d)+s,d,y);
  // Avant-corps couvert : sol, mur sombre, poutre, rambarde blanche du dessus.
  bloc(TD,granit,35.42,79,-5.6,1.5,S-.12,S+.012,false,'h');
  const mg=G.axe(-5.25)-G.demi,md=G.axe(-5.25)+G.demi;
  bloc(TD,charbon,35.42,mg,-5.5,-5.25,S,9.75);bloc(TD,charbon,md,47.6,-5.5,-5.25,S,9.75);bloc(TD,'#303336',mg,md,-5.5,-5.25,8.72,9.75);
  bloc(TD,'#2c3033',35.42,47.6,-5.95,-4.7,9.45,9.8);bloc(TD,'#6b5140',35.42,47.6,-4.72,-4.62,9.5,9.85);
  garde(TD,37.9,-4.85,46.3,-4.6,9.8,1.12,.14,'#d9dedf',false);
  for(const t of [38.4,41.9,45.4]){pole(P(t,-4.2,9.05),.42,.03,acier);bloc(TD,'#c4c8c7',t-.2,t+.2,-4.4,-4,8.92,9.06);bloc(TD,lumiere,t-.14,t+.14,-4.34,-4.06,8.9,8.92,false,'b')}
  affiche(TD,41,-5.2,9.22,3.9,.5,ANG.lac,768,(g,w,h)=>{g.fillStyle='#303336';g.fillRect(0,0,w,h);g.fillStyle='#d9dad8';g.font=`bold ${h*.62}px Arial`;g.fillText('MORGES GARE',w/2,h*.54,w*.9)});
  affiche(TD,38.2,-5.21,8.4,.55,.55,ANG.lac,128,mot('1–5','#17345a','#fff'));
  const pancarte=(txt,s,d,y,w=1.9,h=.42,sens=ANG.lac)=>{const t=G.axe(d)+s;bloc(TD,'#1c2f4a',t-w/2-.02,t+w/2+.02,d-.04,d+.04,y-h/2-.02,y+h/2+.02);for(const [e,a] of [[.045,ANG.lac],[-.045,ANG.voies]])affiche(TD,t,d+e,y,w,h,a,512,(g,W,H)=>{g.fillStyle='#17345a';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font=`bold ${H*.62}px Arial`;g.fillText(typeof txt==='string'?txt:txt[e>0?0:1],W/2,H*.54,W*.94)});for(const q of [-w*.35,w*.35])pole(P(t+q,d,y+h/2),.3,.03,acier)};
  // Comptoir de bretzels à droite de l'entrée, automates à billets.
  bloc(TD,'#25282a',43.75,46.3,-5.25,-4.2,S,S+1.05,true);bloc(TD,'#d9b98c',43.7,46.35,-4.3,-4.05,S+1.05,S+1.11);bloc(TD,'#2a2d2f',43.7,46.35,-5.2,-4.15,8.62,9.12);for(const t of [43.75,46.3])pole(P(t,-4.2,S),2.6,.07,'#25282a');
  affiche(TD,45.02,-4.13,8.87,2.6,.46,ANG.lac,512,mot('BREZELKÖNIG','#f4f2ec','#a8201f'));bloc(TD,'#5a4031',43.8,46.25,-5.24,-5.2,S+1.05,8.62);
  for(let i=0;i<4;i++)for(let k=0;k<2;k++)bloc(TD,['#a8622c','#8f4e22','#c07a3a'][(i+k)%3],44+i*.55,44.35+i*.55,-4.75+k*.26,-4.6+k*.26,S+1.11,S+1.2+k*.03);bloc(TD,lumiere,43.95,46.1,-4.95,-4.88,8.56,8.6,false,'b');pan(verre,P(43.8,-4.1,S+1.11),P(46.25,-4.1,S+1.11),P(46.25,-4.1,S+1.5),P(43.8,-4.1,S+1.5));
  const automate=(t,d,l=.82)=>{bloc(TD,'#e9eaea',t-l/2,t+l/2,d-.3,d+.3,S,8.25,true);bloc(TD,'#1f4fa0',t-l/2-.02,t+l/2+.02,d-.32,d+.34,8.25,8.75);bloc(TD,'#24406f',t-l/2+.06,t+l/2-.06,d+.3,d+.32,S+.1,7.2);affiche(TD,t,d+.325,7.72,.46,.36,ANG.lac,128,(g,w,h)=>{g.fillStyle='#dfe8ee';g.fillRect(0,0,w,h);g.fillStyle='#d8232a';g.fillRect(0,0,w,h*.18);g.fillStyle='#345';for(let i=0;i<4;i++)g.fillRect(w*.1,h*(.3+i*.16),w*.8,h*.09)});affiche(TD,t,d+.345,8.5,l*.85,.26,ANG.lac,192,mot('BILLETS','#1f4fa0','#fff'))};
  automate(37.1,-.1);automate(46.75,-3.55);automate(47.65-.02,-3.5);
  // Sol, plafond, parois du couloir.
  for(let d=-5;d>-51.4;d-=2.6){
   const e=max(-51.4,d-2.6),h=q=>q>-20?8.75:8.55;
   pan(granit,C(-2.35,d,G.yp(d)),C(2.35,d,G.yp(d)),C(2.35,e,G.yp(e)),C(-2.35,e,G.yp(e)));pan('#e9e9e6',C(-2.35,d,h(d)),C(2.35,d,h(d)),C(2.35,e,h(e)),C(-2.35,e,h(e)));
   for(const s of [-1.35,1.35]){bloc(TD,'#dfe1df',G.axe(d)+s-.1,G.axe(d)+s+.1,d-1.9,d-.5,h(d)-.09,h(d)-.02);bloc(TD,lumiere,G.axe(d)+s-.075,G.axe(d)+s+.075,d-1.86,d-.54,h(d)-.1,h(d)-.09,false,'b')}
   for(const s of [-.2,.2])barre(C(s,d,G.yp(d)+.012),C(s,e,G.yp(e)+.012),.055,.012,'#f1eee4')
  }
  const paroi=(s,ouvertures)=>{let a=-5.3;for(const [b,c,h] of [...ouvertures,[-51.65,-52,0]]){for(let q=a;q>b;q-=2.6){const e=max(b,q-2.6);pan(faience,C(s,q,6),C(s,e,6),C(s,e,8.8),C(s,q,8.8));barre(C(s-Math.sign(s)*.02,q,G.yp(q)+.1),C(s-Math.sign(s)*.02,e,G.yp(e)+.1),.03,.2,'#5d6265')}if(h){pan(faience,C(s,b,h),C(s,c,h),C(s,c,8.8),C(s,b,8.8));for(const q of [b,c])barre(C(s,q,(6+h)/2),C(s+.001,q,(6+h)/2),.12,h-6,'#8e9294')}a=c}};
  const T1=stationDecks.map(n=>n),dz=(n,t)=>n+slopeD(t);
  paroi(-2.25,[[-15.7,-18.3,8.75],[dz(T1[1],40.3)+1.3,dz(T1[1],40.3)-1.3,8.55],[dz(T1[2],41)+1.3,dz(T1[2],41)-1.3,8.55]].map(q=>q));
  paroi(2.25,[[-12.4,-15.3,8.75],[dz(T1[1],44.8)+1.3,dz(T1[1],44.8)-1.3,8.55],[dz(T1[2],45.5)+1.3,dz(T1[2],45.5)-1.3,8.55]]);
  pan(faience,C(-2.3,-51.6,6),C(2.3,-51.6,6),C(2.3,-51.6,8.8),C(-2.3,-51.6,8.8));
  affiche(TD,G.axe(-51.5),-51.55,7.4,1.6,1.1,ANG.lac,256,(g,w,h)=>{g.fillStyle='#e9e4d6';g.fillRect(0,0,w,h);g.fillStyle='#4b6e8c';g.fillRect(w*.05,h*.07,w*.9,h*.86);g.fillStyle='#e8d9b0';g.beginPath();g.moveTo(w*.05,h*.7);g.lineTo(w*.35,h*.35);g.lineTo(w*.6,h*.6);g.lineTo(w*.95,h*.3);g.lineTo(w*.95,h*.93);g.lineTo(w*.05,h*.93);g.fill()});
  pancarte('←  Voie 1',0,-11.6,8.38,2.3);pancarte(['←  Voies 2 · 3  →','Centre  ↑'],0,-32.4,8.2,2.6);pancarte(['←  Voies 4 · 5  →','Centre  ↑'],0,-46.6,8.2,2.6);pancarte(['Consignes  →','Sortie  ↑'],0,-9.4,8.38,2.1);
  // Couloir de droite : automate à boissons, photomaton, consignes, porte de service.
  const Y=G.yp(-13.8);bloc(TD,granit,43.2,49.3,-15.35,-12.35,Y-.1,Y,false,'h');bloc(TD,'#e9e9e6',43.2,49.4,-15.4,-12.3,8.75,8.85,false,'b');for(const [a,b,c,e] of [[43.5,49.4,-12.4,-12.3],[43.6,49.4,-15.4,-15.3],[49.3,49.4,-15.4,-12.3]])bloc(TD,faience,a,b,c,e,Y-.2,8.8);
  bloc(TD,'#b3202a',43.95,44.95,-13.25,-12.42,Y,Y+1.95,true);affiche(TD,44.45,-13.26,Y+1.08,.86,1.6,ANG.voies,256,(g,w,h)=>{g.fillStyle='#1d2124';g.fillRect(0,0,w,h);g.fillStyle='#b3202a';g.fillRect(0,0,w,h*.09);for(let j=0;j<6;j++)for(let i=0;i<6;i++){g.fillStyle=['#d9482f','#e8b93b','#3f86c4','#5da04c','#efe9dc','#7d4a93'][(i*2+j*3)%6];g.fillRect(w*(.06+i*.12),h*(.14+j*.125),w*.085,h*.08)}g.fillStyle='#aeb4b6';g.fillRect(w*.82,h*.2,w*.13,h*.35);g.fillStyle='#0d0f10';g.fillRect(w*.08,h*.9,w*.6,h*.07)});
  bloc(TD,'#eceded',45.15,46.95,-13.2,-12.42,Y,Y+1.98,true);bloc(TD,'#2f6fb0',45.15,46.95,-13.22,-13.18,Y+1.6,Y+1.98);bloc(TD,'#6a3f77',45.95,46.8,-13.22,-13.19,Y+.45,Y+1.6);affiche(TD,46.05,-13.235,Y+1.79,1.5,.26,ANG.voies,384,mot('PHOTOS D’IDENTITÉ','#2f6fb0','#fff'));affiche(TD,45.55,-13.235,Y+1.05,.55,.85,ANG.voies,128,(g,w,h)=>{g.fillStyle='#dfe5e8';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle='#fff';g.fillRect(w*(.1+(i%2)*.42),h*(.08+(i>>1)*.45),w*.36,h*.38);g.fillStyle=['#8d6a55','#5f4a3e','#b08a6d','#6d5b4f'][i];g.beginPath();g.arc(w*(.28+(i%2)*.42),h*(.24+(i>>1)*.45),w*.1,0,7);g.fill()}});
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){bloc(TD,'#8b9195',45.6+i*.55,46.12+i*.55,-15.3,-14.72,Y+.06+j*.64,Y+.67+j*.64);bloc(TD,'#e2b93a',45.98+i*.55,46.06+i*.55,-14.73,-14.7,Y+.32+j*.64,Y+.42+j*.64)}gareBoites.push([TD,45.6,47.8,-15.3,-14.72,Y,Y+2]);
  bloc(TD,'#757b7e',49.24,49.3,-14.3,-13.3,Y,Y+2.1);bloc(TD,lumiere,44.5,48.5,-13.95,-13.8,8.68,8.7,false,'b');
  // Ascenseur du quai 1, contre le couloir : porte en bas, cabine vitrée sur le quai.
  bloc(TD,'#b9bec0',G.axe(-17)+2.22,G.axe(-17)+2.27,-17.55,-16.35,6.38,8.55);bloc(TD,'#6d7376',G.axe(-17)+2.2,G.axe(-17)+2.24,-16.97,-16.93,6.38,8.5);affiche(TD,G.axe(-17)+2.21,-16.95,8.66,.5,.16,ANG.ouest,128,mot('QUAI 1','#17345a','#fff'));
  for(const [a,b,c,e] of [[43.9,46.1,-15.9,-15.8],[43.9,44,-18,-15.8],[46,46.1,-18,-15.8]])bloc(TD,'#7e888b',a,b,c,e,9.8,13.2);bloc(TD,'#c3ccce',43.8,46.2,-18.1,-15.7,13.2,13.4);gareBoites.push([TD,43.9,46.1,-18.05,-15.8,9.7,13.4]);
  bloc(TD,vitreNoire,44.35,45.65,-18.06,-18.02,10.15,12.4);for(const t of [44.3,45,45.7])bloc(TD,alu,t-.03,t+.03,-18.1,-18,10.15,12.45);bloc(TD,alu,43.95,46.05,-18.1,-18,12.4,12.6);
  // Volée du quai 1, palier et salle d'attente dans le bâtiment.
  const x0=36.2,n=22,g=7.3/n;bloc(TD,granit,x0,39.6,-18.35,-15.65,6.25,6.37,false,'h');bloc(TD,'#e9e9e6',35,39.6,-18.3,-15.7,8.75,8.85,false,'b');
  for(let i=0;i<n;i++){const y=6.365+3.785*(i+1)/n;bloc(TD,'#a5a29b',x0-(i+1)*g,x0-i*g,-18.3,-15.7,y-.24,y,false,'he');bloc(TD,'#e5dfc9',x0-i*g-.05,x0-i*g+.003,-18.3,-15.7,y-.012,y+.004)}
  for(const d of [-18.3,-15.7]){pan(faience,P(28.9,d,6),P(39.5,d,6),P(39.5,d,8.8),P(35,d,8.8),P(35,d,12.9),P(28.9,d,12.9));barre(P(36.2,d+(d<-17?.09:-.09),7.3),P(28.9,d+(d<-17?.09:-.09),11.1),.05,.05,alu)}bloc(TD,'#d8d3c6',34.9,35,-18.3,-15.7,8.75,12.9);
  bloc(TD,granit,19.8,29,-19.8,-14.9,10.03,10.15,false,'h');bloc(TD,granit,25,28.3,-21.4,-19.7,10.03,10.15,false,'h');bloc(TD,'#efebe0',19.8,35,-19.7,-14.9,12.85,12.95,false,'b');
  bloc(TD,'#ddd3bd',19.8,29.3,-15.7,-15.6,10.1,12.9);bloc(TD,'#ddd3bd',28.95,29.05,-19.4,-18.3,10.1,12.9);bloc(TD,'#ddd3bd',19.75,19.85,-19.6,-14.95,10.1,12.9);bloc(TD,'#ddd3bd',19.8,24.4,-15.05,-14.95,10.1,12.9);
  for(const [a,b] of [[-19.3,-18.6],[-17,-15.05]]){pan(verre,P(24.35,a,10.15),P(24.35,b,10.15),P(24.35,b,12.6),P(24.35,a,12.6));gareBoites.push([TD,24.3,24.4,a,b,10,12.6])}for(const d of [-18.6,-17])bloc(TD,alu,24.3,24.4,d-.04,d+.04,10.15,12.6);bloc(TD,alu,24.3,24.4,-19.3,-15,12.5,12.62);
  for(const [a,b,c,e] of [[20,20.45,-19,-15.3],[20.7,23.6,-15.55,-15.12]]){bloc(TD,'#a6774a',a,b,c,e,10.55,10.62);bloc(TD,acier,a+.05,b-.05,c+.1,c+.2,10.15,10.55);bloc(TD,acier,a+.05,b-.05,e-.2,e-.1,10.15,10.55);gareBoites.push([TD,a,b,c,e,10,10.7])}
  affiche(TD,22,-15.07,11.8,1.6,.5,ANG.voies,384,mot('SALLE D’ATTENTE','#17345a','#fff'));for(const t of [22,26.7,31])bloc(TD,lumiere,t-.5,t+.5,-17.2,-17,12.8,12.84,false,'b')
 }

 // ===== 5. Commerces de l'est, sous dalle de béton =====
 {
  const P=(t,e,y)=>reperes[TD](t,G.est(t)+e,y),S=G.sol,q=(mat,a,b,e0,e1,y0,y1,f='hbnsoe')=>{ // pavé qui suit la façade biaise
   const o=(t,e,y)=>P(t,e,y);
   if(f.includes('h'))pan(mat,o(a,e1,y1),o(b,e1,y1),o(b,e0,y1),o(a,e0,y1));if(f.includes('b'))pan(mat,o(a,e0,y0),o(b,e0,y0),o(b,e1,y0),o(a,e1,y0));if(f.includes('s'))pan(mat,o(a,e1,y0),o(b,e1,y0),o(b,e1,y1),o(a,e1,y1));if(f.includes('n'))pan(mat,o(b,e0,y0),o(a,e0,y0),o(a,e0,y1),o(b,e0,y1));if(f.includes('o'))pan(mat,o(a,e0,y0),o(a,e1,y0),o(a,e1,y1),o(a,e0,y1));if(f.includes('e'))pan(mat,o(b,e1,y0),o(b,e0,y0),o(b,e0,y1),o(b,e1,y1))
  };
  q(beton,47.6,79,-.5,.05,9.02,10.42);q(beton,47.6,79,-1.1,-.5,9.6,9.85,'h');q('#8c8980',47.6,79,-.52,.09,10.42,10.48);
  const piles=[47.6,51.15,54.7,58.3,61.9,65.6,69.3,72.4,75.6,79];for(const t of piles)q(beton,max(47.6,t-.24),min(79,t+.24),-.5,.05,S-.05,9.05);
  bloc(TD,'#d9d4c8',47.7,69.3,-8.5,-8.4,S,9.4);bloc(TD,'#e9e6dd',47.7,69.3,-8.5,-3,9.3,9.4,false,'b');bloc(TD,granit,47.6,69.3,-8.5,-2,S-.1,S+.015,false,'h');
  const travee=(a,b,porte)=>{pan(verre,P(a,-.2,S),P(b,-.2,S),P(b,-.2,9),P(a,-.2,9));for(const t of [a,b])q(charbon,t-.03,t+.03,-.24,-.15,S,9);q(charbon,a,b,-.24,-.15,S,S+.1);q(charbon,a,b,-.24,-.15,8.55,8.63);q(charbon,a,b,-.24,-.15,8.94,9.02);const m=(a+b)/2;if(porte){for(const t of [m-.95,m,m+.95])q('#54595c',t-.035,t+.035,-.24,-.13,S,8.6);for(const s of [-.1,.1])q(alu,m+s-.015,m+s+.015,-.13,-.08,7.3,8)}else for(const t of [m])q(charbon,t-.03,t+.03,-.24,-.15,S,9)};
  for(let i=0;i<6;i++)travee(piles[i]+.24,piles[i+1]-.24,i===0||i===2||i===4);
  // Kiosque : bandeau sombre, deux caissons bleus, présentoirs de journaux, rayons colorés.
  q('#24292d',47.9,54.5,.05,.08,9.1,9.75);for(const t of [49.4,52.9])affiche(TD,t,G.est(t)+.14,9.42,1.15,.52,ANG.lac,256,mot('k kiosk','#1a86c8','#fff')).rotation.y+=-.07;
  for(let k=0;k<4;k++)for(let t=48;t<54.3;t+=.31){const h=hasard();q(['#d64a3a','#f0c541','#3b78b5','#e9e5dc','#5a9b58','#7a4b8a','#e58b2c','#2d3b45'][h*8|0],t,t+.25,-2.6,-2.5,S+.5+k*.42,S+.82+k*.42);if(k<3)q(['#e9e5dc','#c43c32','#3b78b5','#e6b83c'][h*4|0],t,t+.26,-4.3,-4.1,S+.4+k*.5,S+.75+k*.5)}q('#8b6a4a',48.8,51.2,-3.5,-3,S,S+1);
  for(const t of [48.3,54.2]){q('#5b6063',t-.35,t+.35,.25,.6,S,S+1.35);for(let k=0;k<3;k++)for(let i=0;i<3;i++)q(['#f1eee6','#d9d5ca','#e8e2d2'][i],t-.32+i*.22,t-.12+i*.22,.6,.63,S+.2+k*.4,S+.52+k*.4);gareBoites.push([TD,t-.35,t+.35,G.est(t)+.2,G.est(t)+.62,S,S+1.35])}
  // Café : enseignes crème et brunes, comptoir, vitrine de pâtisserie, tables hautes.
  for(const [a,b,txt,bg,fg] of [[55,58,'CROCOSS','#e9dfc8','#5a3a26'],[58.6,61.6,'BOULANGERIE','#4a3021','#f0e3c6'],[62.2,65.3,'SNACKS','#e9dfc8','#5a3a26'],[65.9,69,'CROCOSS','#4a3021','#f0e3c6']])affiche(TD,(a+b)/2,G.est((a+b)/2)+.1,9.5,b-a-.3,.58,ANG.lac,512,mot(txt,bg,fg)).rotation.y+=-.07;
  q('#6b4a33',56,66,-3.6,-3,S,S+1.05);q('#e9e2d2',56,66,-3.62,-2.95,S+1.05,S+1.1);pan(verre,P(57,-3.05,S+1.1),P(63,-3.05,S+1.1),P(63,-3.05,S+1.55),P(57,-3.05,S+1.55));for(let t=57.1;t<62.9;t+=.23)q(['#c98a45','#a8622c','#e2b36b','#8f4e22','#e9d8b5'][hasard()*5|0],t,t+.16,-3.4,-3.15,S+1.12,S+1.22);q('#3b2a20',55.5,68.6,-5,-4.9,S+1.1,9.1);for(let i=0;i<5;i++)affiche(TD,57+i*2,G.est(57+i*2)-4.86,8.5,1.6,.75,ANG.lac,192,(g,w,h)=>{g.fillStyle='#201611';g.fillRect(0,0,w,h);g.fillStyle='#e9d9b4';for(let k=0;k<6;k++){g.fillRect(w*.08,h*(.12+k*.14),w*.5,h*.05);g.fillRect(w*.78,h*(.12+k*.14),w*.13,h*.05)}});
  for(const t of [56.5,60.2,66.9]){pole(P(t,-1.3,S),1.05,.07,acier);q('#a9794c',t-.35,t+.35,-1.65,-.95,S+1.05,S+1.1)}for(let t=48.5;t<69;t+=2.6)q(lumiere,t-.5,t+.5,-2.2,-2,9.24,9.28,'b');
  // Mur aveugle, toilettes publiques, locaux.
  q(beton,69.3,79,-.5,-.2,S-.05,9.05);for(const [t,c] of [[71,'#6b7174'],[73.6,'#2e6c9c'],[74.8,'#2e6c9c'],[77.4,'#6b7174']])q(c,t-.5,t+.5,-.2,-.14,S,8.7);affiche(TD,74.2,G.est(74.2)-.1,8.98,1.2,.34,ANG.lac,256,mot('TOILETTES','#17345a','#fff')).rotation.y+=-.07;
  gareBoites.push(...piles.map(t=>[TD,t-.24,t+.24,G.est(t)-.5,G.est(t)+.06,S,9.4]));
  // Dalle-toiture : bitume, champ de dalles claires, lanterneaux, conteneur bleu, murets et clôture.
  bloc(TD,enrobe,37.6,79,-19.6,-4.5,9.55,9.8,false,'hse');bloc(TD,dallesToit,46.1,76.5,-13.2,-5.2,9.8,9.86,false,'hnsoe');bloc(TD,'#8a857a',46,76.6,-13.4,-13.2,9.8,9.92);bloc(TD,beton,78.8,79.1,-16.6,-2,6.4,10.3);
  for(const t of [51.9,58.3,64.8,71.3]){bloc(TD,'#c9c0a6',t-.95,t+.95,-17.2+(t-52)*.05,-15.4+(t-52)*.05,9.8,10.02);bloc(TD,'#dfd6bb',t-.7,t+.7,-17+(t-52)*.05,-15.6+(t-52)*.05,10.02,10.12)}
  bloc(TD,'#2f74bd',37.7,39.7,-14.8,-9.9,9.8,12.4);for(let i=0;i<12;i++)bloc(TD,'#2a68aa',37.68,39.72,-14.7+i*.4,-14.6+i*.4,9.85,12.35);
 }

 // ===== 6. Quais, voies, trémies =====
 {
  const P=reperes[VO];
  const quai=(f0,f1,y,a,b,trous=[])=>{ // f0 côté voie nord, f1 côté sud
   let t=a;for(const [c,e] of [...trous,[b,b]]){if(c>t)bloc(VO,enrobe,t,c,f0,f1,y-.55,y,false,'hnsoe');t=e}
  };
  const nez=(f,s,y,a,b)=>{ // nez de quai : béton, ligne blanche, bande tactile
   bloc(VO,'#bdb9ae',a,b,min(f,f+s*.4),max(f,f+s*.4),y-.62,y+.012);bloc(VO,'#f3f1ea',a,b,min(f+s*.95,f+s*1.08),max(f+s*.95,f+s*1.08),y+.006,y+.012,false,'h');bloc(VO,'#f3f1ea',a,b,min(f+s*1.18,f+s*1.44),max(f+s*1.18,f+s*1.44),y+.006,y+.012,false,'h');for(const q of [1.23,1.3,1.37])bloc(VO,'#cfcabd',a,b,min(f+s*q,f+s*(q+.02)),max(f+s*q,f+s*(q+.02)),y+.012,y+.018,false,'h')
  };
  // Voies : ballast au-dessus du passage.
  for(const [a,b] of [[-32.72,-24.42],[-47.2,-38.9],[-58.6,-53.7]])bloc(VO,ballast,-11,99,a,b,8.8,9.42,false,'hsn');
  // Quai 1, de la rampe ouest jusqu'à l'est.
  for(let t=-64;t<100;t+=4){const b=min(100,t+4),L=(k,y)=>reperes[TD](k,G.bord(k),y);pan(enrobe,P(t,-24.42,10.15),P(b,-24.42,10.15),L(b,10.15),L(t,10.15));pan(beton,L(t,8.9),L(b,8.9),L(b,10.15),L(t,10.15))}
  bloc(VO,beton,-64,100,-24.44,-24.3,8.9,10.14,false,'n');nez(-24.42,1,10.15,-64,100);for(let t=-36;t<-9.5;t+=4)garde(TD,t,G.bord(t)-.12,min(-9.6,t+4),G.bord(min(-9.6,t+4))-.12,10.15,1.15,.13,'#4b5154');
  // Prolongement ouest des quais centraux.
  for(const [i,[N,S]] of gareOuest.entries()){const D=reperes[TD],y=10.2,a=i?-62.7:-64;for(let t=a;t<-13;t+=4){const b=min(-13,t+4),n0=gareLigne(N,t),n1=gareLigne(N,b),s0=gareLigne(S,t),s1=gareLigne(S,b),bande=(o0,o1,mat,h)=>{for(const [p,q,k] of [[n0,n1,1],[s0,s1,-1]])pan(mat,D(t,p+k*o0,y+h),D(b,q+k*o0,y+h),D(b,q+k*o1,y+h),D(t,p+k*o1,y+h))};
   pan(enrobe,D(t,n0,y),D(b,n1,y),D(b,s1,y),D(t,s0,y));bande(0,.4,'#bdb9ae',.012);bande(.95,1.08,'#f3f1ea',.013);bande(1.18,1.44,'#f3f1ea',.013);for(const [p,q] of [[n0,n1],[s0,s1]])pan('#bdb9ae',D(t,p,y-.7),D(b,q,y-.7),D(b,q,y),D(t,p,y))}
   const n=gareLigne(N,a),s=gareLigne(S,a);pan('#bdb9ae',D(a,n,y-.7),D(a,s,y-.7),D(a,s,y),D(a,n,y));garde(TD,a+.1,n+1.6,a+.1,s-1.6,y,1.1,.13)}
  for(let t=40.3;t<78.9;t+=4){const b=min(79,t+4),D=reperes[TD];pan('#dedbd2',D(t,G.bord(t)-.02,10.4),D(b,G.bord(b)-.02,10.4),D(b,G.bord(b)+.22,10.4),D(t,G.bord(t)+.22,10.4));for(const e of [-.02,.22])pan('#d5d2c8',D(t,G.bord(t)+e,9.8),D(b,G.bord(b)+e,9.8),D(b,G.bord(b)+e,10.4),D(t,G.bord(t)+e,10.4));if(!(t<46.2&&b>43.8))garde(TD,t,G.bord(t)-.12,b,G.bord(b)-.12,10.15,1.15,.13,'#4b5154')}
  garde(TD,38,-18.95,43.8,-18.8,10.15,1.15,.13);
  // Quais centraux et leurs trémies : volée à gauche, rampe à droite.
  for(const i of [1,2]){
   const n=stationDecks[i],[f0,f1,a,b]=i===1?[-38.9,-32.72,-13,100]:[-53.7,-47.2,-13,100],w=G.tranchee,y=10.2;
   quai(f0,n-w,y,a,b);quai(n+w,f1,y,a,b);bloc(VO,enrobe,a,28,n-w,n+w,y-.5,y,false,'hoe');bloc(VO,enrobe,76,b,n-w,n+w,y-.5,y,false,'hoe');
   const pg=G.axe(n)-2.25,pd=G.axe(n)+2.25,cg=37.4,cd=49; // partie couverte des trémies
   bloc(VO,enrobe,cg,cd,n-w,n+w,8.6,y,false,'hboe');
   nez(f0,1,y,a,b);nez(f1,-1,y,a,b);
   for(const s of [-1,1]){
    const e=n+s*w,c0=min(e,e+s*.14),c1=max(e,e+s*.14);bloc(VO,faience,28,pg+.15,c0,c1,5.9,y+.02);bloc(VO,faience,pd-.15,76,c0,c1,5.9,y+.02);
    garde(VO,28,e+s*.09,cg,e+s*.09,y,1.1,.13);garde(VO,cd,e+s*.09,76,e+s*.09,y,1.1,.13);
    barre(P(38.4,e-s*.08,7.05),P(34,e-s*.08,9.2),.045,.045,alu);barre(P(32.4,e-s*.08,9.2),P(28,e-s*.08,11.1),.045,.045,alu);barre(P(46,e-s*.08,7),P(76,e-s*.08,11.1),.045,.045,alu)
   }
   for(const t of [cg,cd])garde(VO,t,n-w,t,n+w,y,1.1,.13);
   // Marches : 12 + palier + 13.
   bloc(VO,granit,38.3,pg+.3,n-w,n+w,6,6.1,false,'h');bloc(VO,granit,32.4,34,n-w,n+w,8.1,8.232,false,'hoe');
   for(const [x,k,y0,y1] of [[38.4,13,6.1,8.232],[32.4,12,8.232,10.2]])for(let j=0;j<k;j++){const g=4.4/k,h=y0+(y1-y0)*(j+1)/k;bloc(VO,'#a5a29b',x-(j+1)*g,x-j*g,n-w,n+w,h-.24,h,false,'he');bloc(VO,'#e5dfc9',x-j*g-.05,x-j*g+.004,n-w,n+w,h-.012,h+.004)}
   // Rampe à 13 %.
   bloc(VO,granit,pd-.3,46.05,n-w,n+w,6,6.1,false,'h');pan(enrobe,P(46,n+w,6.1),P(76,n+w,10.2),P(76,n-w,10.2),P(46,n-w,6.1));
   for(const [t0,t1] of [[38.5,40],[45.3,48.8]])bloc(VO,lumiere,t0,t1,n-.07,n+.07,8.55,8.58,false,'b');
   // Marquise : tube central, cadres tous les 11 m, deux pans de tôle relevés, bande vitrée au milieu.
   const [ra,rb]=i===1?[-19,96]:[-7,86],dem=i===1?3.55:3.1;
   for(let t=ra;t<rb;t+=5){const e=min(rb,t+5);for(const s of [-1,1]){pan(zinc,P(t,n+s*.75,14.42),P(e,n+s*.75,14.42),P(e,n+s*dem,14.88),P(t,n+s*dem,14.88));pan('#dcdeda',P(t,n+s*.75,14.34),P(e,n+s*.75,14.34),P(e,n+s*dem,14.8),P(t,n+s*dem,14.8));pan('#6f777a',P(t,n+s*dem,14.76),P(e,n+s*dem,14.76),P(e,n+s*dem,14.94),P(t,n+s*dem,14.94))}pan(vitreNoire,P(t,n-.75,14.44),P(e,n-.75,14.44),P(e,n+.75,14.44),P(t,n+.75,14.44));barre(P(t,n,14.1),P(e,n,14.1),.42,.42,'#8c9598');bloc(VO,lumiere,t+1,t+3.4,n-1.5,n-1.4,14.2,14.23,false,'b');bloc(VO,lumiere,t+1,t+3.4,n+1.4,n+1.5,14.2,14.23,false,'b')}
   for(let t=ra+4.5;t<rb-2;t+=11){const tr=t>27.5&&t<76.5,fs=tr?[n-1.62,n+1.62]:[n];for(const f of fs){bloc(VO,'#7f888b',t-.11,t+.11,f-.11,f+.11,y,14.1);gareBoites.push([VO,t-.13,t+.13,f-.13,f+.13,y,14])}if(tr)barre(P(t,n-1.62,13.95),P(t,n+1.62,13.95),.2,.24,'#7f888b');barre(P(t,n-dem+.2,14.7),P(t,n-.3,14.25),.13,.16,'#7f888b');barre(P(t,n+.3,14.25),P(t,n+dem-.2,14.7),.13,.16,'#7f888b')}
   // Mobilier des quais : panneaux, bancs, horaires, corbeilles.
   const bleu=(t,f,txt,wd,h,yy)=>{bloc(VO,'#12294a',t-wd/2-.03,t+wd/2+.03,f-.05,f+.05,yy-h/2-.03,yy+h/2+.03);for(const [e,ang] of [[.056,ANG.lac],[-.056,ANG.voies]])affiche(VO,t,f+e,yy,wd,h,ang,512,mot(txt,'#17345a','#fff'))};
   for(const t of [-2,20,58,81]){bleu(t,n+(t>28&&t<76?1.62:0),'Morges',2.6,.62,13.1)}
   for(const t of [12,66])for(const s of [-1,1]){const v=i===1?(s>0?'2':'3'):(s>0?'4':'5');bleu(t,n+s*1.7,v,.62,.62,13.1);pole(P(t,n+s*1.7,13.4),.95,.05,acier)}
   for(const t of [8,17,83,90]){for(let k=0;k<4;k++)bloc(VO,'#8d5c38',t-.95,t+.95,n-.32+k*.16,n-.2+k*.16,y+.44,y+.48);for(const q of [-.7,.7])bloc(VO,acier,t+q-.04,t+q+.04,n-.3,n+.28,y,y+.44);gareBoites.push([VO,t-.95,t+.95,n-.32,n+.3,y,y+.5])}
   for(const t of [4,86]){bloc(VO,'#8b9194',t-.25,t+.25,n-.2,n+.2,y,y+.95);bloc(VO,'#2d3235',t-.27,t+.27,n-.22,n+.22,y+.95,y+1.02);gareBoites.push([VO,t-.25,t+.25,n-.2,n+.2,y,y+1])}
   {const t=22.5;bloc(VO,'#5f6568',t-.5,t+.5,n-.05,n+.05,y+.5,y+2.2);for(const s of [-1,1])affiche(VO,t,n+s*.056,y+1.35,.9,1.5,s>0?ANG.lac:ANG.voies,192,(g,w,h)=>{g.fillStyle='#f3c613';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(w*.06,h*.12,w*.88,h*.84);g.fillStyle='#222';for(let k=0;k<26;k++){g.fillRect(w*.1,h*(.16+k*.03),w*.12,h*.012);g.fillRect(w*.27,h*(.16+k*.03),w*.45,h*.012)}});gareBoites.push([VO,t-.5,t+.5,n-.06,n+.06,y,y+2.2])}
  }
  // Abris vitrés des quais.
  for(const [t,i] of [[93,1],[95.5,2]]){const n=stationDecks[i],y=10.2;for(const [a,b,c,e] of [[-2.2,2.2,-.95,-.9],[-2.2,-2.15,-.95,.9],[2.15,2.2,-.95,.9]]){pan(verre,P(t+a,n+c,y),P(t+(b-a>1?b:a),n+(b-a>1?c:e),y),P(t+(b-a>1?b:a),n+(b-a>1?c:e),y+2.3),P(t+a,n+c,y+2.3));gareBoites.push([VO,t+a,t+b,n+c,n+e,y,y+2.3])}bloc(VO,'#5c6467',t-2.4,t+2.4,n-1.1,n+1.1,y+2.3,y+2.42);for(const a of [-2.18,2.18])for(const c of [-.92,.88])pole(P(t+a,n+c,y),2.3,.07,acier);bloc(VO,'#8d5c38',t-1.6,t+1.6,n-.8,n-.4,y+.45,y+.5)}
  // Marquise du quai 1, accrochée au bâtiment, et mobilier.
  for(let u=-5.6;u<41;u+=5){const e=min(41.5,u+5),B=reperes[BA];pan(zinc,B(u,-24,13.95),B(e,-24,13.95),B(e,-19.6,14.55),B(u,-19.6,14.55));pan('#d9d6cb',B(u,-24,13.84),B(e,-24,13.84),B(e,-19.6,14.42),B(u,-19.6,14.42));pan('#6f777a',B(u,-24,13.78),B(e,-24,13.78),B(e,-24,14.02),B(u,-24,14.02));bloc(BA,lumiere,u+1.4,u+3,-21.9,-21.75,14.02,14.05,false,'b')}
  for(const u of [-4.4,1.3,7,12.7,18.4,31.5,37,41]){bloc(BA,'#6e7679',u-.08,u+.08,-23.02,-22.86,10.15,13.9);gareBoites.push([BA,u-.1,u+.1,-23.04,-22.84,10.1,13.9]);barre(reperes[BA](u,-23.8,13.85),reperes[BA](u,-19.7,14.38),.1,.14,'#6e7679')}
  for(const u of [2,33.5]){for(const [e,ang] of [[-.056,ANG.voies]])affiche(BA,u,-19.02+(u>8?0:0)+e,12.9,2.4,.58,ang,512,mot('Morges','#17345a','#fff'));bloc(BA,'#12294a',u-1.23,u+1.23,-19.06,-18.96,12.58,13.22)}
  affiche(BA,22.65,-19.6,12.75,.58,.58,ANG.voies,128,mot('1','#17345a','#fff'));affiche(BA,26.6,-19.62,12.95,2.3,.36,ANG.voies,384,mot('Sortie · Voies 2–5','#17345a','#fff'));
  for(const u of [11.4,15.2,18.9]){for(let k=0;k<3;k++)bloc(BA,'#8d5c38',u-.8,u+.8,-20.12+k*.16,-20+k*.16,10.58,10.62);bloc(BA,acier,u-.6,u-.52,-20.1,-19.7,10.15,10.58);bloc(BA,acier,u+.52,u+.6,-20.1,-19.7,10.15,10.58);gareBoites.push([BA,u-.8,u+.8,-20.14,-19.6,10.1,10.7])}
  for(const u of [23.1,29.6]){bloc(BA,'#8b9194',u-.22,u+.22,-20.1,-19.7,10.15,11.05);gareBoites.push([BA,u-.22,u+.22,-20.1,-19.6,10.1,11])}
  // Mâts à bras et portiques treillis de la ligne de contact.
  for(const t of [-9,47,69]){const D=reperes[TD],d=t===47?-20.9:G.bord(t)-1.05,f=gareF(t,d);bloc(TD,'#8f9794',t-.18,t+.18,d-.18,d+.18,10.1,18.6);gareBoites.push([TD,t-.2,t+.2,d-.2,d+.2,10,18]);const y=18.3;for(const [a,b] of [[-.25,0],[.25,0],[-.25,.6],[.25,.6]])barre(P(t+a,f,y+b),P(t+a,-59,y+b),.07,.07,'#8f9794');for(let q=f;q>-58.4;q-=1.2){barre(P(t-.25,q,y),P(t+.25,q-.6,y),.05,.05,'#8f9794');barre(P(t-.25,q,y),P(t-.25,q-.6,y+.6),.05,.05,'#8f9794');barre(P(t+.25,q-.6,y+.6),P(t+.25,q-1.2,y),.05,.05,'#8f9794')}bloc(VO,'#8f9794',t-.18,t+.18,-59.2,-58.85,9.2,18.9);for(const v of [-26.1,-31,-40.63,-45.5,-55.4])barre(P(t,v,y),P(t+.02,v,y-2.6),.06,.06,'#5b605f')}
  // Lampadaires du quai 1 à l'est.
  for(const t of [53,67.6,88]){const d=G.bord(t)-.5,D=reperes[TD];pole(D(t,d,10.15),4.2,.09,acier);barre(D(t,d,14.3),D(t,d-1,14.4),.16,.07,'#dfe1de');gareBoites.push([TD,t-.06,t+.06,d-.06,d+.06,10,14])}
  for(const t of [57,75]){for(let k=0;k<3;k++)bloc(TD,'#8d5c38',t-.9,t+.9,G.bord(t)-.75+k*.16,G.bord(t)-.63+k*.16,10.58,10.62);for(const q of [-.6,.6])bloc(TD,acier,t+q-.04,t+q+.04,G.bord(t)-.74,G.bord(t)-.32,10.15,10.58);gareBoites.push([TD,t-.9,t+.9,G.bord(t)-.78,G.bord(t)-.3,10,10.7])}
 }

 // ===== 7. Côté ouest : muret, haie, rampe et escaliers =====
 {
  const P=reperes[TD],suite=(f,a,b,pas,fn)=>{for(let d=a;d<b-.01;d+=pas)fn(d,min(b,d+pas),f(d),f(min(b,d+pas)))};
  // Rampe piétonne vers le quai 1, murs et mains courantes.
  for(let d=-22.2;d<4;d+=2){const e=min(4.1,d+2);pan(enrobe,P(G.rampeG(d),d,G.rampeY(d)),P(G.rampeD(d),d,G.rampeY(d)),P(G.rampeD(e),e,G.rampeY(e)),P(G.rampeG(e),e,G.rampeY(e)));
   for(const [bord,s] of [[G.rampeG,-1],[G.rampeD,1]]){const a=bord(d),b=bord(e),y0=G.rampeY(d)+.28,y1=G.rampeY(e)+.28;pan(beton,P(a,d,3.6),P(b,e,3.6),P(b,e,y1),P(a,d,y0));pan(beton,P(a+s*.2,d,3.6),P(b+s*.2,e,3.6),P(b+s*.2,e,y1),P(a+s*.2,d,y0));pan('#c4c0b6',P(a,d,y0),P(b,e,y1),P(b+s*.2,e,y1),P(a+s*.2,d,y0));
    if(d<2){const m=a+s*.1,n=b+s*.1;for(const h of [.45,.95])barre(P(m,d,y0+h),P(n,e,y1+h),.045,.045,'#6d7476');pole(P(m,d,y0),.95,.05,'#6d7476')}}
  }
  for(let d=-22.2;d<3.4;d+=1)for(const [bord,s] of [[G.rampeG,-1],[G.rampeD,1]]){const a=bord(d),y=G.rampeY(d);gareBoites.push([TD,min(a,a+s*.2),max(a,a+s*.2),d,d+1,y-3,y+1.2])}
  // Chemin de service, escalier couvert de tôle blanche, palier haut.
  bloc(TD,enrobe,-5.4,-2.4,-7.8,5.7,6.4,6.6,false,'hs');bloc(TD,beton,-5.65,-5.4,-13.8,2,4,7.3);gareBoites.push([TD,-5.65,-5.4,-13.8,2,5,7.4]);
  for(let i=0;i<17;i++){const y=6.6+3.1*(i+1)/17,d=-7.7-i*6/17;bloc(TD,'#a5a29b',-5.3,-2.55,d-6/17,d,y-.22,y,false,'hs');bloc(TD,'#e5dfc9',-5.3,-2.55,d-.045,d+.004,y-.012,y+.004)}
  bloc(TD,enrobe,-6.85,-2.5,-22,-13.7,9.5,9.7,false,'hs');bloc(TD,beton,-7,-6.8,-22,-13.7,6,10);bloc(TD,beton,-7,-5.2,-13.9,-13.7,6,10);
  garde(TD,-6.9,-13.8,-5.3,-13.8,9.7,1.1,.13);garde(TD,-6.9,-21.8,-6.9,-13.8,9.95,1.0,.13);pan(enrobe,P(-6.85,-20.4,9.7),P(-2.5,-20.4,9.7),P(-2.5,-21.7,10.15),P(-6.85,-22,10.15));
  for(const [d,h] of [[-8.1,9.1],[-10,10],[-12,10.9],[-13.9,11.9]])for(const t of [-5.25,-2.65])pole(P(t,d,h-2.5),2.6,.08,'#e4e6e3');
  pan('#eef0ec',P(-5.45,-7.8,9.2),P(-2.45,-7.8,9.2),P(-2.45,-14.2,12.2),P(-5.45,-14.2,12.2));for(let i=0;i<13;i++)barre(P(-5.45,-7.9-i*.52,9.29+i*.244),P(-2.45,-7.9-i*.52,9.29+i*.244),.05,.05,'#cfd3cf');for(const t of [-5.45,-2.45])barre(P(t,-7.8,9.14),P(t,-14.2,12.14),.06,.14,'#dfe2de');
  for(const t of [-5.2,-2.7])barre(P(t,-7.7,7.55),P(t,-13.7,10.65),.045,.045,'#6d7476');
  // Bande plantée, conteneurs verts entre la rampe et le chemin.
  bloc(TD,'#4a4136',-6.45,-5.6,-13.6,2,6.3,6.75);for(let d=-13.2;d<1.4;d+=.45)if(d< -8.3||d> -5){const r=.24+hasard()*.12,h=.5+hasard()*.5;bloc(TD,['#47612f','#547239','#3d5529','#6a7d3c'][hasard()*4|0],-6.03-r,-6.03+r,d-r,d+r,6.7,6.75+h)}
  for(const d of [-7.6,-6.5,-5.5]){bloc(TD,'#2f6b46',-6.45,-5.68,d-.42,d+.42,6.75,7.85);bloc(TD,'#245538',-6.48,-5.65,d-.45,d+.45,7.85,7.95)}
  // Haie dense au bord de la rue, sur son muret.
  const hg=d=>gareLigne([[-22,-13.4],[-14,-12.8],[-4.3,-11.6]],d);
  bloc(TD,'#4a4136',-13.2,-8.9,-22,-4.5,3.5,4.6,false,'h');
  suite(hg,-22.3,-4.3,2,(d,e,a,b)=>{pan(beton,P(a,d,3.4),P(b,e,3.4),P(b,e,4.9),P(a,d,4.9));pan('#bdb9ae',P(a,d,4.9),P(b,e,4.9),P(b+.25,e,4.9),P(a+.25,d,4.9));for(let q=d;q<e;q+=1)gareBoites.push([TD,hg(q),G.rampeG(q)-.2,q,q+1,3,7])});
  bloc(TD,beton,-11.7,-8.2,-4.6,-4.3,3.4,7.2);gareBoites.push([TD,-11.7,-8.2,-4.6,-4.3,3,7.5]);
  // Escalier du trottoir bas, main courante, soutènement de la rue.
  bloc(TD,enrobe,-12.4,-8.2,-4.3,-.4,4,4.2,false,'hs');for(let i=0;i<14;i++){const y=4.2+2.4*(i+1)/14,d=-.4+i*4/14;bloc(TD,'#a5a29b',-9.95,-8.25+d*.1,d,d+4/14,y-.22,y,false,'hn');bloc(TD,'#e5dfc9',-9.95,-8.25+d*.1,d-.004,d+.045,y-.012,y+.004)}
  bloc(TD,enrobe,-10,-5.4,3.6,5.7,6.4,6.6,false,'hs');barre(P(-9.9,-.4,5.2),P(-9.9,3.6,7.6),.05,.05,'#6d7476');for(const [d,y] of [[-.4,4.2],[1.6,5.4],[3.6,6.6]])pole(P(-9.9,d,y),1,.05,'#6d7476');
  const mr=[[-10.3,-.5],[-9.9,4],[-8.9,10.4],[-7.7,21.3],[-7.2,25.8]];for(let i=1;i<mr.length;i++){const [a,c]=mr[i-1],[b,e]=mr[i],y=[8,7.4,7,6.7,6.5],h=[4,4,4.2,4.8,5.6];pan(beton,P(a-.25,c,h[i-1]-.7),P(b-.25,e,h[i]-.7),P(b-.25,e,y[i]),P(a-.25,c,y[i-1]));pan(beton,P(a,c,h[i-1]-.7),P(b,e,h[i]-.7),P(b,e,y[i]),P(a,c,y[i-1]));pan('#c4c0b6',P(a-.25,c,y[i-1]),P(b-.25,e,y[i]),P(b,e,y[i]),P(a,c,y[i-1]))}
 }

 // ===== 8. Parvis : paniers fleuris, poteaux horaires, parasols, bancs =====
 {
  const P=(t,d,h=0)=>{const [x,,z]=stationPoint(t,d,0);return [x,groundY(x,z)+h,z]};
  const masse=(t,d,y,r,cols,n=26)=>{n*=3;for(let i=0;i<n;i++){const a=hasard()*6.28,b=Math.acos(2*hasard()-1),q=r*(.55+.5*hasard()),k=.05+hasard()*.05,o=P(t+Math.cos(a)*Math.sin(b)*q,d+Math.sin(a)*Math.sin(b)*q,y+Math.cos(b)*q*1.15);barre([o[0]-k,o[1],o[2]],[o[0]+k,o[1],o[2]],k*2,k*2,cols[i%cols.length])}};
  for(const t of [12.4,17.8,23.1,28.1]){ // mât double courbé, deux boules de fleurs
   pole(P(t,6),3.35,.1,'#23282a');gareBoites.push([TD,t-.08,t+.08,5.92,6.08,6.4,9.8]);
   for(const s of [-1,1]){let a=P(t+s*.06,6,3.3);for(let i=1;i<=6;i++){const g=i*pi/6,b=P(t+s*(.06+.42*(1-cos(g))),6,3.3+.42*sin(g));barre(a,b,.05,.05,'#23282a');a=b}barre(a,P(t+s*.9,6,2.75),.03,.03,'#23282a');masse(t+s*.9,6,2.45,.46,s*t>15?['#c9d24a','#b04a86','#8fae3a','#d85a5a','#6f9a36']:['#e0d24a','#7fa63a','#b5569a','#d94b4b','#9fbf45'],34);masse(t+s*.9,6,1.95,.22,['#b8c84a','#93b03d'],10)}
  }
  const poteau=(t,d,nom)=>{ // poteau d'arrêt : socle rond noir, cadre vert et tableau horaire
   const n=14,o=P(t,d);for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n,q=(a,h)=>[o[0]+cos(a)*.4,o[1]+h,o[2]+sin(a)*.4];face(q(a,0),q(b,0),q(b,.17),q(a,.17),'#2b2e2f');face([o[0],o[1]+.17,o[2]],q(a,.17),q(b,.17),[o[0],o[1]+.17,o[2]],'#383c3d')}
   pole(P(t,d,.15),1.25,.055,'#b9bdbb');const y=o[1]+2.05;barre(P(t-.34,d,1.38),P(t+.34,d,1.38),.06,.05,'#b9bdbb');barre(P(t-.345,d,2.12),P(t-.315,d,2.12),.06,1.5,'#b9bdbb');barre(P(t+.315,d,2.12),P(t+.345,d,2.12),.06,1.5,'#b9bdbb');
   for(const s of [-1,1])affiche(TD,t,d+s*.035,y+.07,.63,1.44,s>0?ANG.lac:ANG.voies,256,(g,w,h)=>{g.fillStyle='#f3f3ee';g.fillRect(0,0,w,h);g.fillStyle='#4f9b3e';g.fillRect(0,0,w,h*.13);g.fillStyle='#fff';g.font=`bold ${h*.05}px Arial`;g.fillText('Morges, gare',w*.42,h*.07,w*.7);g.font=`bold ${h*.075}px Arial`;g.fillText(nom,w*.87,h*.07);g.fillStyle='#1f2a30';g.font=`bold ${h*.05}px Arial`;g.fillText({B:'703',C:'701',D:'702',E:'704',F:'730'}[nom]||'705',w*.16,h*.18);for(let i=0;i<20;i++){g.fillRect(w*.08,h*(.23+i*.02),w*.08,h*.008);g.fillRect(w*.2,h*(.23+i*.02),w*(.3+(i*5%4)*.1),h*.008)}g.fillStyle='#bcd6a4';g.fillRect(w*.08,h*.66,w*.84,h*.28);g.strokeStyle='#d97b3a';g.lineWidth=w*.014;g.beginPath();g.moveTo(w*.1,h*.9);g.lineTo(w*.35,h*.76);g.lineTo(w*.6,h*.82);g.lineTo(w*.9,h*.7);g.stroke();g.fillStyle='#7fb2d6';g.fillRect(w*.08,h*.88,w*.84,h*.06)});
   gareBoites.push([TD,t-.36,t+.36,d-.12,d+.12,6.3,9])
  };
  for(const [t,d,n] of [[18.6,12.2,''],[32.8,13.5,'F'],[34.9,28.4,'B'],[26.4,28.2,'C'],[17.6,28.4,'D'],[9.3,28.2,'E']])poteau(t,d,n);
  // Bancs et arbres des îlots.
  for(const [k,i] of stationIslands.entries()){
   const L=i.local,c=[L.slice(0,4).reduce((s,p)=>s+p[0],0)/4,L.slice(0,4).reduce((s,p)=>s+p[1],0)/4];
   if(i.bench){const t=c[0]-.2,d=c[1]+.2;for(let j=0;j<3;j++){const e=(j-1)*.15;barre(P(t-.62+e,d+.62+e,.46),P(t+.62+e,d-.62+e,.46),.12,.05,'#7d5a3b')}for(const s of [-.42,.42])barre(P(t+s-.14,d-s-.14,.22),P(t+s+.14,d-s+.14,.22),.08,.42,acier);gareBoites.push([TD,t-.6,t+.6,d-.6,d+.6,6.3,7])}
  }
  // Terrasse du café : parasol octogonal noir, parasol blanc, chaises rouges.
  const parasol=(t,d,r,n,col,ombre,h=2.75)=>{pole(P(t,d),h,.09,'#4b4f50');gareBoites.push([TD,t-.12,t+.12,d-.12,d+.12,6.4,9.3]);for(let i=0;i<n;i++){const a=(i+.5)*tau/n,b=(i+1.5)*tau/n,A=P(t+cos(a)*r,d+sin(a)*r,h-.35),B=P(t+cos(b)*r,d+sin(b)*r,h-.35);face(A,B,P(t,d,h+.3),P(t,d,h+.3),i%2?col:ombre);const e=q=>[q[0],q[1]-.2,q[2]];face(A,B,e(B),e(A),ombre)}};
  parasol(56.6,3.6,2.45,8,'#34383b','#2b2f32');parasol(63.7,3.5,2.1,4,'#efede6','#e2dfd6');
  for(const [t,d] of [[55.6,2.9],[57.7,4.6],[60.8,3.4],[62.8,2.8],[64.7,4.3],[67,3.6]]){barre(P(t-.33,d,.73),P(t+.33,d,.73),.66,.04,'#c8c6bf');pole(P(t,d),.72,.07,acier);gareBoites.push([TD,t-.3,t+.3,d-.3,d+.3,6.4,7.3]);for(const s of [-1,1]){barre(P(t+s*.62-.19,d,.45),P(t+s*.62+.19,d,.45),.38,.04,'#c23a30');barre(P(t+s*.8-.02,d,.68),P(t+s*.8+.02,d,.68),.38,.42,'#c23a30');for(const q of [-.15,.15])pole(P(t+s*.62+q,d),.44,.03,'#8d9192')}}
  // Clôture basse et arbustes entre la terrasse et les livraisons.
  for(let t=69.4;t<70.2;t+=.4)masse(t,2.5,.5,.4,['#4f6d38','#5e7d42','#6f8a46'],16)
 }
 // Toutes les affiches sur une planche rangée par étagères : un seul appel de dessin.
 {
  const L=4096,l=affiches.sort((a,b)=>b.s.height-a.s.height);let x=0,y=0,r=0;
  for(const q of l){if(x+q.s.width+4>L){x=0;y+=r+4;r=0}q.x=x;q.y=y;x+=q.s.width+4;r=max(r,q.s.height)}
  const H=Math.min(L,2**Math.ceil(Math.log2(y+r))),s=canvas(L,H),g=s.getContext('2d'),p=[],uv=[];
  for(const q of l){g.drawImage(q.s,q.x,q.y);const c=cos(q.rotation.y)*q.w/2,e=-sin(q.rotation.y)*q.w/2,[X,Y,Z]=q.o,P=[[X-c,Y-q.h/2,Z-e],[X+c,Y-q.h/2,Z+e],[X+c,Y+q.h/2,Z+e],[X-c,Y+q.h/2,Z-e]],u0=(q.x+.5)/L,u1=(q.x+q.s.width-.5)/L,v1=1-(q.y+.5)/H,v0=1-(q.y+q.s.height-.5)/H,U=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const i of [0,1,2,0,2,3]){p.push(...P[i]);uv.push(...U[i])}}
  if(y+r>L)console.warn('Planche d’affiches trop petite',y+r);
  const map=new T.CanvasTexture(s);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const m=new T.Mesh(b,new T.MeshBasicMaterial({map,toneMapped:false}));m.name='Affichage de la gare';scene.add(m)
 }
 // Assemblage : un maillage par matière.
 for(const [mat,g] of lots){
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));b.computeVertexNormals();
  const m=new T.Mesh(b,mat);m.name='Gare · '+mat.name;m.castShadow=mat!==verre&&mat!==lumiere;m.receiveShadow=mat!==verre&&mat!==lumiere;scene.add(m)
 }
}
