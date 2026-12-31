'use strict';
const $=id=>document.getElementById(id),pi=Math.PI,tau=pi*2,{cos,sin,hypot,min,max,abs}=Math;
const clamp=(v,a,b)=>max(a,min(v,b)),canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
// Liste de nombres qui grandit, moitié moins lourde qu'un tableau ordinaire. Lue par buffer() (architecture.js).
class Flot{
 constructor(){this.t=new Float32Array(1536);this.length=0}
 push(...v){const n=this.length+v.length;if(n>this.t.length){const t=new Float32Array(max(n,Math.ceil(this.t.length*1.6)));t.set(this.t.subarray(0,this.length));this.t=t}for(let i=0,j=this.length;i<v.length;i++)this.t[j++]=v[i];return this.length=n}
}
// Toute image dessinée passe par ici (build.mjs remplace « new T.CanvasTexture »). Une fois envoyée à la carte graphique,
// le dessin d'origine est vidé : il doublait la mémoire. Sur téléphone, les grandes images sont réduites de moitié.
const dessins=new Map();
function toileTexture(c){
 const surface=c.width*c.height;let q=c;
 if(LEGER&&surface>250000){const k=surface>3e6?.35:.5;q=canvas(Math.round(c.width*k),Math.round(c.height*k));const x=q.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,q.width,q.height)}
 const t=new T['CanvasTexture'](q);dessins.set(c,(dessins.get(c)||0)+1);if(q!==c)queueMicrotask(()=>lacher(c));
 t.onUpdate=()=>{t.onUpdate=null;if(q!==c)q.width=q.height=0;else lacher(c)};return t
}
function lacher(c){const n=dessins.get(c)-1;if(n>0)dessins.set(c,n);else{dessins.delete(c);c.width=c.height=0}}
let seed=2347;
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rnd()*a.length)];
const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.115,2400);
let gl;
try{gl=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance'})}
catch(e){throw Object.assign(Error('La 3D ne démarre pas dans ce navigateur. Ferme les autres onglets et programmes, puis recharge la page. Si ça continue, redémarre l’ordinateur ou active l’accélération graphique dans les réglages du navigateur.'),{clair:true})}
// La carte graphique peut lâcher en pleine partie (mémoire pleine, pilote) : on le dit et on propose de reprendre, au lieu d'une image figée.
$('view').addEventListener('webglcontextlost',e=>{e.preventDefault();if($('perdu'))return;const d=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button');d.id='perdu';d.setAttribute('role','alertdialog');d.style.cssText='position:fixed;inset:0;z-index:60;display:grid;place-content:center;justify-items:center;gap:18px;padding:24px;background:#102333f2;color:#fff;font-size:18px;text-align:center;pointer-events:auto';p.style.cssText='margin:0;max-width:46ch';p.textContent='L’affichage 3D s’est arrêté : l’ordinateur manque sans doute de mémoire. Ferme des onglets ou des programmes, puis reprends.';b.textContent='Reprendre la partie';b.style.cssText='font:inherit;font-weight:700;padding:12px 22px;border:0;border-radius:12px;background:#ffe05a;color:#13212e;cursor:pointer';b.onclick=()=>location.reload();d.append(p,b);document.body.append(d);document.exitPointerLock?.();b.focus()});
gl.setClearColor(0x40bed7);
const sky=new T.HemisphereLight(0xfff9ed,0xc7d6f9,1.95),sun=new T.DirectionalLight(0xfff0d3,2.02);
sun.position.set(-.68,1,.44);scene.add(sky,sun);
const palette={grass:'#a4d578',farmland:'#d9d989',wood:'#74b874',residential:'#dfdcc2',industrial:'#c5c9c5',railway:'#c5c4b1',paving:'#f7e4c7',commercial:'#dbd2bc',school:'#e3dcbe',pitch:'#65bb83',pool:'#48cdee',hospital:'#e5dac5',playground:'#e6be82',cemetery:'#9cc77e',track:'#c98767',sand:'#f4dbac',lake:'#39b9d7'};
function trace(c,p,close=true){
 c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(close)c.closePath()
}
function bounds(p){
 let l=1e5,t=l,r=-l,b=r;
 for(let i=0;i<p.length;i+=2){l=min(l,p[i]);t=min(t,p[i+1]);r=max(r,p[i]);b=max(b,p[i+1])}
 return [l,t,r,b]
}
for(let a of [...city.zones,...city.ways,...city.houses])a.bounds=bounds(typeof a[1]==='number'?a[2]:a[1]);
let lake=new Path2D();
for(const [type,...rings] of city.zones)if(type==='lake')for(let p of rings)trace(lake,p);
