// Shared texture and sector meshes keep the cost of postal doorplates bounded.
function doorways(){
 const atlas=canvas(1024),ctx=atlas.getContext('2d'),numbers=new Map(),clusters=new Map();
 ctx.fillStyle='#1b3552';ctx.fillRect(0,0,1024,1024);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 35px Arial';ctx.fillStyle='#fff';
 const plate=(text,at)=>{
  let idx=numbers.get(text);
  if(idx===undefined){
   idx=numbers.size;if(idx>=320)return;
   numbers.set(text,idx);ctx.fillText(text,idx%12*84+42,Math.floor(idx/12)*38+20,78)
  }
  let p=at(.67,.202,1.84),key=Math.floor(p[0]/128)+':'+Math.floor(p[2]/128);
  if(!clusters.has(key))clusters.set(key,{p:[],uv:[]});
  const g=clusters.get(key);
  for(let [i,j] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
   g.p.push(...at(.565+i*.275,.222,1.77+j*.13));
   g.uv.push((idx%12*84+i*83)/1024,1-(Math.floor(idx/12)*38+37-j*37)/1024)
  }
 };
 let serial=0;
 for(const [x,z,tx,tz,n,m,num,style] of survey.doors){
  if(arcadeFootprint(x,z,1.85))continue;
  const a=m,b=-n,y=groundY(x+n*.52,z+m*.52);
  const at=(t,d,h)=>[x+a*t+n*d,y+h,z+b*t+m*d];
  const panel=(t,d,h,l,r,s,color)=>beam(at(t-l/2,d,h),at(t+l/2,d,h),r,s,color);
  const villa=['shutter','villa'].includes(style),color=(villa?['#68452f','#4d6055','#804e37','#67393a']:['#374552','#45565c','#625a4e'])[serial++%(villa?4:3)];
  panel(0,.058,1.12,1.69,.128,2.84,villa?'#d4c7af':'#b2b2ac');
  panel(-.08,.13,1.15,1.18,.08,2.38,'#302e2a');
  panel(-.08,.182,1.09,1.04,.054,2.18,color);
  panel(-.08,.22,1.42,.86,.042,villa?1.03:1.42,'#38515b');
  panel(-.08,.26,1.68,.87,.04,.053,color);
  if(villa){
   panel(-.08,.26,1.44,.056,.04,1.11,color);
   for(let t of [-.3,.15])panel(t,.236,.49,.38,.05,.57,'#4f382d')
  }else panel(-.36,.25,1.41,.092,.017,1.35,'#839496');
  panel(.33,.295,1.12,.04,.067,.38,'#bcafa0');
  panel(.69,.172,1.37,.18,.058,.31,'#736c61');
  for(let h of [1.31,1.39,1.47])panel(.69,.209,h,.135,.023,.027,'#e2dcca');
  panel(0,.32,.008,1.7,.66,.133,'#9a9081');
  panel(0,.32,2.48,1.97,.81,.116,villa?'#675348':'#7f898b');
  panel(0,.26,2.37,.27,.17,.048,'#f3ead0');
  plate(num,at)
 }
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide});
 for(let g of clusters.values()){const o=displayBlock(buffer(g),mat);o.name='Numéros de rue'}
 for(const [k,g] of pieces){const o=displayBlock(buffer(g),streetMat);o.name='Entrées';pieces.delete(k)}
}
doorways();
