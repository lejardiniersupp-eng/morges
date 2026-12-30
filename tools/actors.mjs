import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {simplify,weld} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import draco from 'draco3dgltf';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});
await MeshoptSimplifier.ready;
for(let [name,ratio] of [['player',.106],['pedestrian',.017]]){
 const doc=await io.read('data/hero.glb');
 for(let ext of doc.getRoot().listExtensionsUsed())if(ext.extensionName==='KHR_draco_mesh_compression')ext.dispose();
 await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio,error:.022}));
 console.log(name,doc.getRoot().listMeshes()[0].listPrimitives()[0].getIndices().getCount()/3);
 await io.write('tiles/'+name+'.glb',doc)
}
