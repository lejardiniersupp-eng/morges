// Gare de Morges: refreshed shelter fittings and the stop beneath the Rue de la Gare arcade.
function busUrbanQuad(points,material,name){
 const geo=new T.BufferGeometry(),p=[],uv=[];
 for(let [i,q] of points.entries()){p.push(...q);uv.push(i===1||i===2?1:0,i>=2?1:0)}
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
 const mesh=displayBlock(geo,material);mesh.name=name;mesh.castShadow=false;return mesh
}
function busUrbanCard(width,height,paint){
 const sheet=canvas(900,Math.round(900*height/width)),c=sheet.getContext('2d');
 paint(c,sheet.width,sheet.height);
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
function busUrbanTexturedQuad(points,texture,name){
 const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false});
 return busUrbanQuad(points,material,name)
}
const busUrbanBurgundy='#7b2038',busUrbanWhite='#f4f1e9',busUrbanMetal='#48545a';
const gareShelter=busShelters.find(s=>hypot(s.x+165,s.z+405)<5);
if(gareShelter){
 const {x,z,a}=gareShelter,dx=cos(a),dz=sin(a),px=-dz,pz=dx,y=groundY(x,z),axis=nearestAxis(x,z,14,postAxes);
 let side=axis?Math.sign(px*(x-axis.x)+pz*(z-axis.z)):1;if(!side)side=1;
 const front=-side||1,back=-front;
 const at=(along,across,h)=>[x+dx*along+px*across,y+h,z+dz*along+pz*across];
 // Bordeaux posts and pale rails tighten the open frame without duplicating its bench.
 for(let u of [-2.12,2.12])for(let s of [-.59,.59]){
  pole(at(u,s,.08),2.22,.095,busUrbanBurgundy);
  pole(at(u,s,1.82),.065,.105,busUrbanWhite)
 }
 for(let s of [-.60,.60]){
  beam(at(-2.16,s,2.30),at(2.16,s,2.30),.11,.105,busUrbanBurgundy);
  beam(at(-2.10,s,2.38),at(2.10,s,2.38),.055,.045,busUrbanWhite)
 }
 // A slightly pitched metal canopy sits over the original translucent roof pane.
 face(at(-2.12,-.61,2.39),at(2.12,-.61,2.39),at(2.12,.61,2.27),at(-2.12,.61,2.27),'#a9a7a2');
 for(let u of [-1.55,-.52,.52,1.55])beam(at(u,-.60,2.39),at(u,.60,2.27),.065,.08,busUrbanMetal);
 beam(at(-2.14,-.61,2.39),at(-2.14,.61,2.27),.09,.10,busUrbanBurgundy);
 beam(at(2.14,-.61,2.39),at(2.14,.61,2.27),.09,.10,busUrbanBurgundy);
 // Real end glazing, plus a muted contrast band across the existing rear pane.
 const glassMat=new T.MeshStandardMaterial({color:0xa4c2c5,transparent:true,opacity:.34,roughness:.2,side:T.DoubleSide,depthWrite:false});
 for(let u of [-2.055,2.055]){
  busUrbanQuad([at(u,-.56,.24),at(u,.56,.24),at(u,.56,2.13),at(u,-.56,2.13)],glassMat,'Vitrage latéral abri gare');
  pole(at(u,front*.58,.27),1.84,.05,busUrbanMetal);
  addVerge(at(u,-.55,0),at(u,.55,0),.048,2.15)
 }
 const bandMat=new T.MeshStandardMaterial({color:0x53666c,transparent:true,opacity:.58,roughness:.32,side:T.DoubleSide,depthWrite:false});
 busUrbanQuad([at(-1.99,back*.603,1.12),at(1.99,back*.603,1.12),at(1.99,back*.603,1.31),at(-1.99,back*.603,1.31)],bandMat,'Bande de contraste vitrage abri');
 for(let u of [-1.78,-1.28,-.78,-.28,.22,.72,1.22,1.72])beam(at(u,back*.61,1.215),at(u+.18,back*.61,1.215),.018,.035,busUrbanWhite);
 // Detailed information layout with official timetable sections and no fabricated service times.
 const timetable=busUrbanCard(.78,1.12,(c,w,h)=>{
  c.fillStyle='#f8f7f1';c.fillRect(0,0,w,h);c.fillStyle=busUrbanBurgundy;c.fillRect(0,0,w,112);
  c.fillStyle='#fff';c.font='bold 52px Arial';c.fillText('HORAIRES',40,69);c.font='bold 25px Arial';c.fillText('MORGES · GARE',40,101);
  c.fillStyle='#323638';c.font='bold 24px Arial';c.fillText('DÉPARTS & CORRESPONDANCES',35,151);
  c.fillStyle='#eee9e2';c.fillRect(28,265,w-56,58);c.fillStyle=busUrbanBurgundy;c.font='bold 28px Arial';c.fillText('PÉRIODE',43,302);c.fillText('DÉPARTS · INFOS',285,302);
  const rows=[['LUN–VEN','Matin · journée · soir'],['SAMEDI','Départs et correspondances'],['DIMANCHE','Départs et correspondances']];
  rows.forEach((r,i)=>{let yy=330+i*270;c.strokeStyle='#c9c5bd';c.lineWidth=3;c.beginPath();c.moveTo(28,yy+250);c.lineTo(w-28,yy+250);c.stroke();c.fillStyle=busUrbanBurgundy;c.font='bold 28px Arial';c.fillText(r[0],43,yy+62);c.fillStyle='#343638';c.font='25px Arial';c.fillText(r[1],285,yy+57);c.fillStyle='#66696a';c.font='21px Arial';c.fillText('Consulter les tableaux officiels',285,yy+105);c.fillStyle='#d9d4cd';for(let k=0;k<3;k++)c.fillRect(43,yy+128+k*31,w-86,3)});
  c.fillStyle='#52565a';c.font='20px Arial';c.fillText('Horaires actualisés sur les affichages de la gare',35,h-41)
 });
 busUrbanTexturedQuad([at(.92,back*.625,.70),at(1.68,back*.625,.70),at(1.68,back*.625,1.82),at(.92,back*.625,1.82)],timetable,'Cadre horaire bordeaux et blanc');
 // Stop name faces the open waiting side.
 const stopCard=busUrbanCard(1.45,.40,(c,w,h)=>{
  c.fillStyle=busUrbanBurgundy;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=12;c.strokeRect(8,8,w-16,h-16);
  c.fillStyle='#fff';c.font='bold 62px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('Morges, gare',w/2,h/2, w-40)
 });
 busUrbanTexturedQuad([at(-1.72,front*.635,1.68),at(-.27,front*.635,1.68),at(-.27,front*.635,2.08),at(-1.72,front*.635,2.08)],stopCard,'Panneau Morges gare');
 // Small amber lantern above the sign marks the stop without a route number or logo.
 pole(at(-1.98,front*.61,2.35),.31,.045,busUrbanMetal);
 beam(at(-2.16,front*.61,2.61),at(-1.83,front*.61,2.61),.17,.19,'#d9b44d');
 beam(at(-2.16,front*.61,2.61),at(-1.83,front*.61,2.61),.12,.055,busUrbanWhite)
}

// Second platform beneath the public arcade, with the seat beyond the pillar row.
if(centralArcadeLine?.length&&arcadePosts){
 const target=[-170,-382.83];let nearest=null,cum=0,best=1e9,atS=0,nx=0,nz=0;
 const lengths=[0];for(let i=1;i<centralArcadeLine.length;i++)lengths.push(lengths[i-1]+hypot(centralArcadeLine[i][0]-centralArcadeLine[i-1][0],centralArcadeLine[i][1]-centralArcadeLine[i-1][1]));
 for(let i=1;i<centralArcadeLine.length;i++){
  const a=centralArcadeLine[i-1],b=centralArcadeLine[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),u=clamp(((target[0]-a[0])*dx+(target[1]-a[1])*dz)/(len*len),0,1),x=a[0]+dx*u,z=a[1]+dz*u,d=hypot(target[0]-x,target[1]-z);
  if(d<best){best=d;atS=lengths[i-1]+u*len;nx=-dz/len;nz=dx/len;nearest=[x,z]}
 }
 const closestPost=arcadePosts.reduce((bestPost,p)=>hypot(p[0]-nearest[0],p[1]-nearest[1])<hypot(bestPost[0]-nearest[0],bestPost[1]-nearest[1])?p:bestPost,arcadePosts[0]);
 const signSide=Math.sign((closestPost[0]-nearest[0])*nx+(closestPost[1]-nearest[1])*nz)||1;
 const atArc=(s,side,h)=>{
  s=clamp(s,0,lengths.at(-1));let i=1;while(i<lengths.length-1&&s>lengths[i])i++;
  const a=centralArcadeLine[i-1],b=centralArcadeLine[i],len=lengths[i]-lengths[i-1],u=(s-lengths[i-1])/len,dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  const x=a[0]+(b[0]-a[0])*u+(-dz)*side,z=a[1]+(b[1]-a[1])*u+dx*side;return [x,groundY(x,z)+h,z]
 };
 const benchSide=signSide*2.55,benchS=atS;
 // Slatted seat and back stay on the street side of the columns, inside the arcade edge.
 for(let side of [benchSide-.18,benchSide+.06,benchSide+.30])beam(atArc(benchS-.88,side,.49),atArc(benchS+.88,side,.49),.14,.075,['#754d35','#8b6042','#6e4934'][Math.round((side-benchSide+.18)/.24)]||'#754d35');
 for(let ds of [-.68,.68]){
  pole(atArc(benchS+ds,benchSide,.06),.43,.065,'#4d5353');
  pole(atArc(benchS+ds,benchSide+.25,.49),.77,.058,'#4d5353')
 }
 beam(atArc(benchS-.73,benchSide+.25,.76),atArc(benchS+.73,benchSide+.25,.76),.075,.07,'#7c533a');
 beam(atArc(benchS-.73,benchSide+.25,.94),atArc(benchS+.73,benchSide+.25,.94),.075,.07,'#7c533a');
 addVerge(atArc(benchS-.88,benchSide,0),atArc(benchS+.88,benchSide,0),.21,.96);
 const arcadeName=busUrbanCard(1.55,.43,(c,w,h)=>{
  c.fillStyle=busUrbanBurgundy;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=12;c.strokeRect(8,8,w-16,h-16);
  c.fillStyle='#fff';c.font='bold 72px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('Morges, gare',w/2,h/2,w-36)
 });
 const panelOffset=signSide*2.28,signY=groundY(nearest[0]+nx*panelOffset,nearest[1]+nz*panelOffset)+2.95;
 const signAt=(s,side,h)=>{const p=atArc(s,side,h);p[1]=signY+(h-2.95);return p};
 // Brackets tie the panel to the arcade column line; the face looks into the arcade.
 for(let ds of [-.46,.46])beam(atArc(benchS+ds,panelOffset-.38,2.86),atArc(benchS+ds,panelOffset-.03,2.86),.07,.07,busUrbanMetal);
 busUrbanTexturedQuad([signAt(benchS-.72,panelOffset,2.70),signAt(benchS+.72,panelOffset,2.70),signAt(benchS+.72,panelOffset,3.13),signAt(benchS-.72,panelOffset,3.13)],arcadeName,'Panneau sous galerie Morges gare');
}

for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
