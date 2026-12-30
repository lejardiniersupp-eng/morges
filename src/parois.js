// Murs et parois antibruit de l'A1 : tracé OpenStreetMap, type, hauteur et pas des poteaux mesurés sur les
// panoramas pris sur l'autoroute le 13 mars 2026 (usine/murs_a1.py). Graffitis inventés, aucun n'est recopié.
{
 const lots={};const lot=(n,uv=true)=>lots[n]??={p:[],uv:[]};
 const quad=(g,q,u0,u1,v0,v1)=>{const uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const i of [0,1,2,0,2,3]){g.p.push(...q[i]);g.uv.push(...uv[i])}};
 const toile=(w,h,d,rep=true)=>{const s=canvas(w,h),c=s.getContext('2d');d(c,w,h);const t=new T.CanvasTexture(s);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
 const nervures=(fond,ombre,clair)=>toile(256,256,(c,w,h)=>{c.fillStyle=fond;c.fillRect(0,0,w,h);for(let i=0;i<8;i++){const g=c.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,ombre);g.addColorStop(.35,fond);g.addColorStop(.6,clair);g.addColorStop(1,ombre);c.fillStyle=g;c.fillRect(i*32,0,32,h)}for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(20,24,14,.12)':'rgba(160,165,140,.07)';c.fillRect(rnd()*w,rnd()*h,2+rnd()*3,4+rnd()*22)}});
 const graff=toile(2048,320,(c,w,h)=>{
  const teintes=[['#dfe9ea','#22282b'],['#a9d3d0','#1d2f33'],['#d9a33a','#3b1d12'],['#e6e4dc','#7a2430'],['#93b7dd','#182a4a'],['#dba7bd','#33222c']];
  // Lettres imaginaires : contours tirés au hasard, trois familles de formes.
  for(let k=0;k<6;k++){const x0=k*w/6+16,[a,b]=teintes[k],n=3+k%3,L=(w/6-40)/n;
   for(let i=0;i<n;i++){const x=x0+i*L,f=Math.floor(rnd()*4),y=36+rnd()*26,H=214+rnd()*30;c.save();c.translate(x+L/2,y+H/2);c.rotate((rnd()-.5)*.24);c.beginPath();const u=L*.56,v=H/2;
    if(f===0){c.moveTo(-u,v);c.lineTo(-u*.3,-v);c.lineTo(u*.35,-v*.9);c.lineTo(u,v);c.lineTo(u*.4,v*.9);c.lineTo(0,v*.25);c.lineTo(-u*.4,v)}
    else if(f===1){c.moveTo(-u,-v);c.lineTo(u,-v*.8);c.lineTo(u*.9,-v*.35);c.lineTo(0,-v*.3);c.lineTo(u,v*.5);c.lineTo(u*.6,v);c.lineTo(-u,v*.8);c.lineTo(-u*.8,v*.4);c.lineTo(0,v*.35);c.lineTo(-u,-v*.4)}
    else if(f===2)c.ellipse(0,0,u,v,0,0,tau);else{c.moveTo(-u,-v);c.lineTo(-u*.2,-v*.8);c.lineTo(0,-v*.1);c.lineTo(u*.4,-v);c.lineTo(u,-v*.7);c.lineTo(u*.3,v);c.lineTo(-u*.5,v*.9)}
    c.closePath();c.lineJoin='round';c.lineWidth=24;c.strokeStyle=b;c.stroke();c.fillStyle=a;c.fill();c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.65)';c.stroke();c.fillStyle=b;if(f===2){c.beginPath();c.ellipse(0,0,u*.3,v*.45,0,0,tau);c.fill()}else if(f===0)c.fillRect(-u*.16,-v*.45,u*.32,v*.4);c.restore()}}
 });
 const mats={
  nervure:new T.MeshLambertMaterial({map:nervures('#6b6a5e','#3a3a32','#85846f'),side:T.DoubleSide}),marron:new T.MeshLambertMaterial({map:nervures('#6e4a43','#3b2624','#875f55'),side:T.DoubleSide}),
  brun:new T.MeshLambertMaterial({map:nervures('#9a7752','#6a4e35','#b08d63'),side:T.DoubleSide}),
  beton:new T.MeshLambertMaterial({map:toile(256,256,(c,w,h)=>{c.fillStyle='#aaa699';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){c.fillStyle=i%2?'rgba(60,58,48,.07)':'rgba(255,255,240,.08)';c.fillRect(rnd()*w,rnd()*h,3+rnd()*9,6+rnd()*36)}c.fillStyle='rgba(60,58,50,.5)';c.fillRect(0,0,2,h)}),side:T.DoubleSide}),
  verre:new T.MeshStandardMaterial({color:0xa8bab4,transparent:true,opacity:.33,roughness:.18,side:T.DoubleSide,depthWrite:false}),bleu:new T.MeshStandardMaterial({color:0x1f86c4,transparent:true,opacity:.78,roughness:.25,side:T.DoubleSide,depthWrite:false}),
  bleuClair:new T.MeshStandardMaterial({color:0x9fc3cf,transparent:true,opacity:.5,roughness:.2,side:T.DoubleSide,depthWrite:false}),graff:new T.MeshLambertMaterial({map:graff,transparent:true,alphaTest:.3,side:T.DoubleSide})
 };
 for(const [type,g,pas,cote,pts] of mesures.parois||[]){
  let s=0,reste=pas/2;
  for(let i=1;i<pts.length;i++){
   const A=pts[i-1],B=pts[i],l=hypot(B[0]-A[0],B[1]-A[1]);if(l<.2)continue;
   const n=[-(B[1]-A[1])/l*cote,(B[0]-A[0])/l*cote],P=(q,h,r=0)=>[q[0]+n[0]*r,h,q[1]+n[1]*r]; // n regarde la chaussée
   const bande=(nom,a0,a1,b0,b1,r0=0,r1=0,larg=1.15,haut=1.15)=>quad(lot(nom),[P(A,a0,r0),P(B,b0,r0),P(B,b1,r1),P(A,a1,r1)],s/larg,(s+l)/larg,0,(a1-a0)/haut);
   addVerge(P(A,A[2]+.4),P(B,B[2]+.4),.18,max(2.2,A[4]-A[2]));
   if(type==='nervure'||type==='marron'||type==='bois'){
    const k=type==='marron'?'marron':type==='bois'?'brun':'nervure',so=min(.75,(A[4]-A[2])*.2);bande('beton',A[2],A[2]+so,B[2],B[2]+so,.06,.06,4);bande(k,A[2]+so,A[4],B[2]+so,B[4]);
    beam(P(A,A[4]+.04),P(B,B[4]+.04),.16,.08,type==='marron'?'#6b4a43':'#8f8c7d')
   }else if(type==='soutien'){
    bande('beton',A[2],A[4],B[2],B[4],0,0,6,3);beam(P(A,A[4]+.05),P(B,B[4]+.05),.34,.16,'#b7b3a6');
    if(A[4]-A[2]>1.7)for(const h of [.5,1])beam(P(A,A[4]+h),P(B,B[4]+h),.05,.05,'#6a7377')
   }else{
    const courbe=type==='courbe'||type==='bleu',nb=4,x=f=>courbe?.85*f*f:0,bas=type==='droit'?.35:0,yA=type==='courbe'?A[3]:A[2]+bas,yB=type==='courbe'?B[3]:B[2]+bas;
    if(type==='courbe'){const so=min(.55,(A[3]-A[2])*.3);bande('beton',A[2],A[2]+so,B[2],B[2]+so,.05,.05,4);bande('brun',A[2]+so,A[3],B[2]+so,B[3])}
    else bande('beton',A[2],A[2]+bas+.02,B[2],B[2]+bas+.02,.05,.05,4);
    for(let k=0;k<nb;k++){const f=k/nb,e=(k+1)/nb;bande(type==='bleu'?(k<2?'bleu':'bleuClair'):'verre',yA+(A[4]-yA)*f,yA+(A[4]-yA)*e,yB+(B[4]-yB)*f,yB+(B[4]-yB)*e,x(f),x(e))}
   }
   if(g){const [a0,a1,b0,b1]=g===2?[A[3]+.1,min(A[4]-.2,A[3]+2),B[3]+.1,min(B[4]-.2,B[3]+2)]:type==='courbe'?[A[2]+.35,A[3]-.05,B[2]+.35,B[3]-.05]:[A[2]+.5,min(A[4]-.25,A[2]+2.7),B[2]+.5,min(B[4]-.25,B[2]+2.7)],r=.07;
    if(a1-a0>.6)quad(lot('graff'),[P(A,a0,r),P(B,b0,r),P(B,b1,r),P(A,a1,r)],s/13*-cote,(s+l)/13*-cote,0,1)}
   // Poteaux au pas mesuré, courbés vers la route pour les parois de verre.
   if(pas){
    for(;reste<l;reste+=pas){
     const f=reste/l,q=[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f],m=k=>A[k]+(B[k]-A[k])*f,col=type==='bleu'?'#3f4a50':type==='marron'?'#7d5b52':'#cfc9b8';
     if(type==='courbe'||type==='bleu'){const y0=type==='courbe'?m(3):m(2);beam(P(q,m(2),.06),P(q,y0+.02,.06),.2,.2,col);let p=P(q,y0,.06);for(let k=1;k<=4;k++){const e=k/4,z=P(q,y0+(m(4)+.05-y0)*e,.06+.85*e*e);const u=[z[0]-p[0],z[1]-p[1],z[2]-p[2]];face([p[0]-n[1]*.09,p[1],p[2]+n[0]*.09],[p[0]+n[1]*.09,p[1],p[2]-n[0]*.09],[z[0]+n[1]*.09,z[1],z[2]-n[0]*.09],[z[0]-n[1]*.09,z[1],z[2]+n[0]*.09],col);for(const w of [-.09,.09])face([p[0]+n[1]*w,p[1],p[2]-n[0]*w],[p[0]+n[1]*w-n[0]*.2,p[1],p[2]-n[0]*w-n[1]*.2],[z[0]+n[1]*w-n[0]*.2,z[1],z[2]-n[0]*w-n[1]*.2],[z[0]+n[1]*w,z[1],z[2]-n[0]*w],col);p=z}}
     else pole(P(q,m(2),0),m(4)-m(2)+.1,.24,col)
    }
    reste-=l
   }
   s+=l
  }
 }
 for(const [k,g] of Object.entries(lots)){
  // Découpé par secteurs pour ne dessiner que ce qui est proche.
  const secteurs=new Map();for(let i=0;i<g.p.length;i+=18){const c=Math.floor(g.p[i]/160)+':'+Math.floor(g.p[i+2]/160);if(!secteurs.has(c))secteurs.set(c,{p:[],uv:[]});const e=secteurs.get(c);e.p.push(...g.p.slice(i,i+18));e.uv.push(...g.uv.slice(i/3*2,i/3*2+12))}
  for(const e of secteurs.values()){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(e.p,3));b.setAttribute('uv',new T.Float32BufferAttribute(e.uv,2));b.computeVertexNormals();const m=displayBlock(b,mats[k]);if(mats[k].transparent)m.castShadow=false}
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
