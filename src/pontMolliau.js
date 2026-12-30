// Passerelle piétonne en bois du Molliau (OSM way 298173947).
// Local coordinates follow the studio's x/z metres. The mapped lower street remains at ground level.
const molliauPath=[[-1253.36,480.14],[-1247.76,475.41],[-1246.15,477.78],[-1217.10,462.66]];
const molliauSegments=[],molliauCum=[0];
for(let i=1;i<molliauPath.length;i++){
 const a=molliauPath[i-1],b=molliauPath[i],len=hypot(b[0]-a[0],b[1]-a[1]);
 molliauSegments.push({a,b,len,dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len});molliauCum.push(molliauCum.at(-1)+len)
}
const molliauLength=molliauCum.at(-1),molliauHalf=0.82;
function molliauAt(t,side=0){
 t=clamp(t,0,molliauLength);let i=0;while(i<molliauSegments.length-1&&t>molliauCum[i+1])i++;
 const q=molliauSegments[i],u=(t-molliauCum[i])/q.len;
 return [q.a[0]+(q.b[0]-q.a[0])*u-q.dz*side,q.a[1]+(q.b[1]-q.a[1])*u+q.dx*side]
}
function molliauLocal(x,z){
 let best=1e9,tBest=0,sBest=0;
 for(let i=0;i<molliauSegments.length;i++){
  const q=molliauSegments[i],rx=x-q.a[0],rz=z-q.a[1],u=clamp(rx*q.dx+rz*q.dz,0,q.len),s=rx*(-q.dz)+rz*q.dx,d=hypot(rx-q.dx*u,rz-q.dz*u);
  if(d<best){best=d;tBest=molliauCum[i]+u;sBest=s}
 }
 return [tBest,sBest,best]
}
function molliauDeck(t){
 const a=molliauPath[0],b=molliauPath.at(-1),g0=groundY(a[0],a[1])+.12,g1=groundY(b[0],b[1])+.12,u=clamp(t/molliauLength,0,1);
 // A gentle vertical arch clears the minor street crossing beneath the timber span.
 return g0+(g1-g0)*u+3.55*4*u*(1-u)
}
function molliauLevel(x,z,near=groundY(x,z)){
 const [t,s,d]=molliauLocal(x,z);if(d>molliauHalf+.16)return null;
 const deck=molliauDeck(t);
 // Surface selection uses the caller's current layer so the road underneath stays drivable.
 return abs(near-deck)<=1.25?deck:null
}
function molliauRoof(x,z,y){
 const [t,s,d]=molliauLocal(x,z),soffit=molliauDeck(t)-.22;
 return d<1&&soffit>y+1.25?soffit:1e4
}
function molliauHit(x,z,r,base,y){
 const [t,s,d]=molliauLocal(x,z);if(t<0||t>molliauLength||abs(s)>molliauHalf+1.45||d>molliauHalf+1.45)return null;
 const deck=molliauDeck(t),feet=base+y;
 if(feet<deck-.55||feet>deck+1.43||d>abs(s)+.32)return false;
 for(let side of [-1,1])if(abs(s-side*(molliauHalf+.105))<r+.13)return true;
 return false
}
// Curved timber deck, concrete abutments and the two solid horizontal-lath parapets.
{
 const wood='#76543b',woodLight='#96704f',woodDark='#513a2c',concrete='#aaa69d',deckColor='#806044';
 // Deck planks span the path; spacing follows the mapped centre line through its bends.
 for(let t=0;t<molliauLength;t+=.48){
  const u=min(t+.48,molliauLength),a=molliauAt(t,0),b=molliauAt(u,0);
  beam([a[0],molliauDeck(t)-.11,a[1]],[b[0],molliauDeck(u)-.11,b[1]],1.73,.22,(Math.floor(t/.48)%3===0)?woodLight:deckColor)
 }
 for(let side of [-1,1]){
  // Low concrete returns bed the timber parapets into the grassy banks.
  for(let end of [0,molliauLength-.78]){
   let a=molliauAt(end,side*.92),b=molliauAt(end+.78,side*.92),h0=molliauDeck(end)-.08,h1=molliauDeck(end+.78)-.08;
   beam([a[0],h0,a[1]],[b[0],h1,b[1]],.3,.36,concrete)
  }
  for(let t=.55;t<molliauLength-.25;t+=1.08){
   let p=molliauAt(t,side*(molliauHalf+.08)),h=molliauDeck(t)+.1;
   pole([p[0],h,p[1]],1.2,.075,woodDark)
  }
  // Three overlapping horizontal boards make the documented solid 1.2 m parapet.
  for(let t=0;t<molliauLength;t+=.42){
   let u=min(molliauLength,t+.44),a=molliauAt(t,side*(molliauHalf+.08)),b=molliauAt(u,side*(molliauHalf+.08)),ya=molliauDeck(t),yb=molliauDeck(u);
   for(let row=0;row<6;row++){
    const h=.08+row*.195;
    beam([a[0],ya+h,a[1]],[b[0],yb+h,b[1]],.075,.21,(row%2?wood:woodLight))
   }
   beam([a[0],ya+1.31,a[1]],[b[0],yb+1.31,b[1]],.13,.12,woodDark)
  }
 }
 // Concrete wing abutments follow the talus below the outer deck edges.
 // They stop well before the lower carriageway and never span its clear width.
 for(let side of [-1,1])for(let [from,to] of [[0,9.2],[molliauLength-9.2,molliauLength]]){
  for(let t=from;t<to-.04;t+=.9){
   const u=min(to,t+.9),a=molliauAt(t,side*(molliauHalf+.23)),b=molliauAt(u,side*(molliauHalf+.23));
   const topA=molliauDeck(t)-.22,topB=molliauDeck(u)-.22,baseA=min(groundY(a[0],a[1])-.08,topA-.16),baseB=min(groundY(b[0],b[1])-.08,topB-.16);
   const hA=topA-baseA,hB=topB-baseB;
   if(max(hA,hB)<.2)continue;
   beam([a[0],(topA+baseA)/2,a[1]],[b[0],(topB+baseB)/2,b[1]],.46,(hA+hB)/2,concrete)
  }
 }
 // East-side sidewalk along the mapped lower street. The curb is outside the
 // 5.3 m carriageway; the paved strip follows terrain and passes under the span.
 const molliauLowerRoad=[[-1191.0,563.7],[-1192.2,553.4],[-1209.9,516.9],[-1232.5,475.4],[-1251.5,447.1],[-1253.1,443.8]];
 for(let i=1;i<molliauLowerRoad.length;i++){
  const a=molliauLowerRoad[i-1],b=molliauLowerRoad[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz),nx=-dz/len,nz=dx/len,n=Math.ceil(len/1.35);
  const at=(j,offset)=>{const t=j/n,x=a[0]+dx*t+nx*offset,z=a[1]+dz*t+nz*offset;return [x,groundY(x,z)+.055,z]};
  for(let j=0;j<n;j++){
   const p0=at(j,2.9),p1=at(j,4.22),p2=at(j+1,4.22),p3=at(j+1,2.9);
   face(p0,p1,p2,p3,'#b7b2a7');
   const c0=at(j,2.78),c1=at(j+1,2.78);
   beam(c0,c1,.13,.12,'#89867f')
  }
 }
 // Flush any geometry accumulated by beam/pole before leaving this module.
 if(pieces.size)for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}



