// Revêtements relevés sur la photo aérienne swisstopo 2026 (usine/sol.py) : cours, entrées, parkings,
// terrasses et gravier en contours nets. Le reste du terrain est végétal.
// Fonctions hissées : ground() les appelle avant l'exécution de ce module.
function solsPrets(){
 if(!mesures.solIndex){
  const cases=new Map();
  for(const s of mesures.sol){
   s.b=bounds(s[2]);
   for(let i=Math.floor(s.b[0]/48);i<=Math.floor(s.b[2]/48);i++)for(let j=Math.floor(s.b[1]/48);j<=Math.floor(s.b[3]/48);j++){
    const k=i*10000+j;if(!cases.has(k))cases.set(k,[]);cases.get(k).push(s)
   }
  }
  mesures.solIndex=cases
 }
 return mesures.solIndex
}
function solDur(x,z){
 if(mesures.toileMoulin&&abs(x+315)<7&&abs(z+533)<7){
  const t=(x+317.92)*cos(-.371)+(z+533.72)*sin(-.371);
  const d=(z+533.72)*cos(-.371)-(x+317.92)*sin(-.371);
  if(t>-.59&&t<6.4&&d>-.18&&d<4.16)return true
 }
 if(x> -329.1&&x< -322.05&&z> -533.61&&z< -527.6)return true;
 for(const s of solsPrets().get(Math.floor(x/48)*10000+Math.floor(z/48))||[]){
  if(x<s.b[0]||x>s.b[2]||z<s.b[1]||z>s.b[3])continue;let dedans=false;
  for(let k=2;k<s.length;k++){
   const p=s[k];if(!p.length)continue;
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])dedans=!dedans
  }
  if(dedans)return true
 }
 return false
}
function motifPelouse(){
 if(mesures.pelouse)return mesures.pelouse;
 const t=canvas(512),c=t.getContext('2d');let s=60271;const al=()=>((s=s*16807%2147483647)/2147483647);
 c.fillStyle='#6f8450';c.fillRect(0,0,512,512);
 const tour=(x,y,r,f)=>{for(const a of x<r?[0,512]:x>512-r?[0,-512]:[0])for(const b of y<r?[0,512]:y>512-r?[0,-512]:[0])f(x+a,y+b)};
 for(let i=0;i<150;i++){const x=al()*512,y=al()*512,r=14+al()*46;c.fillStyle=['#5d753f18','#8d9a5c1c','#a39d6518','#4e693a1a'][Math.floor(al()*4)];tour(x,y,r,(a,b)=>{c.beginPath();c.ellipse(a,b,r,r*.7,al()*3,0,tau);c.fill()})}
 c.lineWidth=1;
 for(let i=0;i<15000;i++){const x=al()*512,y=al()*512,a=-pi/2+(al()-.5)*2.4,l=3+al()*6;c.strokeStyle=['#53703466','#87985366','#6e8a4366','#a2a66a4d','#3f5a2c59'][Math.floor(al()*5)];tour(x,y,9,(u,v)=>{c.beginPath();c.moveTo(u,v);c.lineTo(u+cos(a)*l,v+sin(a)*l);c.stroke()})}
 for(let i=0;i<70;i++){const x=al()*512,y=al()*512;c.fillStyle=al()>.4?'#f2efe08c':'#e2cc5b8c';c.fillRect(x,y,1.6,1.6)}
 return mesures.pelouse=t
}
function peindreSols(c,x,z,w,h,detail,overview){
 if(detail&&!overview){
  // Brins et nuances sous les jardins : la teinte générale vient toujours de la photo.
  const p=c.createPattern(motifPelouse(),'repeat');p.setTransform(new DOMMatrix().scale(.0085,.0085));
  c.save();c.globalAlpha=.5;c.fillStyle=p;c.fillRect(x,z,w,h);c.restore()
 }
 const vus=new Set(),index=solsPrets();
 for(let i=Math.floor(x/48);i<=Math.floor((x+w)/48);i++)for(let j=Math.floor(z/48);j<=Math.floor((z+h)/48);j++)
  for(const s of index.get(i*10000+j)||[]){
   if(vus.has(s))continue;vus.add(s);
   const [genre,[r,g,b]]=s;
   if(genre===2){
    // Terre labourée : sillons dans le sens du champ.
    c.save();c.beginPath();trace(c,s[2]);c.clip();c.fillStyle=`rgb(${r*.86|0},${g*.84|0},${b*.8|0})`;c.fillRect(x,z,w,h);
    if(detail){
     const a=s[3],ca=cos(a),sa=sin(a),mx=x+w/2,mz=z+h/2,n0=-mx*sa+mz*ca,R=hypot(w,h)/2,t0=mx*ca+mz*sa;
     for(let n=Math.floor((n0-R)/.7)*.7;n<n0+R;n+=.7){
      c.beginPath();c.moveTo((t0-R)*ca-n*sa,(t0-R)*sa+n*ca);c.lineTo((t0+R)*ca-n*sa,(t0+R)*sa+n*ca);
      c.strokeStyle=Math.round(n/.7)%2?'#3b2c1c38':'#f0dcb824';c.lineWidth=.24;c.stroke()
     }
    }
    c.restore();continue
   }
   c.beginPath();for(let k=2;k<s.length;k++)trace(c,s[k]);
   // L'enrobé courant de la photo (clarté 118) rejoint la teinte des rues ; béton et dalles restent plus clairs.
   const l=(r+g+b)/3,f=clamp(genre?l*.86:77+(l-118)*1.15,70,172)/l;
   c.fillStyle=`rgb(${r*f|0},${g*f|0},${b*f|0})`;c.fill('evenodd');
   if(!detail||overview)continue;
   c.save();c.globalAlpha=genre?.5:.3;c.fillStyle=pavingPattern(c,genre?'path':'service');c.fill('evenodd');c.restore();
   if(!genre){c.strokeStyle='#8f8b8066';c.lineWidth=.16;c.stroke()}
  }
 if(!overview)peindreCases(c,x,z,w,h)
}
// Rangées de cases de stationnement, au nombre et à la profondeur relevés.
function peindreCases(c,x,z,w,h){
 for(const [type,px,pz,l,prof,a,n,rgb] of mesures.objets){
  if(!['place_parc','terrasse_dallee','aire_jeux'].includes(type)||px<x-40||px>x+w+40||pz<z-40||pz>z+h+40)continue;
  c.save();c.translate(px,pz);c.rotate(a);
  if(type==='place_parc'){
   c.strokeStyle=`rgb(${rgb})`;c.lineWidth=.12;c.beginPath();
   for(let i=0;i<=n;i++){const s=-l/2+l*i/n;c.moveTo(s,-prof/2);c.lineTo(s,prof/2)}
   c.moveTo(-l/2,prof/2);c.lineTo(l/2,prof/2);c.stroke()
  }else if(type==='aire_jeux'){
   c.fillStyle='#8c7262';c.beginPath();c.roundRect(-l/2,-prof/2,l,prof,1);c.fill();c.strokeStyle='#c9bfae';c.lineWidth=.14;c.stroke()
  }else{
   // Dalles de 50 cm, joints fins, légère variation d'une dalle à l'autre.
   const m=(rgb[0]+rgb[1]+rgb[2])/3,f=clamp(m*.78,92,150)/m,t=rgb.map(v=>(m+(v-m)*.6)*f);
   for(let i=0;i<l/.5;i++)for(let j=0;j<prof/.5;j++){
    const k=.93+.13*abs(sin(i*12.9+j*78.2+px)%1);c.fillStyle=`rgb(${t.map(v=>v*k|0)})`;
    c.fillRect(-l/2+i*.5+.012,-prof/2+j*.5+.012,min(.476,l-i*.5),min(.476,prof-j*.5))
   }
  }
  c.restore()
 }
}
// Lignes, flèches, triangles et bandes rouges relevés un à un sur la photo 2026 (usine/marquages.py).
function peindreMarques(c,x,z,w,h){
 if(!mesures.marqueIndex){
  const cases=new Map();
  for(const m of mesures.marques||[]){
   for(let n=1;n<m.length;n++){const r=m[n];for(let i=2;i<r.length;i++)r[i]+=r[i-2];m[n]=r.map(v=>v/20)}
   m.b=bounds(m[1]);
   // Au refuge de Tolochenaz le pointillé détecté sous les hachures
   // contredit le marquage visible. Ne retirer que ces fragments courts.
   const dx=(m.b[0]+m.b[2])*.5+1173.95,dz=(m.b[1]+m.b[3])*.5+401.73;
   if(abs(.824*dx-.567*dz)<15.5&&abs(.567*dx+.824*dz)<1.92&&
      (m[0]===1||m[0]===0)&&hypot(m.b[2]-m.b[0],m.b[3]-m.b[1])<3.45)continue;
   // Petits fragments de peinture blanche déjà retracés au STOP et
   // dans les hachures. Ne pas effacer la ligne de la voie voisine.
   if(m[0]===0&&hypot(m.b[2]-m.b[0],m.b[3]-m.b[1])<3.42){
    const X=(m.b[0]+m.b[2])*.5,Z=(m.b[1]+m.b[3])*.5;
    const t=(X-1157.05)*cos(-.6841)+(Z+1644.37)*sin(-.6841);
    const s=(Z+1644.37)*cos(-.6841)-(X-1157.05)*sin(-.6841);
    if(t>-12&&t<15.8&&s>2.21&&s<5.43)continue;
    if(hypot(X+935.72+2.8*cos(.9538)-2.4*sin(.9538),Z+525.92+2.8*sin(.9538)+2.4*cos(.9538))<.22)continue
   }
   for(let i=Math.floor(m.b[0]/24);i<=Math.floor(m.b[2]/24);i++)for(let j=Math.floor(m.b[1]/24);j<=Math.floor(m.b[3]/24);j++){
    const k=i*10000+j;if(!cases.has(k))cases.set(k,[]);cases.get(k).push(m)
   }
  }
  mesures.marqueIndex=cases
 }
 const vus=new Set(),lots=[[],[],[],[],[]];
 for(let i=Math.floor(x/24);i<=Math.floor((x+w)/24);i++)for(let j=Math.floor(z/24);j<=Math.floor((z+h)/24);j++)
  for(const m of mesures.marqueIndex.get(i*10000+j)||[])if(!vus.has(m)){vus.add(m);lots[m[0]].push(m)}
 // Aux traversées en biais, arrêter la ligne de voie avant les bandes.
 // La découpe suit les deux bords de la peinture, pas un disque sur l’axe.
 c.save();
 for(const r of trottoirs.raccords||[]){
  // Sous les arbres, des fragments de bande cyclable ont été classés
  // en blanc. Garder uniquement le tracé manuel jaune aux 62 et 64.
  if((r.id===62||r.id===64)&&abs(r.x-x-w/2)<w/2+14&&abs(r.z-z-h/2)<h/2+14){
   const s=r.id===62?0:-1.46;
   c.beginPath();c.rect(x-1,z-1,w+2,h+2);
   c.save();c.translate(r.x,r.z);c.rotate(r.a);
   c.rect(-9.5,s-2.6,19,5.2);c.restore();c.clip('evenodd');
   continue
  }
  if(![17,19,25,28,42,47,52,53,70,73,84,85,88,92,102,103,104,106,109,111,116,129,136,137,138,142,144,145,150,161,162,188,192,208,210,211,212,219,220,236,245,254,262].includes(r.id)||abs(r.x-x-w/2)>w/2+11||abs(r.z-z-h/2)>h/2+11)continue;
  const u=cos(r.a),v=sin(r.a),p=(t,s)=>c.lineTo(r.x+u*t-v*s,r.z+v*t+u*s);
  c.beginPath();c.rect(x-1,z-1,w+2,h+2);
  const [s,a,b]=r.bandes[0];
  c.moveTo(r.x+u*(a-.16)-v*(s-.32),r.z+v*(a-.16)+u*(s-.32));
  for(const [s,a] of r.bandes){p(a-.16,s-.32);p(a-.16,s+.32)}
  for(let i=r.bandes.length-1;i>=0;i--){const [s,,b]=r.bandes[i];p(b+.16,s+.32);p(b+.16,s-.32)}
  c.closePath();c.clip('evenodd')
 }
 // Le rouge d'abord, les traits par-dessus ; peinture légèrement usée.
 for(const [k,couleur] of [[2,'#a5514bd9'],[3,'#a08a78d9'],[0,'#e9e8e0e6'],[1,'#e3b63fe6'],[4,'#5c86bbe6']]){
  if(!lots[k].length)continue;
  c.beginPath();for(const m of lots[k])for(let i=1;i<m.length;i++)trace(c,m[i]);
  c.fillStyle=couleur;c.fill('evenodd')
 }
 c.restore()
}
function noyee(p,large){return !visibles(p,large).length}
// Tronçons d'une allée qui se distinguent du sol : là où une cour revêtue l'entoure des deux côtés, elle n'a pas de bord visible.
function visibles(p,large){
 const vues=mesures.voiesVisibles||(mesures.voiesVisibles=new Map());
 if(vues.has(p))return vues.get(p);
 const P=[],o=max(.2,large/2-.3);
 for(let i=2;i<p.length;i+=2){
  const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],l=hypot(dx,dz);if(l<.05)continue;const n=Math.ceil(l/1.25);
  for(let k=0;k<n;k++){const x=p[i-2]+dx*(k+.5)/n,z=p[i-1]+dz*(k+.5)/n;P.push([p[i-2]+dx*k/n,p[i-1]+dz*k/n,p[i-2]+dx*(k+1)/n,p[i-1]+dz*(k+1)/n,l/n,solDur(x-dz/l*o,z+dx/l*o)&&solDur(x+dz/l*o,z-dx/l*o)&&solDur(x,z)])}
 }
 // Une interruption de moins de 4 m, ou un bout visible de moins de 12 m pris entre deux cours (3 m à une extrémité), suit ce qui l'entoure.
 for(const [etat,mini] of [[true,4],[false,12]])for(let i=0;i<P.length;){let j=i,l=0;while(j<P.length&&P[j][5]===P[i][5])l+=P[j++][4];if(P[i][5]===etat&&l<(etat||i&&j<P.length?mini:3)&&j-i<P.length)for(let k=i;k<j;k++)P[k][5]=!etat;i=j}
 const R=[];let q=null;
 for(const s of P){if(s[5]){q=null;continue}if(!q)R.push(q=[s[0],s[1]]);q.push(s[2],s[3])}
 vues.set(p,R);return R
}
// Chaussées d'une bordure à l'autre, mesurées au laser (usine/voirie_surfaces.py). Une seule teinte d'enrobé, un bord net.
const chausseeMesuree=new Set(['primary','secondary','tertiary','minor','busway']);
function peindreChaussees(contextes,x,z,w,h,detail){
 if(!voirie.index){voirie.index=new Map();for(const s of [...voirie.routes,...(voirie.autoroute||[])]){const b=bounds(s[0]);for(let i=Math.floor(b[0]/64);i<=Math.floor(b[2]/64);i++)for(let j=Math.floor(b[1]/64);j<=Math.floor(b[3]/64);j++){const k=i*10000+j;if(!voirie.index.has(k))voirie.index.set(k,[]);voirie.index.get(k).push(s)}}}
 const vus=new Set();for(let i=Math.floor((x-1)/64);i<=Math.floor((x+w+1)/64);i++)for(let j=Math.floor((z-1)/64);j<=Math.floor((z+h+1)/64);j++)for(const s of voirie.index.get(i*10000+j)||[])vus.add(s);
 if(!vus.size)return;
 for(const [n,c] of contextes.entries()){
  c.beginPath();for(const s of vus)for(const p of s)trace(c,p);
  c.fillStyle=n?'#fff':'#5e605f';c.fill('nonzero');
  if(!n&&detail){const p=pavingPattern(c,'minor');if(p){c.save();c.globalAlpha=.24;c.fillStyle=p;c.fill('nonzero');c.restore()}}
 }
}
