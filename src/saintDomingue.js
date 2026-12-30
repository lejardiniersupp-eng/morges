// Carrefour rue Saint-Domingue / rue de Lausanne (passages relevés 148 et 149).
const domingueCrossings=[
 [[361.88,-733.82],[365.05,-737.67]], // w1354700401, crossing côté Saint-Domingue
 [[371.16,-734.24],[366.99,-737.99]]  // w1354700402, demi-passage côté Lausanne
];
const domingueIslandLine=[[371.86,-733.61],[371.16,-734.24]]; // w1354700404
function ajusteDomingue(passagePoints){
 const p148=passagePoints.find(p=>p.source===148),p149=passagePoints.find(p=>p.source===149);
 if(!p148||!p149)return passagePoints;
 const roadA=p149.a,ux=Math.cos(roadA),uz=Math.sin(roadA),vx=-uz,vz=ux;
 const islandX=(domingueIslandLine[0][0]+domingueIslandLine[1][0])/2,islandZ=(domingueIslandLine[0][1]+domingueIslandLine[1][1])/2;
 const half=(side,shift)=>({x:islandX+vx*side*2.39+ux*shift,z:islandZ+vz*side*2.39+uz*shift,a:roadA,w:3.2,depth:3.2,count:4,source:149});
 // The OSM segment begins at the centreline. Extend across the opposite lane.
 const [x,z]=domingueCrossings[0][0];
 const a148={x,z,a:p148.a,w:7.2,count:7,source:148};
 const crossings=[half(1,-1),half(-1,1),a148];
 for(let i=passagePoints.length-1;i>=0;i--)if(passagePoints[i].source===148||passagePoints[i].source===149)passagePoints.splice(i,1);
 passagePoints.push(...crossings);return passagePoints
}
ajusteDomingue(passagePoints);
function dominguePutMesh(geo,mat,name){const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=true;scene.add(mesh);return mesh}
// Red bicycle crossing band, perpendicular to the Lausanne-side zebra.
{
 const x=(363.465+371.86)/2,z=(-735.745-733.61)/2,a=-.8724,ux=Math.cos(a),uz=Math.sin(a),vx=-uz,vz=ux,l=3.25,w=1.05,y=groundY(x,z)+.045;
 const pts=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]].map(([s,t])=>[x+ux*s+vx*t,y,z+uz*s+vz*t]);
 const geo=new T.BufferGeometry(),pos=[];for(const p of [pts[0],pts[1],pts[2],pts[0],pts[2],pts[3]])pos.push(...p);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();dominguePutMesh(geo,new T.MeshStandardMaterial({color:'#aa4d49',roughness:.91,side:T.DoubleSide}),'Bande cyclable rouge à l’intersection')
}
// OSM stone boundary with the tall hedge on its road-facing side (w113694938).
{
 const wall=[[383.06,-721.10],[400.77,-703.77]],n=15;
 const leaves=new T.IcosahedronGeometry(.74,1),palette=['#52684a','#5e704d'].map(color=>new T.MeshStandardMaterial({color,roughness:.96}));
 for(let i=0;i<n;i++){
  const t0=i/n,t1=(i+1)/n,x0=wall[0][0]+(wall[1][0]-wall[0][0])*t0,z0=wall[0][1]+(wall[1][1]-wall[0][1])*t0,x1=wall[0][0]+(wall[1][0]-wall[0][0])*t1,z1=wall[0][1]+(wall[1][1]-wall[0][1])*t1,y0=groundY(x0,z0),y1=groundY(x1,z1),baseA=[x0,y0,z0],baseB=[x1,y1,z1];
  beam([x0,y0+.275,z0],[x1,y1+.275,z1],.38,.55,i%3===0?'#89857d':'#958f84');addVerge([x0,y0+.55,z0],[x1,y1+.55,z1],.23,0);
  const hedge=new T.Mesh(leaves,palette[i%2]);hedge.position.set((x0+x1)/2,(y0+y1)/2+1.16,(z0+z1)/2);hedge.scale.set(1.41,1.25,.62);hedge.rotation.y=-Math.atan2(z1-z0,x1-x0);hedge.castShadow=true;scene.add(hedge);
  addVerge([x0,y0+.55,z0],[x1,y1+.55,z1],.55,1.55)
 }
}
// `beam` and `addVerge` write into the normal landmark batch.
if(pieces.size)for(const [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
