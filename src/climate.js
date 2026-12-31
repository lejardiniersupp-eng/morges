const hdr=new RGBELoader().parse(skymap);
let env=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,T.HalfFloatType);
env.mapping=T.EquirectangularReflectionMapping;env.flipY=true;env.minFilter=env.magFilter=T.LinearFilter;env.needsUpdate=true;
scene.background=env;scene.environment=env;scene.backgroundIntensity=.94;
gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.04;
sky.color.set(0xc8dcfc);sky.groundColor.set(0xffe7cc);sky.intensity=1.32;
sun.color.set(0xffedd0);sun.intensity=2.25;
scene.fog=new T.FogExp2(0xc1cfdb,.00265);
const horizon=new T.Group(),mountains=new Float32Array(panorama);
scene.add(horizon);
for(let k=3;k>=0;k--){
 const pts=[],cols=[],ix=[];
 for(let i=0;i<=2048;i++){
  let a=i*pi/1024,j=k*4096+(i%2048)*2,d=mountains[j],h=mountains[j+1],s=1250+k*130;
  let mass=new T.Color([0x596e78,0x748999,0x879dad,0x9bafbf][k]);
  let shade=.28*clamp((mountains[k*4096+((i+2)%2048)*2+1]-h)/210,-.14,.14);
  mass.multiplyScalar(1+shade);
  let snow=clamp((h-1920)/950,0,1);
  for(let t=0;t<5;t++){
   let y=t===0?-130:(h-376)*s/d*(.48+.13*t);
   pts.push(s*sin(a),y,-s*cos(a));
   cols.push(...mass.clone().lerp(new T.Color(0xf6f8fb),clamp(snow-(4-t)*.32,0,1)).toArray());
   let p=i*5+t;if(i&&t)ix.push(p-6,p-5,p,p-6,p,p-1)
  }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(ix);
 horizon.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false})))
}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;scene.add(sun.target);sun.shadow.mapSize.set(LEGER?1024:2048,LEGER?1024:2048);
{const p=LEGER?34:52;Object.assign(sun.shadow.camera,{left:-p,right:p,top:p,bottom:-p,near:1,far:230})}
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00014;sun.shadow.normalBias=.024;
function lighting(x,z,y){
 horizon.position.set(x,y,z);
 x=Math.floor(x);z=Math.floor(z);sun.target.position.set(x,y,z);sun.position.set(x-64,95+y,z+42)
}
