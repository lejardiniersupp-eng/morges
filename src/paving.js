// Seamless, world-anchored ground materials. Fixed seeds keep adjacent terrain
// tiles identical and avoid texture changes while the camera moves.
const pavingMaterials=(()=>{
 const make=(seed,kind)=>{
  const tile=canvas(512),c=tile.getContext('2d');let n=seed;
  const rand=()=>((n=n*16807%2147483647)/2147483647);
  const gravel=kind==='gravel';
  c.fillStyle=gravel?'#aaa18b':'#585a58';c.fillRect(0,0,512,512);
  // Low-frequency mineral variation, wrapped at all four edges.
  for(let i=0;i<(gravel?190:270);i++){
   let x=rand()*512,y=rand()*512,r=gravel?1.2+rand()*4.3:3+rand()*13,rx=r*(.7+rand()*.6),ry=r*(.6+rand()*.5),rot=rand()*3;
   c.fillStyle=gravel?`rgba(${rand()>.5?'222,214,194':'71,68,60'},${.035+rand()*.09})`:`rgba(${rand()>.5?'202,202,194':'25,27,27'},${.018+rand()*.045})`;
   for(let ox of [-512,0,512])for(let oy of [-512,0,512]){c.beginPath();c.ellipse(x+ox,y+oy,rx,ry,rot,0,Math.PI*2);c.fill()}
  }
  // Fine aggregate grains; tiny, irregular marks rather than directional strokes.
  for(let i=0;i<(gravel?2400:3300);i++){
   let x=rand()*512,y=rand()*512,r=gravel?.35+rand()*1.2:.22+rand()*.75;
   let shade=rand();c.fillStyle=gravel?(shade>.53?'#ded4ba':'#514e45'):(shade>.55?'#a1a19a':'#252827');
   c.globalAlpha=gravel?.12+rand()*.25:.075+rand()*.19;
   c.beginPath();c.ellipse(x,y,r*(.7+rand()*.8),r*(.65+rand()*.75),rand()*Math.PI,0,Math.PI*2);c.fill()
  }
  c.globalAlpha=1;
  if(!gravel){
   // Soft, sparse resurfacing patches. Their edges stay diffuse and carry no
   // lines that could read as lane paint or create a visible tile boundary.
   for(let i=0;i<13;i++){
    let x=rand()*512,y=rand()*512,w=18+rand()*66,h=12+rand()*38,angle=rand()*Math.PI;
    c.fillStyle=rand()>.5?'rgba(35,37,36,.09)':'rgba(185,185,177,.055)';
    for(let ox of [-512,0,512])for(let oy of [-512,0,512]){
     c.beginPath();c.ellipse(x+ox,y+oy,w,h,angle,0,Math.PI*2);c.fill()
    }
   }
   // Rare, short aggregate joints: broken and very faint, never full-width.
   for(let i=0;i<18;i++){
    let x=rand()*512,y=rand()*512,dx=(rand()-.5)*14,dy=(rand()-.5)*10;
    c.strokeStyle='rgba(28,29,29,.12)';c.lineWidth=.45+rand()*.5;
    for(let ox of [-512,0,512])for(let oy of [-512,0,512]){
     c.beginPath();c.moveTo(x+ox,y+oy);c.lineTo(x+dx+ox,y+dy+oy);c.stroke()
    }
   }
  }
  return tile
 };
 return {asphalt:make(73129,'asphalt'),gravel:make(98177,'gravel'),service:make(34111,'service')}
})();
const pavingPatterns=new WeakMap();
function pavingPattern(c,kind){
 let key=kind==='track'||kind==='path'?'gravel':kind==='service'?'service':'asphalt';
 let p=pavingPatterns.get(c.canvas);
 if(!p){p={};pavingPatterns.set(c.canvas,p)}
 if(!p[key]){
   p[key]=c.createPattern(pavingMaterials[key],'repeat');
   const scale=key==='gravel'?.0098:.021;
   p[key].setTransform(new DOMMatrix().scale(scale,scale))
  }
 return p[key]
}
// Cobblestone courses and granite bands, oriented along each street section.
const paverPattern=(()=>{
 const tile=canvas(512),c=tile.getContext('2d');
 let n=71;const rand=()=>((n=n*16807%2147483647)/2147483647);
 c.fillStyle='#77716b';c.fillRect(0,0,512,512);
 for(let j=0;j<16;j++)for(let i=-1;i<10;i++){
  let x=i*51.2+(j%2)*25.6,y=j*32,v=rand();
  c.fillStyle='hsl('+(12+rand()*24)+','+(5+rand()*13)+'%,'+(52+18*v)+'%)';
  c.beginPath();c.roundRect(x+1,y+1,49.4,30.5,3);c.fill();
  c.fillStyle='#fff3';c.fillRect(x+3,y+1,44,1.6);
  c.fillStyle='#27190736';c.fillRect(x+2,y+30,46,1.4)
 }
 return tile
})();
function pedestrianSurface(c,x,z,w,h,detail,overview){
 for(let [j,path] of shops.axes.entries()){
  for(let i=1;i<path.length;i++){
   let [a,b]=path[i-1],[u,v]=path[i],len=hypot(u-a,v-b);
   if(min(a,u)>x+w+13||max(a,u)<x-13||min(b,v)>z+h+13||max(b,v)<z-13)continue;
   c.save();c.translate(a,b);c.rotate(Math.atan2(v-b,u-a));
   let D=j?5.3:10;
   c.fillStyle=overview?'#e9e2d5':j?'#b7b2a8':'#c1b4a5';c.fillRect(-.2,-D,len+.45,D*2);
   if(!overview){
    if(detail&&!j){
     let p=c.createPattern(paverPattern,'repeat');p.setTransform(new DOMMatrix().scale(.0046,.0046));c.fillStyle=p
    }else c.fillStyle=j?'#aca99f':'#aa9183';
    c.fillRect(-.3,-2.82,len+.61,5.64);
    for(let side of [-1,1]){
     c.fillStyle='#d7cdba';c.fillRect(-.18,2.82*side,len+.36,.34*side);
     c.fillStyle='#7f776d';c.fillRect(-.19,3.1*side,len+.38,.06*side);
     if(detail)for(let s=.8;s<len;s+=6.7){
      c.fillStyle='#494544';c.fillRect(s,side*2.82,.39,side*.29);
      for(let f=.03;f<.37;f+=.065){c.fillStyle='#8f8b83';c.fillRect(s+f,side*2.83,.02,side*.26)}
     }
    }
   }
   c.restore()
  }
 }
}
// Draw each mapped way as one continuous surface. Junctions are resolved by road rank in ground.js.
function paveRoad(c,k,width,path,detail,overview){
 if(k==='river'||k==='stream'||k==='ditch'||k==='pier'||!path||path.length<4)return false;
 const palette={
  motorway:overview?'#777a78':'#595c5b',primary:overview?'#787b79':'#5b5e5d',
  secondary:overview?'#7a7c7a':'#5e615f',tertiary:overview?'#7d7e7c':'#606260',
  minor:overview?'#80817e':'#626361',busway:overview?'#777d7c':'#5b6261',
  service:overview?'#85847f':'#64635e',path:overview?'#d4cdbc':'#a9a18e',
  track:overview?'#c4baa0':'#9b947f',rail:overview?'#837e75':'#69665f'
 };
 c.beginPath();trace(c,path,false);c.lineCap=c.lineJoin='round';
 c.strokeStyle=palette[k]||palette.minor;c.lineWidth=max(k==='rail'?3.2:0.8,width);c.stroke();
 if(detail&&!overview&&k!=='rail'){
  // A restrained pass over the same road footprint keeps crossings from
  // accumulating multiple opaque outlines or conspicuous texture seams.
  let pat=pavingPattern(c,k);
   if(pat){c.save();c.globalAlpha=(k==='path'||k==='track')?.27:.24;c.strokeStyle=pat;
   c.lineWidth=max(k==='rail'?3.2:0.8,width);c.stroke();c.restore()}
 }
 return true
}
