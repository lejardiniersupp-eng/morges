// Panneaux solaires : un rectangle par toiture équipée, relevé sur la photo 2026 et posé dans le plan du toit (usine/solaires.py).
if(mesures.solaires?.length){
 const t=canvas(128,208),c=t.getContext('2d');c.fillStyle='#15202f';c.fillRect(0,0,128,208);
 for(let i=0;i<6;i++)for(let j=0;j<10;j++){c.fillStyle=(i+j)%2?'#1b2a40':'#1d2d46';c.fillRect(5+i*20,5+j*20,18.6,18.6)}
 c.strokeStyle='#8d959c';c.lineWidth=4;c.strokeRect(1,1,126,206);
 const tex=new T.CanvasTexture(t);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6;
 const mat=new T.MeshPhongMaterial({map:tex,side:T.DoubleSide,shininess:80,specular:0x4a5f78}),lots=new Map();
 for(const [q,m,n] of mesures.solaires){
  const k=Math.floor(q[0]/148)+':'+Math.floor(q[2]/148);if(!lots.has(k))lots.set(k,{p:[],uv:[]});const g=lots.get(k),P=i=>q.slice(i*3,i*3+3),U=[[0,0],[n,0],[n,m],[0,m]];
  for(const i of [0,2,1,0,3,2]){g.p.push(...P(i));g.uv.push(...U[i])}
 }
 for(const g of lots.values())displayBlock(buffer(g),mat).castShadow=false
}
