// Serres : verre clair et montants d'aluminium, translucides (volumes de usine/batis.py, style « serre »).
// Fonction hissée : material() l'appelle depuis architecture.js.
function verreSerre(){
 const t=canvas(1024),c=t.getContext('2d');c.fillStyle='rgba(196,219,214,.42)';c.fillRect(0,0,1024,1024);
 for(let i=0;i<13;i++)for(let j=0;j<13;j++){c.fillStyle=`rgba(${(i*7+j*3)%4?'224,238,234':'172,203,199'},.2)`;c.fillRect(i*78.8+4,j*78.8+4,71,71)}
 c.fillStyle='rgba(236,240,238,.96)';for(let i=0;i<=13;i++){c.fillRect(i*78.8-3,0,6,1024);if(i%2===0)c.fillRect(0,i*78.8-3,1024,6)}
 const x=new T.CanvasTexture(t);x.colorSpace=T.SRGBColorSpace;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=6;
 return new T.MeshPhongMaterial({map:x,transparent:true,side:T.DoubleSide,shininess:95,specular:0x8fa5a2,depthWrite:false})
}
