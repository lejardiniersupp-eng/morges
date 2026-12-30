// Grand-Rue, côté temple. Rendu dessiné d’après les galeries référencées dans les relevés.
const terraceObstacles=[];
function templeShops(id,at,w,nx,nz,h,type,trim){
 const stone='#dbcdb2',wood='#915735',glass='#3b4648',white='#eee8db',iron='#3a3934';
 const bar=(a,b,d,y,height,col,width=.09)=>beam(at(a,d,y),at(b,d,y),width,height,col);
 const postAt=(a,d,y,height,col,width)=>pole(at(a,d,y),height,width,col);
 function shade(a,b,col,lip,depth,drop,supports=true){
  face(at(a,.19,3.72),at(b,.19,3.72),at(b,depth,drop),at(a,depth,drop),col);
  bar(a,b,depth,drop-.12,.24,lip,.06);
  if(supports)for(let t of [a+.05,b-.05])beam(at(t,.2,2.54),at(t,depth,drop),.04,.045,iron)
 }
 function cafe(t,d,round){
  const [x,,z]=at(t,d,0);terraceObstacles.push([x,z,.75]);
  postAt(t,d,-.16,.9,round?white:iron,.077);
  if(round)for(let j=0;j<18;j++){
   let rim=i=>at(t+.42*cos(i*tau/18),d+.42*sin(i*tau/18),.78);
   face(at(t,d,.78),rim(j),rim(j+1),at(t,d,.78),white);
   beam(rim(j),rim(j+1),.025,.05,white)
  }else bar(t-.39,t+.39,d,.77,.05,id===29?'#bacc56':'#e4e1d8',.74);
  for(let s of [-1,1]){
   let a=t+s*.61;
   bar(a-.19,a+.19,d,.46,.055,id===29?'#515258':white,.41);
   for(let q of [-.16,.16])for(let v of [-1,1])postAt(a+q,d+v*.16,-.12,.58,round?white:iron,.028);
   for(let v of [-1,1])postAt(a+s*.18,d+v*.18,.46,.43,white,.038);
   beam(at(a+s*.18,d-.18,.89),at(a+s*.18,d+.18,.89),.045,round?.062:.31,id===29?'#454950':white)
  }
 }
 function arches(f,len,n){
  for(let i=0;i<n;i++){
   const m=len*(i+.5)/n,r=len/n*.404;
   beam(f(m-r,.19,1.04),f(m+r,.19,1.04),.15,2.53,wood);
   shopPane(f,m-r+.09,m+r-.09,1.17,2.08,shopTexture('mode','#674542'));
   const arc=(j,rise=1)=>f(m+r*cos(pi*j/16),.31,2.25+rise*sin(pi*j/16));
   for(let j=0;j<16;j++){
    face(f(m,.31,2.25),arc(j),arc(j+1),f(m,.31,2.25),'#3b3029');
    beam(arc(j),arc(j+1),.13,.14,stone);
    if(j%4===0)beam(f(m,.35,2.25),arc(j),.032,.034,iron)
   }
   for(let s of [-1,1])pole(f(m+s*r,.32,-.15),2.43,.15,stone)
  }
 }
 if(id===4){
  arches(at,w,4);
  const side=(t,d,y)=>[247.5-.9133*t+.4073*d,at(0,0,y)[1],-415.18-.4073*t-.9133*d];
  beam(side(0,.04,(h-.4)/2),side(8.3,.04,(h-.4)/2),.15,h+.5,'#eee6d8');
  arches(side,8.3,3);
  for(let j=0;j<2;j++)for(let t of [1.38,4.15,6.92]){
   let y=3.8+(h-3.8)*(.25+.5*j);
   beam(side(t-.56,.21,y),side(t+.56,.21,y),.12,1.81,glass);
   for(let s of [-1,1])pole(side(t+s*.82,.23,y-.91),1.82,.42,'#d6d8d1');
   beam(side(t-.75,.3,y-.97),side(t+.75,.3,y-.97),.37,.12,stone);
   pole(side(t,.31,y-.91),1.82,.055,white)
  }
  for(let j=0;j<2;j++)shade(w*j/2+.04,w*(j+1)/2-.04,trim,'#20554a',1.72,2.61);
  signsLayer.place(type,at(w*.5,1.77,2.5),nx,nz,3.6,.36);
  for(let k=0;k<14;k++)bar(0,.43,.18,3.86+k*(h-3.85)/14,(h-3.85)/14-.037,stone,.21);
  return
 }
 // Les trois façades suivantes reprennent les vues de juin et août 2017.
 // Les accès et la bande libre au milieu de la rue restent dégagés.
 if(id===28){
  bar(0,w,.17,1.58,3.82,'#bca98f',.2);
  bar(.16,1.4,.30,1.42,3.12,'#262321');
  bar(.33,1.25,.365,1.58,2.34,glass);
  postAt(1.12,.44,.98,.46,'#c89348',.041);
  shopPane(at,1.52,w-.13,1.83,2.17,shopTexture(type,trim));
  bar(1.39,w-.04,.35,.32,.76,'#cfbfa9',.24);
  bar(1.36,w-.06,.37,3.16,.42,'#533b2b',.12);
  signsLayer.place(type,at((w+1.36)/2,.452,3.16),nx,nz,w-1.65,.38);
  shade(.03,w-.02,trim,'#dfd8cc',1.91,2.85);
  return
 }
 if([6,7,29].includes(id)){
  const hotel=id===6,pharma=id===7,frame=hotel?'#503c32':pharma?'#c9c5b1':'#393136';
  bar(.01,w-.01,.16,1.59,3.82,frame,.18);
  const pane=(a,b,door=false)=>{
   if(door){
    bar(a,b,.26,1.28,2.89,'#292728');
    bar(a+.095,b-.095,.31,1.56,1.97,glass);
    postAt(b-.225,.39,.94,.57,'#c4b898',.044)
   }else shopPane(at,a,b,1.53,2.42,shopTexture(hotel?'restaurant':type,frame));
   postAt(a,.33,-.12,3.07,frame,.086);postAt(b,.33,-.12,3.07,frame,.086)
  };
  if(pharma){
   for(let j=0;j<5;j++){
    let a=j*w/5,b=a+w/5;
    pane(a+.065,b-.065,j===2||j===4);
    if(j!==2&&j!==4)bar(a+.05,b-.05,.36,.58,.38,'#7aa050')
   }
   bar(0,w,.32,3.19,.46,trim,.21);
   signsLayer.place('pharmacie',at(w*.51,.44,3.19),nx,nz,w*.45,.45);
   postAt(.44,.76,3.51,.92,'#4ba451',.28);
   beam(at(.44,.26,3.97),at(.44,1.25,3.97),.28,.29,'#46af4c');
   bar(0,w,.75,h-.12,.18,'#766356',1.55);
   for(let j=0;j<16;j++)beam(at(.28+j*w/16,.2,h-.27),at(.28+j*w/16,1.19,h-.27),.082,.15,'#bfad91');
   return
  }
  if(hotel){
   for(let i=0;i<5;i++)pane(w*i/5+.07,w*(i+1)/5-.07,i===3);
   // Store quart de rond à coutures et lambrequin.
   const arc=(t,j)=>at(t,.26+1.79*sin(j*pi/16),2.52+.99*cos(j*pi/16));
   for(let i=0;i<10;i++){
    let a=i*w/10,b=a+w/10;
    for(let j=0;j<8;j++){
     face(arc(a,j),arc(b,j),arc(b,j+1),arc(a,j+1),i%2?'#bdac97':'#c8b49f');
     beam(arc(a,j),arc(a,j+1),.022,.023,'#876e5d')
    }
    bar(a,b,2.05,2.46,.16,trim,.06)
   }
   bar(w*.44,w*.44+.13,.86,5.63,3.59,'#eee7d9',1.13);
   for(let j=0;j<5;j++){
    for(let side of [-1,1]){
     const q=at(w*.44+.065+side*.077,.89,6.96-.67*j);
     const board=sign('HÔTEL'[j],...q,Math.atan2(nz*side,-nx*side),.71,.63,'#eee7d9','#772738');
     board.material.side=T.FrontSide;registerStreetProp(board)
    }
   }
   signsLayer.place('restaurant',at(w*.45,2.09,2.47),nx,nz,3.45,.26);
   for(const t of [1.12,3.04,4.96,w-1.03])cafe(t,2.74,false);
   for(const t of [1.12,3.04])cafe(t,1.34,false);
  }else{
   bar(0,w,.18,1.64,3.8,'#baaca4',.19);
   pane(.29,1.37,true);pane(1.69,2.58,true);pane(2.63,w-.1);
   bar(1.5,w-.04,.37,3.11,.385,trim,.23);
   signsLayer.place('restaurant',at((w+1.5)/2,.505,3.11),nx,nz,2.36,.29);
   for(let t of [1.21,w-1.31])cafe(t,2.36,false)
  }
  for(const t of hotel?[3.97]:[w-1.37]){
   const d=hotel?2.66:2.36;
   postAt(t,d,.21,3.28,iron,.054);
   for(let j=0;j<14;j++){
    const q=(n,y,r)=>at(t+cos(n*tau/14)*r,d+sin(n*tau/14)*r,y);
    face(q(j,3.47,.035),q(j+1,3.47,.035),q(j+1,3.23,.215),q(j,3.23,.215),hotel?'#396650':'#d65a95');
    face(q(j,3.23,.215),q(j+1,3.23,.215),q(j+1,1.19,.108),q(j,1.19,.108),hotel?(j%2?'#1d4937':'#2b5943'):(j%2?'#b43270':'#cf5589'))
   }
   const [x,,z]=at(t,d,0);terraceObstacles.push([x,z,.18])
  }
  return
 }
 if(id===33){
  bar(0,w,.17,1.72,3.88,'#e4bc97');
  bar(0,w,.25,.29,1.03,'#999995');
  bar(.19,1.41,.31,1.37,2.81,'#583d2c');
  bar(.28,1.32,.39,1.65,1.91,'#302e2c');
  bar(1.56,1.99,.32,1.36,.55,'#483029');
  shopPane(at,2.13,w-.13,1.72,1.76,shopTexture('audition',trim));
  bar(.18,w-.14,.35,2.91,.48,trim);
  signsLayer.place(type,at(w*.5,.421,2.91),nx,nz,w-.25,.55);
  for(let i=0;i<22;i++)shade(w*i/22,w*(i+1)/22,i%2?white:'#316252',i%2?white:'#316252',.69,3.42,false);
  return
 }
 let pastry=id===5,frame=pastry?wood:'#ad8041';
 bar(0,w,.19,1.48,3.5,frame);
 let panes=pastry?3:6;
 for(let j=0;j<panes;j++){
  const a=w*j/panes,b=w*(j+1)/panes;
  if(j===panes-1)bar(a+.09,b-.08,.28,1.46,2.77,glass);
  else shopPane(at,a+.055,b-.055,1.56,2.47,shopTexture(type,frame));
  postAt(a,.36,.03,2.93,frame,.095)
 }
 bar(.01,w-.01,.32,3.13,.55,trim);
 if(pastry)signsLayer.place(type,at(w/2,.39,3.14),nx,nz,w-.4,.62);
 else signsLayer.place(type,at(w/2,2.514,2.62),nx,nz,w-.4,.43);
 if(pastry){
  for(let q of [.4,w-1.49]){
   postAt(q,.78,-.1,.66,'#242a31',.41);
   for(let j=0;j<8;j++)postAt(q+.21*sin(j*2.4),.78+.18*cos(j*2.4),.51,.49+.16*sin(j),j%2?'#445f26':'#65833c',.23);
   const [x,,z]=at(q,.78,0);terraceObstacles.push([x,z,.24])
  }
  for(let i=0;i<53;i++){
   let a=w*i/53;bar(a,a+.145,.41,3.58+.082*sin(i*1.6),.13+.12*abs(cos(i)),['#973047','#c63255','#445326'][i%3],.22)
  }
  cafe(1.78,1.57,true);cafe(w-1.13,1.97,true)
 }else{
  shade(.08,w-.08,trim,trim,2.47,2.74);
  for(let j=1.44;j<w-1.8;j+=2.2)cafe(j,1.73,false)
 }
}
