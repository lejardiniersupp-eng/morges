// Elevations are centimetres above LN02 372.00. Match the triangle split used by PlaneGeometry.
const altitudes=new Int16Array(dem);
for(let i=0;i<altitudes.length;i++)if(i%1961)altitudes[i]+=altitudes[i-1];
// Giratoire Warnery, avec les deux bretelles de Monod. La grille à 2 m
// captait le talus dans la voie. Médianes 3 × 3 de swissSURFACE3D à 50 cm,
// filtrées à la limite du talus, sans reporter les arbres ni les véhicules.
// Chaque ligne contient x initial, z et les hauteurs en cm au-dessus de 372 m,
// espacées de 2 m. Le dessin du sol et les collisions lisent la même grille.
for(const [x,z,...hauteurs] of [
 [-444,-458,1677,1654,1639,1622,1609],
 [-444,-456,1788,1691,1666,1640,1620,1600,1572,1556,1540,1526,1512,1497,1478,1461,1444,1428,1401,1389,1377,1370,1363],
 [-442,-454,1808,1766,1732,1692,1647,1599,1573,1550,1525,1508,1492,1474,1459,1437,1416,1395,1375,1356,1346,1335,1333,1331],
 [-442,-452,1806,1791,1781,1768,1747,1685,1621,1567,1539,1511,1489,1468,1452,1435,1417,1394,1370,1355,1341,1331,1320,1311,1301,1297],
 [-432,-450,1715,1701,1632,1566,1520,1488,1464,1444,1424,1410,1394,1372,1353,1344,1330,1321,1309,1302,1294,1291,1282],
 [-428,-448,1681,1640,1567,1496,1466,1438,1417,1398,1381,1363,1353,1342,1332,1321,1311,1303,1292,1288,1282],
 [-420,-446,1487,1446,1414,1393,1376,1364,1353,1342,1334,1330,1323,1313,1299,1288,1284],
 [-420,-444,1543,1447,1415,1389,1374,1366,1353,1343,1341,1339,1335,1325,1311,1295,1288],
 [-420,-442,1594,1485,1412,1391,1374,1363,1352,1349,1349,1360,1363,1350,1326,1303,1288],
 [-420,-440,1587,1508,1413,1394,1374,1364,1351,1352,1356,1372,1378,1372,1334,1304,1288],
 [-420,-438,1576,1512,1418,1393,1373,1365,1355,1353,1355,1367,1374,1365,1329,1304,1292],
 [-418,-436,1530,1430,1393,1374,1365,1355,1350,1351,1356,1355,1342,1317,1305],
 [-416,-434,1450,1395,1373,1365,1355,1346,1346,1342,1336,1324,1314,1301],
 [-418,-432,1533,1456,1394,1375,1365,1357,1348,1340,1331,1326,1316,1308],
 [-416,-430,1453,1396,1375,1367,1357,1346,1341,1330,1323,1319],
 [-418,-428,1497,1436,1396,1376,1367,1358,1350,1339,1331,1325],
 [-418,-426,1482,1414,1393,1376,1367,1367,1358,1341,1338],
 [-418,-424,1477,1401,1383,1375,1368,1368,1366],
 [-418,-422,1438,1398,1383,1375,1369,1371,1358,1344,1338,1334,1330,1325,1297,1275],
 [-418,-420,1418,1395,1382,1375,1377],
 [-418,-418,1411,1393,1381,1381],
 [-418,-416,1411,1390,1385],
 [-418,-414,1404,1396,1388,1376,1370,1365,1361,1356,1348,1266],
 [-418,-412,1405]
]){
 altitudes.set(hauteurs,(z+2280)/2*1961+(x+2060)/2)
}
// Chemin du Couchant. Le talus s'élève de plus d'un mètre au-delà de
// s=-4,5. Tenir son pied hors du trottoir lors de l'interpolation à 2 m.
// Axe swissALTI3D en mètres au-dessus de 372, t de -10 à +20 par pas de 2.
{
 const h=[45.41,45.22,45.15,45.10,45.06,45.02,44.99,44.95,44.91,44.90,44.89,44.87,44.84,44.80,44.77,44.75];
 const u=cos(-.8454),v=sin(-.8454);
 for(let x=-1326;x<=-1280;x+=2)for(let z=-622;z<=-576;z+=2){
  const t=(x+1305.94)*u+(z+594.98)*v,s=(z+594.98)*u-(x+1305.94)*v;
  const f=clamp(min((t+8)/5,(20-t)/5,(s+8.1)/1.85,(2-s)/2),0,1);
  if(!f)continue;
  const j=clamp(Math.floor(t/2+5),0,14),i=(x+2060)/2+(z+2280)/2*1961;
  const cible=h[j]+(h[j+1]-h[j])*(t/2+5-j)-.034*s;
  altitudes[i]=Math.round(altitudes[i]*(1-f)+100*cible*f)
 }
}
// Cart, sous le talus des voies. L'axe et le dévers viennent des coupes
// swissALTI3D tous les deux mètres. Les rails restent à leur altitude.
{
 const h=[5.82,5.66,5.51,5.38,5.25,5.13,5.06,4.97,4.91,4.83,4.77,4.71,4.71,4.70,4.71,4.74,4.78];
 const u=cos(-.5845),v=sin(-.5845);
 for(let x=2;x<=48;x+=2)for(let z=-760;z<=-716;z+=2){
  const t=(x-23.85)*u+(z+738.52)*v,s=(z+738.52)*u-(x-23.85)*v;
  const f=clamp(min((18-abs(t))/4,(s+5.1)/1.8,(6.8-s)/1.86),0,1);
  if(!f)continue;
  const i=(x+2060)/2+(z+2280)/2*1961,j=clamp(Math.floor(8+t/2),0,15);
  const y=h[j]+(h[j+1]-h[j])*(8+t/2-j)-min(.13,abs(s-1)*.026);
  altitudes[i]=Math.round(altitudes[i]*(1-f)+100*y*f)
 }
}
// Jean-Jacques-Cart. Le MNT lissé mélangeait les soutènements et la rue.
// Profil d'axe swissALTI3D tous les 2 m de t=-12 à +12 m, LN02 moins 372 m.
// Raccord aux talus au-delà des trottoirs, sans corriger le tablier ferroviaire.
{
 const h=[17.49,17.31,17.1,16.9,16.69,16.47,16.27,16.09,15.89,15.68,15.49,15.27,15.07];
 const u=cos(.4034),v=sin(.4034);
 for(let x=-222;x<=-182;x+=2)for(let z=-724;z<=-690;z+=2){
  const t=(x+199.93)*u+(z+706.72)*v,s=(z+706.72)*u-(x+199.93)*v;
  const end=s<0?8.1:12;
  const f=clamp(min((end-t)/3.4,(t+17)/4,(8.44-abs(s))/1.38),0,1);
  if(f<=0)continue;
  const i=(x+2060)/2+(z+2280)/2*1961,j=clamp(Math.floor(6+t/2),0,11);
  const y=h[j]+(h[j+1]-h[j])*(6+t/2-j)-min(.032,.011*abs(s));
  altitudes[i]=Math.round(altitudes[i]*(1-f)+100*y*f)
 }
}
// Le tronc situé sur le talus ne doit pas apparaître au milieu du trottoir.
for(let tree of city.trees)if(hypot(tree[0]+205,tree[1]+713.7)<.09){
 tree[0]+=.64;tree[1]-=1.53
}
// Rue Centrale follows the surveyed pedestrian tunnel under Rue des Charpentiers.
// s increases towards the lake, n towards the south-west wall.
const centralLocal=(x,z)=>[(x-10)*.848+(z+391.3)*.53,-(x-10)*.53+(z+391.3)*.848];
const centralPoint=(s,n,y)=>[10+.848*s-.53*n,y,-391.3+.53*s+.848*n];
const centralFloor=s=>.64+max(0,-s-10)*.123+max(0,s-29)*.133;
function centralCut(x,z,margin=0){
 const [s,n]=centralLocal(x,z);return s> -44&&s<53&&abs(n-.4)<4.4+margin
}
for(let x=-36;x<70;x+=2)for(let z=-430;z<-348;z+=2){
 let [s,n]=centralLocal(x,z),k=(z+2280)/2*1961+(x+2060)/2;
 let weight=clamp((8.9-abs(n-.4))/2.55,0,1)*clamp(min((s+46)/6,(55-s)/6),0,1);
 altitudes[k]=Math.round(altitudes[k]*(1-weight)+centralFloor(s)*100*weight)
}
// Le relevé du terrain remonte contre les murs : le seuil d'un commerce se raccorde au niveau du trottoir, 4,5 m devant.
for(const [x0,z0,nx,nz,w] of mesures.commerces?.d||[]){
 const lu=(x,z)=>{const u=(x+2060)*.5,v=(z+2280)*.5,i=Math.floor(u),j=Math.floor(v),k=i+j*1961,a=u-i,b=v-j;return (h0[k]*(1-a)+h0[k+1]*a)*(1-b)+(h0[k+1961]*(1-a)+h0[k+1962]*a)*b},h0=altitudes,neuf=[];
 for(let i=Math.floor((x0+2060)/2)-6;i<(x0+2060)/2+7;i++)for(let j=Math.floor((z0+2280)/2)-6;j<(z0+2280)/2+7;j++){
  const dx=i*2-2060-x0,dz=j*2-2280-z0,d=dx*nx+dz*nz,t=abs(dx*nz-dz*nx)-w/2;if(d< -2.9||d>4.4||t>3.4)continue;
  const k=i+j*1961,cible=lu(i*2-2060+nx*(4.5-d),j*2-2280+nz*(4.5-d))+3*(4.5-max(0,d)),trop=altitudes[k]-cible;
  if(trop>12&&trop<(d<.4&&t<1.6?700:200))neuf.push([k,Math.round(altitudes[k]-trop*clamp((3.4-t)/2,0,1))])
 }
 for(const [k,v] of neuf)altitudes[k]=v
}
city.trees=city.trees.filter(([x,z])=>!centralCut(x,z,2.8));
roads.lights=roads.lights.filter(([x,z])=>!centralCut(x,z,1));
function groundY(x,z){
 if(x<-2060||x>=1860||z< -2280||z>=1220)return .08;
 let u=(x+2060)*.5,v=(z+2280)*.5,i=Math.floor(u),j=Math.floor(v),k=i+j*1961;
 let a=u-i,b=v-j,h=altitudes;
 return .01*(a+b<=1?h[k]*(1-a-b)+h[k+1]*a+h[k+1961]*b:h[k+1962]*(a+b-1)+h[k+1961]*(1-a)+h[k+1]*(1-b))
}
// Underpasses in Tolochenaz. Axes taken from the road, deck limits from the two OSM carriageways.
const westCuts=[[-1288,410.35,.74,.6726,20.63,-.017,3.23],[-1799.5,765.25,.518,.8554,26.16,.012,4.27]].map(([x,z,u,v,h,slope,w])=>({
 x,z,u,v,w,local:(a,b)=>[(a-x)*u+(b-z)*v,(b-z)*u-(a-x)*v],pt:(t,s,up=0)=>[x+u*t-v*s,h+t*slope+up,z+v*t+u*s]
}));
for(let q of westCuts){
 for(let x=Math.floor(q.x/2)*2-42;x<q.x+42;x+=2)for(let z=Math.floor(q.z/2)*2-42;z<q.z+42;z+=2){
  const [t,s]=q.local(x,z),i=(x+2060)/2+1961*(z+2280)/2;
  const a=clamp((q.w+4.4-abs(s))/2.32,0,1)*clamp((32-abs(t))/8,0,1);
  altitudes[i]=Math.round(altitudes[i]*(1-a)+100*q.pt(t,s)[1]*a)
 }
}
function westLane(x,z){return westCuts.some(q=>{let [t,s]=q.local(x,z);return abs(t)<23&&abs(s)<q.w+.44})}
city.trees=city.trees.filter(([x,z])=>!westLane(x,z));
roads.lights=roads.lights.filter(([x,z])=>!westLane(x,z));
// Petite Caroline. Les anciens mâts étaient en pleine voie. Reprendre les
// pieds des ombres de SWISSIMAGE sur la berme, hors des cheminements.
for(const lamp of roads.lights){
 const ts=hypot(lamp[0]+1048.41,lamp[1]-701.76)<.08?[3.49,9.76]:
          hypot(lamp[0]+1046.04,lamp[1]-682.01)<.08?[12.52,-15.46]:null;
 if(!ts)continue;
 lamp[0]=-1047.18+ts[0]*cos(-1.1322)-ts[1]*sin(-1.1322);
 lamp[1]=692.4+ts[0]*sin(-1.1322)+ts[1]*cos(-1.1322)
}
// Marcelin, light at the western kerb. Clear the lowered crossing as well as its approach.
for(const lamp of roads.lights)if(hypot(lamp[0]+636.19,lamp[1]+1223.85)<.05){
 lamp[0]-=.54;lamp[1]-=2.52
}
// Noyers. Le poteau photographié est dans l'herbe après le passage, pas
// sur la bande de marche. Déplacer ensemble le modèle et sa collision.
for(const lamp of roads.lights)if(hypot(lamp[0]+1496.28,lamp[1]-747.39)<.06){
 lamp[0]=-1493.76+3.48*cos(1.0797)-5.24*sin(1.0797);
 lamp[1]=743.56+3.48*sin(1.0797)+5.24*cos(1.0797)
}
// Déport à côté du muret d’angle, hors des dix bandes de La Tour.
for(const lamp of roads.lights)if(hypot(lamp[0]+373.83,lamp[1]+782.5)<.05){
 lamp[0]=-370.27;lamp[1]=-786.24
}
// Lamp outside the bus bay, shared by the mesh and its collision grid.
for(const lamp of roads.lights)if(hypot(lamp[0]+159.74,lamp[1]+390.05)<.05){
 lamp[0]+=2.46;lamp[1]-=2.08
}
// Les mâts des passages 178, 37, 105 et 176 mordaient sur le marquage.
// Le rendu et le test de collision partagent les coordonnées de la rive.
for(const [px,pz,x,z,a,t,s] of [
 [1155.94,-1643.79,1157.05,-1644.37,-.6841,-2.08,-4.38],
 [-132.31,-106.26,-134.92,-104.42,1.2689,-.85,-4.25],
 [884.18,-1168.83,883.29,-1169.97,1.2555,3.22,-4.14],
 [-948.13,-526.19,-946.65,-529.79,-.4774,-2.86,4.03]
]){
 const lamp=roads.lights.find(l=>hypot(l[0]-px,l[1]-pz)<.08);
 if(lamp){lamp[0]=x+t*cos(a)-s*sin(a);lamp[1]=z+t*sin(a)+s*cos(a)}
}
// Dégager le débouché élargi de la Gracieuse, collision et luminaire ensemble.
for(const lamp of roads.lights)if(hypot(lamp[0]-1303.61,lamp[1]+1205.5)<.05){
 lamp[0]=1306.94;lamp[1]=-1206.01
}
for(const lamp of roads.lights)if(hypot(lamp[0]-1296.23,lamp[1]+1189.13)<.05){
 lamp[0]=1290.46;lamp[1]=-1198.64
}
// La vue de 2024 et la photo de 2026 situent le mât sur le bord du trottoir.
// La position importée tombait au milieu de la voie, avant le refuge.
for(const lamp of roads.lights)if(hypot(lamp[0]+187.98,lamp[1]+414.46)<.05){
 lamp[0]=-181.61;lamp[1]=-419.17
}
// Longeraie. Le petit mât est sur la pointe de l'îlot de la piste
// cyclable au sud du cercle peint et dégage le virage et la chaussée.
for(const lamp of roads.lights)if(hypot(lamp[0]+1021.57,lamp[1]-6.06)<.05){
 lamp[0]=-1025.65;lamp[1]=11.19
}
// Riond-Bosson 212, le pied du mât et son ombre sont sur le terre-plein
// au nord du nez. Le point importé interrompait la file montante.
for(const lamp of roads.lights)if(hypot(lamp[0]+835.53,lamp[1]-214.64)<.05){
 lamp[0]=-839.27;lamp[1]=214.36
}
// Place Dufour. Le mât commun des luminaires se trouve à l'intérieur
// du triangle au nord, hors du palier blanc qui relie les deux traversées.
for(const lamp of roads.lights)if(hypot(lamp[0]+40.33,lamp[1]+112.13)<.05){
 lamp[0]=-30.84;lamp[1]=-121.54
}
// Recaler le chemin sur la percée du mur, mesurée depuis la traversée de Warnery.
// Le dernier tronçon OSM d'origine aboutissait à plus de quatre mètres du passage.
for(const [kind,width,p] of city.ways)if(kind==='path'&&hypot(p.at(-2)+621.1,p.at(-1)+513.8)<.2){
 const point=(t,s)=>[-625.14+t*cos(.4633)-s*sin(.4633),-515.85+t*sin(.4633)+s*cos(.4633)];
 p.splice(-4,4,...point(-1.16,14.3),...point(.3,10.55),...point(.41,7.37),...point(0,3.35))
}
// The two approach branches flanking the Lully refuge each carry one lane.
for(let way of city.ways)if(way[0]==='secondary'&&way[2].includes(-1555.3)&&way[2].length===4){
 if(way[2].includes(-1582.5))way[1]=4.1;
 if(way[2].includes(-1586.6))way[1]=5.38
}
for(let [x,z,h] of [[-1581,12,10],[-1576,11.2,8],[-1574,10.6,10],[-1566,12.1,8],[-1559,12.3,10],[-1564,-14.2,9]])city.trees.push([x,z,h]);
// Tree-lined approaches visible along Route de la Gare. Exact trunks are approximate.
for(let t of [-47,-40,-35,-30,-25,-19,18,25,30])for(let s of [-1,1]){
 let [x,,z]=westCuts[1].pt(t,s*(8.5+1.51*sin(t)));
 city.trees.push([x,z,8.6+2.17*cos(t*s*.83)])
}
// Keep the lip of the railway cutting behind the walls.
for(let x=-296;x<=-218;x+=2)for(let z=-516;z<=-442;z+=2){
 const t=(x+258)*.788+(z+479)*.616,s=-(x+258)*.616+(z+479)*.788;
 if(t< -27||t>26||s< -11.48||s>16.45)continue;
 const i=(x+2060)/2+(z+2280)/2*1961;
 const base=3.42+max(0,-t-4)*.037+max(0,t-10)*.015;
 altitudes[i]=min(altitudes[i],Math.round((base+.12)*100))
}
const moulinArea=(x,z)=>(x< -400&&x> -1050&&z< -528&&z> -1015)||(x< -1291&&x> -1310&&z>375&&z<400);
moulin.stairs.push({id:762538147,p:[[-1296.15,379.35],[-1302.46,393.38]],y:[26.83,20.98],rise:-5.85,width:1.48,length:15.38,wood:true});
// Deck ends and surveyed surface levels. The CFF deck spans the cut beneath the station.
const decks=[
 ['rail',-267.6,-469.5,-243.6,-495.3,49,381.62,381.65],
 ['central',20.84,-400.45,5.64,-376.09,24.6,376.42,376.29],
 ['gallery',34.54,-388.55,21.39,-367.50,18.45,376.32,376.15],
 ['a1',-328.4,-460,-251.4,-539.2,11.85,385.3,386.2],
 ['a1',-337.1,-468.6,-260.1,-547.4,11.85,385.4,386.2],
 ['a1',-92,-717,-140,-669,12,388.2,387.6],['a1',-123,-670,-75,-717,12,387.6,388.1],
 ['a1',183,-916,163,-905,12,387.9,388.1],['a1',171,-895,190,-906,12,387.7,387.5],
 ['rail',325,-918,366,-941,10,382,381.9],['a1',386,-1011,336,-988,12,384.5,385.4],
 ['a1',331,-973,387,-998,12,385.5,384.7],['road',-204,-284,-194,-289,7,377,377.1],
 ['road',-836,65,-901,45,10,389.6,393.9],['rail',-775,55,-741,49,5,390.7,389.5],
 ['rail',-892,32,-816,53,6,395,391.9],['rail',-678,57,-689,79,9,385.3,385.5],
 ['rail',-1020,691,-1014,686,7,387.6,387.5],['road',1155,-1511,1242,-1380,10,386.9,383.1],
 ['a1',-1316.77,438.33,-1269.74,402.60,12.35,398.61,397.81],
 ['a1',-1277.37,392.80,-1323.93,428.37,12.35,397.69,398.49],
 ['a1',-1812.53,780.69,-1776.53,757.62,12.22,403.51,403.25],
 ['a1',-1783.83,747.95,-1819.59,770.40,12.22,403.11,403.42]
].map(([kind,x,z,u,v,w,y,b],index)=>{
 const len=hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
 return {kind,x,z,u,v,w,y:y-372,b:b-372,index,len,dx,dz,thick:kind==='central'||kind==='gallery'?.43:kind==='rail'?.85:1.22,
  local(X,Z){return [(X-x)*dx+(Z-z)*dz,(Z-z)*dx-(X-x)*dz]},
  point(t,o,h=0){return [x+t*dx-o*dz,y-372+(b-y)*t/len+h,z+t*dz+o*dx]}}
});
function level(x,z,near=groundY(x,z)){
 const tablier=pontonY(x,z);if(tablier!==null&&groundY(x,z)<tablier)return tablier;
 if(snackZone(x,z)){
  const [t,d]=snackLocal(x,z);
  if(abs(t)<1.7&&d>-.97&&d<=-.2)return max(groundY(x,z),d<-.57?5.16:5.24);
  if(snackInside(x,z))return 5.32
 }
 if(x< -204&&x> -224&&z> -386&&z< -364){let h=riviereLevel(x,z);if(h!==null)return h}
 if(x< -1215&&x> -1256&&z>460&&z<483){let h=molliauLevel(x,z,near);if(h!==null)return h}
 if(moulinArea(x,z)){let walk=moulinSurface(x,z);if(walk!==null)return walk}
 if((x>368&&x<375&&z> -738&&z< -730)||(x> -212&&x< -170&&z> -440&&z< -400)||(x> -1260&&x< -1240&&z>425&&z<449)){
  let up=traverseesY(x,z);if(up!==null)return up
 }
 let sy=stationLevel(x,z,near)??ilotLevel(x,z);if(sy!==null)return sy;
 let y=groundY(x,z);
 for(let d of decks){
  if(abs(x-d.x)>d.len+35||abs(z-d.z)>d.len+35)continue;
  let [t,s]=d.local(x,z);if(t<0||t>d.len||abs(s)>d.w/2)continue;
  let deck=d.y+(d.b-d.y)*t/d.len;
  if(near>deck-1.85||y>deck-1.4)return max(y,deck)
 }
 if(x>243&&x<264&&z> -229&&z< -210){
  const t=((x-251.6)*6.52-(z+220.94)*4.52)/7.9336,d=((x-251.6)*4.52+(z+220.94)*6.52)/7.9336;
  const f=clamp(min(8.25-abs(t),d-.38,5.35-d)/.28,0,1);
  if(f>0)return y+.048*f*f*(3-2*f)
 }
 // Giratoire Warnery. La bordure basse de l'anneau franchissable
 // fait partie du sol. Le massif de plantations garde sa propre collision.
 if(abs(x+399.94)<7.5&&abs(z+439.32)<7.5){
  const r=hypot(x+399.94,z+439.32);
  if(r<=7.5)return y+(r<4.5?.174:r<=7.36?.063:.058+.005*(7.5-r)/.14)
 }
 // La Tour. Même profil bas que la couronne de granit sur le relief.
 if(abs(x+325.45)<6.5&&abs(z+741.74)<6.5){
  const r=hypot(x+325.45,z+741.74);
  if(r<6.4)return y+(r<3.05?.075:r<6.28?.055:.068)
 }
 const walking=walkSurface(x,z);
 return walking!==null&&abs(walking-y)<.28?walking:y
}
function roofAbove(x,z,y){
 {const h=stationRoof(x,z,y)||ilotRoof(x,z,y)||hallesRoof(x,z,y);if(h)return h}
 if(snackZone(x,z)&&snackInside(x,z))return 8.39;
 let top=arcadeRoofAbove(x,z);
 if(x< -1215&&x> -1256&&z>460&&z<483)top=min(top,molliauRoof(x,z,y));
 for(let d of decks){
  let [t,s]=d.local(x,z);if(t<0||t>d.len||abs(s)>d.w/2)continue;
  let elev=d.y+(d.b-d.y)*t/d.len-d.thick;
  if(elev>y+.9)top=min(top,elev)
 }
 return top
}
// Remove the upper motorway and railway centre-lines from the ground-level paint.
// Clip individual source segments against the surveyed deck footprints, preserving both approaches.
const deckRailways=decks.filter(d=>d.kind==='rail'&&d.y-groundY((d.x+d.u)/2,(d.z+d.v)/2)>1.55);
function wayDeckCuts(kind,x0,z0,x1,z1){
 const candidates=kind==='motorway'?decks.filter(d=>d.kind==='a1'):kind==='rail'?deckRailways:[];
 if(!candidates.length)return [];
 let cuts=[];
 for(let d of candidates){
  // Long segments can span a whole deck with both endpoints outside.
  if(max(x0,x1)<min(d.x,d.u)-d.w||min(x0,x1)>max(d.x,d.u)+d.w||
     max(z0,z1)<min(d.z,d.v)-d.w||min(z0,z1)>max(d.z,d.v)+d.w)continue;
  const [t0,o0]=d.local(x0,z0),[t1,o1]=d.local(x1,z1),dt=t1-t0,doff=o1-o0;
  let lo=0,hi=1,half=d.w*.5+(kind==='rail'?1.3:1.65),a=-.2,b=d.len+.2;
  for(let [v,dv,minV,maxV] of [[t0,dt,a,b],[o0,doff,-half,half]]){
   if(abs(dv)<1e-9){if(v<minV||v>maxV){lo=1;hi=0;break}}
   else{let first=(minV-v)/dv,last=(maxV-v)/dv;if(first>last)[first,last]=[last,first];lo=max(lo,first);hi=min(hi,last)}
  }
  if(hi-lo>1e-5&&hi>0&&lo<1)cuts.push([max(0,lo),min(1,hi)])
 }
 cuts.sort((a,b)=>a[0]-b[0]);let merged=[];
 for(let r of cuts){let tail=merged.at(-1);if(tail&&r[0]<=tail[1]+1e-5)tail[1]=max(tail[1],r[1]);else merged.push(r.slice())}
 return merged
}
function clippedWay(kind,width,p){
 if(kind!=='motorway'&&kind!=='rail')return [[kind,width,p]];
 let result=[],run=[],removed=false;
 const push=(a,b)=>{
  if(b-a<1e-5)return;
  const dx=p[j+2]-p[j],dz=p[j+3]-p[j+1],ax=p[j]+dx*a,az=p[j+1]+dz*a,bx=p[j]+dx*b,bz=p[j+1]+dz*b;
  if(!run.length)run.push(ax,az);
  else if(hypot(run.at(-2)-ax,run.at(-1)-az)>.025){if(run.length>=4)result.push([kind,width,run]);run=[ax,az]}
  run.push(bx,bz)
 };
 const flush=()=>{if(run.length>=4)result.push([kind,width,run]);run=[]};
 for(var j=0;j<p.length-2;j+=2){
  const cuts=wayDeckCuts(kind,p[j],p[j+1],p[j+2],p[j+3]);
  if(!cuts.length){push(0,1);continue}
  removed=true;let at=0;
  for(let [a,b] of cuts){push(at,a);flush();at=max(at,b)}
  push(at,1);if(at>=1-1e-5)flush()
 }
 flush();return removed?result:[[kind,width,p]]
}
const wayRank={track:0,path:1,service:2,busway:3,minor:4,tertiary:5,secondary:6,primary:7,motorway:8,rail:9};
// Paint local streets first and the dominant continuous carriageway last at every junction.
const wayMap=new Map();
for(let way of city.ways.flatMap(([k,w,p])=>clippedWay(k,w,p))){
 const [k,w,p]=way,forward=p.map(v=>Math.round(v*20)).join(','),reverse=[];
 for(let i=p.length-2;i>=0;i-=2)reverse.push(Math.round(p[i]*20),Math.round(p[i+1]*20));
 const reverseKey=reverse.join(','),key=forward<reverseKey?forward:reverseKey,old=wayMap.get(key);
 if(!old||(wayRank[k]??4)>(wayRank[old[0]]??4)||((wayRank[k]??4)===(wayRank[old[0]]??4)&&w>old[1]))wayMap.set(key,way)
}
const ways=[...wayMap.values()].sort((a,b)=>(wayRank[a[0]]??4)-(wayRank[b[0]]??4)||a[1]-b[1]);
for(const a of ways)a.bounds=bounds(a[2]);
const inCut=(x,z)=>abs(.788*(x+258)+.616*(z+479))<26&&abs(-.616*(x+258)+.788*(z+479)-3)<13;
function ground(x,z,w,h,d,overview=false){
 let out=canvas(Math.round(w*d),Math.round(h*d)),c=out.getContext('2d'),detail=d>2;
 c.scale(d,d);c.translate(-x,-z);c.fillStyle='#838f67';c.fillRect(x,z,w,h);
 c.lineJoin=c.lineCap='round';
 function local({bounds:[l,t,r,b]}){return l<x+w+15&&r>x-15&&t<z+h+15&&b>z-15}
 function line(p,col,size){c.beginPath();trace(c,p,false);c.strokeStyle=col;c.lineWidth=size;c.stroke()}
 c.globalAlpha=overview?.36:.81;c.drawImage(ortho,-2060,-2280,3922,3502);c.globalAlpha=1;
 let tones={pool:'#47a4ba',pitch:'#64875c',railway:'#918981',grass:'#758554',wood:'#4c6041',farmland:'#a7a171',lake:'#28617a',paving:'#b0a89c',residential:'#abaca1'};
 for(let [k,...rings] of city.zones.filter(local)){
  if(!tones[k])continue;
  c.beginPath();for(let p of rings)trace(c,p);
  c.fillStyle=tones[k];c.globalAlpha=k==='lake'?1:k==='grass'?.53:.31;c.fill('evenodd');c.globalAlpha=1;
  if(k==='pitch'&&overview){c.lineWidth=.18;c.strokeStyle='#f8f8e5';c.stroke()}
 }
 peindreSols(c,x,z,w,h,detail,overview);
 peindreTerrains(c,x,z,w,h,detail,overview);
 peindreEaux(c,x,z,w,h,detail,overview);
 peindreBallast(c,x,z,w,h,detail,overview);
 const streets=ways.filter(local);
 // Pedestrian plaza paving is a base layer; mapped carriageways stay continuous above it.
 if(!overview&&x<-125&&x+w>-240&&z<-396&&z+h>-505){
  c.save();c.translate(-207.7966,-463.5261);c.rotate(-pi/4);
  c.fillStyle='#afa99c';c.fillRect(-1,0,55,32);
  if(detail){
   for(let i=0;i<62;i++){
    c.fillStyle='#6b686232';c.fillRect(-1,.52*i,55,.032);
    for(let j=0;j<55;j++)c.fillRect(j-1+(i%2)*.5,.52*i,.029,.52)
   }
  }
  c.restore()
 }
 if(detail&&x<320&&x+w>-182&&z<-80&&z+h>-512)pedestrianSurface(c,x,z,w,h,detail,overview);
 if(detail)sidewalkPaint(c,x,z,w,h,detail);
 let roadMask=null,maskContext=null;
 if(detail&&!overview){
  roadMask=canvas(Math.round(w*d),Math.round(h*d));maskContext=roadMask.getContext('2d');
  maskContext.scale(d,d);maskContext.translate(-x,-z);maskContext.lineCap=maskContext.lineJoin='round';maskContext.strokeStyle='#fff';
 }
 let approaches=!overview;
 for(let [k,s,p] of streets){
  if(approaches&&wayRank[k]>=2){
   paintedApproaches(c,x,z,w,h);
   if(maskContext)paintedApproaches(maskContext,x,z,w,h,true);
   approaches=false
  }
  if(['river','stream','ditch'].includes(k)){line(p,'#74785f',s);line(p,'#55655a',s*.55);continue}
  if(k==='rail'&&!overview)continue; // ballast et traverses : voies.js
  if(k==='pier'){line(p,'#baa891',2.4);continue}
  if(!overview&&chausseeMesuree.has(k))continue; // surface exacte posée plus bas
  // Une allée noyée dans une cour revêtue n'a pas de bord visible : la cour garde sa teinte.
  const goudron=k==='service'&&p.matiere!==0||(k==='path'||k==='track')&&p.matiere===1,bouts=goudron&&!overview?visibles(p,s):[p];if(!bouts.length)continue;
  // Un chemin goudronné n'a pas la teinte du gravier, et inversement.
  for(const q of bouts)paveRoad(c,goudron?'service':k==='service'?'track':k,s,q,detail,overview)
  if(maskContext&&['motorway','primary','secondary','tertiary','minor','busway','service'].includes(k)){
   maskContext.beginPath();trace(maskContext,p,false);maskContext.lineWidth=s;maskContext.stroke()
  }
 }
 if(!overview)peindreChaussees(maskContext?[c,maskContext]:[c],x,z,w,h,detail);
 // Les raccords pavés et le débouché de la rue des Charpentiers sont
 // minéraux jusqu'à la bordure, y compris entre les deux axes importés.
 if(!overview&&x<-8&&x+w>-52&&z<-207&&z+h>-255){
  for(const ctx of maskContext?[c,maskContext]:[c]){
   ctx.save();ctx.translate(-33.39,-233.88);ctx.rotate(.5937);
   ctx.fillStyle=ctx===c?'#626361':'#fff';ctx.beginPath();
   for(const [a,b] of [[-10.2,-6.02],[-6.93,-5.92],[-3.31,-2.26],[2.96,-1.63],
       [4.02,-.91],[17.2,-1.08],[18.5,.54],[3.6,1.11],[-4.06,2.34],[-9.72,3.77]])ctx.lineTo(a,b);
   ctx.closePath();ctx.fill();ctx.restore()
  }
 }
 if(!overview)solRives(c,maskContext,x,z,w,h);
 // Même contour que celui découpé dans les trottoirs, avant le grain et les marquages.
 if(!overview)for(const p of trottoirs.aprons||[]){
  if(p[0]<x-35||p[0]>x+w+35||p[1]<z-35||p[1]>z+h+35)continue;
  for(const ctx of maskContext?[c,maskContext]:[c]){
   ctx.beginPath();trace(ctx,p);ctx.fillStyle=ctx===c?'#626361':'#fff';ctx.fill()
  }
 }
 // One shared asphalt grain pass avoids repeated ways darkening each other at overlaps.
 if(maskContext){
  let grainLayer=canvas(roadMask.width,roadMask.height),gc=grainLayer.getContext('2d');
  gc.scale(d,d);gc.translate(-x,-z);let pat=gc.createPattern(asphalt,'repeat');
  if(pat){pat.setTransform(new DOMMatrix().scale(.02,.02));gc.fillStyle=pat;gc.fillRect(x,z,w,h)}
  gc.setTransform(1,0,0,1,0,0);gc.globalCompositeOperation='destination-in';gc.drawImage(roadMask,0,0);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.globalAlpha=.19;c.drawImage(grainLayer,0,0);c.restore()
 }
 if(detail&&!overview){hallesPaving(c,x,z,w,h);ilotPaving(c,x,z,w,h);stationPaving(c,x,z,w,h)} // marques du parvis par-dessus les chemins
 if(!overview){peindreMarques(c,x,z,w,h);streetMarkings(c,x,z,w,h,detail);marquesRives(c,x,z,w,h)}
 for(let [bh,p] of city.houses.filter(local)){
  c.fillStyle=overview?'#575652':'#26242849';c.beginPath();trace(c,p);c.fill();
  if(!overview){c.strokeStyle='#14172242';c.lineWidth=1.35;c.stroke()}
 }
 return out
}
const paper=ground(-2060,-2280,3920,3500,.41,true);
const grain=new T.Texture(asphalt);
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true;grain.anisotropy=4;
function terrainTile(x,z,size,res,offset){
 let tex=new T.CanvasTexture(ground(x,z,size,size,res));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 let meshSteps=size/2;
 let g=new T.PlaneGeometry(size,size,meshSteps,meshSteps);g.rotateX(-pi/2);
 let pos=g.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,groundY(x+size/2+pos.getX(i),z+size/2+pos.getZ(i))+offset);
 g.computeVertexNormals();
 let mat=new T.MeshLambertMaterial({map:tex});mat.defines={SANS_TROU:''}; // jamais effacé par la caméra (vue.js)
 mat.onBeforeCompile=s=>{
  s.uniforms.grit={value:grain};s.vertexShader='varying vec2 worldUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n worldUV=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader='varying vec2 worldUV;uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 gr=texture2D(grit,worldUV*.217).rgb;
    float shade=texture2D(grit,worldUV*.032).g;
    float concrete=smoothstep(.24,.39,diffuseColor.r)*(1.-smoothstep(.08,.2,abs(diffuseColor.r-diffuseColor.b)));
    vec2 grid=abs(fract(worldUV*vec2(.71,1.42))-.5);
    float seam=smoothstep(.465,.497,max(grid.x,grid.y));
    diffuseColor.rgb*=1.-seam*concrete*.165*(1.-smoothstep(.012,.085,fwidth(worldUV.x)));
    diffuseColor.rgb *= clamp(.47+1.22*gr+.48*shade,vec3(.61),vec3(1.68));`)
 };
 let mesh=new T.Mesh(g,mat);mesh.position.set(x+size/2,0,z+size/2);mesh.receiveShadow=true;
 scene.add(mesh);return mesh
}
const terrainCache=new Map();
function terrainView(x,z){
 let keep=new Set();
 for(let [size,res,r,y] of [[192,2,eco?1:2,0],[48,eco?10:20,1,.015]]){
  let i=Math.floor(x/size),j=Math.floor(z/size);
  for(let a=i-r;a<=i+r;a++)for(let b=j-r;b<=j+r;b++){
   let key=[size,res,a,b].join('/');keep.add(key);
   if(!terrainCache.has(key))terrainCache.set(key,terrainTile(a*size,b*size,size,res,y))
  }
 }
 for(let [key,m] of terrainCache)if(!keep.has(key)){
  scene.remove(m);m.geometry.dispose();m.material.map.dispose();m.material.dispose();terrainCache.delete(key)
 }
}
