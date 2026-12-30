// Runs only in the development build. Export the same static geometry, grouped by material.
window.exportSector=async function(cx=-208,cz=-464,size=320){
 if(size<64||size>512||size%4)throw Error('Size must be a multiple of 4 within [64,512]');
 overlay('pause');
 const sector=new T.Scene(),names=new Map([...materialBank].map(([k,m])=>[m,k]));
 names.set(streetMat,'Voirie');names.set(leafMat,'Arbres');
 sector.name='Morges';
 sector.userData={copyright:'Office fédéral de la statistique, Registre fédéral des bâtiments et des logements · © swisstopo · OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors (ODbL 1.0)',origin:[6.49670+cx/76750,46.50669-cz/111170,372],units:'m',axes:'East/Up/South',height:'LN02'};
 const inside=(x,z)=>abs(x-cx)<size/2&&abs(z-cz)<size/2;
 const mats=new Map();
 for(const block of renderBlocks){
  const src=block.geometry,mat=block.material;
  const pos=src.attributes.position,{center,radius}=src.boundingSphere;
  if(max(abs(center.x-cx),abs(center.z-cz))>size/2+radius)continue;
  let vertices=[];
  for(let i=0;i<pos.count;i+=3){
   if(inside((pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3))vertices.push(i,i+1,i+2)
  }
  if(!vertices.length)continue;
  const geo=new T.BufferGeometry();
  for(let [k,att] of Object.entries(src.attributes)){
   const n=att.itemSize,arr=new Float32Array(n*vertices.length);
   for(let i=0;i<vertices.length;i++)for(let j=0;j<n;j++)arr[i*n+j]=att.array[n*vertices[i]+j];
   geo.setAttribute(k,new T.BufferAttribute(arr,n))
  }
  geo.translate(-cx,0,-cz);
  if(!mats.has(mat)){
   const m=new T.MeshStandardMaterial({map:mat.map,vertexColors:!!mat.vertexColors,side:T.DoubleSide,alphaTest:mat.alphaTest,roughness:.87});
   m.name=names.get(mat)||block.name||'Bâtiment';mats.set(mat,m)
  }
  const o=new T.Mesh(geo,mats.get(mat));o.name=mats.get(mat).name+'_'+sector.children.length;sector.add(o)
 }
 let terrain=terrainTile(cx-size/2,cz-size/2,size,Math.min(12,Math.floor(4096/size)),0);
 scene.remove(terrain);
 terrain.name='Relief';terrain.position.set(0,0,0);terrain.material=new T.MeshStandardMaterial({map:terrain.material.map});
 sector.add(terrain);
 for(let o of scene.children){
  if(renderBlocks.includes(o)||!o.isMesh||!o.material?.isMeshBasicMaterial||!o.material.map||!inside(o.position.x,o.position.z))continue;
  let q=o.clone();q.name='Signalétique_'+sector.children.length;q.position.x-=cx;q.position.z-=cz;sector.add(q)
 }
 for(const b of busFleet){
  if(!inside(b.x,b.z))continue;
  let bus=b.root.clone(true);bus.position.x-=cx;bus.position.z-=cz;sector.add(bus)
 }
 const glb=await new GLTFExporter().parseAsync(sector,{binary:true,onlyVisible:false,maxTextureSize:4096});
 const d=document.createElement('a');d.download='Morges.glb';d.href=URL.createObjectURL(new Blob([glb]));d.click();
 return {bytes:glb.byteLength,objects:sector.children.length}
}
