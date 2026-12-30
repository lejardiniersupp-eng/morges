// Galerie couverte du chemin public w1055049202, le long de l’îlot central.
// Le bord intérieur suit la façade existante; la rangée de colonnes reste côté rue.
const centralArcadeLine=[[-140.12,-328.15],[-137.41,-330.45],[-136.04,-334.7],[-137.85,-337.48],[-155.6,-363.55],[-182.24,-393.14],[-185.34,-396.21]];
function centralArcadeDistance(x,z){let best=Infinity;for(let i=1;i<centralArcadeLine.length;i++){let a=centralArcadeLine[i-1],b=centralArcadeLine[i],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);best=min(best,hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return best}
const arcadePosts=[],arcadeRear=[...city.houses[1516][1].slice(0,10),-142.6,-324.2,-143,-328.6,-139.3,-332,-138.6,-334.4,-140,-336.1,-157.45,-362.15,-184.05,-391.46,-188.2,-395.4,...city.houses[1516][1].slice(24)];
function arcadeFootprint(x,z,margin=0){return x>-193&&x< -126&&z> -403&&z< -318&&centralArcadeDistance(x,z)<2.11+margin}
function arcadeRoofAbove(x,z){return arcadeFootprint(x,z,.25)?groundY(x,z)+3.24:1e4}
function buildCentralArcade(){
 const p=centralArcadeLine,centroid=[-164.2,-352.8],outside=[];
 for(let i=1;i<p.length;i++){
  let a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),nx=-dz/len,nz=dx/len,mx=(a[0]+b[0])*.5,my=(a[1]+b[1])*.5;
  if((centroid[0]-mx)*nx+(centroid[1]-my)*nz>0){nx=-nx;nz=-nz}
  outside.push([nx,nz])
 }
 const at=(s,side)=>{
  let i=1;while(i<p.length-1&&s>arcCum[i])i++;
  let d=arcCum[i]-arcCum[i-1],t=clamp((s-arcCum[i-1])/d,0,1),a=p[i-1],b=p[i],n0=outside[i-1],n1=outside[i]||n0;
  let nx=n0[0]+(n1[0]-n0[0])*t,nz=n0[1]+(n1[1]-n0[1])*t,n=hypot(nx,nz)||1;
  nx/=n;nz/=n;
  let x=a[0]+(b[0]-a[0])*t+nx*side,z=a[1]+(b[1]-a[1])*t+nz*side;
  return [x,z,groundY(x,z),nx,nz]
 };
 const floor=[],roof=[],len=arcCum.at(-1),step=1.25;
 const tri=(arr,a,b,c)=>arr.push(...a,...b,...c);
 for(let s=0;s<len;s+=step){
  let e=min(len,s+step),a=at(s,-2.13),b=at(e,-2.13),c=at(e,2.9),d=at(s,2.9);
  // Paved walkable strip, raised only a few centimetres over surveyed grade.
  for(let j=0;j<7;j++)for(let k=0;k<12;k++){
   const point=(i,r)=>{
    const f=(j+i)/7,g=(k+r)/12;
    const x=(a[0]+(b[0]-a[0])*f)*(1-g)+(d[0]+(c[0]-d[0])*f)*g;
    const z=(a[1]+(b[1]-a[1])*f)*(1-g)+(d[1]+(c[1]-d[1])*f)*g;
    return [x,groundY(x,z)+.043,z]
   };
   const A=point(0,0),B=point(1,0),C=point(1,1),D=point(0,1);
   tri(floor,A,B,C);tri(floor,A,C,D)
  }
  let ya=8.45,yb=8.45;
  tri(roof,[a[0],ya,a[1]],[b[0],yb,b[1]],[c[0],yb,c[1]]);tri(roof,[a[0],ya,a[1]],[c[0],yb,c[1]],[d[0],ya,d[1]])
 }
 const make=(verts,color,rough=.85)=>{let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();geo.computeBoundingSphere();let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:rough,side:T.DoubleSide}));mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='Arcade piétonne du centre';scene.add(mesh);renderBlocks.push(mesh);return mesh};
 const paving=make(floor,0xb19e8a);
 const tile=canvas(384),paint=tile.getContext('2d');
 paint.fillStyle='#77726a';paint.fillRect(0,0,384,384);
 for(let i=0;i<6;i++)for(let j=-1;j<3;j++){
  paint.fillStyle=['#c8b59e','#b9a38d','#cfbea8','#baa992'][(i*7+j+4)%4];
  paint.fillRect(128*j+i%2*64,64*i,126,62)
 }
 for(let i=0;i<3800;i++){
  paint.fillStyle=i%2?'#fff9e842':'#645e5322';
  paint.fillRect((i*373.232)%384,(i*i*1.371)%384,1.4,1.4)
 }
 const tex=new T.CanvasTexture(tile);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const uv=[];for(let i=0;i<floor.length;i+=3)uv.push((floor[i]*.672+floor[i+2]*.741)/1.64,(floor[i+2]*.672-floor[i]*.741)/1.64);
 paving.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));paving.material.map=tex;
 make(roof,0xe5dfd2);
 const beamMat=new T.MeshStandardMaterial({color:0xc4b49b,roughness:.82}),pillarGeo=new T.CylinderGeometry(.215,.227,1,18),beamGeo=new T.BoxGeometry(1,.22,.4);
 let distance=2.7,atS=1.5;
 while(atS<len-1){
  let [x,z,y,nx,nz]=at(atS,1.85),h=8.45-y;
  // Conserver une travée libre devant la porte. La trame régulière plaçait
  // une colonne sur la ligne de marche reliant le trottoir au sas.
  const [t,d]=snackLocal(x,z);
  if(abs(t-.12)<1.24&&abs(d+4.3)<1){atS+=distance;continue}
  arcadePosts.push([x,z]);
  let col=new T.Mesh(pillarGeo,beamMat);col.scale.y=h+.12;col.position.set(x,y+h/2-.055,z);col.rotation.y=Math.atan2(nx,nz);col.castShadow=true;col.receiveShadow=true;col.name='Colonne de galerie';scene.add(col);
  atS+=distance
 }
 // Continuous beams close the open arcade without enclosing the sidewalk.
 for(let i=1;i<p.length;i++){
  let a=p[i-1],b=p[i],d=hypot(b[0]-a[0],b[1]-a[1]),n=outside[i-1],m=at(arcCum[i-1],1.85),q=at(arcCum[i],1.85);
  let beam=new T.Mesh(beamGeo,beamMat);beam.scale.x=d;beam.position.set((m[0]+q[0])/2,8.33,(m[1]+q[1])/2);beam.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);beam.castShadow=true;beam.receiveShadow=true;beam.name='Linteau de galerie';scene.add(beam)
 }
}
const arcCum=[0];for(let i=1;i<centralArcadeLine.length;i++)arcCum.push(arcCum.at(-1)+hypot(centralArcadeLine[i][0]-centralArcadeLine[i-1][0],centralArcadeLine[i][1]-centralArcadeLine[i-1][1]));
buildCentralArcade();
// Recess the actual ground floor of model 1722 and keep the structure above it.
for(let i=0;i<arcadeRear.length;i+=2){
 let a=arcadeRear[i],b=arcadeRear[i+1],u=arcadeRear[(i+2)%arcadeRear.length],v=arcadeRear[(i+3)%arcadeRear.length];
 if(i===20)[u,,v]=snackPoint(1.72,0);
 if(i===22)continue;
 if(i===24)[a,,b]=snackPoint(-5.3,0);
 const n=Math.ceil(hypot(u-a,v-b)/2.1),shop=i>=10&&i<=18;
 for(let j=0;j<n;j++){
  const p=(s,y)=>[a+(u-a)*(j+s)/n,y,b+(v-b)*(j+s)/n];
  // Retour vitré sur le côté de la galerie, observé depuis le passage double.
  // Le soubassement opaque conserve le contour existant de l'immeuble.
  if(i===24&&j<5){
   beam(p(0,3.29),p(1,3.29),.16,4.35,'#afa792');
   // baie transparente posée dans src/vestibule.js
   beam(p(0,8.15),p(1,8.15),.21,.64,'#b5a994');
   for(let h of [5.48,7.49,7.83])beam(p(0,h),p(1,h),.215,.056,'#a6aca7');
   for(let f of [0,.5,1])pole(p(f,5.44),2.43,.21,'#a0a7a3');
   continue
  }
  beam(p(0,4.72),p(1,4.72),.16,7.52,shop?'#375053':'#c4b7a5');
  if(shop){
   beam(p(0,7.89),p(1,7.89),.24,.37,'#b3b3a6');
   beam(p(0,7.49),p(1,7.49),.21,.065,'#b9a583');
   pole(p(0,3.6),4.87,.14,'#565652');
   if(j%3===1)beam(p(.3,6.33),p(.33,6.33),.23,.69,'#dcdacf')
  }
 }
}
