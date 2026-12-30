// Piscines, bassins et rives du lac d'après la carte officielle 2026, la photo et le laser (usine/eaux.py).
// Fonction hissée : ground() l'appelle avant l'exécution de ce module.
function peindreEaux(c,x,z,w,h,detail,overview){
 const e=mesures.eaux;if(!e)return;
 for(const q of e.bassins)q.b||=bounds(q[2]);for(const q of e.rives)q.b||=bounds(q[1]);
 const ici=({b:[l,t,r,b]},m)=>l<x+w+m&&r>x-m&&t<z+h+m&&b>z-m;
 for(const q of e.rives)if(ici(q,9)&&q[0]<2){
  c.beginPath();trace(c,q[1],false);c.lineCap='butt';c.lineJoin='round';
  if(q[0]===1){c.strokeStyle='#b9ae97';c.lineWidth=11;c.stroke();if(detail&&!overview){c.save();c.globalAlpha=.55;c.strokeStyle=pavingPattern(c,'path');c.stroke();c.restore()}}
  else{c.strokeStyle='#7f7d76';c.lineWidth=5.2;c.stroke()}
 }
 for(const q of e.bassins)if(ici(q,3)){
  c.beginPath();trace(c,q[2]);c.lineJoin='miter';
  c.strokeStyle=q[0]===2?'#8f8f89':'#d2ccbe';c.lineWidth=q[0]===1?3.6:1;c.stroke();
  c.fillStyle=q[0]===2?'#46584f':'#6fbccd';c.fill()
 }
}
if(mesures.eaux){
 let n=9137;const al=()=>((n=n*16807%2147483647)/2147483647);
 const eau=new T.MeshPhongMaterial({color:0x62bdd2,shininess:90,specular:0x9fc6cf,transparent:true,opacity:.86}),trouble=new T.MeshPhongMaterial({color:0x46584f,shininess:40,specular:0x55665f});
 for(const [genre,,p] of mesures.eaux.bassins){
  const forme=new T.Shape();for(let i=0;i<p.length;i+=2)i?forme.lineTo(p[i],-p[i+1]):forme.moveTo(p[i],-p[i+1]);
  const g=new T.ShapeGeometry(forme);g.rotateX(-pi/2);let y=-99,cx=0,cz=0;
  for(let i=0;i<p.length;i+=2){y=max(y,groundY(p[i],p[i+1]));cx+=p[i]*2/p.length;cz+=p[i+1]*2/p.length}
  g.translate(0,y+.05,0);displayBlock(g,genre===2?trouble:eau).castShadow=false;
  // Margelle en pierre claire tout autour.
  for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;beam([p[i],y+.03,p[i+1]],[p[j],y+.03,p[j+1]],genre===2?.22:.42,.12,genre===2?'#93938d':'#d8d2c4')}
  if(genre===1){
   // Lignes d'eau : bassin sportif de 50 m, huit couloirs environ.
   let best=0,k=0;for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length,l=hypot(p[j]-p[i],p[j+1]-p[i+1]);if(l>best){best=l;k=i}}
   const j=(k+2)%p.length,ux=(p[j]-p[k])/best,uz=(p[j+1]-p[k+1])/best,s=(cx-p[k])*-uz+(cz-p[k+1])*ux>0?1:-1,large=2*abs((cx-p[k])*-uz+(cz-p[k+1])*ux);
   if(large<23)for(let d=large/9;d<large-1;d+=large/9)beam([p[k]-uz*s*d+ux*.4,y+.08,p[k+1]+ux*s*d+uz*.4],[p[j]-uz*s*d-ux*.4,y+.08,p[j+1]+ux*s*d-uz*.4],.13,.09,'#d8483a')
  }
 }
 // Enrochement : blocs de calcaire irréguliers le long de la rive, posés entre l'eau et le chemin.
 const bloc=new T.IcosahedronGeometry(1,0),pierre=new T.MeshLambertMaterial({color:0xffffff}),lots=new Map(),m=new T.Matrix4(),r=new T.Quaternion(),e3=new T.Euler();
 for(const [genre,p] of mesures.eaux.rives)if(genre===0)for(let i=2;i<p.length;i+=2){
  const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],l=hypot(dx,dz);if(l<.2)continue;
  for(let t=0;t<l;t+=.74)for(let k=0;k<3;k++){
   const o=-.5+k*1.3+(al()-.5)*.9,x=p[i-2]+dx*(t+al()*.5)/l-dz/l*o,z=p[i-1]+dz*(t+al()*.5)/l+dx/l*o,s=.38+al()*.46,y=max(groundY(x,z),.02);
   if(y>2.6)continue;const c=Math.floor(x/64)+':'+Math.floor(z/64);if(!lots.has(c))lots.set(c,[]);
   lots.get(c).push([m.compose(new T.Vector3(x,y+s*.22,z),r.setFromEuler(e3.set(al()*3,al()*6,al()*3)),new T.Vector3(s*1.25,s*.72,s)).clone(),.3+al()*al()*.42])
  }
 }
 for(const L of lots.values()){
  const g=new T.InstancedMesh(bloc,pierre,L.length),c=new T.Color();L.forEach(([q,v],i)=>{g.setMatrixAt(i,q);g.setColorAt(i,c.setRGB(v,v*.97,v*.91))});
  g.computeBoundingSphere();g.userData.bounds={center:g.boundingSphere.center,radius:g.boundingSphere.radius};g.receiveShadow=true;g.castShadow=false;g.visible=false;scene.add(g);renderBlocks.push(g)
 }
}
