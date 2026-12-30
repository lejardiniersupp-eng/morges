// Chemin de la Grosse-Pierre, passage 175. Relevé Street View août 2024.
// Le muret suit l'axe d'approche du passage, sur son côté est (gauche en regardant au sud).
{
 const passage=passagePoints.find(q=>q.source===175);
 if(passage){
  const along=[cos(passage.a),sin(passage.a)],east=[sin(passage.a),-cos(passage.a)];
  const offset=4.09, start=-9, end=1.5;
  const point=s=>[passage.x+along[0]*s+east[0]*offset,passage.z+along[1]*s+east[1]*offset];
  const a=point(start),b=point(end),length=hypot(b[0]-a[0],b[1]-a[1]);
  const stone='#777873',wood='#8b887e',yellow='#d9bd32',drain='#363a39';
  const count=Math.ceil(length/.8);
  for(let i=0;i<count;i++){
   const t0=i/count,t1=(i+1)/count;
   const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   const u=at(t0),v=at(t1),yu=groundY(...u),yv=groundY(...v);
   // Rough concrete plinth: 38 cm high, narrow enough to keep the adjacent walk open.
   beam([u[0],yu+.19,u[1]],[v[0],yv+.19,v[1]],.24,.38,stone);
   // Muted beige-grey crossed timber lattice, 62 cm above the concrete.
   const n=Math.max(1,Math.ceil(hypot(v[0]-u[0],v[1]-u[1])/.42));
   for(let j=0;j<=n;j++){
    const t=j/n,x=u[0]+(v[0]-u[0])*t,z=u[1]+(v[1]-u[1])*t,y=groundY(x,z)+.38;
    pole([x,y,z],.62,.046,wood);
   }
   for(let h of [.06,.58])beam([u[0],yu+.38+h,u[1]],[v[0],yv+.38+h,v[1]],.045,.045,wood);
   const bars=Math.ceil(hypot(v[0]-u[0],v[1]-u[1])/.30);
   for(let j=0;j<bars;j++){
    const t0=j/bars,t1=(j+1)/bars;
    for(const flip of [-1,1]){
     const x0=u[0]+(v[0]-u[0])*t0,x1=u[0]+(v[0]-u[0])*t1;
     const z0=u[1]+(v[1]-u[1])*t0,z1=u[1]+(v[1]-u[1])*t1;
     const y0=groundY(x0,z0)+.38+(flip<0?.06:.58),y1=groundY(x1,z1)+.38+(flip<0?.58:.06);
     beam([x0,y0,z0],[x1,y1,z1],.035,.035,wood);
    }
   }
  }
  // Collision follows the actual masonry and lattice run only.
  for(let i=0;i<count;i++){
   const end=t=>{let [x,z]=point(t);return [x,groundY(x,z),z]};
   addVerge(end(start+length*i/count),end(start+length*(i+1)/count),.12,1)
  }

  // Thin yellow edge marking at the level path / drain transition at the crossing.
  const across=along,edge=2.78;
  const q=t=>[passage.x+east[0]*edge+along[0]*t,passage.z+east[1]*edge+along[1]*t];
  for(let i=-12;i<9;i++){
  const q0=q(i),q1=q(i+1);
  beam([q0[0],groundY(...q0)+.025,q0[1]],[q1[0],groundY(...q1)+.025,q1[1]],.105,.016,yellow);
  }

  // Small recessed drain grate on the road-side edge, with visible parallel slots.
  const cx=passage.x-east[0]*2.87+along[0]*1.85,cz=passage.z-east[1]*2.87+along[1]*1.85,half=.26;
  const g0=[cx-across[0]*half,cz-across[1]*half],g1=[cx+across[0]*half,cz+across[1]*half];
  beam([g0[0],groundY(...g0)+.012,g0[1]],[g1[0],groundY(...g1)+.012,g1[1]],.30,.018,drain);
  for(let j=0;j<7;j++){
   const s=-.21+j*.07,x=cx+across[0]*s,z=cz+across[1]*s;
   const u=[x-east[0]*.13,z-east[1]*.13],v=[x+east[0]*.13,z+east[1]*.13];
   beam([u[0],groundY(...u)+.027,u[1]],[v[0],groundY(...v)+.027,v[1]],.018,.012,'#a4a59e');
  }
 }
}

// Rue de Lausanne, deux potelets à anneau clair au nord de la traversée.
{
 const [x,z,a]=verges.zebra[182];
 for(const t of [-4.8,2.55]){
  const i=x+t*cos(a)+5.24*sin(a),j=z+t*sin(a)-5.24*cos(a);
  const y=walkSurface(i,j);
  if(y==null)continue;
  pole([i,y,j],.95,.102,'#2b3031');
  pole([i,y+.79,j],.085,.108,'#e4e3de');
  addVerge([i,y,j],[i,y,j],.055,.95)
 }
}
// Clôtures en retrait des trottoirs de l’avenue de Morges.
// Les lisses et les planches partagent le même profil de collision, limité aux panneaux visibles.
{
 for(const [id,side,from,to,h,color] of [[176,7.85,-5,12,.95,'#977654'],[181,7.6,-11,0,.81,'#594536'],[187,-5.54,-10.8,2,1.54,'#817063']]){
  const [x,z,a]=verges.zebra[id],u=cos(a),v=sin(a),n=Math.ceil((to-from)/1.74);
  const pos=(t,y=0,s=side)=>{
   let i=x+t*u-s*v,j=z+t*v+s*u;
   return [i,(walkSurface(i,j)??groundY(i,j))+y,j]
  };
  for(let k=0;k<n;k++){
   const step=(to-from)/n,t=from+step*k,A=pos(t),B=pos(t+step);
   pole(A,h,.103,color);
   if(k===n-1)pole(B,h,.103,color);
   if(id===187){
    for(let j=0;j<10;j++){
     const s=t+step*(j+.5)/10;
     const half=step/20-.0045;
     beam(pos(s-half,h*.5),pos(s+half,h*.5),.086,h-.12,['#776352','#826d58','#8b7662','#857160'][(k*3+j)%4])
    }
    beam(pos(t,h-.034),pos(t+step,h-.034),.127,.078,'#69594e')
   }else for(let y of [.42,h-.113])beam(pos(t,y),pos(t+step,y),.095,.1,color);
   addVerge(A,B,.06,h)
  }
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
