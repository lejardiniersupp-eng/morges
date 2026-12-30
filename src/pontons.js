// Pontons, jetées et débarcadère praticables. Tracé des chemins publics, largeur et hauteur lues au laser 2025.
// Les fonctions sont hissées : level() et obstacle() les consultent.
function pontonsPrets(){
 if(mesures.pontonsIndex)return mesures.pontonsIndex;
 const liste=[];
 for(const [p,w,h,jetee] of mesures.pontons)for(let i=2;i<p.length;i+=2){
  const x=p[i-2],z=p[i-1],l=hypot(p[i]-x,p[i+1]-z);if(l<.3)continue;
  const q={x,z,l,u:(p[i]-x)/l,v:(p[i+1]-z)/l,w:jetee?2.27:w,h:jetee?.875:h,jetee};
  // Côté rive : le premier et le dernier tronçon touchent peut-être la terre ferme.
  const a=groundY(x,z),b=groundY(p[i],p[i+1]);
  if(i===2&&a>.4)q.debut=a;if(i===p.length-2&&b>.4)q.fin=b;
  liste.push(q)
 }
 return mesures.pontonsIndex=liste
}
// Hauteur du tablier, ou null. Une rampe douce relie la rive au tablier.
function pontonY(x,z,marge=0){
 let y=null;
 for(const q of pontonsPrets()){
  const dx=x-q.x,dz=z-q.z;if(abs(dx)>q.l+4||abs(dz)>q.l+4)continue;
  const t=dx*q.u+dz*q.v,s=dz*q.u-dx*q.v;
  if(t<-.6||t>q.l+.6||abs(s)>q.w/2-marge)continue;
  let h=q.h;const r=min(2,q.l*.6);
  if(q.debut&&t<r)h=q.debut+(h-q.debut)*clamp(t/r,0,1);
  if(q.fin&&t>q.l-r)h=q.fin+(q.h-q.fin)*clamp((q.l-t)/r,0,1);
  y=max(y??-9,h)
 }
 return y
}
function construirePontons(){
 for(const q of pontonsPrets()){
  if(q.jetee)continue;                       // déjà dessinées avec le port
  const at=(t,s,y)=>[q.x+q.u*t-q.v*s,y,q.z+q.v*t+q.u*s],large=q.w>3.2;
  const r=min(2,q.l*.6),teinte=large?'#a5a199':'#94795d',d0=q.debut?r:-.1,d1=q.fin?q.l-r:q.l+.1;
  beam(at(d0,0,q.h-.1),at(d1,0,q.h-.1),q.w,.2,teinte);
  if(q.debut)beam(at(-.3,0,q.debut-.09),at(r,0,q.h-.1),q.w,.2,teinte);
  if(q.fin)beam(at(q.l-r,0,q.h-.1),at(q.l+.3,0,q.fin-.09),q.w,.2,teinte);
  if(!large)for(let d=.15;d<q.l;d+=.24)beam(at(d,-q.w/2,q.h+.004),at(d,q.w/2,q.h+.004),.012,.012,'#5f4d3c');
  for(let d=.5;d<q.l+.3;d+=large?4:2.6)for(const s of [-1,1]){
   const b=at(min(d,q.l),s*(q.w/2-.12),-1.2);if(groundY(b[0],b[2])>q.h-.25)continue;
   pole(b,q.h+1.2+(large?0:.35),large?.3:.15,large?'#7d7b75':'#4b4238')
  }
  if(large)for(const s of [-1,1]){
   for(let d=.6;d<q.l-.4;d+=2)pole(at(d,s*(q.w/2-.1),q.h),1.02,.055,'#dfe3e3');
   for(const h of [.5,1])beam(at(.6,s*(q.w/2-.1),q.h+h),at(q.l-.4,s*(q.w/2-.1),q.h+h),.04,.04,'#dfe3e3')
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
construirePontons();
