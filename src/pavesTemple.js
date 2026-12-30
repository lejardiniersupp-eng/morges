// Grand-Rue côté temple. Joints à l'échelle du joueur, indépendants de la
// résolution des tuiles de sol. Les deux caniveaux existants restent apparents.
{
 const paving=(x,z,u,v,offset,width,start,end,map,sx,sy,label)=>{
  if(end<=start)return;
  const geo={position:[],uv:[],index:[]};
  traverseesRect(geo,x,z,[u,v],[-v,u],(start+end)/2,offset,end-start,width,.016);
  for(let i=0;i<geo.position.length;i+=3){
   const a=geo.position[i]-x,b=geo.position[i+2]-z;
   geo.uv[2*i/3]=(a*u+b*v)/sx;geo.uv[2*i/3+1]=(b*u-a*v)/sy
  }
  traverseesMesh(geo,new T.MeshLambertMaterial({map,side:T.DoubleSide}),label)
 };
 const make=(side)=>{
  const sheet=canvas(768),c=sheet.getContext('2d');
  let state=side?7721:5699;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  c.fillStyle=side?'#bbb0a0':'#a09a8e';c.fillRect(0,0,768,768);
  const columns=side?6:16,rows=side?9:24,w=768/columns,h=768/rows;
  for(let j=0;j<rows;j++)for(let i=-1;i<columns;i++){
   const t=w*(i+(j%2)*.5),s=j*h;
   const base=side?50:43;
   c.fillStyle='hsl('+(side?22+rand()*9:10+rand()*18)+','+(side?7:8+rand()*10)+'%,'+(base+rand()*14)+'%)';
   c.beginPath();c.roundRect(t+1.1,s+1.1,w-2.2,h-2.2,side?1.65:4.25);c.fill();
   c.fillStyle='#fffbde55';c.fillRect(t+2,s+1,w-4,1.2);
   c.fillStyle='#3c2d2661';c.fillRect(t+1,s+h-2,w-3,1.4)
  }
  for(let i=0;i<44000;i++){
   c.fillStyle=rand()>.52?'#f9e5c732':'#4c3d322f';
   c.fillRect(rand()*768,rand()*768,.65+rand()*2.3,.7+rand()*1.55)
  }
  const map=new T.CanvasTexture(sheet);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return map
 };
 // La vue Panoramax du 7 septembre 2023 au niveau du marché montre les
 // petits pavés du centre, deux caniveaux et des dalles plus larges en rive.
 const side=make(true),centre=make(false);
 for(const i of [6,7]){
  const [[x,z],[ex,ez]]=shops.axes[0].slice(i,i+2);
  const len=hypot(ex-x,ez-z),u=(ex-x)/len,v=(ez-z)/len;
  const debut=i===6?5:.15,fin=i===6?len-.15:len-1.6;
  paving(x,z,u,v,0,5.63,debut,fin,centre,2.98,2.8,'Grand-Rue · pavés de la voie piétonne');
  for(const sign of [-1,1])paving(x,z,u,v,4.91*sign,3.45,debut+.17,fin-(i===7?4.4:.17),side,2.71,2.73,'Grand-Rue · dalles de rive')
 }
}
