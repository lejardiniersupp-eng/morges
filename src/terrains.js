// Terrains de sport : place, orientation, sport et sol relevés (usine/terrains.py), lignes aux cotes officielles.
// Fonction hissée : ground() l'appelle avant l'exécution de ce module.
function peindreTerrains(c,x,z,w,h,detail,overview){
 for(const [sport,sol,px,pz,L,W,a,nb,rgb] of mesures.terrains||[]){
  const R=hypot(L,W)/2+2;if(px+R<x||px-R>x+w||pz+R<z||pz-R>z+h)continue;
  c.save();c.translate(px,pz);c.rotate(a);c.lineCap='butt';c.lineJoin='miter';
  const m=(rgb[0]+rgb[1]+rgb[2])/3||120,f=clamp(m*.84,58,150)/m,fond=['#6f8a4b','#4f7a4c',`rgb(${rgb.map(v=>v*f|0)})`,'#b0633f','#d3c29a','#aca18a'][sport===7&&sol===1?2:sol];
  if(sol){c.globalAlpha=sol===1?.8:1;c.fillStyle=fond;c.fillRect(-L/2,-W/2,L,W);c.globalAlpha=1;
   if(detail&&!overview){c.globalAlpha=.3;c.fillStyle=pavingPattern(c,sol>3?'path':'service');c.fillRect(-L/2,-W/2,L,W);c.globalAlpha=1}
  }else if(sport===0&&!overview){
   // Bandes de tonte dans la largeur.
   for(let i=0;i<Math.floor(L/5.5);i+=2){c.fillStyle='#d6e5a81c';c.fillRect(-L/2+i*5.5,-W/2,5.5,W)}
  }
  if(!overview){
   c.strokeStyle='#f3f3eadd';c.lineWidth=sport===0?.12:.05;
   const cadre=(a,b,l,k)=>c.strokeRect(a,b,l,k),trait=(a,b,u,v)=>{c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()},arc=(a,b,r,d=0,e=tau)=>{c.beginPath();c.arc(a,b,r,d,e);c.stroke()};
   if(sport===0||sport===3){
    const l=L-2,k=W-2,s=clamp(min(l/105,k/68),.2,1);cadre(-l/2,-k/2,l,k);trait(0,-k/2,0,k/2);arc(0,0,9.15*s);
    for(const e of [-1,1]){
     const p=min(16.5*s,l*.2),q=min(40.3*s,k*.75);cadre(e<0?-l/2:l/2-p,-q/2,p,q);if(s>.55)cadre(e<0?-l/2:l/2-5.5*s,-9.16*s,5.5*s,18.3*s)
    }
   }else if(sport===1){
    // Terrains jumeaux : chacun tient dans une moitié du contour, en travers.
    for(let i=0;i<nb;i++){
     c.save();if(nb>1){c.translate(-L/2+(i+.5)*L/nb,0);c.rotate(pi/2)}
     const A=nb>1?W:L,B=nb>1?L/nb:W,s=clamp(min((A-1)/28,(B-1)/15),.4,1),l=28*s,k=15*s;cadre(-l/2,-k/2,l,k);trait(0,-k/2,0,k/2);arc(0,0,1.8*s);
     for(const e of [-1,1]){cadre(e<0?-l/2:l/2-5.8*s,-2.45*s,5.8*s,4.9*s);arc(e*(l/2-5.8*s),0,1.8*s);arc(e*(l/2-1.57*s),0,6.75*s,e<0?-1.32:pi-1.32,e<0?1.32:pi+1.32)}
     c.restore()
    }
   }else if(sport===2){
    const n=max(1,min(nb,Math.floor(L/15))),pas=L/n;
    for(let i=0;i<n;i++){
     c.save();if(n>1){c.translate(-L/2+(i+.5)*pas,0);c.rotate(pi/2)}
     cadre(-11.885,-5.485,23.77,10.97);cadre(-11.885,-4.115,23.77,8.23);for(const e of [-6.4,6.4])trait(e,-4.115,e,4.115);trait(-6.4,0,6.4,0);
     c.restore()
    }
   }else if(sport===4||sport===5){const l=sport===4?18:16,k=l/2;c.strokeStyle=sport===5?'#2b5c93':'#f3f3ea';cadre(-l/2,-k/2,l,k);if(sport===4)trait(0,-k/2,0,k/2)}
   else if(sport===6){c.strokeStyle='#7d6a50';c.lineWidth=.16;const n=max(1,Math.round(W/3.6));for(let i=0;i<=n;i++)trait(-L/2,-W/2+W*i/n,L/2,-W/2+W*i/n)}
  }
  c.restore()
 }
}
for(const [sport,,px,pz,L,W,a,nb] of mesures.terrains||[]){
 const ca=cos(a),sa=sin(a),P=(s,t,y)=>{const x=px+s*ca-t*sa,z=pz+s*sa+t*ca;return [x,groundY(x,z)+y,z]},blanc='#eeeeea';
 if(sport===0||sport===3){
  const large=L>80?7.32:L>45?5:3,haut=L>80?2.44:2;
  for(const e of [-1,1]){
   const s=e*(L/2-1);for(const t of [-1,1])beam(P(s,t*large/2,0),P(s,t*large/2,haut),.1,.1,blanc);
   beam(P(s,-large/2,haut),P(s,large/2,haut),.1,.1,blanc);for(const t of [-1,1])beam(P(s,t*large/2,haut),P(s+e*1.1,t*large/2,.05),.04,.04,'#d5d6d2');
   beam(P(s+e*1.1,-large/2,.05),P(s+e*1.1,large/2,.05),.04,.04,'#d5d6d2')
  }
 }else if(sport===1){
  const A=nb>1?W:L,B=nb>1?L/nb:W,l=28*clamp(min((A-1)/28,(B-1)/15),.4,1);
  for(let i=0;i<nb;i++)for(const e of [-1,1]){
   const o=nb>1?-L/2+(i+.5)*L/nb:0,s=e*(l/2+.9),Q=(u,t,y)=>nb>1?P(o-t,u,y):P(u,t,y);
   beam(Q(s,0,0),Q(s,0,3.1),.14,.14,'#4c5357');beam(Q(s,0,3.05),Q(s-e*1.9,0,3.35),.1,.1,'#4c5357');beam(Q(s-e*1.95,-.9,3.45),Q(s-e*1.95,.9,3.45),.05,1.05,'#f1f1ee');
   for(const [m,n] of [[-.22,-.22],[.22,.22]])beam(Q(s-e*2,m,3.05),Q(s-e*2.45,n,3.05),.03,.03,'#d4562c');beam(Q(s-e*2.45,-.22,3.05),Q(s-e*2.45,.22,3.05),.03,.03,'#d4562c')
  }
 }else if(sport===2||sport===4||sport===5){
  const n=sport===2?max(1,min(nb,Math.floor(L/15))):1,haut=sport===2?1:sport===4?2.43:2.43,d=sport===2?6.4:sport===4?5.2:4.8;
  for(let i=0;i<n;i++){
   const o=n>1?-L/2+(i+.5)*L/n:0,Q=(t,y)=>n>1?P(o+t,0,y):P(o,t,y);
   for(const t of [-d,d])beam(Q(t,0),Q(t,haut+.08),.09,.09,'#3c4a45');beam(Q(-d,haut),Q(d,haut),.03,.07,blanc);
   for(let k=1;k<(sport===2?8:7);k++){const y=haut-k*.13;beam(Q(-d,y),Q(d,y),.012,.014,'#2a2f2e')}
  }
 }
}
