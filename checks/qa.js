window.testAPI={
 facadesCommerces:()=>mesures.commerces.d.map((q,n)=>[q[4],q[5],mesures.commerces.v?.[n]?.p.length||0]),
 // Mémoire prise par la ville : géométries et textures, en Mo, par famille.
 memoire:()=>{
  const G=new Set(),X=new Map(),fam={},vois=(o,k)=>{for(const a of [...Object.values(o.attributes),o.index])if(a){const t=a.isInterleavedBufferAttribute?a.data.array:a.array;if(!t||G.has(t.buffer))continue;G.add(t.buffer);fam[k]=(fam[k]||0)+t.byteLength/1e6}};
  let tri=0,lots=0;scene.traverse(o=>{if(!o.geometry)return;lots++;const k=(renderBlocks.includes(o)?'bloc ':'')+(o.name||o.material?.type||o.type);vois(o.geometry,k);if(o.isInstancedMesh)fam[k+' inst']=(fam[k+' inst']||0)+o.instanceMatrix.array.byteLength/1e6;
   for(const m of [o.material].flat())if(m)for(const v of Object.values(m))if(v?.isTexture&&v.image)X.set(v,(v.name||k)+' '+v.image.width+'×'+v.image.height)});
  const tex=[...X].map(([t,k])=>[t.image.width*t.image.height*(t.type===T.HalfFloatType?8:4)*(t.generateMipmaps?1.33:1)/1e6,k]).sort((a,b)=>b[0]-a[0]);
  return {lots,geo:Object.values(fam).reduce((a,b)=>a+b,0),familles:Object.entries(fam).sort((a,b)=>b[1]-a[1]).slice(0,22).map(([k,v])=>k+' '+v.toFixed(1)),tex:tex.reduce((a,b)=>a+b[0],0),textures:tex.slice(0,22).map(([v,k])=>k+' '+v.toFixed(1)),nbTex:tex.length,info:{...gl.info.memory},rendu:{...gl.info.render}}
 },
 // Vue verticale à l'échelle, pour comparer avec la photo aérienne (usine/controle.py).
 dessus:(x,z,demi,taille=640)=>{
  testAPI.place(x,z,0,.4);const v=[hero.g.visible,gl.shadowMap.enabled],o=new T.OrthographicCamera(-demi,demi,demi,-demi,1,400),r=gl.getSize(new T.Vector2()),k=gl.getPixelRatio();
  hero.g.visible=false;for(const p of peds)p.g.visible=false;o.up.set(0,0,-1);o.position.set(x,groundY(x,z)+160,z);o.lookAt(x,groundY(x,z),z);o.updateMatrixWorld();
  gl.setPixelRatio(1);gl.setSize(taille,taille,false);gl.render(scene,o);const u=gl.domElement.toDataURL('image/jpeg',.88);
  gl.setPixelRatio(k);gl.setSize(r.x,r.y,false);hero.g.visible=v[0];return u
 },
 // Sonder aussi le mobilier instancié, absent des blocs de façades.
 objetVue:(u,v,fov=62)=>{
  const r=new T.Raycaster(),f=camera.fov;
  camera.fov=fov;camera.updateProjectionMatrix();
  r.setFromCamera({x:2*u-1,y:1-2*v},camera);r.far=60;
  camera.fov=f;camera.updateProjectionMatrix();
  const hit=r.intersectObjects(scene.children,true).find(h=>{
   for(let m=h.object;m;m=m.parent)if(m===hero.g||!m.visible||m.type==='Sprite')return false;
   return true
  });
  if(!hit)return null;
  const m=hit.object;
  return [m.name,m.type,m.geometry.attributes.position.count,hit.instanceId,hit.point.toArray().map(v=>+v.toFixed(2)),m.material?.color?.getHexString(),hit.faceIndex,m.geometry.type,m.material?.type,hit.face&&[hit.face.a,hit.face.b,hit.face.c].map(i=>new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld).toArray().map(x=>+x.toFixed(2)))]
 },
 // Identifier le triangle qui masque un point de la vue à hauteur d'œil.
 triangleVue:(u,v,fov=62)=>{
  const r=new T.Raycaster(),f=camera.fov;
  camera.fov=fov;camera.updateProjectionMatrix();
  r.setFromCamera({x:2*u-1,y:1-2*v},camera);
  camera.fov=f;camera.updateProjectionMatrix();
  const h=r.intersectObjects(renderBlocks.filter(b=>b.visible&&!b.material.alphaTest&&!b.material.transparent),false)[0];
  if(!h)return null;
  const b=h.object,verts=[h.face.a,h.face.b,h.face.c].map(i=>new T.Vector3().fromBufferAttribute(b.geometry.attributes.position,i).applyMatrix4(b.matrixWorld).toArray());
  return [b.name,b.material.name,h.distance,verts]
 },
 // Nom et hauteur de chaque surface dessinée à la verticale d'un point.
 // Vue libre à hauteur d'œil : x, z, cap boussole, hauteur, champ vertical, inclinaison. Sert à comparer avec une photo prise de la rue.
 oeil:(x,z,cap,h=1.6,fov=59,inc=0)=>{
  testAPI.place(x,z,cap,.18);X=x;Z=z;follow(.01);const v=hero.g.visible,f=camera.fov,g=max(groundY(x,z),level(x,z));hero.g.visible=false;
  camera.position.set(x,g+h,z);camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(x+sin(cap)*10,g+h+Math.tan(inc)*10,z-cos(cap)*10);camera.updateMatrixWorld();gl.render(scene,camera);
  const u=gl.domElement.toDataURL('image/jpeg',.88);camera.fov=f;camera.updateProjectionMatrix();hero.g.visible=v;return u
 },
sol:(x,z)=>[groundY(x,z),walkSurface(x,z)],
 // Une devanture est-elle visible, dégagée, au niveau du trottoir ? [avancée du mur devant elle, recul libre, hauteur de la butte, pente du seuil]
 devanture:(x,z,nx,nz,w)=>{
  testAPI.place(x+nx*4,z+nz*4,0,.2);const y=walkSurface(x+nx*.7,z+nz*.7)??groundY(x+nx*.7,z+nz*.7),ux=nz,uz=-nx,r=new T.Raycaster(),mien=/Vitrine|Enseigne|Devantures/;let av=0,recul=9,qui='';
  const ray=(o,d,far)=>{r.set(o,d);r.far=far;r.near=0;return r.intersectObjects(scene.children,true).filter(h=>h.object.visible&&h.object.type!=='Sprite'&&!/garées/.test(h.object.name)&&!mien.test(h.object.name))[0]};
  for(const t of [-.36,0,.36])for(const h of [1.3,2.1,3]){const o=new T.Vector3(x+ux*t*w+nx*2.2,y+h,z+uz*t*w+nz*2.2),q=ray(o,new T.Vector3(-nx,0,-nz),2.6);if(q&&2.2-q.distance>av){av=2.2-q.distance;qui=[q.object.name,q.object.type,q.object.material.type,q.object.geometry.attributes.position.count,q.object.parent?.type,q.object.parent?.children.length].join('|')}}
  for(const t of [-.25,.25]){const q=ray(new T.Vector3(x+ux*t*w+nx*1.5,y+1.5,z+uz*t*w+nz*1.5),new T.Vector3(nx,0,nz),8);if(q)recul=min(recul,q.distance+1.5)}
  let bosse=0;for(const d of [.6,1.2,2,3,4,5.5])for(const t of [-.45,0,.45]){const a=x+ux*t*w+nx*d,b=z+uz*t*w+nz*d;bosse=max(bosse,(walkSurface(a,b)??groundY(a,b))-y)}
  return [...[av,recul,bosse].map(v=>+v.toFixed(2)),qui]
 },
 surfaces:(x,z)=>{const r=new T.Raycaster(new T.Vector3(x,groundY(x,z)+60,z),new T.Vector3(0,-1,0));return r.intersectObjects(scene.children,true).map(h=>[h.object.name||h.object.parent?.name||'?',h.object.material.type,h.object.material.color?.getHexString?.(),+(h.point.y-groundY(x,z)).toFixed(3)])},
 // Parcourt l'axe de toutes les voies et chemins : ce qui arrête un passant ou une voiture, et pourquoi.
 blocages:()=>{
  const out=[];let km=0;
  const cause=(x,z,r,y)=>gardenBlocked(x,z,r)?'limite':vergeBlocked(x,z,r,y,0)?'abord':barriereAcces(x,z,r)?'barrière':x< -2028||x>1640||z< -2120||z>1180?'bord':waterTest.isPointInPath(lake,x,z,'evenodd')?'lac':
   (grid.get(blockKey(x,z))||[]).some(o=>!o.p&&hypot(o.x-x,o.z-z)<r+o.r)?'poteau ou arbre':'bâtiment';
  for(const [k,w,p] of city.ways){
   if(!['primary','secondary','tertiary','minor','service','path','track','busway'].includes(k))continue;
   const r=k==='path'||k==='track'?.35:.95;
   for(let i=2;i<p.length;i+=2){
    const l=hypot(p[i]-p[i-2],p[i+1]-p[i-1]),n=Math.ceil(l/1.5);
    for(let j=0;j<n;j++){
     const x=p[i-2]+(p[i]-p[i-2])*j/n,z=p[i-1]+(p[i+1]-p[i-1])*j/n;if(!inPlay([x,z]))continue;km+=l/n/1000;
     const y=level(x,z);if(obstacle(x,z,r,0,y))out.push([k,Math.round(x),Math.round(z),cause(x,z,r,y)])
    }
   }
  }
  return {km:+km.toFixed(1),out}
 },
 trottoirs:()=>{
  const out={area:trottoirs.area,ways:trottoirs.ways.length,tiles:sidewalkCells.size,signs:refugeSigns.length,signals:[],tests:[],all:passagePoints.map(p=>[p.source,p.x,p.z,p.count,p.w,p.a]),origins:passagePoints.map(p=>p.origine?p.origine:p.unmarked?'Zone 30 sans zébra · Ville et SWISSIMAGE 2026':p.gare||p.releve?'SWISSIMAGE 2026 et relevé de rue':p.adjusted?'Reconstitution locale':p.mesure?'SWISSIMAGE 2026':'OSM et profil de jeu')};
  out.grassOnCrossings=[];out.pavementOnPaint=[];
  // La chaussée doit rester plane jusqu'à l'îlot entre les demi-passages.
  out.bordsRoute=[];
  for(const [id,a,b,d] of [[176,-15,15,0],[260,-12,12,0],[225,-10,12,.2]]){
   const p=passagePoints.find(k=>k.rive===id);
   for(let t=a;t<=b;t+=.25){
    const x=p.x+t*cos(p.a)-d*sin(p.a),z=p.z+t*sin(p.a)+d*cos(p.a);
    if(walkSurface(x,z)!==null||meadowAt(x,z))out.bordsRoute.push([id,t])
   }
  }
  out.ailes=ailesPleines.length;
  out.rives=passagePoints.flatMap((p,i)=>p.rive?[[p.rive,i]]:[]);
  out.cimePontNeuf=riviereBridgeY(.5);
  out.laTour=shelterSpots.filter(([x,z])=>hypot(x+359,z+798)<7).length;
  out.marcelin=warneryLights.length===4&&[-1,1].every(dir=>{
   const p=marcelinStop,u=cos(p.a)*dir,v=sin(p.a)*dir;
   const stop=t=>stopAtWarnery(p.x-7*u-v*1.4,p.z-7*v+u*1.4,u,v,t,p);
   return stop(3)&&!stop(13)
  });
  for(let [x,y,z] of refugeSigns)out.signals.push(obstacle(x,z,.35,0,y));
  for(const p of passagePoints){
   
   let failures=[],step=0,prev,edges=[];
   // Les trois sondes sur l'axe manquaient les petits bouts en biais.
   const nord=[32,37,77,105,117,157,159,163,168,172,178,183].includes(p.source)||hypot(p.x-419.98,p.z+1173.62)<1.6;
   for(const [j,s] of (p.rangs||[0]).entries()){
    const [lo,hi]=p.extremites?.[j]||[-p.depth/2,p.depth/2];
    const sondes=nord||p.rive?new Set([-1.1,0,1.1,lo+.08,(lo+hi)/2,hi-.08]):[-1.1,0,1.1];
    for(const t of sondes){
    const x=p.x+t*cos(p.a)-s*sin(p.a),z=p.z+t*sin(p.a)+s*cos(p.a);
    if(meadowAt(x,z))out.grassOnCrossings.push([p.source,x,z]);
    if(!p.rangs)continue;
    const ends=p.extremites?.[p.rangs.indexOf(s)]||[-p.depth/2,p.depth/2];
    if(t<ends[0]||t>ends[1])continue;
    const surface=walkSurface(x,z);
    if(surface!==null)out.pavementOnPaint.push([p.source,p.x,p.z,t,s,surface-groundY(x,z)])
   }
   }
   for(let side of [-1,1]){
    const d=side*(p.w*.5+.72),x=p.x-d*sin(p.a),z=p.z+d*cos(p.a);
    edges.push(+((walkSurface(x,z)??groundY(x,z))-groundY(x,z)).toFixed(3))
   }
   for(let i=-50;i<=50;i++){
    const d=i*.01*p.w,x=p.x-d*sin(p.a),z=p.z+d*cos(p.a),y=level(x,z);
    if(prev!=null)step=max(step,abs(y-prev));prev=y;
    if(obstacle(x,z,.35,0,y))failures.push([+x.toFixed(2),+z.toFixed(2),gardenBlocked(x,z,.35),restrictedAccess(x,z,.35),vergeBlocked(x,z,.35,y,0),(grid.get(blockKey(x,z))||[]).filter(o=>!o.p&&hypot(x-o.x,z-o.z)<.35+o.r).map(o=>[o.x,o.z,o.r])])
   }
   out.tests.push([p.source,failures.length,failures[0],+step.toFixed(3),edges])
  }
  const est=out.est={islands:eastIslands.length,lights:gracieuseLights.length,clear:true,cycle:true,stops:true};
  for(const p of eastIslands)for(let j=-15;j<=15;j++){
   const x=p.x-sin(p.a)*j/10,z=p.z+cos(p.a)*j/10;
   if(obstacle(x,z,.35,0,level(x,z)))est.clear=false
  }
  for(let i=0;i<220;i++){
   if(phaseGracieuse(184,i/10)===2&&phaseGracieuse(185,i/10)===2)est.cycle=false
  }
  for(const p of regulatedCrossings){
   const a=cos(p.a),b=sin(p.a),x=p.x-6.4*a-2.2*b,z=p.z-6.4*b+2.2*a;
   if(!approachRed(x,z,a,b,p.source===184?14:3)||approachRed(x,z,a,b,p.source===184?3:14)||approachRed(x,z,-a,-b,3))est.stops=false
  }
  out.link=true;
  for(let i=-50;i<=50;i++){
   let x=371.51+.642*i/50,z=-733.925-.766*i/50;
   if(obstacle(x,z,.35,0,level(x,z))||abs(level(x,z)-groundY(x,z)-.044)>.001)out.link=false
  }
  return out
 },
 gareDetail:()=>{
  reset();car=null;
  let people=peds.map(p=>p.g),paths=[],contacts=[],prev=people.map(p=>p.visible);
  for(let p of people)p.visible=false;
  const small=n=>+n.toFixed(3),at=(t,d)=>{let [x,,z]=snackPoint(t,d);return [x,z]};
  for(let [label,path] of [
   ['galerie',[visits[26].slice(0,2),at(.2,2.85),at(-.3,8)]],['salle',[at(-.3,8),at(-3,8.25),at(-2.95,10.1),at(-1.9,10.6),at(-1.5,13)]],['mail',[at(.4,7.6),at(20,7.6)]],
   ['Morges',[[-188.02,-402.2],[-195.55,-394.89],riviereBridge.a,riviereBridge.b]],
   ['rive',[riviereBridge.a,[-204.82,-382.45],[-200.95,-372.31],[-200.37,-365.98]]],
   ['bois',molliauPath]]){
   for(let dir of [1,-1]){
    let pts=dir===1?path:path.slice().reverse();[X,Z]=pts[0];playerLevel=level(X,Z);speed=0;keys.add('z');
    let jump=0,gap=0,fail=null;
    for(let [x,z] of pts.slice(1)){
     for(let i=0;i<1200&&hypot(X-x,Z-z)>.046;i++){
      let h=playerLevel;heading=bearing=Math.atan2(x-X,Z-z);updateGalleryDoors(X,Z,.025);move(.025);jump=max(jump,abs(playerLevel-h))
     }
     gap=hypot(X-x,Z-z);
     if(gap>.06){fail=[small(X),small(Z),small(playerLevel),obstacle(X,Z,.4,0,playerLevel),occupied(X,Z,.4)];break}
    }
    keys.clear();paths.push([label,dir,small(jump),small(gap),fail])
   }
  }
  prev.forEach((v,i)=>people[i].visible=v);
  for(let q of [at(-.4,12),at(0,9.53),at(-3.2,4),at(0,5),at(.08,-1)]){
   contacts.push(obstacle(...q,.35,0,level(...q)))
  }
  let lower=[];
  for(let t=0;t<=24;t+=.25){
   let x=-1242.15+t*.557,z=-461.03*-1+t*.83,y=groundY(x,z),roof=molliauRoof(x,z,y);
   if(roof<1e3)lower.push([small(roof-y),obstacle(x,z,.91,0,y),small(level(x,z,y)-y)])
  }
  let railHits=[];
  for(let t of [.1,.25,.5,.75,.9])for(let side of [-1,1]){
   const [x,y,z]=riviereBridgeAt(t,side*1.32);
   railHits.push(obstacle(x,z,.35,0,y))
  }
  return {paths,contacts,lower,railHits,rampCount:traverseesRampAreas.length,shelter:busShelters.filter(s=>hypot(s.x+165,s.z+405)<16),spots:visits.slice(26).map(([x,z])=>[x,z,obstacle(x,z,.35,0,level(x,z))])}
 },
 // Traverser les marquages dans chaque file avec la vraie enveloppe de la voiture.
 // Distinguer une collision avec du mobilier d'un masque ou d'un véhicule.
 limitesRive:(x,z,r=1)=>{
  const lignes=new Set(),objets=new Set(),ix=Math.floor(x/gardenCellSize),iz=Math.floor(z/gardenCellSize);
  for(let i=ix-2;i<=ix+2;i++)for(let j=iz-2;j<=iz+2;j++){
   for(const s of gardenLineGrid.get(i+':'+j)||[])if(gardenSegDist2(x,z,s.a,s.b)<r*r)lignes.add(s);
   for(const b of gardenCollisionGrid.get(i+':'+j)||[])if(hypot(x-b.x,z-b.z)<r)objets.add(b)
  }
  return [gardenBlocked(x,z,.36),[...lignes],[...objets]]
 },
 obstacleRive:(id,ts)=>{
  const p=passagePoints.find(p=>p.rive===id||p.source===id),u=cos(p.a),v=sin(p.a);
  return ts.map(([t,s])=>{
   const x=p.x+t*u-s*v,z=p.z+t*v+s*u,y=level(x,z),r=.91;
   const items=(grid.get(blockKey(x,z))||[]).filter(o=>!o.p&&hypot(x-o.x,z-o.z)<r+o.r).map(o=>[o.x,o.z,o.r,o.h]);
   return [t,s,+x.toFixed(2),+z.toFixed(2),+(y-groundY(x,z)).toFixed(3),obstacle(x,z,r,0,y),occupied(x,z,.86),gardenBlocked(x,z,r),barriereAcces(x,z,r),vergeBlocked(x,z,r,y,0),items]
  })
 },
 controleChemin:(list)=>list.map(([x,z])=>{
  const y=groundY(x,z),s=walkSurface(x,z),r=.35;
  return [x,z,s===null?null:+(s-y).toFixed(3),obstacle(x,z,r,0,y),vergeBlocked(x,z,r,y,0),
   (grid.get(blockKey(x,z))||[]).filter(o=>!o.p&&hypot(x-o.x,z-o.z)<r+o.r).map(o=>[o.x,o.z,o.r])]
 }),
 anneauWarnery:()=>{
  const x=-399.94,z=-439.32,rayon=10.72,obstacles=[],circuits=[];
  const acteurs=[...peds,...(window.morgesGuideBodies||[])].map(o=>[o.g,o.g.visible]);
  for(const [g] of acteurs)g.visible=false;
  try{
   for(let i=0;i<48;i++)for(const r of [4.44,5.52,7.31,rayon]){
    const a=i*tau/48,u=x+r*cos(a),v=z+r*sin(a),y=groundY(u,v);
    if(obstacle(u,v,.33,0,y)!==(r<4.5)||r>4.5&&r<7.5&&abs(level(u,v,y)-y-.063)>.002)obstacles.push([i,r])
   }
   // Second sens uniquement pour déceler une couture ou un obstacle masqué.
   for(const sign of [-1,1]){
    car=parked[0];corner=0;keys.clear();keys.add('z');
    X=x+rayon;Z=z;heading=bearing=sign<0?0:pi;playerLevel=level(X,Z);align();
    let tour=0,ecart=0,saut=0;
    for(let j=0;j<960&&tour<tau;j++){
     const u=X-x,v=Z-z,r=hypot(u,v),y=playerLevel;
     heading=bearing=Math.atan2(-sign*v-.6*(r-rayon)*u,-sign*u+.6*(r-rayon)*v);
     speed=7.6;move(.01);
     tour+=sign*Math.atan2(u*(Z-z)-v*(X-x),u*(X-x)+v*(Z-z));
     saut=max(saut,abs(y-playerLevel));ecart=max(ecart,abs(hypot(X-x,Z-z)-rayon))
    }
    circuits.push([sign,tour,ecart,saut])
   }
  }finally{keys.clear();for(const [g,vis] of acteurs)g.visible=vis;reset()}
  return {obstacles,circuits}
 },
 essaisRives:()=>{
  const runs=[],actors=[...peds,...(window.morgesGuideBodies||[])].map(o=>[o.g,o.g.visible]);
  for(const [g] of actors)g.visible=false;
  try{
   for(const [id,x,z,a,s0,ecart] of [
     [50,-1543.66,-127.32,-.6258,.63,1.29],
     [60,-1588.5,-45.62,1.557,.14,1.39],
     [190,-1606.58,16.16,-.6647,1.34,1.42],
     [110,249.09,-526.79,-1.5488,.97,1.88],
     [24,-1173.95,-401.73,-.6028,0,2.46],
     [18,-846.01,-87.92,.8641,0,2.41],
     [89,167.86,-597.72,.826,0,2.58],
     [244,419.98,-1173.62,-1.262,-2.97,3.58],
     // Même voie en sens inverse, décalée dans ses limites. À s=-8.9,
     // le trottoir de la rive incurvée commence avant la fin du trajet.
     [244,419.98,-1173.62,-1.262,-1.35,6.05],
     [77,-8.3,-297.74,.5927,.41,1.49],
     [168,518.03,-910.23,-.865,-1.49,2.94],
     [178,883.29,-1169.97,1.2555,2.02,2.24],
     [117,-677.23,-177.14,.8313,.04,2.78],
     [32,-1228.32,-541.93,-.4369,-.92,1.61],
     [37,-946.65,-529.79,-.4774,-.62,1.66],
     [163,95.62,-1259.59,.4938,0,1.81],
     [38,-935.72,-525.92,.9538,-.12,1.56],
     [41,-1305.94,-594.98,-.8454,0,1.49],
     [44,-1364.48,-640.16,-.8375,.51,1.03],
     [86,-53.84,-240.05,.881,.07,1.91],
     [225,-113.36,-102.93,-.1721,0,1.54],
     [235,261.1,-1865.2,.7846,0,1.57],
     [246,545.63,-1450.63,-.9223,0,1.66],
     [166,463.97,-1304.67,1.0559,0,1.36],
     [169,471.39,-1303.86,-1.1466,.44,1.53],
     [182,1171.785,-1161.739,-.1823,0,2.06],
     [176,1157.05,-1644.37,-.6841,3.36,3.36],
     [16,-692.78,341.9,.5116,-1,1.52],
     [19,-717.35,22.63,-.3634,0,2.41],
     [28,-749.18,78.56,-.0108,0,3.1],
     [30,-1221.16,-516.81,.6675,1,1.5],
     [35,-1254.05,-541.39,.6485,0,1.48],
     [40,-1301.24,-578.27,.667,0,1.5],
     [43,-1360.19,-624.29,.6626,0,1.48],
     [62,-915.55,-548.22,-3.7489,0,1.4],
     [64,-864.77,-587.96,-.6941,-1.47,1.39],
     [72,-133.825,-62.39,-4.50,-1.66,1.56],
     [88,174.69,-574.34,2.1046,-.21,2.6],
     [25,-1020.11,25.35,-.0628,0,3.69],
     [51,-818.843,-360.473,-2.187,0,1.49],
     [92,-320.18,-521.99,.5709,0,1.42],
     [207,-858.97,351.95,-1.1617,3.78,3.32],
     [212,-840.03,217.94,-1.1147,-.49,3.14],
     // Test du relief dans les deux sens, y compris à contresens en simulation.
     [109,-418.41,-450.65,.7093,0,0],
     [138,-414.41,-456.06,.4214,0,0],
     [136,-405.63,-417.91,-.9237,0,0],
     [137,-412.74,-421.5,-1.2254,0,0],
     [142,-300.93,-533.25,1.3442,.48,2.92],
     [144,-281.26,-60.96,-.3006,0,3.74],
     [129,189.56,-604.33,-1.2742,0,3.21],
     [150,-1524.72,-1479.92,.9249,0,1.44],
     [219,-397.83,-1862.5,-1.2756,0,0],
     [220,-391.97,-1861.45,-1.4273,.5,0],
     [245,547.28,-1968.21,1.0532,1.1,2.71]
   ])for(const direction of [-1,1]){
    const s=s0+ecart*direction,u=cos(a),v=sin(a);
    car=parked[0];corner=0;keys.clear();keys.add('z');
    X=x-u*4*direction-v*s;Z=z-v*4*direction+u*s;
    heading=bearing=Math.atan2(direction*u,-direction*v);playerLevel=level(X,Z);align();
    let jump=0;
    for(let i=0;i<100;i++){
     const y=playerLevel;speed=8;move(.01);jump=max(jump,abs(y-playerLevel))
    }
    runs.push([id,direction,((X-x)*u+(Z-z)*v)*direction,jump])
   }
  }finally{keys.clear();for(const [g,vis] of actors)g.visible=vis;reset()}
  return runs
 },
 west:()=>{
  let runs=[],walks=[];
  for(let [i,q] of westCuts.entries())for(let sign of [-1,1]){
   reset();car=parked[0];[X,,Z]=q.pt(-sign*32,0);playerLevel=groundY(X,Z);speed=12;corner=0;heading=bearing=Math.atan2(q.u*sign,-q.v*sign);align();
   let clear=99,jump=0,metres=0;
   keys.add('z');
   for(let j=0;j<380;j++){
    const y=playerLevel;speed=100/3.6;move(.01);
    if(j===99)metres=q.local(X,Z)[0]*sign+32;
    jump=max(jump,abs(y-playerLevel));clear=min(clear,roofAbove(X,Z,playerLevel)-playerLevel);
    if(q.local(X,Z)[0]*sign>32)break
   }
   keys.clear();runs.push([i,sign,+q.local(X,Z)[0].toFixed(1),+clear.toFixed(2),+jump.toFixed(2),+metres.toFixed(2),X,Z])
  }
  reset();
  for(let f of [moulin.bridges[0],moulin.stairs[0],moulin.stairs.find(p=>p.id===87649999),{id:1055049202,p:centralArcadeLine}]){
   let fails=[],jump=0,prev;
   for(let j=1;j<f.p.length;j++){
    let [x,z]=f.p[j-1],[u,v]=f.p[j],n=Math.ceil(hypot(u-x,v-z)*8);
    for(let k=0;k<n;k++){
     let a=x+(u-x)*k/n,b=z+(v-z)*k/n,y=level(a,b,prev??groundY(a,b));
     if(prev!=null)jump=max(jump,abs(y-prev));prev=y;
     if(obstacle(a,b,.35,0,y))fails.push([a,b])
    }
   }
   walks.push([f.id,+jump.toFixed(2),fails.length,fails[0]])
  }
  const lully=[];
  for(const [k,w,p] of city.ways)if(['minor','secondary'].includes(k)&&p.some((v,i)=>i%2===0&&hypot(v+1592,p[i+1]+4)<39)){
   for(let j=2;j<p.length;j+=2){
    const x=p[j-2],z=p[j-1],dx=p[j]-x,dz=p[j+1]-z,n=Math.ceil(hypot(dx,dz)*2);
    for(let i=0;i<=n;i++){
     const a=x+dx*i/n,b=z+dz*i/n;
     if(hypot(a+1592,b+4)<72&&obstacle(a,b,.91,0,groundY(a,b)))lully.push([+a.toFixed(1),+b.toFixed(1)])
    }
   }
  }
  return {runs,walks,lully:lully.slice(0,12)}
 },
 edges:()=>{
  let report=[],guards=0,bad=[],gaps=0;
  for(let [i,line] of verges.stationWalk.entries()){
   let hits=[],total=0,maxStep=0,prev;
   for(let j=1;j<line.length;j++){
    let [x,z]=line[j-1],[u,v]=line[j],n=Math.ceil(hypot(u-x,v-z)*5);
    for(let k=0;k<=n;k++){
     let a=x+(u-x)*k/n,b=z+(v-z)*k/n,y=level(a,b,prev??groundY(a,b));
     if(prev!=null)maxStep=max(maxStep,abs(y-prev));prev=y;
     if(!obstacle(a,b,.35,0,y))continue;
     total++;
     if(hits.length<2)hits.push([a,b,y,gardenBlocked(a,b,.35),restrictedAccess(a,b,.35),vergeBlocked(a,b,.35,y,0)])
    }
   }
   report.push([i,total,+maxStep.toFixed(3),hits])
  }
  for(let line of verges.guards)for(let [x,z]of line){guards++;if(!vergeBlocked(x,z,.35,guardHeight(x,z),0))gaps++}
  for(let d of decks.filter(d=>d.kind==='a1'))for(let i=0;i<d.len;i+=2){
   const [x,y,z]=d.point(i,d.w*.5-.13);
   if(!vergeBlocked(x,z,.35,y,0)||(d.x>-1200&&vergeBlocked(x,z,.35,y-5,0)))bad.push([x,z])
  }
  return {report,guards,gaps,bad,example:shelterSpots.filter(([x,z])=>x>-320&&x<280&&z> -560),stops:shelterSpots.length,crossings:passagePoints.length}
 },
 crowd:()=>({
  player:{x:X,z:Z,y:playerLevel,car:!!car,speed},
  peds:peds.filter(p=>p.g.visible).map(p=>({x:p.g.position.x,z:p.g.position.z,y:p.g.position.y})),
  guides:(window.morgesGuideBodies||[]).filter(p=>p.g.visible).map(p=>({x:p.g.position.x,z:p.g.position.z,y:p.g.position.y})),
  walkEdges:walkGraph.edges.length,
  testSweep:(x,z)=>humanPathBlocked(X,Z,x,z,playerLevel,car?1.65:.76)
 }),
 station:(i,stop=false)=>{
  // Du parvis au quai par le vrai chemin (src/gare.js), puis retour. a : au pied, b : sur le quai, e : l'autre accès, d : revenu dehors.
  reset();const D=[-17,-35.17,-49.79][i];
  const depart=()=>{[X,playerLevel,Z]=stationPoint(40.15,12,6.62)};depart();
  travel(16);follow(.05);
  if(distCam<3.8)throw Error('Caméra masquée à la gare');
  depart();
  const run=(dir,goal,axis)=>{
   heading=bearing=dir;speed=0;keys.add('z');keys.add('shift');
   for(let j=0;j<1700&&abs(stationLocal(X,Z)[axis]-goal)>.035;j++)move(.01);
   keys.clear();speed=0;return [...stationLocal(X,Z),playerLevel]
  };
  const N=-pi/4,E=pi/4,S=3*pi/4,O=-3*pi/4,s=.05,axe=G.axe(D);
  let a=run(N+s,D,1),b,c,e;
  if(i===0){run(O,26.7,0);b=run(N,-22,1);if(!stop){run(S,-17,1);c=run(E,axe,0);e=b}}
  else{b=run(E+s,79,0);if(!stop){c=run(O+s,axe,0);e=run(O+s,26,0);c=run(E+s,axe,0)}}
  if(stop){pitch=.06;distCam=6;follow(.1);gl.render(scene,camera);return b}
  const d=run(S+s,7.5,1);return {a,b,c,d,e}
 },
 streetAudit:()=>({
  routes:stops.map(([name,x,z])=>[name,x,z]),
  postsOnRoad:[...busPosts,...pSigns].filter(p=>{let a=nearestAxis(p.x,p.z,9,postAxes);return a&&a.dist<a.w*.5+.3}).length,
  crossings:passagePoints.length,paths:pavementLines.length,private:lanesPrivate.length,
  walkers:walkGraph.edges.length,
  badWalks:walkGraph.edges.filter(e=>{
   const a=walkGraph.nodes[e.a],b=walkGraph.nodes[e.b];
   return !walkGraph.clearJoin(a.x,a.z,b.x,b.z)
  }).length,
  hedge:gardens.lines.filter(l=>l.kind==='hedge').some(l=>gardenBlocked(...l.p[0],.2)),
  noEntry:privateThresholds.some(([x,z])=>barriereAcces(x,z,.9))&&!privateThresholds.some(([x,z])=>barriereAcces(x,z,.35))
 }),
 pos:()=>[X,Z,playerLevel,car?.index,speed,blocked(X,Z,heading),gl.info.render.triangles,distCam,roadName,stage,mission,mode],
 central:sign=>{
  reset();const s=sign>0?-37:48;[X,playerLevel,Z]=centralPoint(s,.4,0);
  heading=bearing=Math.atan2(.848*sign,-.53*sign);playerLevel=groundY(X,Z);keys.add('z');keys.add('shift');
  let low=99,clear=999,delta=0;
  for(let i=0;i<1590;i++){
   let before=playerLevel;move(.01);low=min(low,playerLevel);delta=max(delta,abs(before-playerLevel));clear=min(clear,roofAbove(X,Z,playerLevel)-playerLevel)
  }
  keys.clear();return {end:centralLocal(X,Z),low,clear,delta}
 },
 bridge:(sign)=>{
  reset();car=parked[0];X=-258-sign*.788*36-.616*1;Z=-479-sign*.616*36+.788*1;
  heading=bearing=Math.atan2(sign*.788,-sign*.616);speed=11;playerLevel=groundY(X,Z);align();
  let levels=[],maxdiff=0,clearance=Infinity;
  keys.add('z');
  for(let i=0;i<305;i++){
   let prev=playerLevel;move(.01);
   let cap=roofAbove(X,Z,playerLevel);
   if(cap<1000)clearance=min(clearance,cap-playerLevel);
   if(i%30===0)levels.push([X,Z,playerLevel+372].map(n=>+n.toFixed(2)));
   maxdiff=max(maxdiff,abs(prev-playerLevel))
  }
  keys.clear();return {levels,speed,maxdiff,clearance,blocked:blocked(X,Z,heading)}
 },
 routes:()=>{
  reset();let results=[];
  for(let s of stops){
   navigate(s);let conflicts=[];let rise=0,loc=groundY(X,Z),jump;
   for(let i=1;i<route.length;i++){
    let [x,z]=route[i-1],[a,b]=route[i],len=hypot(a-x,b-z);
    for(let j=0;j<len;j+=.9){
     let u=x+j*(a-x)/len,v=z+j*(b-z)/len,y=level(u,v,loc);
     if(abs(y-loc)>rise)jump=[u,v,y,loc,i,j].map(n=>+n.toFixed(2));rise=max(rise,abs(y-loc));loc=y;
     if(obstacle(u,v,.91,0,y))conflicts.push([u,v].map(Math.round))
    }
   }
   results.push([s[0],Math.round(distance),conflicts.length,conflicts.slice(0,3),+rise.toFixed(2),jump]);
   X=s[1];Z=s[2]
  }
  return results
 },
 all:()=>{reset();actionTour();for(let s of stops){X=s[1];Z=s[2];playerLevel=groundY(X,Z);move(.01)}return [mission,stage]},
 stop:()=>speed=0,save,travel,
 place:(x,z,a,p=.18,high=false)=>{X=x;Z=z;heading=bearing=a;camHigh=high;speed=0;pitch=p;car=null;distCam=9;playerLevel=level(x,z);updateGalleryDoors(x,z,1);keys.clear();tipTime=0;$('toast').style.opacity=0;population(.01);follow(.02);vigneView(X,Z,true);status();gl.render(scene,camera)},
 porteGalerie:()=>{
  const essai=(t,d,dt)=>{
   const [x,,z]=snackPoint(t,d);updateGalleryDoors(x,z,dt);
   const [a,,b]=snackPoint(1.79,7.6);
   return [galleryOpen,galleryLeafHit(a,b,.35),...galleryDoors.map(([leaf])=>snackLocal(leaf.position.x,leaf.position.z)[1])]
  };
  return [essai(8,7.6,1),essai(1.1,7.6,.1),essai(1.1,7.6,1),essai(8,7.6,1)]
 },
 // Intégration des commandes à 100 Hz, sans exiger un rendu WebGL par tronçon.
 walk:(x,z,a,n)=>{
  X=x;Z=z;heading=bearing=a;speed=0;car=null;playerLevel=level(x,z);
  keys.clear();population(.01);updateGalleryDoors(X,Z,1);keys.add('z');
  // Tester le bâti à circulation identique, sans figer un passant en plein
  // trajet durant les centaines de pas. Les contacts humains sont testés
  // séparément par crowd.py, avec les mêmes fonctions de collision.
  const actors=[...peds,...(window.morgesGuideBodies||[])].map(o=>[o.g,o.g.visible]);
  for(const [g] of actors)g.visible=false;
  let leaf=null,jump=0;
  for(let i=0;i<n;i++){
   const y=playerLevel;move(.01);jump=max(jump,abs(y-playerLevel));updateGalleryDoors(X,Z,.01);
   const [t,d]=snackLocal(X,Z);
   if(abs(t-1.79)<.18&&abs(d-7.6)<.9)leaf=min(leaf??1,galleryOpen)
  }
  keys.clear();
  for(const [g,wasVisible] of actors)g.visible=wasVisible;
  return [X,Z,playerLevel,speed,leaf,jump]
 },
 act:interact,
 reset,
 test:(keysPressed,n)=>{for(let k of keysPressed)keys.add(k);for(let i=0;i<n;i++)move(.01);keys.clear();return [X,Z,playerLevel,speed]},
 check:(x,z)=>[groundY(x,z),obstacle(x,z,.91),roofAbove(x,z,groundY(x,z))],
 corners:()=>stops,
};

if(EN)window.testAPI.enLigne={moi:()=>[X,playerLevel,Z,car?car.index:-1,mode],autres:()=>[...joueurs.values()].map(j=>({id:j.id,pseudo:j.pseudo,x:j.x,z:j.z,y:j.y,vu:j.vu,auto:j.auto,montre:j.g.visible,corps:!!j.corps?.g.visible,mot:!!j.mot})),lie:()=>ligne.relier(),aller(x,z,a){car=null;X=x;Z=z;playerLevel=level(x,z);bearing=heading=a;speed=0},auto:i=>parked[i]&&[parked[i].x,parked[i].z,parked[i].a,parked[i].hidden],voitures:()=>parked.map((p,i)=>[i,hypot(p.x-X,p.z-Z)]).filter(q=>!parked[q[0]].hidden).sort((a,b)=>a[1]-b[1]).slice(0,4),coin:()=>[bearing,pitch]};

window.testAPI.programmes=()=>{const m={};for(const p of gl.info.programs){const k=p.name+' '+p.usedTimes+' '+p.cacheKey.length;m[k]=(m[k]||0)+1}const T1=gl.info.programs.map(p=>p.cacheKey.slice(-260).replace(/\s+/g,' '));return [gl.info.programs.length,T1]};
