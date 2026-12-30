// Rez-de-chaussée relevés en août 2017, côté temple.
function vitrinesTemple(id,at,w,nx,nz,h,type,trim){
 const glass='#3b4648',dark='#322923',stone='#958b83',peach='#d7a98e',cream='#eee4d0',red='#a83d34',wood='#49352b';
 const band=(a,b,d,y,th,ht,col)=>beam(at(a,d,y),at(b,d,y),th,ht,col);
 const post=(t,d,y,ht,th,col)=>pole(at(t,d,y),ht,th,col);
 const pane=(a,b,y,ht,kind,frame)=>{
  band(a,b,.17,1.52,.08,.19,kind==='door'?wood:frame);
  shopPane(at,a+.065,b-.065,y,ht,shopTexture(kind,trim||frame));
  post(a,.34,.04,2.91,.075,frame);post(b,.34,.04,2.91,.075,frame);
 };
 if(id===8){
  // Baie principale à gauche, accès en bois sombre à droite.
  band(0,w,.16,1.6,.15,3.66,'#68503d');
  band(.13,w-.12,.25,1.5,.08,2.83,dark);
  pane(.23,w-1.03,1.55,2.48,'mode','#594638');
  band(w-1.02,w-.13,.27,1.49,.1,2.82,dark);
  band(w-.91,w-.24,.32,1.64,.035,2.28,glass);
  post(w-.42,.39,.95,.48,.04,'#b28d58');
  // Store crème à coutures brunes, avec lambrequin festonné.
  const a=.08,b=w-.08,front=1.58,back=.28,top=3.31,drop=2.76;
  face(at(a,back,top),at(b,back,top),at(b,front,drop+.16),at(a,front,drop+.16),cream);
  for(let t=a+.18;t<b;t+=.34){
   const q=Math.min(t+.17,b);
   face(at(t,back,top),at(q,back,top),at(q,front,drop+.16),at(t,front,drop+.16),((t-a)/.34|0)%2?'#e6d9c4':'#f2eadb');
   beam(at(t,back,top),at(t,front,drop+.16),.025,.028,'#8a6a51');
  }
  band(a,b,front,drop,.045,.14,'#e9dfcf');
  for(let t=a+.12;t<b-.05;t+=.28){
   const q=Math.min(t+.28,b-.05),mid=(t+q)/2;
   face(at(t,front,drop+.01),at(q,front,drop+.01),at(q,front,drop-.13),at(mid,front,drop-.21),'#e8dfd0');
   beam(at(t,front,drop-.02),at(mid,front,drop-.21),.02,.024,'#82664f');
  }
  return;
 }
 if(id===9){
  // Enduit pêche, socle de pierre, vitrines de boucherie et deux portes cintrées.
  band(0,w,.12,1.65,.2,3.9,peach);
  band(0,w,.28,.42,.27,.84,stone);
  for(let j=0;j<7;j++)band(j*w/7,(j+1)*w/7,.43,.42,.025,.84,j%2?'#9d9389':'#887f79');
  const left=.12,doorA=w*.39,doorB=w*.62,right=w-.12,narrowA=w-.88;
  // Deux baies de boucherie avec texture générique et cadres.
  for(const [a,b] of [[left,doorA-.09],[doorB+.09,narrowA-.09]]){
   pane(a,b,1.48,2.36,'boucherie','#74463a');
   // Auvent rouge bombé, galon pâle et festons simples.
   const aw=a+.015,bw=b-.015,dep=1.25;
   band(aw,bw,dep,2.76,.055,.09,'#e8dcca');
   const back=.31,backY=3.08,frontY=2.82;
   const canopy=(x,u)=>at(x,back+(dep-back)*u,backY+(frontY-backY)*u+.22*Math.sin(pi*u));
   for(let k=0;k<8;k++){
    const xa=aw+(bw-aw)*k/8,xb=aw+(bw-aw)*(k+1)/8;
    for(let s=0;s<6;s++){
     const u=s/6,v=(s+1)/6;
     face(canopy(xa,u),canopy(xb,u),canopy(xb,v),canopy(xa,v),k%2?red:'#b84a3e');
    }
   }
   band(aw,bw,dep,frontY,.05,.09,'#eee3d1');
   for(let x=aw;x<bw;x+=(bw-aw)/8){
    beam(at(x,dep,frontY),at(x+.08,dep,frontY-.14),.025,.028,'#eee3d1');
   }
  }
  // Porte centrale cintrée, avec impostes et huisserie bois.
  band(doorA,doorB,.2,1.46,.14,2.96,wood);
  band(doorA+.09,doorB-.09,.29,1.53,.045,2.44,glass);
  const r=(doorB-doorA-.18)/2,c=(doorA+doorB)/2;
  for(let j=0;j<12;j++){
   const p=t=>at(c+r*Math.cos(Math.PI*t/12),.34,2.71+r*Math.sin(Math.PI*t/12));
   beam(p(j),p(j+1),.055,.06,wood);
  }
  post(c,.36,.12,2.31,.035,'#bba987');
  post(doorB-.2,.41,.85,.43,.04,'#bba987');
  // Seconde porte étroite tout à droite.
  band(narrowA,right,.2,1.48,.12,2.92,wood);
  band(narrowA+.1,right-.1,.29,1.55,.04,2.41,glass);
  post(right-.2,.41,.87,.42,.035,'#bba987');
  // Consoles en pierre sous le balcon, centrées sur la porte principale.
  for(const t of [doorA+.09,doorB-.09]){
   beam(at(t-.18,.35,3.92),at(t+.18,.35,3.92),.31,.15,'#eee1c7');
   beam(at(t-.12,.4,3.78),at(t+.12,.4,3.95),.22,.2,'#e5d8bf');
  }
  // Lisse de balcon ondulée à la limite supérieure visible du RDC.
  const y=4.9,d=.91;
  band(doorA-.14,doorB+.14,.55,3.975,.86,.12,'#cfbea6');
  for(const a of [doorA-.06,doorB+.06])beam(at(a,.23,4.82),at(a,d,4.82),.036,.055,'#282b2b');
  beam(at(doorA-.06,d,y-.08),at(doorB+.06,d,y-.08),.09,.1,'#282b2b');
  for(let t=doorA-.04;t<doorB+.04;t+=.13){
   post(t,d,y-.79,.71,.035,'#292b2a');
   const t2=Math.min(t+.13,doorB+.04);
   beam(at(t,d,y-.35+.12*Math.sin((t-doorA)*8)),at(t2,d,y-.35+.12*Math.sin((t2-doorA)*8)),.028,.03,'#292b2a');
  }
  return;
 }
 if(id===27){
  const split=w*.6,edge='#4d4845',turq='#478e8b',olive='#657044',slate='#686c6c';
  // Boutiques contiguës : vêtements à gauche, mercerie à droite.
  band(0,w,.15,1.52,.16,3.65,'#d8d0c2');
  band(0,split,.23,1.48,.09,2.91,'#5a514d');
  band(split,w,.23,1.48,.09,2.91,edge);
  band(0,split,.31,.44,.1,.84,'#918b84');
  band(split,w,.31,.44,.1,.84,slate);
  // Vêtements : baies, silhouettes de mannequins et store de toile.
  shopPane(at,.1,split-.12,1.55,2.45,shopTexture('mode','#66514e'));
  band(.04,split-.04,.48,3.19,.08,.38,turq);
  const lFront=1.43,lBack=.3,lY=3.02,lDrop=2.74;
  face(at(.04,lBack,lY),at(split-.04,lBack,lY),at(split-.04,lFront,lDrop),at(.04,lFront,lDrop),'#ddd5c7');
  for(let x=.04;x<split-.04;x+=.26){
   const q=Math.min(x+.13,split-.04);
   face(at(x,lBack,lY),at(q,lBack,lY),at(q,lFront,lDrop),at(x,lFront,lDrop),((x/.26|0)%2)?'#e5ddcf':'#d7cdbd');
  }
  band(.04,split-.04,lFront,lDrop,.05,.14,'#ded5c5');
  for(let x=.05;x<split-.05;x+=.24){
   const mid=Math.min(x+.12,split-.04),q=Math.min(x+.24,split-.04);
   face(at(x,lFront,lDrop),at(q,lFront,lDrop),at(q,lFront,lDrop-.14),at(mid,lFront,lDrop-.22),'#ded5c5');
  }
  // Mercerie : vitrine large à gauche, porte à droite, linteau court et store olive.
  shopPane(at,split+.12,w-.93,1.55,2.43,shopTexture('mercerie','#765d4d'));
  band(w-.89,w-.1,.28,1.51,.1,2.82,edge);
  band(w-.8,w-.19,.36,1.62,.04,2.27,'#3b4648');
  post(w-.39,.42,.92,.48,.04,'#b39b71');
  band(split+.08,w-.06,.35,3.18,.1,.32,'#383b3b');
  const ra=split+.09,rb=w-.08,rFront=1.34,rBack=.35,rY=2.98,rDrop=2.71;
  face(at(ra,rBack,rY),at(rb,rBack,rY),at(rb,rFront,rDrop),at(ra,rFront,rDrop),olive);
  band(ra,rb,rFront,rDrop,.05,.12,olive);
  for(let x=ra+.1;x<rb-.1;x+=.29){
   const q=Math.min(x+.29,rb-.05),mid=(x+q)/2;
   face(at(x,rFront,rDrop),at(q,rFront,rDrop),at(q,rFront,rDrop-.11),at(mid,rFront,rDrop-.18),olive);
  }
 }
}
