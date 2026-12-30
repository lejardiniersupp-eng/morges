// Voies ferrées : ballast et traverses peints sur le relief, d'après les axes d'OpenStreetMap et la photo 2026
// (usine/voies.py). Les files de rails et la caténaire en volume restent dans landmarks.js.
// Fonction hissée : ground() l'appelle avant l'exécution de ce module.
function peindreBallast(c,x,z,w,h,detail,overview){
 const v=mesures.voies;if(!v)return;
 for(const p of [...v.ballast,...v.axes])if(!p.b)p.b=bounds(Array.isArray(p[0])?p[0]:p);
 const ici=({b:[l,t,r,b]})=>l<x+w+4&&r>x-4&&t<z+h+4&&b>z-4;
 for(const p of v.ballast.filter(ici)){
  c.beginPath();for(const q of p)trace(c,q);
  c.fillStyle='#6f685f';c.fill('evenodd');
  if(!detail||overview)continue;
  c.save();c.globalAlpha=.3;c.fillStyle=pavingPattern(c,'path');c.fill('evenodd');c.restore()
 }
 if(overview)return;
 c.save();c.lineCap='butt';
 for(const p of v.axes.filter(ici)){
  c.beginPath();trace(c,p,false);
  c.strokeStyle='#6a5f5455';c.lineWidth=2.05;c.stroke();
  if(!detail)continue;
  c.setLineDash([.24,.36]);c.strokeStyle='#4d463f8c';c.lineWidth=2.56;c.lineDashOffset=-.05;c.stroke();
  c.strokeStyle='#8f877b';c.lineWidth=2.5;c.lineDashOffset=0;c.stroke();c.setLineDash([]);
 }
 c.restore()
}
