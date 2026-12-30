// Chemin du Saux, Tolochenaz. Surveyed approach and kerbside furniture at zebra 3.
const sauxCross=[-1663.28,821.78],sauxAngle=-.5105,sauxRoadWidth=5.3;
const sauxAlong=[cos(sauxAngle),sin(sauxAngle)],sauxLeft=[sin(sauxAngle),-cos(sauxAngle)];
const sauxSide=4.32;
function sauxPoint(t,side=sauxSide){
 const x=sauxCross[0]+sauxAlong[0]*t+sauxLeft[0]*side,z=sauxCross[1]+sauxAlong[1]*t+sauxLeft[1]*side;
 return [x,groundY(x,z),z]
}
// Light concrete retaining wall and grey mesh fence stop at the zebra line.
{
 const start=sauxPoint(-12),end=sauxPoint(0),a=[start[0],start[2]],b=[end[0],end[2]],len=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/1.25),nx=-(b[1]-a[1])/len,nz=(b[0]-a[0])/len;
 for(let i=0;i<n;i++){
  const t=i/n,u=(i+1)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,X=a[0]+(b[0]-a[0])*u,Z=a[1]+(b[1]-a[1])*u,y=groundY(x,z),Y=groundY(X,Z);
  beam([x,y+.25,z],[X,Y+.25,Z],.24,.50,'#c9c9c2');
  beam([x,y+.53,z],[X,Y+.53,Z],.31,.07,'#e0ded7');
  addVerge([x,y,z],[X,Y,Z],.16,1.52)
 }
 const count=Math.ceil(len/.22);
 for(let i=0;i<=count;i++){
  const t=i/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=groundY(x,z)+.975;
  beam([x-nx*.018,y,z-nz*.018],[x+nx*.018,y,z+nz*.018],.035,.95,'#737a7c');
  if(i%6===0)pole([x,y-.46,z],1.04,.07,'#666e70')
 }
 for(let h of [.67,1.47]){
  const a0=[a[0],groundY(...a)+h,a[1]],b0=[b[0],groundY(...b)+h,b[1]];
  beam(a0,b0,.055,.065,'#697174')
 }
}
// Green open-top cylindrical litter bin at the kerb, three metres beyond the crossing.
{
 const [x,y,z]=sauxPoint(3.0,sauxSide+.22),r=.205,h=.72;
 addVerge([x,y,z],[x,y,z],.20,.72);
 const body=new T.Mesh(new T.CylinderGeometry(r*.94,r,h,14,1,true),new T.MeshStandardMaterial({color:0x287548,roughness:.84,side:T.DoubleSide}));
 body.position.set(x,y+h/2,z);body.castShadow=true;body.receiveShadow=true;body.name='Corbeille verte ouverte du chemin du Saux';scene.add(body);registerStreetProp(body);
 const base=new T.Mesh(new T.CylinderGeometry(r,r,.055,14),new T.MeshStandardMaterial({color:0x245f3c,roughness:.9}));base.position.set(x,y+.028,z);base.castShadow=true;scene.add(base);registerStreetProp(base);
 const rim=new T.Mesh(new T.TorusGeometry(r*.88,.035,6,14),new T.MeshStandardMaterial({color:0x1f603b,roughness:.8}));rim.rotation.x=pi/2;rim.position.set(x,y+h-.015,z);rim.castShadow=true;scene.add(rim);registerStreetProp(rim);
 const opening=new T.Mesh(new T.CircleGeometry(r*.67,14),new T.MeshStandardMaterial({color:0x18231e,roughness:1,side:T.DoubleSide}));opening.rotation.x=-pi/2;opening.position.set(x,y+h-.035,z);scene.add(opening);registerStreetProp(opening)
}
// Short black bollard with one white reflective ring, placed beyond the clear crossing.
{
 const [x,y,z]=sauxPoint(4.05,sauxSide+.22),height=.68;
 addVerge([x,y,z],[x,y,z],.065,height);
 pole([x,y,z],height,.125,'#15191b');
 pole([x,y+.45,z],.105,.137,'#f0eee5')
}

