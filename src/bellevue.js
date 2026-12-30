// Chemin Bellevue : banc rouge et mur bas à clôture, relevés Street View 12/2022
// et loupes SWISSIMAGE 2026 (0,08 m/pixel, repère tourné de −0,1753 rad).
// Chargé après trottoirs.js et warnery.js ; les volumes restent dans le lot mobilier.
{
 const p={x:-4.46,z:-1097.5,a:-.1753};
 const at=(t,s)=>{const x=p.x+t*Math.cos(p.a)-s*Math.sin(p.a),z=p.z+t*Math.sin(p.a)+s*Math.cos(p.a);return [x,groundY(x,z),z]};
 const stone=['#746e62','#80796d','#6f695e','#7b7569','#867e71'];
 const mortar='#554f47',cap='#9a9284',fence='#263d35',wire='#405b4c';
 // Un seul muret courbe, relevé dans la loupe N126 en coordonnées
 // longitudinales (t) et latérales (s) par rapport à l'axe du passage.
 const wall=[[-10,-13.8],[-8.9,-10],[-7.5,-8.2],[-6,-7.55],[-4.2,-7.1],[-1.6,-7.22],[.4,-7.6],[2.3,-8.53],[5.5,-10.8]];
 function run(points,wireTop=true){
  for(let j=1;j<points.length;j++){
   const [ta,sa]=points[j-1],[tb,sb]=points[j],a=at(ta,sa),b=at(tb,sb),len=Math.hypot(tb-ta,sb-sa);
   if(len<.1)continue;
   // Maçonnerie en segments courts, chaperon continu et joint discret.
   const n=Math.ceil(len/.72);
   for(let k=0;k<n;k++){
    const f=k/n,g=(k+1)/n,lerp=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q];
    const q=lerp(f),r=lerp(g),h=.72;
    beam([q[0],q[1]+h*.5,q[2]],[r[0],r[1]+h*.5,r[2]],.39,h,stone[(j+k)%stone.length]);
    beam([q[0],q[1]+.755,q[2]],[r[0],r[1]+.755,r[2]],.47,.12,cap);
    if(k>0)beam(lerp(f-.003),lerp(f+.003),.396,1.35,mortar)
   }
   if(wireTop){
    const posts=Math.max(1,Math.ceil(len/1.55));
    for(let k=0;k<=posts;k++){
     const f=k/posts,x=a[0]+(b[0]-a[0])*f,z=a[2]+(b[2]-a[2])*f,y=groundY(x,z)+.81;
     pole([x,y,z],1.12,.052,fence)
    }
    for(const h of [1.04,1.2,1.36,1.52,1.68])beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.012,.012,wire);
    for(const h of [.88,1.83])beam([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.045,.045,fence);
    // Mesh rendered as fine vertical wires between the top and bottom rails.
    const count=Math.ceil(len/.14);
    for(let k=1;k<count;k++){
     const f=k/count,x=a[0]+(b[0]-a[0])*f,z=a[2]+(b[2]-a[2])*f,y=groundY(x,z);
     pole([x,y+.91,z],.88,.012,wire)
    }
    addVerge(a,b,.18,1.91)
   }else addVerge(a,b,.22,.84)
  }
 }
 run(wall,true);
 // Red slatted bench on the N126 sidewalk, just inside the wall.
 {
  const t=-1.26,s=-6.34,x=p.x+t*Math.cos(p.a)-s*Math.sin(p.a),z=p.z+t*Math.sin(p.a)+s*Math.cos(p.a),y=walkSurface(x,z)??groundY(x,z),red=new T.MeshStandardMaterial({color:0xa52d31,roughness:.74}),
   redDark=new T.MeshStandardMaterial({color:0x852328,roughness:.8}),concrete=new T.MeshStandardMaterial({color:0x77756e,roughness:.93});
  const add=(geo,mat,dx,dy,dz,name)=>{
   const m=new T.Mesh(geo,mat);m.position.set(x+dx*cos(p.a)-dz*sin(p.a),y+dy,z+dx*sin(p.a)+dz*cos(p.a));m.rotation.y=-p.a;m.castShadow=true;m.receiveShadow=true;m.name=name;scene.add(m);registerStreetProp(m)
  };
  // Two compact concrete end supports; seat boards run along the curb.
  for(const dx of [-.58,.58])add(new T.BoxGeometry(.27,.39,.31),concrete,dx,.205,0,'Pied béton du banc Bellevue');
  for(let i=0;i<4;i++)add(new T.BoxGeometry(1.72,.075,.105),i%2?redDark:red,0,.445,-.17+i*.112,'Latte rouge du banc Bellevue');
  // Short backrest keeps the simple low street bench silhouette.
  for(const dx of [-.58,.58])add(new T.BoxGeometry(.12,.48,.12),concrete,dx,.71,-.23,'Montant béton du banc Bellevue');
  for(let i=0;i<2;i++)add(new T.BoxGeometry(1.72,.075,.09),i?redDark:red,0,.76+i*.19,-.23,'Dossier rouge du banc Bellevue');
  const end=(d)=>[x+d*Math.cos(p.a),y,z+d*Math.sin(p.a)];
  addVerge(end(-.83),end(.83),.235,.98)
 }
 // Flush only the geometry accumulated above into the same street material batch.
 for(const [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
