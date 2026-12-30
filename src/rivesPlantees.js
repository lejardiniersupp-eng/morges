// Raccords minéraux à l'intérieur des emprises photographiées. Le masque
// commun applique un seul grain d'enrobé, y compris au raccord de deux rues.
function solRives(c,mask,x,z,w,h){
 function zone(cx,cz,a,points,tone='#626361'){
  if(cx<x-32||cx>x+w+32||cz<z-32||cz>z+h+32)return;
  for(const ctx of mask?[c,mask]:[c]){
   ctx.save();ctx.translate(cx,cz);ctx.rotate(a);
   ctx.fillStyle=ctx===c?tone:'#fff';ctx.beginPath();
   for(const [t,s] of points)ctx.lineTo(t,s);
   ctx.closePath();ctx.fill();ctx.restore()
  }
 }
 // Refermer les raccords où la pelouse du fond passait entre les axes.
 // Les polygones sont ceux du carrefour, jamais un surfaçage circulaire.
 zone(-1025.58,7.23,-.012,[[-10,3],[-3,-4],[3,-7],[9,-11],[11,-8],[6,-2],[8,3],[5,6],[1,1],[-3,6],[-6,9]]);
 zone(-536.7,42.83,-.012,[[-14,-3],[4,-2],[13,-1],[12,4],[7,2],[-2,1.8],[-7,1.7],[-15,2]]);
 zone(-541.38,50.34,-.012,[[-12,-6],[-5,-5],[3,-2],[6,2],[4,5],[-3,1],[-12,-2]]);
 zone(-537.74,84.38,-.012,[[-11,5],[-6,-1],[3,-7],[9,-10],[12,-7],[5,-3],[-3,3],[-6,9]],'#686765');
 zone(-544.64,78.3,-.012,[[-8,3],[0,-7],[5,-14],[9,-11],[7,-7],[3,0],[-4,6]]);
 zone(-821.48,206.36,-.012,[[-10,-.6],[-7,-3.5],[-.6,-3.8],[3,-.8],[15,7],[12,11],[5,6],[.5,4],[-2,10],[-8,9],[-8,4]]);
 zone(-858.97,351.95,-.012,[[-4,-2],[11,2],[10,7],[-5,5]]);
 // Cour sous l'auvent du Molliau, jusqu'au bord du grand hall.
 zone(-1143,659.13,-.5021,[[-6.32,-11.5],[12,-11.5],[12,5.5],[-6.32,5.5]]);
 // Place Dufour. Les deux voies de desserte et le tapis entre les îlots
 // prolongent l'asphalte existant. L'arbre de la promenade est à l'écart.
 zone(-38.22,-112.01,-.012,[[-13,-2],[-5,-8],[-6,-15],[-2,-22],[9,-22],[15,-13],[17,-4],[25,5],[21,12],[6,7],[-13,7]]);
 // Saint-Louis. Fermer les lacunes sous le sommet du triangle et la
 // ligne d'arrêt. Les trottoirs découpés restent au-dessus du tapis.
 zone(104.87,-502.04,-.012,[[-10.5,-6.3],[-5.5,-3.4],[3.1,1],[3.9,5.1],[-2,7.7],[-6.9,8.8],[-10.7,7.5],[-9.6,4.2],[-9.9,.7]]);
 // Paderewski. Au-delà des deux nez bas, la séparation demeure minérale
 // entre les lignes des deux chaussées. Aucun obstacle dans le cheminement.
 zone(-281.26,-60.96,-.3006,[[-17,-1.18],[-4,-1.4],[3,-1.4],[18,-1.08],[18,1.22],[3,1.46],[-5,1.37],[-17,1.35]],'#666665');
 // Le talus reste du côté extérieur de la courbe de Warnery. Ne pas
 // peindre la seconde rive jusqu'au pied des arbres. Même grain que le sol.
 zone(-418.41,-450.65,-.012,[[-9,-2.1],[-4,-.1],[-1,2.76],[.25,4.14],[1.8,6.21],[2.55,8.62],[2.75,14.9],[-1.7,13],[-7.3,4.4],[-10,2.6]],'#88975c');
 // Sous la pointe de Monod, le masque aérien de l'îlot débordait des
 // hachures et faisait apparaître du gazon entre deux lignes blanches.
 zone(-405.63,-417.91,-.012,[[-9.2,1.7],[-4.2,1.1],[-2,3.5],[-6.4,6.4],[-11.3,15.2],[-13.5,14.5]]);
 // Tablier du parking du Petit-Bois, raccord du débouché à la voie longeant le lac.
 zone(-145.26,-71.72,-.012,[[-10,-3],[-2,-5],[1,-5],[1,-10],[7,-11],[7,-2],[10,3],[6,4],[-8,6]]);
}
// Détails redessinés d'après les vues de rue. Dimensions de mobilier estimées.
function marquesRives(c,x,z,w,h){
 // Repère de la photo aérienne. Les limites restent solidaires des zébras
 // même lorsqu'une texture de sol est découpée entre plusieurs secteurs.
 function local(i,j,a,draw){
  if(i<x-18||i>x+w+18||j<z-18||j>z+h+18)return;
  c.save();c.translate(i,j);c.rotate(a);c.lineCap='butt';
  c.strokeStyle=c.fillStyle='#edeae0dc';c.lineWidth=.11;draw();c.restore()
 }
 function trait(a,b,u,v){
  c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()
 }
 // Coordonnées locales des fenêtres SWISSIMAGE, nord en haut. Un pixel
 // correspond à dix centimètres dans la projection suisse.
 function plan(i,j,draw){
  local(i,j,-.012,()=>{c.scale(.1,.1);c.translate(-150,-150);c.lineWidth=1.55;draw()})
 }
 function contour(points){
  c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.stroke()
 }
 function velo(px,py,cap){
  c.save();c.translate(px,py);c.rotate(cap);c.strokeStyle='#e4be56';c.lineWidth=1.05;c.lineJoin='round';
  for(const a of [-5,5]){c.beginPath();c.arc(a,0,3.05,0,tau);c.stroke()}
  contour([[-5,0],[-2.02,-4.1],[.34,0]]);
  trait(-2.02,-4.1,3.1,-4.1);trait(.34,0,3.1,-4.1);trait(5,0,2.61,-5.78);
  trait(2.61,-5.78,5.21,-5.78);trait(-3.71,-5.5,-1,-5.5);c.restore()
 }
 // Saint-Louis. Trois cheminements sur le même triangle. Les pavés
 // indicateurs et la ligne d'arrêt ne doivent pas fermer la traversée.
 plan(104.87,-502.04,()=>{
  for(const [i,j,a] of [[160,124,.36],[144,174,.38],[105,181,-.13],[50,188,-.13],[125,213,-.5]]){
   c.save();c.translate(i,j);c.rotate(a);c.fillStyle='#d8d6cc';c.fillRect(-5,-4.6,10,9.2);
   c.fillStyle='#fffef5';for(let n=0;n<6;n++)c.fillRect(-4+n*1.47,-4,.72,8);c.restore()
  }
  c.lineWidth=1.32;trait(73,112,98,167);trait(99,167,130,165);
  trait(158,201,198,183);trait(157,200,162,173);
  c.save();c.translate(83,211);c.rotate(-.12);c.scale(.71,1);
  c.fillStyle='#ecebe1';c.font='bold 16px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('STOP',0,0);c.restore();
 });
 // Les deux pointes peintes suivent le coude au passage Warnery.
 plan(-418.41,-450.65,()=>{
  c.lineWidth=1.28;contour([[74,77],[162,107],[147,126]]);
  trait(107,91,119,105);trait(97,85,104,94);
  contour([[182,153],[200,124],[240,145],[218,179]]);
  trait(0,57,80,76);trait(80,76,97,85);
  c.strokeStyle='#d7b452';trait(27,26,57,35);trait(79,41,122,52);
 });
 // Monod. Ligne de rive et zébrures blanches au sud du refuge.
 plan(-405.63,-417.91,()=>{
  c.lineWidth=1.52;trait(73,179,21,299);trait(73,179,113,193);trait(113,193,22,299);
  c.lineWidth=3.4;trait(69,190,93,205);trait(59,212,77,224);trait(51,232,61,239)
 });
 plan(189.56,-604.33,()=>{
  c.lineWidth=1.52;trait(144,107,161,73);trait(161,73,182,79);trait(182,79,171,116);
  trait(156,97,180,83);trait(108,191,148,209);
 });
 plan(194.33,-573.68,()=>{
  c.lineWidth=1.69;trait(100,96,116,84);trait(100,96,116,119);trait(116,119,132,134);
  trait(141,56,141,105);trait(141,105,152,119);
  trait(175,137,255,178);trait(189,144,196,129);trait(207,153,214,138);trait(226,164,233,149);
  c.strokeStyle='#eac15b';trait(169,150,194,163);trait(184,148,207,161);
  velo(201,169,.5)
 });
 plan(-281.26,-60.96,()=>{
  c.strokeStyle='#e1b849';trait(176,109,197,102);trait(209,98,228,92);trait(242,88,264,80);
  c.strokeStyle='#e5e5df';c.lineWidth=2.35;trait(183,76,250,56);trait(184,76,194,67);trait(184,76,197,78);
  trait(184,148,292,115);trait(112,88,89,50);
  c.lineWidth=1.14;trait(4,187,125,149);trait(4,199,127,162);
  // Les dents longent le débouché en diagonale au nord-ouest.
  c.fillStyle='#e5e5df';
  for(let i=0;i<9;i++){
   const x=18+6.95*i,y=117-2.31*i;
   c.beginPath();c.moveTo(x-2.71,y+.92);c.lineTo(x+2.71,y-.92);c.lineTo(x-1.6,y-5.34);c.fill()
  }
 });
 plan(547.28,-1968.21,()=>{
  c.lineWidth=1.75;contour([[110,109],[118,144],[142,131]]);
  c.lineWidth=3.64;trait(116,134,123,117);trait(118,143,130,122)
 });
 // Débouché de Vufflens. Cédez-le-passage sur la branche ouest.
 plan(-1524.72,-1479.92,()=>{
  c.lineWidth=1.27;trait(81,1,81,27);trait(81,27,87,68);
  c.lineWidth=3.6;trait(38,79,87,68);
  for(let j=0;j<8;j++){
   const x=87+1.28*j+.091*j*j,y=73+7.11*j;
   c.beginPath();c.moveTo(x,y-2.95);c.lineTo(x+1.67,y+2.81);c.lineTo(x-5.4,y+1.45);c.fill()
  }
  c.lineWidth=1.6;trait(103,130,129,170);trait(134,185,158,216);velo(211,258,-.65)
 });
 plan(-397.83,-1862.50,()=>{
  c.lineWidth=1.74;trait(175,110,211,0);trait(208,121,227,0);
  c.lineWidth=3.2;trait(184,80,216,62);trait(192,58,220,40);trait(200,35,224,20);
  c.lineWidth=1.52;trait(162,180,148,240);trait(148,240,178,241);trait(178,241,193,224)
 });
 // Dalles du Moulin sur le terrain lui-même, sans triangles flottants.
 if(mesures.toileMoulin)local(-317.92,-533.72,-.371,()=>{
  c.fillStyle='#7f7465';c.fillRect(-.33,-.15,6.48,4.28);
  for(let i=-1;i<=10;i++)for(let j=0;j<7;j++){
   c.fillStyle=['#a29381','#b2a792','#ab9d8a'][(3*i+i*j+j+24)%3];
   c.fillRect(i*.58,-.12+j*.601,.565,.584)
  }
 });
 // Giratoire de la Longeraie. L'anneau blanc est une pastille de
 // marquage et n'a aucune collision. Sur le terre-plein, voie cyclable.
 plan(-1025.58,7.23,()=>{
  c.lineWidth=2.3;c.beginPath();c.arc(190,156,6,0,tau);c.stroke();
  c.lineWidth=1.38;contour([[58,179],[114,149],[79,207]]);
  c.strokeStyle='#dbb151';trait(7,88,52,99);trait(52,99,83,112);
  trait(146,176,154,168);trait(154,168,176,177);velo(165,184,.58);
 });
 plan(-1020.11,25.35,()=>{
  c.lineWidth=1.6;trait(46,193,78,141);trait(78,141,69,84);
  for(let i=0;i<8;i++){
   const u=63+2.1*i,v=85+i*7.4;
   c.beginPath();c.moveTo(u,v);c.lineTo(u+6,v+.95);c.lineTo(u+1.7,v+5.55);c.fill()
  }
  c.lineWidth=2.2;trait(197,187,258,180);trait(258,180,247,176);trait(258,180,247,186);
  trait(212,185,218,177);trait(218,177,209,175);trait(209,175,214,180);
  c.lineWidth=3.6;for(const t of [225,246,267,288])trait(t,148,t+15,155);
 });
 // Les hachures du chemin de Prellionnaz sont extérieures au passage.
 plan(-867.68,-429.21,()=>{
  c.lineWidth=1.3;trait(153,99,197,167);trait(153,99,164,90);
  c.lineWidth=3.4;for(let i=0;i<4;i++)trait(159+9*i,94+15*i,181+9*i,103+15*i)
 });
 plan(-821.48,206.36,()=>{
  contour([[69,147],[119,162],[105,186]]);
  c.lineWidth=3.4;trait(81,151,84,163);trait(94,154,97,176);
  c.lineWidth=1.72;
  for(let i=0;i<3;i++){trait(155+17*i,179+12*i,164+17*i,185+12*i);trait(149+17*i,201+12*i,158+17*i,207+12*i)}
  contour([[197,225],[205,228],[238,264],[193,236]]);
  for(const [px,py] of [[189,201],[204,201]]){
   c.fillStyle='#494b49';c.beginPath();c.arc(px,py,3.45,0,tau);c.fill()
  }
 });
 // Les tracés du prolongement partent exactement du bout des deux
 // lignes du nez 212. Le premier chevron se place derrière le socle.
 local(-840.03,217.94,-1.1147,()=>{
  c.lineWidth=.116;
  for(const s of [-1.57,.59])trait(-5.55,s,-15.44,s);
  c.lineWidth=.39;for(let t=-6.4;t>=-15;t-=2.83)trait(t,-1.54,t+1.61,.56)
 });
 plan(-802.99,-57.97,()=>{
  c.lineWidth=1.72;trait(122,111,256,157);trait(182,99,226,139);
  c.lineWidth=4.28;trait(218,142,211,159);trait(193,122,199,135);
  c.strokeStyle='#e5b942';c.lineWidth=1.2;for(let i=0;i<4;i++)trait(113+10*i,104-24*i,119+10*i,88-24*i)
 });
 plan(-536.7,42.83,()=>{
  c.lineWidth=1.62;trait(0,163,94,164);trait(0,171,79,184);trait(154,170,231,184);trait(231,184,185,247);
  c.lineWidth=3.81;for(const u of [15,33,51,69])trait(u,164,u+10,172+.17*u);
  c.fillStyle='#e3e1de';c.fillRect(131,84,28,6);
 });
 plan(-537.74,84.38,()=>{
  c.lineWidth=1.5;trait(34,194,108,118);trait(33,195,127,159);
  c.lineWidth=4;trait(51,187,96,146);
 });
 plan(-320.18,-521.99,()=>{
  c.save();c.translate(76,70);c.rotate(-.86);c.scale(1,1.5);c.font='bold 14px Arial';
  c.textAlign='center';c.fillText('30',0,0);c.font='bold 5px Arial';c.fillText('ZONE',0,-12);c.restore();
 });
 // Dufour. Le palier est affleurant. La bande blanche ne traverse pas
 // les zébras jaunes. Les deux traits au nord rejoignent la branche 100.
 plan(-38.22,-112.01,()=>{
  function palier(points){
   c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();
   c.fillStyle='#898887';c.fill();c.strokeStyle='#d6d0c5';c.lineWidth=1.25;c.stroke()
  }
  palier([[16,137],[106,132],[113,162],[12,180]]);
  palier([[160,133],[233,123],[254,124],[282,135],[302,153],[324,167],[299,194],[270,181],[233,169],[189,163],[163,161]]);
  palier([[161,90],[192,46],[221,21],[254,12],[278,69]]);
  c.strokeStyle=c.fillStyle='#e8e6de';c.lineWidth=1.95;
  trait(141,82,180,22);trait(147,83,185,25);
  c.fillRect(143,139,10,11);c.fillRect(144,154,10,6);
  for(let i=0;i<10;i++){
   const a=131-i*2.3-i*i*.16,b=39+i*6.34;
   c.beginPath();c.moveTo(b,a);c.lineTo(b+4.8,a-2.1);c.lineTo(b+4.3,a+3.4);c.fill()
  }
 });
 plan(-26.9,-128.8,()=>{
  c.lineWidth=1.8;trait(57,177,127,150);trait(61,183,130,155);
 });
 plan(-22.52,-103.58,()=>{
  contour([[181,164],[209,145],[242,201]]);
  c.lineWidth=4;trait(189,161,213,161);trait(204,174,221,174);
  c.lineWidth=2;trait(245,123,270,196);
  c.lineWidth=3.9;trait(270,129,290,192);trait(290,192,279,183);trait(290,192,292,178);
  c.save();c.translate(163,133);c.rotate(-.73);c.fillRect(-6,-5,12,10);c.fillRect(14,-5,12,10);c.restore()
 });
 // La limitation est tournée vers les véhicules sortant du parking.
 plan(-145.26,-71.72,()=>{
  c.save();c.translate(67,158);c.rotate(-1.77);c.scale(1,1.8);
  c.fillStyle='#e9e7dd';c.font='bold 12px Arial';c.textAlign='center';c.fillText('30',0,0);c.restore();
  c.lineWidth=2;trait(38,110,119,96);trait(49,202,152,188);
  c.lineWidth=3;trait(82,215,96,285);trait(82,215,92,230);trait(82,215,78,232)
 });
 // Longeraie, doubles sas d’attente des vélos à l'est du passage 28.
 plan(-749.18,78.56,()=>{
  c.fillStyle='#ebe8dce3';c.fillRect(185,76,10.4,72);
  c.fillStyle='#debc5cef';c.fillRect(185,76,10.4,4.7);c.fillRect(185,105,10.4,6.5);
  c.fillRect(185,140,10.4,6.4);velo(210,91,pi);velo(210,126,pi);
  c.beginPath();c.arc(140,209,3.2,0,tau);c.fillStyle='#625f59';c.fill();
  c.strokeStyle='#b7a677';c.lineWidth=.64;c.stroke()
 });
 // Petit-Bois, amorce triangulaire au bord du rond-point.
 plan(-692.78,341.9,()=>{
  contour([[93,114],[99,102],[134,133]]);
  for(const [i,j] of [[150,147],[166,156],[183,165],[202,177],[222,190],[241,202]])trait(i,j,i+9,j+5);
  for(let k=0;k<7;k++){
   c.save();c.translate(108-.62*k*k,65+8.12*k);c.rotate(.086*k);
   c.beginPath();c.moveTo(0,0);c.lineTo(6.2,3);c.lineTo(-.21,5.31);c.fill();c.restore()
  }
 });
 // Pâquis. Les photos de 2023 et 2026 confirment les deux contours,
 // mais ne permettent pas d’attribuer une hauteur à la séparation.
 plan(174.69,-574.34,()=>{
  contour([[152,132],[171,102],[190,113],[172,143]]);
  contour([[130,169],[148,179],[138,194],[134,196],[123,190],[122,186]]);
  trait(129,166,99,221);trait(149,177,99,221);
  c.lineWidth=4;trait(103,215,132,199)
 });
 // Les bandes cyclables s’interrompent aux deux traversées sous les arbres.
 for(const [i,j,a] of [[-915.55,-548.22,-.6073],[-864.77,-587.96,-.6941]]){
  local(i,j,a,()=>{
   c.strokeStyle='#dfbc56';c.lineWidth=.13;
   const s=i< -900?0:-1.46,d=i< -900?-1:1;
   trait(-11.5,s-d*1.88,-2.37,s-d*1.88);trait(2.79,s-d*1.88,10.25,s-d*1.88);
   for(const t of [-8.8,-4.6,3.09,7.31])trait(t,s+d*1.87,t+2.1,s+d*1.87)
  })
 }
 // Raccords relevés dans l'orthophoto. Les traits restent peints sur le sol.
 local(-1228.32,-541.93,-.4369,()=>{
  const a=[-6.45,-.68],b=[-3.52,-1.19],d=[-2.58,1.14],e=[-4.69,2.81];
  for(const [p,q] of [[a,b],[a,e],[e,d]])trait(...p,...q);
  c.lineWidth=.42;trait(-5.49,.63,-2.84,1.32);trait(-5.97,-.58,-3.37,-.07);
  c.lineWidth=.16;trait(2.78,-1,7.31,-1);
  c.beginPath();c.moveTo(2.62,-1);c.lineTo(4.12,-1.38);c.lineTo(3.8,-1);c.lineTo(4.12,-.62);c.fill()
 });
 local(883.29,-1169.97,1.2555,()=>{
  c.fillStyle='#b55d4bbd';c.beginPath();
  for(const [t,s] of [[-8.94,7.9],[-6.98,7.32],[-.42,6.96],[-1.02,9.34],[-9.85,10.06]])c.lineTo(t,s);
  c.closePath();c.fill();
  c.lineWidth=.19;
  trait(-11,3.17,-7.93,3.02);trait(6.24,2.46,9.07,2.19);
  c.strokeStyle='#e0ba55';trait(2.98,-2.56,12.2,-2.92)
 });
 local(419.98,-1173.62,-1.262,()=>{
  for(let j=0;j<15;j++){
   const t=1.28+j*.79,s=-10.32+.43*j-.018*j*j;
   c.beginPath();c.moveTo(t,s);c.lineTo(t+.62,s+.24);c.lineTo(t+.18,s+.78);c.fill()
  }
 });
 local(518.03,-910.23,-.865,()=>{
  c.lineWidth=.33;
  for(const d of [-1,1])for(let i=0;i<3;i++){
   const t=4.72+2.98*i;
   trait(d*t,-2.46,d*(t+2.29),-.46)
  }
  c.fillStyle='#eae8de';c.fillRect(6.16,-6.65,.93,3.87)
 });
 // Les textes et lignes d’arrêt suivent le sens de circulation lu sur
 // les clichés, avec la même transformation que les bandes jaunes.
 function stop(t,s,sens){
  c.save();c.translate(t,s);c.rotate(sens*pi/2);c.scale(1,1.52);
  c.fillStyle='#edeae0eb';c.font='bold 0.98px Arial';c.textAlign='center';c.textBaseline='middle';
  c.fillText('STOP',0,0,2.46);c.restore()
 }
 local(-935.72,-525.92,.9538,()=>{
  // L'ancien axe blanc traverse les lettres. Fond en enrobé entre la
  // ligne d'arrêt et la première bande du passage.
  c.fillStyle='#525350';c.fillRect(-4.55,-3.83,3.25,2.94);
  c.lineWidth=.42;trait(-6.47,-2.2,-5.92,-5.55);trait(-5.92,-5.55,-3.43,-7.19);
  trait(-6.47,-2.2,-4.48,-.18);trait(-4.48,-.18,-1.73,-.16);
  stop(-3.23,-2.37,-1)
 });
 local(463.97,-1304.67,1.0559,()=>{
  c.lineWidth=.33;trait(1.61,-.09,5.69,-.1);trait(5.69,-.1,8.62,4.48);
  stop(2.32,1.3,1)
 });
 // Hachures du refuge de l'avenue de Morges côté parking.
 local(1157.05,-1644.37,-.6841,()=>{
  c.lineWidth=.14;trait(-11.7,2.1,-1.94,2.1);trait(-11.7,5.46,-1.94,5.46);
  trait(1.94,2.1,16.4,2.1);trait(1.94,5.46,16.4,2.1);
  c.lineWidth=.49;
  for(const t of [-11.3,-8.65,-6.0,2.35,5.03,7.71,10.39])trait(t,2.19,t+3.85,5.37)
 });
 // Chemin de Tolochenaz. Le trait de bord des nez va jusqu'à 5,55 m.
 // La surface blanche se rétrécit de chaque côté de la traversée.
 local(-1173.95,-401.73,-.6028,()=>{
  for(const dir of [-1,1]){
   const bord=t=>1.085-.086*(t-5.55);
   c.lineWidth=.114;
   trait(dir*5.55,-1.085,dir*15.6,-1.085);
   trait(dir*5.55,1.085,dir*15.6,bord(15.6));
   c.lineWidth=.34;
   for(let t=4.68;t<14;t+=2.56)trait(dir*t,-1.08,dir*(t+1.94),bord(t+1.94))
  }
 });
 // Dents de cédez-le-passage de la Longeraie. La barre d'arrêt est déjà
 // dans les données de marquage, en amont du zébra oblique.
 local(-834.6,73.75,-1.5344,()=>{
  for(let j=0;j<9;j++){
   const s=-3.06+j*.71,t=3.89-.242*s;
   c.beginPath();c.moveTo(t,s-.23);c.lineTo(t-.11,s+.23);c.lineTo(t-.58,s-.12);c.fill()
  }
 });
 // Le changement de teinte au passage de la Couronne suit le décrochement
 // de la devanture. Calepinage estimé, sans inventer de nouveau ressaut.
 local(.93,-217.42,-.6958,()=>{
  const p=c.createPattern(paverPattern,'repeat');p.setTransform(new DOMMatrix().scale(.0052));
  c.fillStyle=p;c.fillRect(-1.72,-2.96,3.44,5.92);
  c.fillStyle='#42393756';c.fillRect(-1.72,.86,3.44,2.1);
  c.fillStyle='#d8d1bf';c.fillRect(-1.72,.79,3.44,.081);
  for(let t of [-1.72,1.61])c.fillRect(t,-2.96,.11,5.92)
 });
 local(249.09,-526.79,-1.5488,()=>{
  for(const dir of [-1,1]){
   c.lineWidth=.106;
   for(const s of [.38,1.56])trait(1.94*dir,s,11.1*dir,s);
   c.lineWidth=.31;
   for(let t=3.38;t<10.67;t+=1.64)trait(dir*t,.46,dir*(t+.65),1.48)
  }
 });
 local(-1591.28,-97.57,.8245,()=>{
  c.strokeStyle='#e0b537d9';
  trait(-2.75,-3.6,-4.1,-10.96);trait(-2.75,-3.6,1.48,-3.6);
  for(let j=0;j<4;j++)trait(-2.75-j*.34,-3.6-j*1.86,1.54,-5.25-j*1.86)
 });
 local(-1156.39,164.7,.8035,()=>{
  c.beginPath();c.arc(-7.82,4.1,2.06,0,tau);c.fill();
  for(let j=0;j<8;j++){
   const t=-3.52-.51*j;
   c.beginPath();c.moveTo(t,4.45+j*.74);c.lineTo(t-.28,5.02+j*.74);c.lineTo(t+.39,4.99+j*.74);c.fill()
  }
 });
 local(-1185.08,144.64,.5707,()=>{
  trait(-10,0,-1.71,0);trait(1.7,0,11.5,.1);
  c.strokeStyle='#d5b352c9';
  for(const s of [2.67,4.84])trait(1,s,12,s);
  for(let i=1;i<=7;i+=5.5)for(const d of [1,-1])trait(i,d>0?2.67:4.84,i+5.4,d>0?4.84:2.67)
 })
}
// Les éléments de fonte sont à fleur du bitume, sans obstacle de collision.
{
 const cadre=(x,z,a)=>(t,s,h=0,appui=false)=>{
  const i=x+t*cos(a)-s*sin(a),j=z+t*sin(a)+s*cos(a);
  return [i,((appui?walkSurface(i,j):null)??groundY(i,j))+h,j]
 };
 const regard=(at,t,s,r=.34)=>{
  const pt=(a,d,h)=>at(t+d*cos(a),s+d*sin(a),h);
  for(let j=0;j<32;j++){
   const a=tau*j/32,b=tau*(j+1)/32;
   face(pt(a,r,.046),pt(b,r,.046),pt(b,r-.036,.051),pt(a,r-.036,.051),'#343536');
   face(at(t,s,.05),pt(a,r-.036,.05),pt(b,r-.036,.05),at(t,s,.05),'#696661')
  }
  for(let k=-6;k<=6;k++){
   const v=k*.045,u=Math.sqrt((r-.042)**2-v*v);
   beam(at(t-u,s+v,.053),at(t+u,s+v,.053),.013,.005,'#41403e')
  }
 };
 const grille=(t,s)=>{
  const at=cadre(-1543.66,-127.32,-.6258);
  beam(at(t-.31,s,.041),at(t+.31,s,.041),.48,.011,'#574e45');
  for(let j=-4;j<=4;j++)for(const k of [-1,1])
   beam(at(t+j*.061,s+k*.02,.052),at(t+j*.061,s+k*.21,.052),.038,.007,'#272727')
 };
 grille(.03,3);grille(1.67,-1.78);
 regard(cadre(-1588.5,-45.62,1.557),1.26,.69);
 // Sur le trottoir de la Longeraie, le regard et le mât reposent
 // sur les triangles du trottoir. Le triangle est tourné vers la sortie.
 const haut=cadre(-834.6,73.75,-1.5344);
 const sol=(t,s,h)=>haut(t,s,h,true);
 regard(sol,-.54,-3.48,.37);
 const piedFeu=sol(2.55,-3.65,-.06);
 pole(piedFeu,3.09,.086,'#60656a');
 addVerge(piedFeu,piedFeu,.07,3.03);
 const signal=(s,h,d=0)=>sol(2.55-d,-3.65+s,h);
 for(let j=0;j<2;j++){
  const d=.066+j*.012,r=j?.309:.409;
  const a=signal(-r,2.81+r*.554,d),b=signal(r,2.81+r*.554,d),c=signal(0,2.81-r*1.14,d);
  face(a,b,c,a,j?'#efefdf':'#b5372b')
 }
 beam(signal(-.133,1.938,.072),signal(.133,1.938,.072),.205,.68,'#212527');
 for(const h of [1.735,1.935,2.135]){
  beam(signal(-.12,h+.094,.205),signal(.12,h+.094,.205),.15,.022,'#292e31');
  const pt=a=>signal(.086*cos(a),h+.086*sin(a),.182);
  for(let i=0;i<14;i++)face(signal(0,h,.182),pt(i*tau/14),pt((i+1)*tau/14),signal(0,h,.182),'#0c1316')
 }
 for(const [a,b,c,d] of [[-.06,0,.052,0],[.052,0,.004,-.042],[.052,0,.004,.042]])
  beam(signal(a,1.735+b,.19),signal(c,1.735+d,.19),.014,.018,'#62cc88');
 // Avenue du Moulin, à côté de la traversée 92. Remplace le volume
 // automatique par les deux versants visibles en 2023 et 2026. Le profil
 // du faîte est tiré du modèle de surface 2025, la ferronnerie est estimée.
 if(mesures.toileMoulin){
  const a=-.371,u=cos(a),v=sin(a),origine=[-317.92,-533.72];
  const P=(t,d,h)=>[origine[0]+u*t-v*d,h,origine[1]+v*t+u*d];
  const H=d=>11.43-.264*abs(d-1.93);
  const barre=(t,d,b,e,h,w,k,col)=>beam(P(t,d,h),P(b,e,h),w,k,col);
  for(let k=0;k<2;k++){
   const d=k?1.93:0,e=k?3.86:1.93;
   for(let i=0;i<16;i++){
    const t=i*.367,b=t+.367;
    face(P(t,d,H(d)),P(b,d,H(d)),P(b,e,H(e)),P(t,e,H(e)),i%2?'#c74146':'#c23b42');
    beam(P(t,d,H(d)-.008),P(t,e,H(e)-.008),.015,.024,'#a23e40')
   }
   for(const t of [.03,2.936,5.84]){
    beam(P(t,d,H(d)-.045),P(t,e,H(e)-.045),.055,.079,'#dedbd1')
   }
  }
  for(const d of [.04,3.82]){
   barre(0,d,5.87,d,H(d)-.055,.082,.115,'#dedbd1');
   barre(0,d,5.87,d,H(d)-.143,.056,.14,'#b43136');
   for(const t of [.07,5.8]){
    const p=P(t,d,0);p[1]=groundY(p[0],p[2])-.08;
    pole(p,H(d)-.12-p[1],.078,'#e4e0d8');addVerge(p,p,.045,H(d)-p[1])
   }
  }
  barre(0,1.93,5.87,1.93,H(1.93),.085,.069,'#e3d3c6');
  // Mobilier indicatif pour l'activité de restauration enregistrée à cette
  // adresse. Laisser une allée côté rue et une entrée côté arbre.
  const niveau=(t,d)=>{
   const [x,,z]=P(t,d,0);
   return walkSurface(x,z)??groundY(x,z)
  };
  const metal='#3b4140';
  for(const t of [1.64,3.33,5.02]){
   const d=1.91,y=niveau(t,d);
   barre(t-.36,d,t+.36,d,y+.744,.71,.049,'#c3ad8e');
   barre(t-.34,d,t+.34,d,y+.709,.69,.035,metal);
   pole(P(t,d,y-.04),.75,.073,metal);pole(P(t,d,y+.012),.051,.392,metal);
   for(const h of [-1,1]){
    const z=d+.646*h,b=niveau(t,z)+.44;
    for(const k of [-.187,.187])for(const g of [-.164,.164]){
     const a=niveau(t+k,z+g)-.03;
     pole(P(t+k,z+g,a),b-a+(g*h>0?.405:.007),.025,metal)
    }
    for(let k=-2;k<=2;k++)barre(t-.218,z+k*.084,t+.218,z+k*.084,b,.078,.034,'#996449');
    for(let k=0;k<3;k++)barre(t-.212,z+h*.176,t+.212,z+h*.176,b+.206+k*.081,.028,.064,'#9c644a');
    const leg=P(t,z,b-.44);addVerge(leg,leg,.235,.865)
   }
   const pied=P(t,d,y);addVerge(pied,pied,.396,.78);
   if(t<4){
    for(let k=0;k<16;k++){
     const v=k*tau/16,w=(k+1)*tau/16;
     const cup=(a,r,h)=>P(t-.15+cos(a)*r,d+.17+sin(a)*r,y+h);
     face(cup(v,.034,.774),cup(w,.034,.774),cup(w,.044,.845),cup(v,.044,.845),'#fff9ed');
     face(cup(v,.043,.842),cup(w,.043,.842),cup(0,0,.842),cup(0,0,.842),'#653821')
    }
   }
  }
 }
 const lonay178=cadre(883.29,-1169.97,1.2555);
 regard(lonay178,-1.35,2.28,.43);
 regard(lonay178,4.9,-1.83,.335);
 const vergers=cadre(-846.01,-87.92,.8641);
 regard(vergers,1.37,-2.46,.44);regard(vergers,2.44,-2.03,.335);
 regard(cadre(-184.3,-428.69,-.832),-.27,5.15,.33);
 const centre=cadre(-1606.58,16.16,-.6647);
 regard(centre,-.99,2.45);regard(centre,-.23,3.35);
 // Les trois paliers sont déjà dans le maillage des trottoirs avec leur
 // propre contour. Garder le guidage routier sans superposer un nez rond.
 for(const [x,z,a,w] of [[-416.41,-453.355,.573,1.72],[-409.185,-419.705,-1.074,2.12],[-394.58,-1861.99,-1.358,1.94]]){
  // La forme de chacun des trois îlots est donnée par raccords-rive.
  mesures.ilots.push({x,z,a,island:w})
 }
 // Warnery 138, deux marques résiduelles sur le chemin, indépendantes
 // du groupe de cinq barres sur la voie. Plaquées sur le trottoir relevé.
 for(const d of [-4.34,-3.39]){
  const marque=(t,s)=>{
   const x=-414.41+t*.995-s*.099,z=-456.06+t*.099+s*.995;
   return [x,(walkSurface(x,z)??groundY(x,z))+.017,z]
  };
  for(let j=0;j<12;j++){
   const t=-1.02+.317*j,b=t+.317;
   face(marque(t,d-.228),marque(t,d+.228),marque(b,d+.228),marque(b,d-.228),j%4===1?'#d9b35e':'#e5c16a')
  }
 }
 // Riond-Bosson. Un même passage abaissé entre les deux petits nez.
 // Aucun panneau bleu déduit de la seule orthophoto.
 for(const dir of [-1,1])refugeIsland(-823.34,209.73,.567,1.31,dir,false,true);
 mesures.ilots.push({x:-823.34,z:209.73,a:.567,island:1.31});
 const lausanne=cadre(249.09,-526.79,-1.5488);
 regard(lausanne,.64,3.95);
 // Nez bas, sans grande flèche bleue. Le milieu demeure ouvert aux piétons.
 const balise=(at,t,s,couleur)=>{
  const pied=at(t,s,0,true);
  for(let i=0;i<8;i++)pole(at(t,s,.085+i*.095,true),.096,.128,i%2?'#272627':couleur);
  addVerge(pied,pied,.075,.89);refugeSigns.push(pied)
 };
 for(const k of [-1,1]){
  const [x,,z]=lausanne(0,.97);
  refugeIsland(x,z,-1.5488,.86,k,false,true);
  balise(lausanne,2.51*k,.97,'#f2b52d')
 }
 mesures.ilots.push({x:lausanne(0,.97)[0],z:lausanne(0,.97)[2],a:-1.5488,island:.86});
 balise(cadre(-1045.9,99.46,-1.4164),2.25,2.34,'#e1dfd9');
 // Les potelets bordent l'allée claire, en laissant les traversées libres.
 for(const [at,points] of [
  [cadre(-1185.08,144.64,.5707),[[-5.9,-2.55],[2.1,-2.56],[7.2,-2.55],[12.4,-2.55]]],
  [cadre(-1156.39,164.7,.8035),[[-5.36,-3.6],[-2.55,-3.18],[-.23,4.32]]]
 ])for(const [t,s] of points){
  const pied=at(t,s,0,true);pole(pied,.82,.078,'#505253');
  for(const h of [.65,.74])pole(at(t,s,h,true),.039,.083,'#d3d1c6');
  addVerge(pied,pied,.046,.82)
 }
 for(const [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
