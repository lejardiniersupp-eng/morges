// Îlot central du giratoire La Tour, d'après SWISSIMAGE 2026.
// Centre local relevé : -325.45, -741.74. Aucun obstacle circulaire invisible.
(()=>{
 const cx=-325.45,cz=-741.74,geo={p:[],c:[]};
 const color=s=>new T.Color(s).toArray();
 function tri(a,b,c,shade){const col=color(shade).map(v=>v*.64);for(const q of [a,b,c]){geo.p.push(...q);geo.c.push(...col)}}
 function quad(a,b,c,d,shade){tri(a,b,c,shade);tri(a,c,d,shade)}
 function point(r,a,h=0){const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;return [x,groundY(x,z)+h,z]}
 function ring(r0,r1,h0,h1,colors,steps=160){
  for(let i=0;i<steps;i++){
   const a=i*Math.PI*2/steps,b=(i+1)*Math.PI*2/steps,shade=colors[i%colors.length];
   quad(point(r0,a,h0),point(r1,a,h1),point(r1,b,h1),point(r0,b,h0),shade)
  }
 }
 // Granit beige, posé en petites couronnes autour du disque planté.
 const stone=['#d6d0c0','#c8c1b1','#e0daca','#cfc8b8','#d9d3c4','#c5beae'];
 for(let j=0;j<7;j++)ring(3.05+j*.47,3.05+(j+1)*.47,.055,.055,stone,160+j*4);
 // Terre végétalisée au centre, découpée en triangles pour suivre le terrain.
 const grass=['#789454','#829b5b','#71884d','#879f61'];
 for(let i=0;i<128;i++){
  const a=i*Math.PI*2/128,b=(i+1)*Math.PI*2/128;
  tri(point(0,0,.075),point(3.04,a,.075),point(3.04,b,.075),grass[i%grass.length]);
 }
 // Bordure extérieure basse en pierre grise; elle reste visuelle seulement.
 ring(6.4,6.4,.002,.068,['#777a76','#8b8b84','#6e736f','#9a988e'],160);
 ring(6.28,6.40,.068,.068,['#b3afa4','#c5c0b4','#a8a69c'],160);
 const island=displayBlock(buffer(geo),new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,side:T.DoubleSide}));
 island.name='Giratoire La Tour : anneau de granit et disque planté';

 // Arbre déjà fourni par le relevé de surface 2026, dans mesures.arbres.
 // Les murs de Cart. La rive nord suit la limite OSM, le talus opposé
 // est estimé par les ruptures de pente swissALTI3D et le panorama de 2013.
 const stoneMap=canvas(512),c=stoneMap.getContext('2d');
 let seed=531;
 const roll=()=>((seed=seed*16807%2147483647)/2147483647);
 c.fillStyle='#615f56';c.fillRect(0,0,512,512);
 for(let j=0;j<10;j++){
  for(let x=-.5*86*(j%2);x<512;){
   const w=Math.min(512-x,56+roll()*88);
   c.fillStyle='hsl('+(31+roll()*12)+',9%,'+(40+roll()*21)+'%)';
   c.beginPath();c.roundRect(x+1,j*51.2+1,max(.1,w-2),49,3);c.fill();
   c.fillStyle='#e4ddbb68';c.fillRect(x+3,j*51.2+2,max(.1,w-6),2.5);
   x+=w
  }
 }
 for(let i=0;i<34000;i++){
  c.fillStyle=roll()>.4?'#191b1633':'#fdf8d831';
  c.fillRect(roll()*512,roll()*512,1+roll()*3,1+roll()*2)
 }
 // Lierre retombant, au sommet des moellons.
 for(let i=0;i<35;i++){
  let x=512*roll(),len=25+roll()**2*212;
  for(let y=0;y<len;y+=1.6){
   x+=3*roll()-1.5;
   c.fillStyle=['#425325','#65763f','#5c6228','#354024'][Math.floor(roll()*4)];
   c.beginPath();c.ellipse(x+24*(roll()-.5),y,3+5*roll(),5+roll()*5,roll()*3,0,tau);c.fill()
  }
 }
 const tex=new T.CanvasTexture(stoneMap);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
 const wall={position:[],uv:[],index:[]};
 function retaining(a,b,h1,h2,collide){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),n=Math.ceil(len/.77);
  const loc=t=>{
   const x=a[0]+dx*t,z=a[1]+dz*t;
   return [x,groundY(x,z),z]
  };
  let last=null;
  for(let i=0;i<=n;i++){
   const t=i/n,p=loc(t),h=h1*(1-t)+h2*t;
   // La couvertine suit une pente régulière et non les pics du talus.
   const y0=groundY(...a)+h1,y1=groundY(...b)+h2;
   const q=[p[0],y0+(y1-y0)*t,p[2]],k=wall.position.length/3;
   wall.position.push(p[0],min(p[1]-.42,q[1]-.38),p[2],...q);
   wall.uv.push(len*t/3.4,1-clamp(q[1]-p[1]+.42,.38,4.25)/4.28,len*t/3.4,1);
   if(i){
    wall.index.push(k-2,k-1,k,k-1,k+1,k);
    beam(last,q,.33,.14,'#958f7b');
    if(collide)addVerge(loc((i-1)/n),p,.13,h)
   }
   last=q
  }
 }
 retaining([-229.2,-723.79],[-210.86,-716.59],.67,2.47,false);
 retaining([-210.86,-716.59],[-199.15,-712],2.47,3.61,false);
 retaining([-199.15,-712],[-194.91,-710.57],3.61,.83,false);
 const cart=(t,s)=>[-199.93+t*.91973-s*.39255,-706.72+t*.39255+s*.91973];
 retaining(cart(-10.1,5.12),cart(-2.5,5.12),.42,1.76,true);
 retaining(cart(-2.5,5.12),cart(3.4,5.55),1.76,3.5,true);
 traverseesMesh(wall,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}),'Cart · murs de soutènement et lierre');
 // La rambarde suit le bord de la chaussée au-delà du dégagement des bandes.
 const railing=(t,h)=>{
  let [x,z]=cart(t,3.42+.043*(t-3));
  return [x,(walkSurface(x,z)??groundY(x,z))+h,z]
 };
 for(let j=0;j<4;j++){
  const t=3.03+j*1.66;
  pole(railing(t,0),.94,.068,'#d6d8d3');
  if(j<3){
   for(const h of [.39,.91])beam(railing(t,h),railing(t+1.66,h),.051,.054,'#e4e4df');
   addVerge(railing(t,0),railing(t+1.66,0),.043,.94)
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
})();
