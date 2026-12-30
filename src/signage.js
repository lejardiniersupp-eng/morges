// Atlas commun des activités commerciales. Aucun nom d'entreprise dans le rendu.
const tradeNames={'restauration':'restaurant','hôtel et restaurant':'hôtel','vêtements et accessoires':'mode','boulangerie-pâtisserie':'boulangerie','commerce de détail général':'boutique','jeux et jouets':'jouets','opticien':'optique','bijouterie-horlogerie':'horlogerie','articles de sport':'sport','agence de voyages':'voyages'};
const signsLayer=(()=>{
 const sheet=canvas(2048),ctx=sheet.getContext('2d'),groups=new Map(),titles=new Map();
 ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#fff6df';
 function place(type,p,nx,nz,width,h){
  if(!type||type==='boutique'||type==='hôtel de ville')return;
  let i=titles.get(type);
  if(i===undefined){
   i=titles.size;if(i>=64)return;
   titles.set(type,i);
   ctx.font=(['horlogerie','librairie','hôtel','restaurant'].includes(type)?'bold 63px Georgia':'bold 59px Arial');
   ctx.fillText(type.toLocaleUpperCase('fr-CH'),i%4*512+256,Math.floor(i/4)*128+66,482)
  }
  let [x,y,z]=p,key=Math.floor(x/85)+','+Math.floor(z/85);
  if(!groups.has(key))groups.set(key,{p:[],uv:[]});
  let g=groups.get(key),w=min(width,h*(type.length*.41+1.3));
  for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   g.p.push(x+(u-.5)*w*nz,y+(v-.5)*h,z-(u-.5)*w*nx);
   g.uv.push((i%4*512+3+u*506)/2048,1-(Math.floor(i/4)*128+124-v*120)/2048)
  }
 }
 function bake(){
  const map=new T.CanvasTexture(sheet);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace;
  let mat=new T.MeshBasicMaterial({map,alphaTest:.28,toneMapped:false});
  for(let g of groups.values()){
   let q=displayBlock(buffer(g),mat);q.name='Vitrine';q.receiveShadow=false
  }
 }
 return {place,bake}
})();
