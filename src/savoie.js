// Louis-de-Savoie après les travaux. Les axes sans priorité piétonne gardent
// leurs abaissements, mais pas l'ancien marquage jaune. Les petits traits
// décoratifs sont dessinés séparément et ne définissent aucune traversée.
{
 const paint={position:[],uv:[],index:[]};
 for(const p of passagePoints.filter(q=>q.unmarked)){
  const u=cos(p.a),v=sin(p.a);
  for(const [t,s] of [[-5.3,-2.06],[-2.76,-1.1],[.22,.01],[3.67,1.82],[7.3,-.96]]){
   const angle=p.a-.55;
   for(const offset of [-.115,.115])
    traverseesRect(paint,p.x+t*u-s*v,p.z+t*v+s*u,[cos(angle),sin(angle)],[-sin(angle),cos(angle)],0,offset,.57,.135,.012)
  }
 }
 traverseesMesh(paint,new T.MeshLambertMaterial({color:'#a59f91',side:T.DoubleSide}),'Louis-de-Savoie · motifs décoratifs');
 // L'emprise des tables s'arrête avant le couloir de marche le long des bornes.
 const u=cos(-1.4135),v=sin(-1.4135);
 const pt=(t,s,h=0)=>{
  const x=242.81+t*u-s*v,z=-343.27+t*v+s*u;
  return [x,walkSurface(x,z)??groundY(x,z),z].map((q,i)=>i===1?q+h:q)
 };
 const iron='#333837',cream='#ece4cb',wood='#966836',blue='#425a75';
 function fixed(t,s,r){
  const [x,,z]=pt(t,s);terraceObstacles.push([x,z,r])
 }
 for(const t of [-2.96,.91,4.72,8.42]){
  const s=-4.31;
  pole(pt(t,s),.91,.103,iron);pole(pt(t,s,.759),.084,.113,cream);
  pole(pt(t,s,.914),.046,.122,iron);fixed(t,s,.065)
 }
 for(const t of [-2.52,2.77,7.84]){
  const s=4.52;
  pole(pt(t,s),.81,.093,iron);pole(pt(t,s,.678),.068,.099,cream);
  fixed(t,s,.056)
 }
 for(const [t,s] of [[.93,-8.64],[3.52,-8.44],[6.31,-8.75]]){
  const [x,y,z]=pt(t,s);
  const at=(a,d,h)=>[x+a*u-d*v,y+h,z+a*v+d*u];
  pole(at(0,0,-.07),.81,.083,iron);fixed(t,s,.41);
  beam(at(-.36,0,.72),at(.36,0,.72),.72,.055,cream);
  for(const k of [-1,1]){
   const a=.71*k;
   for(const f of [-.16,.16])for(const d of [-.17,.17])pole(at(a+f,d,-.08),.53,.032,wood);
   for(let j=-2;j<=2;j++)beam(at(a-.196,j*.085,.44),at(a+.196,j*.085,.44),.076,.04,wood);
   for(const d of [-.17,.17])pole(at(a+k*.18,d,.45),.38,.033,wood);
   for(const h of [.68,.81])beam(at(a+k*.18,-.205,h),at(a+k*.18,.205,h),.038,.08,cream);
   fixed(t+a,s,.225)
  }
 }
 // Deux parasols repliés vus à l'angle. Couleurs et dimensions indicatives.
 for(const [t,s] of [[1.62,-7.28],[6.22,-7.37]]){
  const [x,y,z]=pt(t,s);
  pole([x,y-.03,z],2.85,.051,'#87725d');fixed(t,s,.22);
  pole([x,y-.04,z],.14,.39,'#777674');
  for(let k=0;k<20;k++){
   const rim=(i,r,h)=>[x+r*cos(i*tau/20),y+h,z+r*sin(i*tau/20)];
   const fold=i=>rim(i,i%2?.136:.193,1.35+.095*(i%2));
   face(rim(k,.033,2.86),rim(k+1,.033,2.86),fold(k+1),fold(k),k%4<2?blue:cream)
  }
 }
 // Le panneau générique chevauchait l'angle. Recaler l'arcade contre le
 // pan réel de la maison, entre les deux sommets du volume de la rue.
 const facade=(t,n,h)=>{
  const x=235.3-.7682*t+.6402*n,z=-341.19-.6402*t-.7682*n;
  return [x,groundY(232,-344)+h,z]
 };
 for(const mid of [1.79,5.32,8.97]){
  const glass=shopTexture('restaurant','#3b4543');
  beam(facade(mid-1.69,.12,1.64),facade(mid+1.69,.12,1.64),.22,3.73,'#d7c9ae');
  shopPane(facade,mid-1.39,mid+1.39,1.14,2.12,glass);
  for(let sign of [-1,1]){
   pole(facade(mid+sign*1.49,.34,-.11),2.35,.2,'#c8b99f');
   pole(facade(mid+sign*.72,.36,.06),2.14,.045,'#4e4335')
  }
  const arc=(i,r)=>facade(mid+r*cos(i*pi/18),.35,2.2+r*.74*sin(i*pi/18));
  for(let j=0;j<18;j++){
   face(facade(mid,.35,2.18),arc(j,1.43),arc(j+1,1.43),facade(mid,.35,2.18),'#424749');
   face(arc(j,1.39),arc(j,1.59),arc(j+1,1.59),arc(j+1,1.39),j%2?'#c9bda8':'#dacbb4')
  }
  beam(facade(mid-1.42,.37,2.19),facade(mid+1.42,.37,2.19),.063,.09,'#635b4b')
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
