// Four bays by four floors. All fabric, glass, louvres and masonry are drawn locally.
function streetMaterial(code){
 const [,style,base,trim]=code.split('|'),sheet=canvas(768),ctx=sheet.getContext('2d');
 ctx.scale(.75,.75);
 const r=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const grad=(a,b,x,y,w,h)=>{let g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);r(g,x,y,w,h)};
 const pane=(x,y,w,h,f,light,k,dark=false)=>{
  r('#31292063',x-3,y-3,w+13,h+17);r(f,x-5,y-6,w+10,h+12);
  grad(dark?'#356899':['#7994a4','#8a999c','#627e91','#747e87'][k%4],dark?'#142938':'#283338',x,y,w,h);
  r('#293135',x,y,w,6);r('#17283877',x,y,6,h);
  r('#fffbeb32',x+8,y+7,w*.18,h-11);r('#fffcf52b',x+w*.81,y+7,w*.15,h-11);
  if(style!=='glass'&&(k%5===1||k%7===2)){
   const q=h*[.35,.6,.89][k%3];r(light,x+2,y+1,w-4,q);
   for(let j=4;j<q;j+=5)r('#392d2552',x+3,y+j,w-6,2)
  }
  r(f,x+w/2-2,y,4,h);r(f,x,y+.26*h,w,4);
  if(w>185)for(let b of [.25,.75])r(f,x+w*b,y,3,h);
  r('#1e1c2155',x-6,y+h+7,w+17,8);r('#f6eee3',x-8,y+h+2,w+16,6)
 };
 r(base,0,0,1024,1024);
 const stone=['shutter','stone','pavilion','chapel','villa'].includes(style);
 if(stone)for(let j=0;j<42;j++)for(let i=-1;i<20;i++){
  const x=i*58+j%2*29,y=j*25;
  r(style==='stone'?'#72544125':'#745f5010',x,y,56,24);
  if(style==='stone')r('#fff8de70',x,y,58,1)
 }
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  let x=i*256,y=256*j,k=(i*13+j*11+i*j*3)%31;
  if(style==='atelier'){
   if(j!==3)continue;
   r(trim,x,0,30,1024);r('#fafbfa',x+29,0,4,960);
   for(let y of [32,158,184,849]){r('#7f898f',x,y,256,12);r('#d4dad9',x,y-16,256,16)}
   r('#938679',x,939,256,85);
   const w=x+43;
   ctx.save();ctx.beginPath();ctx.moveTo(w,818);ctx.lineTo(w,358);ctx.quadraticCurveTo(w+100,216,w+201,358);ctx.lineTo(w+201,818);ctx.closePath();ctx.clip();
   grad('#6c8090','#3e4d54',w,289,201,528);
   for(let t=0;t<10;t++)r('#2c3940',w+22*t,249,2,566);
   for(let t=0;t<10;t++)r('#37434a',w,303+56*t,201,4);
   ctx.restore();r(trim,w+91,228,21,50);r('#717778',w-2,817,205,12)
  }else if(style==='campus'){
   for(let t=0;t<256;t+=6){r('#8b939455',x+t,y,2,256);r('#fffaf4a1',x+t+2,y,1,256)}
   pane(x+5,y+20,246,121,trim,'#868b91',k);
   r('#38393655',x,y+144,256,7)
  }else if(style==='fins'||style==='theatre'){
   let t=style==='fins';
   if(t)grad('#534539','#241d19',x,y,256,256);
   for(let d=0;d<256;d+=t?16:128){
    r(trim,x+d,y,t?8:11,256);
    grad(base,t?'#a89170':'#a59b89',x+d+3,y,t?6:117,256);
    r('#fff9e785',x+d+3,y,t?2:4,256)
   }
   if(j===3&&(t||i===1)){pane(x+15,y+49,226,201,trim,'#95918a',0);r(trim,x,y+21,256,18)}
  }else if(style==='garage'||style==='industrial'||style==='arena'||(style==='mixedGarage'&&j===3)){
   const arena=style==='arena';
   for(let d=0;d<256;d+=16){r('#00000028',x+d,y,2,256);r('#ffffff80',x+d+2,y,2,256)}
   if(arena&&j<3)pane(x+7,y+7,242,242,trim,'#9a9283',0);
   else if(j===3||style==='garage'){
    r('#413b36',x+8,y+27,241,229);r('#989b99',x+14,y+33,228,223);
    for(let d=44;d<256;d+=12){r('#5b6162',x+15,y+d,227,2);r('#cdd1cd',x+15,y+d+2,227,2)}
    for(let d=0;d<4;d++)r('#35474f',x+22+55*d,y+82,45,25)
   }else if(j===2)pane(x+9,y+40,238,65,trim,'#b9b7ac',0)
  }else if(style==='chapel'){
   if(i%2===0&&j===2){
    ctx.save();ctx.beginPath();ctx.moveTo(x+62,y+215);ctx.lineTo(x+62,y+15);
    ctx.quadraticCurveTo(x+63,y-52,x+128,y-94);ctx.quadraticCurveTo(x+193,y-52,x+194,y+15);ctx.lineTo(x+194,y+215);ctx.closePath();
    ctx.fillStyle=trim;ctx.fill();ctx.clip();pane(x+81,y-64,94,264,'#aa9f80','#70654f',0);ctx.restore()
   }
  }else if(stone){
   const arc=(style==='stone'||style==='pavilion')&&j===3;
   const w=arc?201:style==='stone'?121:109,h=arc?219:style==='villa'?127:157,u=x+(256-w)/2,v=y+(arc?35:41);
   if(arc){ctx.save();ctx.beginPath();ctx.roundRect(u-6,v-5,w+12,h+18,[97,97,0,0]);ctx.clip()}
   if(['shutter','villa'].includes(style))for(let q of [u-56,u+w+9]){
    r('#30251963',q+5,v+8,47,h);r(trim,q,v,47,h);
    for(let t=7;t<h-6;t+=5)r('#ffffff35',q+5,v+t,37,2)
   }
   pane(u,v,w,h,style==='stone'?trim:'#f3ebd9','#c0b6a5',k);
   if(arc)ctx.restore();
   if(style==='pavilion'||style==='stone'){r('#6a523d4d',x,y+239,256,17);r('#f2e4c8',x,y+238,256,8)}
  }else{
   const curtain=style==='glass',med=style==='hospital',delay=style==='delay',flats=style==='flats'||style==='residence'||style==='mixedGarage',shop=style==='retail'||style==='cafe';
   let w=curtain?244:flats?158:shop&&j===3?233:222,h=curtain?244:flats?166:delay?185:shop&&j===3?216:148;
   const f=curtain||delay?'#323639':med?'#586673':trim;
   let u=x+(256-w)/2,v=y+(curtain?6:shop&&j===3?31:delay?14:26);
   pane(u,v,w,h,f,delay?'#9b9a92':'#ccc2ad',k,med||curtain);
   if(curtain)r(trim,x,y,14,256);
   else{
    r('#231c163b',x,y+242,256,14);r('#f8f3e3bb',x,y+239,256,4);
    r('#433e3945',x+3,y,2,239);
    if(delay)r('#d6d7d2',x,y,7,245);
    if(shop&&j===3)r(trim,x,y+2,256,26);
    if(flats&&(i===1||i===2)){
     r('#25232355',x,y+162,256,81);r('#eeeae2',x,y+231,256,13);
     for(let a=0;a<256;a+=12)r(trim,x+a,y+159,3,72);
     r(trim,x,y+156,256,6)
    }
    if(med&&i===2){pane(x+3,y+5,250,244,'#253e54','#778894',0,true);r('#324657',x,y,6,256)}
   }
  }
 }
 for(let j=0;j<15000;j++)r(j%2?'#0000000f':'#ffffff17',j*71.23%1024,(j*j*13.51)%1024,1.65,2);
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
const paintChart={
 shutter:['#f9e9ce','#486159'],stone:['#cdaf89','#826c52'],villa:['#f3e7d8','#576760'],residence:['#f4f1eb','#52585b'],flats:['#e3dcca','#665e51'],
 industrial:['#bfc4c1','#696e72'],garage:['#cdcbc5','#787b7a'],mixedGarage:['#f2e7d5','#53585b'],retail:['#cbc8be','#47535a'],office:['#d3d4cf','#515957'],
 school:['#dedbd0','#5c6363'],hospital:['#e2e3e2','#475b63'],arena:['#b6bbb8','#816a54'],chapel:['#efe4ce','#a5917b'],glass:['#626464','#53585b']
};
// Use the midpoint of the footprint segment, shared by both triangles of a wall.
function localWall(notes,a,b,c){
 if(notes.length===1)return notes[0];
 let x=(min(a.x,b.x,c.x)+max(a.x,b.x,c.x))*.5,z=(min(a.z,b.z,c.z)+max(a.z,b.z,c.z))*.5;
 let r,best=Infinity;
 for(const v of notes){
  let d=(x-v[0])**2+(z-v[1])**2;
  if(d<best){r=v;best=d}
 }
 return r
}
