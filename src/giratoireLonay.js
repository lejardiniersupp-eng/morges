// Îlot central du giratoire de l'avenue de Lonay, observé en août 2024.
// Le bord extérieur reste à 6,5 m du centre : les axes de chaussée les plus
// proches sont à environ 11 m (largeur 6,5 m), ce qui laisse une marge aux voies.
(()=>{
 const cx=1102.65,cz=-1593,base=groundY(cx,cz),p={p:[],c:[]};
 const color=s=>new T.Color(s).toArray();
 function tri(a,b,c,col){const v=color(col);for(const q of [a,b,c]){p.p.push(...q);p.c.push(...v)}}
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
 function ring(r0,r1,y0,y1,colors,steps=128){
  for(let i=0;i<steps;i++){
   const a=i*Math.PI*2/steps,b=(i+1)*Math.PI*2/steps;
   const point=(r,t,y)=>{const x=cx+Math.cos(t)*r,z=cz+Math.sin(t)*r;return [x,groundY(x,z)+y-base,z]};
   const col=colors[i%colors.length];
   quad(point(r0,a,y0),point(r1,a,y1),point(r1,b,y1),point(r0,b,y0),col);
  }
 }
 // Three fine courses of pale granite set in concentric arcs.
 const granite=['#c9c7c0','#d7d4cc','#bcbab4','#e0ddd5','#c4c1b9','#d2d0c8'];
 for(let j=0;j<8;j++)ring(4.83+j*.21,5.04+j*.21,base+.039,base+.04,granite,167+j*3);
 for(let i=0;i<10;i++)ring(.483*i,.483*(i+1),base+.158,base+.158,['#918c7f'],72);
 // Low grey stone curb with a subdued top arris.
 ring(4.82,4.86,base+.19,base+.04,['#777a78','#898b88','#6f7472'],128);
 ring(4.68,4.82,base+.19,base+.19,['#a4a49e','#b5b3ac'],128);
 // Pebble bed: sparse flattened, irregular stones with restrained warm-grey tones.
 const pebble=['#969791','#aaa99f','#777b79','#c0b9aa','#8e918d','#b0a898'];
 let seed=170824;const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 for(let i=0;i<540;i++){
  const a=rand()*Math.PI*2,r=Math.sqrt(rand())*4.65,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
  const sx=.07+rand()*.16,sz=.055+rand()*.12,h=.025+rand()*.04,y=groundY(x,z)+.163;
  const sides=5+Math.floor(rand()*3),c=pebble[Math.floor(rand()*pebble.length)];
  for(let k=0;k<sides;k++){
   const aa=k*Math.PI*2/sides,bb=(k+1)*Math.PI*2/sides;
   tri([x,y+h,z],[x+Math.cos(aa)*sx,y+h*.18,z+Math.sin(aa)*sz],
       [x+Math.cos(bb)*sx,y+h*.18,z+Math.sin(bb)*sz],c);
  }
 }
 // Small low plants and fine grass tufts, kept clear of the sculpture's feet.
 for(let i=0;i<34;i++){
  const a=rand()*Math.PI*2,r=.85+Math.sqrt(rand())*3.45,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
  const y=groundY(x,z)+.16,h=.26+rand()*.52,w=.025+rand()*.025,ang=rand()*Math.PI;
  const dx=Math.cos(ang)*w,dz=Math.sin(ang)*w,lean=(rand()-.5)*.16;
  tri([x-dx,y,z-dz],[x+dx,y,z+dz],[x+lean,y+h,z+lean],'#78805c');
  if(i%3===0){tri([x-dz,y+.01,z+dx],[x+dz,y+.01,z-dx],[x-lean,y+h*.72,z-lean],'#96936b');}
 }
 displayBlock(buffer(p),new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:.01,side:T.DoubleSide})).name='Giratoire de Lonay : pavés, galets et plantations';

 // Collision perimeter and three slim feet for the original rust-metal sculpture.
 const pt=(r,a,y)=>{const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;return [x,groundY(x,z)+y,z]};
 for(let i=0;i<32;i++){
  const a=i*Math.PI*2/32,b=(i+1)*Math.PI*2/32;
  addVerge(pt(4.8,a,.08),pt(4.8,b,.08),.08,.2);
 }
 const metal={p:[],c:[]};
 function rod(a,b,r0,r1,col){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1;
  const horiz=Math.hypot(dx,dz)||1;let ux=-dz/horiz,uz=dx/horiz;if(Math.hypot(ux,uz)<.01){ux=1;uz=0}
  const vx=dy*uz-dz*0,vy=-dx*uz+dz*ux,vz=dx*0-dy*ux,n=Math.hypot(vx,vy,vz)||1;
  const v=[vx/n,vy/n,vz/n],u=[ux,0,uz],s=7,colv=color(col);
  for(let i=0;i<s;i++){
   const t=i*Math.PI*2/s,q=(i+1)*Math.PI*2/s;
   const at=(c,r)=>[a[0]+u[0]*Math.cos(c)*r0+v[0]*Math.sin(c)*r0,a[1]+u[1]*Math.cos(c)*r0+v[1]*Math.sin(c)*r0,a[2]+u[2]*Math.cos(c)*r0+v[2]*Math.sin(c)*r0];
   const bt=(c,r)=>[b[0]+u[0]*Math.cos(c)*r1+v[0]*Math.sin(c)*r1,b[1]+u[1]*Math.cos(c)*r1+v[1]*Math.sin(c)*r1,b[2]+u[2]*Math.cos(c)*r1+v[2]*Math.sin(c)*r1];
   const aa=at(t),ab=at(q),ba=bt(t),bb=bt(q);
   for(const vtx of [aa,ba,bb,aa,bb,ab]){metal.p.push(...vtx);metal.c.push(...colv)}
  }
 }
 const rust=['#754a34','#89553a','#69432f','#986044'];
 const feet=[];
 for(let i=0;i<3;i++){
  const a=-Math.PI/2+i*Math.PI*2/3,foot=pt(1.49,a,.14),joint=pt(.3,a+.16,.88),top=pt(.08,a+.25,1.92);
  feet.push(foot);rod(foot,joint,.055,.039,rust[i]);rod(joint,top,.039,.026,rust[(i+1)%4]);
  const fork=pt(.58,a+.22,1.48);rod(joint,fork,.029,.018,rust[(i+2)%4]);
  const twig=pt(.42,a+.34,2.22);rod(fork,twig,.018,.009,rust[(i+3)%4]);
 }
 const crown=pt(.02,.1,1.96);
 rod(pt(.3,.4,1.2),crown,.025,.014,rust[1]);
 rod(pt(.3,2.5,1.3),pt(.5,2.8,2.15),.026,.01,rust[0]);
 rod(pt(.3,4.6,1.22),pt(.42,4.1,2.08),.023,.01,rust[2]);
 for(const foot of feet)addVerge(foot,pt(.3,Math.atan2(foot[2]-cz,foot[0]-cx),.9),.065,1.55);
 const sculpture=displayBlock(buffer(metal),new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.68,side:T.DoubleSide}));
 sculpture.name='Sculpture abstraite en branches de métal rouillé';
})();
