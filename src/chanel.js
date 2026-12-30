// Axes en m, t dans le sens de la route et s vers la droite.
// SWISSIMAGE : la huitième bande du 156 est dans l'ombre côté est.
// Les six traits sous les arbres du 154 se distinguent au fort contraste.
const marcelinStop={x:-406.12,z:-796.5,a:.6314};
{
 const p=passagePoints.find(p=>p.source===156);
 if(p){
  const m=-.45;
  p.x=12.08-m*sin(p.a);p.z=-1108.79+m*cos(p.a);
  p.rangs=[-4.11,-3.18,-2.17,-.96,.36,1.32,2.29,3.21].map(s=>s-m);
  p.count=8;p.w=7.88
 }
 const q=passagePoints.find(p=>p.source===154);
 if(q){q.rangs=[-2.65,-1.62,-.56,.51,1.6,2.65];q.count=6;q.mesure=true;q.w=5.86;q.depth=4.01}
}
function chanelMarkings(c,x,z,w,h){
 const patch=(p,draw)=>{
  if(p.x<x-21||p.z<z-21||p.x>x+w+21||p.z>z+h+21)return;
  c.save();c.translate(p.x,p.z);c.rotate(p.a);c.lineCap='butt';c.lineJoin='round';draw();c.restore()
 };
 const lines=(pts,col,l)=>{
  c.strokeStyle=col;c.lineWidth=l;c.beginPath();trace(c,pts,false);c.stroke()
 };
 const white='#e8e5da',yellow='#e2bb41';
 patch(marcelinStop,()=>{
  // Sas vélo côté montant de l'image (bord droit dans le sens de la gare).
  // Reprise locale des tracés déformés par les ombres, sur l'enrobé existant.
  c.fillStyle='rgba(94,96,94,.94)';c.fillRect(-8.8,-.37,6.51,3.75);
  c.fillRect(2.32,-3.37,5.65,3.75);
  lines([-8.8,0,-5.36,0,-5.36,1.99],white,.28);
  lines([8,0,4.32,0,4.32,-3.33],white,.25);
  lines([-8.8,2.02,-4.16,2.02,-4.16,3.28],yellow,.16);
  c.lineWidth=.067;c.strokeStyle=yellow;
  for(const t of [-6.15,-5.08]){
   c.beginPath();c.arc(t,2.69,.284,0,tau);c.stroke()
  }
  lines([-6.15,2.69,-5.69,2.69,-5.35,2.31,-5.96,2.31,-6.15,2.69,-5.69,2.69,-6.07,2.18],yellow,.066);
  lines([-5.08,2.69,-5.45,2.17,-5.27,2.17],yellow,.068)
 });
 patch({x:-375.31,z:-786.17,a:-1.0759},()=>{
  // Dents de requin orientées vers le conducteur qui quitte l'avenue.
  c.fillStyle=white;
  for(let j=0;j<12;j++){
   const s=-6.76+j*.55,t=-5.97-.087*s;
   c.beginPath();trace(c,[t,s-.214,t-.04,s+.214,t+.44,s+.035]);c.fill()
  }
  // La ligne axiale qui précède le passage figure déjà dans le relevé.
 });
 patch({x:-365.63,z:-797.5,a:-.738},()=>{
  // Marquage zigzag de l'arrêt La Tour, les deux sens décalés.
  for(const side of [-1,1]){
   const a=side>0?1.5:-4.4;
   for(let i=0;i<3;i++){
    const t=a+i*3.5;
    lines([t,side*3.05,t+1.78,side*1.24,t+3.5,side*3.05],'#d7b454',.123)
   }
  }
 });
 patch({x:12.08,z:-1108.79,a:-1.0837},()=>{
  // Le long nez clair est peint. La photo ne justifie pas de mur de collision.
  c.fillStyle='#dcdcd4';c.beginPath();trace(c,[2.15,-1.39,4,-1.24,10.6,.36,4,.19,2.15,.08,3.63,-.13,4.21,-.55,3.88,-.93]);c.fill()
 })
}
