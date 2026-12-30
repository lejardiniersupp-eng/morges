// Les deux fronts visibles depuis le panorama d'août 2024 sont traités séparément.
// Les faces côté rivière gardent leur propre modèle, notamment les balcons bleus.
function frontageGare(index,a,b,c){
 if(index===1664&&[a,b,c].every(q=>abs((q.x+228.74)*.661-(q.z+433.52)*.751)<.24))
  return 'gareBureaux';
 if(index===1722&&[a,b,c].every(q=>q.x<=-186&&q.z<=-380&&
   abs((q.x+186.21)*.76+(q.z+399.52)*.65)<1.12))return 'garePierre';
 if(index===1722&&[a,b,c].every(q=>q.z< -358&&q.x> -187&&q.x< -154&&
    abs((q.x+182.24)*.741-(q.z+393.14)*.672-1.45)<1.45))
  return 'garePierre';
 return null
}
function gareWallTexture(kind){
 const sheet=canvas(1024,1536),c=sheet.getContext('2d'),office=kind==='gareBureaux';
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const fill=office?'#deddd6':'#b9a182',trim=office?'#24516b':'#645c4e';
 rect(fill,0,0,1024,1536);
 // Parement en plaques, joints très fins et granulation fixe pour ne pas perturber le générateur du jeu.
 let seed=361;
 const rand=()=>((seed=seed*48271%2147483647)/2147483647);
 for(let y=0;y<1536;y+=64){
  rect('#51453540',0,y,1024,1.35);
  for(let x=0;x<1024;x+=128){
   rect('#43362640',x,y,1.25,64);rect(rand()>.5?'#ffffff0b':'#462c1408',x+1,y+1,127,63)
  }
 }
 for(let k=0;k<46000;k++)rect(k%2?'#2219141a':'#fff8e626',rand()*1024,rand()*1536,1+rand()*2,1+rand()*3);
 function glass(x,y,w,h){
  const g=c.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,'#36454d');g.addColorStop(.43,'#576c77');g.addColorStop(.47,'#81949c');g.addColorStop(1,'#3f555d');
  rect(g,x,y,w,h);
  rect('#16232f6b',x,y,w,8);
  rect('#e1f2f32e',x+3,y+6,4,h-9)
 }
 for(let level=0;level<6;level++){
  const y=level*256;
  for(let j=0;j<4;j++){
   const x=j*256;
   if(office){
    const base=level===5,top=y+(base?6:29),height=base?242:171;
    rect('#28333d88',x+11,top-6,233,height+13);
    rect(trim,x+15,top,225,height);
    for(let i=0;i<3;i++){
     glass(x+20+73*i,top+6,69,height-12);
     if(!base){
      rect('#cdd4ce',x+20+73*i,top+96,69,46);
      if((level+2*j+i)%5===1)rect('#ded5c3',x+20+73*i,top+6,69,78)
     }
    }
    rect(trim,x+16,top+(base?48:49),222,5);
    if(base)rect('#182933',x+15,y+201,225,37)
   }else{
    rect('#625641',x+44,y+45,168,143);
    rect('#f3e9cf',x+48,y+49,160,137);
    for(let i=0;i<2;i++)glass(x+53+78*i,y+52,73,128);
    const drop=[14,52,24,96,66,12,132][(level*3+j)%7];
    rect('#c2b9a5',x+47,y+47,162,drop);
    for(let k=4;k<drop;k+=4)rect('#4d473d65',x+47,y+47+k,162,1.4);
    rect('#42372b55',x+39,y+187,178,9);
    rect('#dbd4c5',x+39,y+184,178,4)
   }
  }
 }
 const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;
 texture.wrapS=T.RepeatWrapping;texture.wrapT=T.ClampToEdgeWrapping;texture.anisotropy=8;
 return texture
}
