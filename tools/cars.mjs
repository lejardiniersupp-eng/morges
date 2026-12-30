import {NodeIO,getBounds} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {simplify,weld,prune,join,flatten,dedup} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
const doc=await io.read('data/auto.glb');
const root=doc.getRoot();
console.log(getBounds(root.listScenes()[0]));
for(let ext of root.listExtensionsUsed())ext.dispose();
for(let node of root.listNodes()){
 if(['BodyHeadlights','BodyTaillights','WheelFrontL'].includes(node.getName()))console.log(node.getName(),getBounds(node));
 if(/Interior|License|Emblem|logo|Engine|WipersBase/i.test(node.getName()))node.dispose()
}
for(let tex of root.listTextures())tex.dispose();
for(let mat of root.listMaterials()){
 if(mat.getName()==='Glass')mat.setBaseColorFactor([.016,.032,.05,1]).setMetallicFactor(.55).setRoughnessFactor(.15).setAlphaMode('OPAQUE');
}
await doc.transform(flatten(),prune(),dedup(),join(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.34,error:.005}),prune());
console.log(root.listMeshes().reduce((tot,m)=>tot+m.listPrimitives().reduce((s,p)=>s+p.getIndices().getCount()/3,0),0));
await io.write('tiles/coupe.glb',doc)
