// Arrêt La Tour, avenue de Chanel. Les deux quais sont décalés et un seul est couvert.
// Le panneau et son plan sont dessinés, sans reprise des graphismes du réseau.
{
 const u=cos(-.738),v=sin(-.738);
 const at=(t,s,h=0)=>{
  const x=-365.63+t*u-s*v,z=-797.5+t*v+s*u;
  return [x,(walkSurface(x,z)??groundY(x,z))+h,z]
 };
 const grey='#404b50',light='#a4acae';
 const card=busUrbanCard(.64,1.23,(c,w,h)=>{
  c.fillStyle='#edeedc';c.fillRect(0,0,w,h);
  c.fillStyle='#447455';c.font='bold 139px Arial';c.fillText('La Tour',62,177);
  c.fillRect(0,242,w,30);
  c.fillStyle='#c4d0c0';c.fillRect(24,310,w-48,620);
  for(let i=0;i<17;i++){
   c.beginPath();c.moveTo(32,382+27*i);c.lineTo(314+i*12,417+17*i);c.lineTo(859,354+32*i);
   c.strokeStyle=i%4?'#ebeadf':'#7393a0';c.lineWidth=i%4?7:18;c.stroke()
  }
  for(let j=0;j<3;j++)for(let i=0;i<15;i++){
   c.fillStyle=i%5?'#999990':'#387856';
   c.fillRect(36+282*j,992+46*i,245,i%5?9:28)
  }
 });
 for(const [t,s,side] of [[-3.5,-4.61,1],[8.35,4.91,-1]]){
  for(let d of [-.345,.345])pole(at(t+d,s),2.47,.054,grey);
  beam(at(t-.345,s,1.66),at(t+.345,s,1.66),.083,1.37,grey);
  const face=(d,h)=>at(t+d*side,s+side*.048,h);
  busUrbanTexturedQuad([face(-.319,1.05),face(.319,1.05),face(.319,2.28),face(-.319,2.28)],card,'La Tour · horaires');
  const b=at(t,s,.17);
  pole(b,.61,.271,'#747b7c');pole(at(t,s,.7),.092,.286,'#e47b3c');
  addVerge(at(t-.36,s),at(t+.36,s),.113,2.46)
 }
 // Toit en porte-à-faux, façade du quai libre, panneaux vitrés sur un soubassement.
 const back=5.13;
 const [cx,,cz]=at(5.12,4.39);
 shelterSpots.push([cx,cz]);
 for(const t of [2.38,4.21,6.04,7.87]){
  pole(at(t,back),2.34,.09,grey);
  beam(at(t,back,2.25),at(t,3.57,2.32),.084,.08,grey)
 }
 for(const h of [.24,1.04,2.21])beam(at(2.36,back,h),at(7.89,back,h),.105,.079,grey);
 beam(at(2.31,back,.12),at(7.95,back,.12),.24,.26,'#888782');
 beam(at(2.14,4.39,2.36),at(8.11,4.39,2.36),1.82,.066,'#687b7c');
 beam(at(2.1,3.48,2.36),at(8.15,3.48,2.36),.082,.105,light);
 const glass=new T.MeshStandardMaterial({color:0x95bcc3,transparent:true,opacity:.36,roughness:.21,side:T.DoubleSide,depthWrite:false});
 busUrbanQuad([at(2.38,back,.28),at(7.87,back,.28),at(7.87,back,2.2),at(2.38,back,2.2)],glass,'La Tour · verre');
 addVerge(at(2.31,back),at(7.95,back),.12,2.34);
 for(let n=0;n<2;n++)for(let j=0;j<21;j++){
  const t=2.45+j*.26;
  beam(at(t,back-.019,.94+n*.33),at(t+.094,back-.019,.94+n*.33),.024,.046,'#dadac8')
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
