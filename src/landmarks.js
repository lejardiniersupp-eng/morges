// Baked, sectorized street furniture. Beam endpoints are XYZ, in local metres.
const pieces=new Map(),swatches=new Map();
function face(a,b,c,d,color){
 let key=Math.floor(a[0]/120)+':'+Math.floor(a[2]/120);
 if(!pieces.has(key))pieces.set(key,{p:new Flot,c:new Flot});
 let g=pieces.get(key);
 if(!swatches.has(color))swatches.set(color,new T.Color(color).toArray());
 let col=swatches.get(color);
 for(let p of [a,b,c,c,d,a]){g.p.push(...p);g.c.push(...col)}
}
function beam(a,b,width,height,color){
 let dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz);
 if(len<.0001){dz=1;dx=0;len=1}
 let off=(q,s,h)=>[q[0]-dz/len*width*s*.5,q[1]+h*height*.5,q[2]+dx/len*width*s*.5];
 let c=[off(a,-1,-1),off(a,1,-1),off(a,1,1),off(a,-1,1)],e=[off(b,-1,-1),off(b,1,-1),off(b,1,1),off(b,-1,1)];
 face(...c,color);face(...e,color);for(let i=0;i<4;i++)face(c[i],c[(i+1)%4],e[(i+1)%4],e[i],color)
}
function pole([x,y,z],h,w,color){beam([x-w*.5,y+h*.5,z],[x+w*.5,y+h*.5,z],w,h,color)}
function sign(str,x,y,z,angle,w,h,bg='#102e68',fg='white'){
 let sheet=canvas(1024,Math.round(1024*h/w)),c=sheet.getContext('2d');
 c.fillStyle=bg;c.fillRect(0,0,1024,sheet.height);c.fillStyle=fg;
 c.font='bold '+min(sheet.height*.74,1480/str.length)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(str,512,sheet.height*.54,960);
 let tex=new T.CanvasTexture(sheet);tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}));
 m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);return m
}
function stationClock(x,y,z,angle,size=1.42){
 const sheet=canvas(384),c=sheet.getContext('2d');
 c.translate(192,192);
 for(let [r,color] of [[191,'#34383a'],[179,'#fcfaf3']]){
  c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=color;c.fill()
 }
 c.fillStyle='#202329';
 for(let i=0;i<60;i++){
  c.rotate(pi/30);c.fillRect(i%5?-2:-6,-171,i%5?4:12,i%5?13:37)
 }
 for(let [a,len,w] of [[-1.07,99,15],[1.15,141,9],[3.06,136,5]]){
  c.save();c.rotate(a);if(w===5)c.fillStyle='#bb3421';c.fillRect(-w/2,-len,w,len+19);c.restore()
 }
 let tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;
 let dial=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tex,alphaTest:.5,toneMapped:false}));
 dial.position.set(x,y,z);dial.rotation.y=angle;scene.add(dial)
}
function infrastructure(){
 for(let d of decks){
  let {kind,w,len,point:f,thick}=d;
  if(kind==='central'||kind==='gallery'){
   beam(f(0,0,-.22),f(len,0,-.22),w,.44,'#aaa49a');
   const road=kind==='central';
   beam(f(0,0,.005),f(len,0,.005),road?10.6:w,.033,road?'#57585a':'#bab5aa');
   if(road)for(let j=0;j<len-3;j+=5)beam(f(j,0,.03),f(j+2.4,0,.03),.13,.018,'#f5f3e7');
   for(let o of road?[-12.22]:[9.13]){
    for(let j=0;j<len;j+=1.31)pole(f(j,o,.01),1.03,.054,'#464840');
    for(let h of [.45,.73,1.03])beam(f(0,o,h),f(len,o,h),.063,.062,'#454b4a')
   }
   continue
  }
  beam(f(0,0,-thick/2),f(len,0,-thick/2),w,thick,'#98938b');
  beam(f(0,0,-.042),f(len,0,-.042),w-.2,.083,kind==='rail'?'#766f65':'#52565a');
  for(let side of [-1,1]){
   let t=(w*.5-.13)*side;
   beam(f(0,t,-.37),f(len,t,-.37),.32,1.16,'#b6b4ac');
   for(let j=0;j<len;j+=2.6)pole(f(j,t,.13),1,.069,'#55605e');
   for(let y of [.5,.82,1.1])beam(f(0,t,y),f(len,t,y),.072,.076,'#606768')
  }
  if(kind==='a1')for(let j=8;j<len-5;j+=20){
   const [x,y,z]=f(j,0);if(x< -1200||hypot(x+299,z+510)<18||inCut(x,z))continue;
   let h=y-groundY(x,z);
   if(h>2)pole([x,y-h-2,z],h+1,1.24,'#928f86')
  }
 }
 const cut=(a,b,y)=>[-258+.788*a-.616*b,y,-479+.616*a+.788*b];
 for(let s of [-8.68,14.9]){
  beam(cut(-25,s,5.4),cut(25,s,5.4),.55,7.8,'#99968f');
  beam(cut(-25,s,3.65),cut(25,s,3.65),.61,1.38,'#625d58');
  for(let a=-24;a<25;a+=3)beam(cut(a,s,5.4),cut(a+.04,s,5.4),.59,7.75,'#6b6766')
 }
 for(let a=-22;a<=24;a+=4.5){
  beam(cut(a,-8.58,8.59),cut(a,14.81,8.59),.29,.29,'#5e5c55');
  for(let s of [-3,8])beam(cut(a-1.1,s,8.41),cut(a+1.1,s,8.41),.24,.09,'#fff5cb')
 }
 // OSM track axes draped on measured terrain outside the railway decks.
 for(let [k,w,p] of city.ways)if(k==='rail'){
  for(let j=2;j<p.length;j+=2){
   let x=p[j-2],z=p[j-1],dx=p[j]-x,dz=p[j+1]-z,len=hypot(dx,dz);
   if(len<.5)continue;
   let at=(t,b,h)=>{
    let u=x+(dx*t-dz*b)/len,v=z+(dz*t+dx*b)/len,y=groundY(u,v);
    for(let d of decks)if(d.kind==='rail'){
     let [l,o]=d.local(u,v);
     if(l>=-1&&l<=d.len+1&&abs(o)<d.w/2+.9)y=d.y+(d.b-d.y)*l/d.len
    }
    if(inCut(u,v))y=9.65;
    if(hypot(u+203,v+521)<68){
     let [s,n]=stationLocal(u,v);if(s>-11&&s<99&&n-slopeD(s)< -24&&n-slopeD(s)> -58)y=max(y,9.44)
    }
    return [u,y+h,v]
   };
   for(let t=0;t<len;t+=6)for(let side of [-.72,.72]){
    beam(at(t,side,.12),at(min(t+6,len),side,.12),.1,.12,'#5d4a3c');
    beam(at(t,side,.187),at(min(t+6,len),side,.187),.062,.016,'#b4b3ae') // table de roulement polie
   }
   // Traverses en volume sur les ponts seulement, peintes ailleurs (voies.js). Fil de contact partout.
   for(let t=0;t<len;t+=.84){const q=at(t,0,0);if(abs(q[1]-groundY(q[0],q[2]))<.1&&!inCut(q[0],q[2]))continue;beam(at(t,-1.12,.048),at(t,1.12,.048),.18,.12,'#655c50')}
   for(let t=0;t<len;t+=25)beam(at(t,0,5.5),at(min(len,t+25),0,5.5),.034,.034,'#494c49')
  }
 }
 for(const [x,z,dx,dz] of mesures.voies?.poteaux||[]){
  const [gt,gd]=stationLocal(x,z);if(gt>-12&&gt<100&&gd-slopeD(gt)<-24&&gd-slopeD(gt)>-58)continue; // mâts dessinés avec les quais
  const y=groundY(x,z);if(inCut(x,z)||decks.some(d=>{const [a,b]=d.local(x,z);return a>-1&&a<d.len+1&&abs(b)<d.w/2+1}))continue;
  pole([x,y,z],6.9,.2,'#8a8f8e');beam([x,y+6.1,z],[x+dx*1.12,y+5.75,z+dz*1.12],.07,.07,'#5b605f');beam([x,y+6.7,z],[x+dx*.8,y+6.1,z+dz*.8],.045,.045,'#5b605f')
 }
 dessinerGare(); // façade, passage, quais : src/gare.js
 for(let [x,z] of roads.lights){
  let y=groundY(x,z);if(inCut(x,z))continue;
  pole([x,y,z],5.54,.103,'#5e6462');pole([x,y,z],.71,.185,'#474d4c');
  beam([x,y+5.54,z],[x+.83,y+5.54,z],.18,.104,'#3d4745');
  beam([x+.26,y+5.47,z],[x+.8,y+5.47,z],.17,.062,'#fcf6cd')
 }
 // Port de Morges
 for(let i=0;i<10;i++){
  let a=[57+.038*i,1.33,26+i*3.15],b=[57+.038*(i+1),1.33,26+(i+1)*3.15];
  pole([a[0],.28,a[2]],1.8,.078,'#3b4648');
  for(let h of [1.43,1.71,2])beam([a[0],h,a[2]],[b[0],h,b[2]],.055,.055,'#4c5554')
 }
 for(let [kind,width,pts] of city.ways)if(kind==='pier'){
  for(let i=2;i<pts.length;i+=2){
   const x=pts[i-2],z=pts[i-1],dx=pts[i]-x,dz=pts[i+1]-z,l=hypot(dx,dz);
   if(l<1)continue;
   const p=(t,s,y)=>[x+dx*t/l-dz*s/l,y,z+dz*t/l+dx*s/l];
   beam(p(0,0,.73),p(l,0,.73),2.27,.29,'#9c8973');
   for(let d=.2;d<l;d+=2.4)for(let s of [-1.09,1.09]){
    pole(p(d,s,-.22),1.24,.18,'#47443e');pole(p(d,s,.99),.12,.21,'#eeeeea')
   }
   for(let d=.4;d<l;d+=.45)beam(p(d,-1.1,.88),p(d,1.1,.88),.025,.02,'#5f5446')
  }
 }
 for(let [x,z,proue=270,coque=6.6,mat=null,rgb=null,terre=0] of city.boats){
  // Position, proue, longueur, mât et couleur relevés un par un sur la photo 2026 (usine/bateaux.py).
  let length=coque/1.7,sail=mat===null?rnd()>.28:!!mat;
  const k=clamp(coque/8,.42,1.2),dx=cos(proue*pi/180),dz=sin(proue*pi/180),fond=terre?groundY(x,z)+.28:0,m=(a,b,y)=>[x-dx*(b+.15)*length-dz*a*k,fond+y*(.55+.45*k),z-dz*(b+.15)*length+dx*a*k];
  for(let s of [-1,1]){
   face(m(1.37*s,.68,.92),m(.96*s,.7,.09),m(.99*s,-.53,.09),m(1.31*s,-.54,.92),'#edece3');
   face(m(1.31*s,-.54,.92),m(.99*s,-.53,.09),m(0,-1,.34),m(0,-1,.92),'#edece3')
  }
  let trim=pick(['#183849','#f6f1db','#ece7dc','#e0e0dc','#39617a','#f8f9f9','#d3d3d5']);
  face(m(-1.37,.68,.93),m(1.37,.68,.93),m(.96,.7,.09),m(-.96,.7,.09),trim);
  for(let s of [-1,1]){
   beam(m(s*1.37,.68,.91),m(s*1.31,-.54,.91),.072,.133,trim);
   beam(m(s*1.31,-.54,.91),m(0,-1,.91),.072,.133,trim);
   beam(m(s*1.22,.62,.57),m(s*1.21,-.54,.57),.083,.109,'#283449');
   for(let d of [-.4,.45])pole(m(1.25*s,d,.91),.49,.04,'#939598');
   beam(m(1.25*s,-.4,1.4),m(1.25*s,.45,1.4),.032,.032,'#b5b5b3')
  }
  beam(m(0,-.55,.86),m(0,.69,.86),2.63*k,.2,'#d9d6c7');
  if(coque>5.4)beam(m(0,-.34,1.14),m(0,.37,1.14),1.85*k,.49*k,'#eaece9');
  let cover=rgb||pick(['#244268','#b99e7c','#354751','#0c3856','#7a3439']);
  if(coque>5.4){
   beam(m(0,-.36,1.28),m(0,.37,1.28),1.91*k,.28*k,'#1f3742');
   beam(m(0,-.31,1.48),m(0,.4,1.48),1.96*k,.19*k,'#f7f2ec');
   beam(m(0,.03,1.7),m(0,.62,1.7),1.76*k,.42*k,cover)
  }else beam(m(0,-.5,1.02),m(0,.6,1.02),2.3*k,.3*k,cover);
  if(sail){
   let ht=mat===null?7.4+rnd()*5:coque*(1.12+rnd()*.2);
   pole(m(0,0,.9),ht,.073,'#cfcdc7');beam(m(-.98,0,ht*.57),m(.98,0,ht*.57),.065,.06,'#aea99a');
   beam(m(0,-.95,1),m(.04,0,ht+.75),.032,.041,'#888982');
   beam(m(0,.64,1),m(.04,0,ht+.75),.036,.044,'#84847d');
   beam(m(0,0,2.33),m(0,.62,2.07),.24,.26,cover);
   if(rnd()<.33){
    face(m(0,0,ht+.72),m(0,.16,ht+.66),m(0,.15,ht+.22),m(0,0,ht+.29),'#b72524')
   }
  }
 }
}
infrastructure();
const streetMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
// Leaf clusters are batched in cells, with opaque branches and irregular alpha-tested crowns.
function canopy(){
 let cv=canvas(512),c=cv.getContext('2d');
 function branch(x,z,a,l,w,depth){
  let u=x+cos(a)*l,v=z+sin(a)*l;
  c.lineWidth=w;c.strokeStyle='#514332';c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke();
  if(depth>0){
   for(let k of [-1,1,0])branch(u,v,a+k*(.31+rnd()*.49)+(rnd()-.5)*.33,l*(.59+rnd()*.28),w*.62,depth-1)
  }else{
   for(let i=0;i<120;i++){
    let r=rnd()**.53*42,b=rnd()*tau,dx=r*cos(b),dy=r*sin(b);
    c.fillStyle='hsl('+(78+30*rnd())+', '+(24+rnd()*28)+'%, '+(23+22*rnd()-dy*.28)+ '%)';
    c.beginPath();c.ellipse(u+dx,v+dy,rnd()*6+1,rnd()*3+1,rnd()*pi,0,tau);c.fill()
   }
  }
 }
 for(let i=-2;i<=2;i++)branch(256,442,-1.57+i*.304,95,11,4);
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const leafMat=new T.MeshLambertMaterial({map:canopy(),alphaTest:.40,side:T.DoubleSide,vertexColors:true});
const clusters=new Map();
for(let [x,z,h] of city.trees){
 let key=Math.floor(x/110)+':'+Math.floor(z/110);
 if(!clusters.has(key))clusters.set(key,{p:new Flot,uv:new Flot,c:new Flot});
 let m=clusters.get(key),y=groundY(x,z),a=rnd()*pi,scale=.4+rnd()*.12;
 pole([x,y-.24,z],h*.6,.12+h*.019,'#584a37');
 let rgb=new T.Color(pick([0xf6f3cb,0xcddeae,0xbaceaf,0xfff1b9,0xdfe8d0])).toArray();
 for(let b of [a,a+pi/3,a+2*pi/3]){
  let dx=cos(b)*scale*h,dz=sin(b)*scale*h;
  for(let [s,t] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
   m.p.push(x+s*dx,y+h*(.11+t*1.04),z+s*dz);m.uv.push((s+1)*.5,t);m.c.push(...rgb)
  }
 }
}
for(let [key,attrs] of clusters){displayBlock(buffer(attrs),leafMat);clusters.delete(key)}
for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
// Ripples in the lake reflect the sky in a gently perturbed normal.
const reflector=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:640,textureHeight:360,multisample:0,clipBias:.0001});
reflector.rotation.x=-pi/2;reflector.position.y=.254;reflector.updateMatrixWorld();
// Le reflet se dessine avec les mêmes réglages que l'écran : la carte graphique ne prépare chaque matière qu'une fois au lieu de deux.
reflector.getRenderTarget().isXRRenderTarget=true;reflector.getRenderTarget().texture.colorSpace=T.SRGBColorSpace;
let lastReflect=-10;
const canMirror=gl.capabilities.isWebGL2&&gl.extensions.has('EXT_color_buffer_float');
function waterPass(){
 const live=canMirror&&!eco&&playerLevel<10&&camera.position.y>.34&&
  (Z> -110||X>0&&Z> -1.07*X-190)&&
  Array.from({length:12},(_,i)=>i*tau/12).some(a=>waterTest.isPointInPath(lake,X+95*cos(a),Z+95*sin(a),'evenodd'));
 surface.uniforms.reflections.value=+live;
 if(!live||elapsed-lastReflect<.04)return;
 camera.updateMatrixWorld();
 surface.visible=false;
 try{reflector.onBeforeRender(gl,scene,camera);lastReflect=elapsed}finally{surface.visible=true}
}
const surface=new T.ShaderMaterial({
 uniforms:{time:{value:0},noiseMap:{value:grain},reflections:{value:0},mirror:{value:reflector.getRenderTarget().texture},uvMirror:reflector.material.uniforms.textureMatrix},
 vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D noiseMap,mirror;uniform float time,reflections;uniform mat4 uvMirror;varying vec3 p;
 void main(){
 vec2 q=p.xz*vec2(.056,.14);float t=time*.024;
 vec3 view=normalize(cameraPosition-p);
 float h=texture2D(noiseMap,q+vec2(t,-t)).r-texture2D(noiseMap,q*1.53+vec2(-t,t)).r;
 float f1=sin(3.*p.x+9.*p.z+2.*time+sin(p.z*4.3+t)+h*1.97);
 float f2=cos(12.*p.x-14.*p.z-time*1.2+3.2*sin(p.x-p.z)+h*3.5);
 float fade=1.-smoothstep(.05,.55,length(fwidth(p.xz)));
 vec2 wave=vec2(h+.045*f2,.057*f1+.025*f2+h*.8)*fade;
 vec3 n=normalize(vec3(wave.x,1.,wave.y));
 float f=pow(1.-clamp(dot(n,view),0.,1.),3.);
 vec3 water=mix(vec3(.043,.33,.36),vec3(.35,.56,.66),f*.75+.08*f1*fade);
 if(reflections>.5){
  vec4 coord=uvMirror*vec4(p.x,-p.z,0.,1.);
  vec2 uv=coord.xy/coord.w+wave*vec2(.055,.119);
  uv=clamp(uv,.001,.999);
  vec3 light=texture2D(mirror,uv).rgb*.5+.25*(texture2D(mirror,uv+vec2(.002,.004)).rgb+texture2D(mirror,uv-vec2(.002,.004)).rgb);
  vec3 image=pow(light,vec3(.82));
  water=mix(water,image*vec3(.88,.95,1.),.22+.48*f);
 }
 water+=.64*pow(max(0.,dot(reflect(-view,n),normalize(vec3(-.64,.95,.42)))),120.);
 gl_FragColor=vec4(water,1.);
 }`
});
for(let [k,...rings] of city.zones)if(k==='lake'){
 let path=p=>{let v=[];for(let j=0;j<p.length;j+=2)v.push(new T.Vector2(p[j],-p[j+1]));return v};
 let s=new T.Shape(path(rings[0]));s.holes=rings.slice(1).map(p=>new T.Path(path(p)));
 let geo=new T.ShapeGeometry(s);geo.rotateX(-pi/2);let mesh=new T.Mesh(geo,surface);mesh.position.y=.254;scene.add(mesh)
}
const openWater=new T.Mesh(new T.PlaneGeometry(4200,4200),surface);
openWater.rotation.x=-pi/2;openWater.position.y=-.24;scene.add(openWater);
