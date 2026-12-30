// Les positions et hauteurs des clôtures sont estimées à partir des photos de 2022.
// Le repère avance comme la caméra de chaque panorama. La droite est positive.
function westernPoint(id,t,s,h=0){
 const [x,z,a]=verges.zebra[id],i=x+cos(a)*t-sin(a)*s,j=z+sin(a)*t+cos(a)*s;
 return [i,groundY(i,j)+h,j]
}
{
 const chain=canvas(128),ctx=chain.getContext('2d');
 ctx.lineWidth=4;ctx.strokeStyle='#869088';
 for(let y=-128;y<=128;y+=128){
  ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(128,y+128);ctx.stroke();
  ctx.beginPath();ctx.moveTo(128,y);ctx.lineTo(0,y+128);ctx.stroke()
 }
 const tx=new T.CanvasTexture(chain);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false,side:T.DoubleSide});
 for(let [id,t0,t1,s,h,paint] of [[1,-11,15,4.12,1.05,'#406d52'],[8,2.5,16,-3.75,1.62,'#71777c'],[10,-9,6,-4.17,1.64,'#676965'],[10,-9,7,4.39,1.04,'#66786a']]){
  const count=Math.ceil((t1-t0)/2.54),g={p:[],c:[],uv:[]};
  for(let i=0;i<=count;i++){
   const t=t0+(t1-t0)*i/count,a=westernPoint(id,t,s);
   pole(a,h+.06,.052,paint);
   if(i===count)break;
   const b=westernPoint(id,t+(t1-t0)/count,s);
   const top=([x,y,z])=>[x,y+h,z];
   beam(top(a),top(b),.024,.022,paint);
   addVerge(a,b,.035,h);
   for(let [p,u,v] of [[a,0,0],[b,1,0],[b,1,1],[a,0,0],[b,1,1],[a,0,1]]){
    g.p.push(...(v?top(p):p));g.uv.push(u*17,v*h*6.5);g.c.push(1,1,1)
   }
  }
  const mesh=displayBlock(buffer(g),mat);mesh.userData.noShadow=true;mesh.name='Grillage de jardin'
 }
 // Les tirets de la bande cyclable du 1 sont déjà dans mesures.marques.
 // Garder seulement les grilles en relief.
 for(let [id,t,s] of [[1,-2.5,2.51],[10,-2.28,-2.46],[0,-2.86,1.44]]){
  beam(westernPoint(id,t-.29,s,.031),westernPoint(id,t+.29,s,.031),.34,.013,'#333535');
  for(let j=-4;j<=4;j++)beam(westernPoint(id,t+j*.06,s-.165,.041),westernPoint(id,t+j*.06,s+.165,.041),.029,.012,'#797873')
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
