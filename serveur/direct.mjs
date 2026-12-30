// Présence en direct : positions des joueurs, voitures, paroles à voix haute. Tout est relayé, rien n'est gardé.
import {WebSocketServer} from 'ws';
const PORTEE=45,LIMITE=80;
export function direct(serveur,base,{identifier,origineOk}){
 const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false}),joueurs=new Map(),autos=new Map();
 const dire=(s,o)=>{if(s.readyState===1&&s.bufferedAmount<262144)s.send(typeof o==='string'?o:JSON.stringify(o))},tous=(o,sauf)=>{const t=JSON.stringify(o);for(const j of joueurs.values())if(j.id!==sauf)dire(j.s,t)};
 const vue=j=>({id:j.id,pseudo:j.pseudo,numero:j.numero,perso:j.perso,p:j.p}),n=(v,m)=>Number.isFinite(v)&&Math.abs(v)<=m?Math.round(v*1000)/1000:null;
 serveur.on('upgrade',(req,s,tete)=>{
  if(new URL(req.url,'http://x').pathname!=='/ws')return s.destroy();
  const compte=origineOk(req)&&identifier(req);if(!compte||joueurs.size>=LIMITE&&!joueurs.has(compte.id)){s.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');return s.destroy()}
  wss.handleUpgrade(req,s,tete,w=>arriver(w,compte))});
 function arriver(s,compte){
  const id=compte.id,ancien=joueurs.get(id);if(ancien){dire(ancien.s,{t:'ailleurs'});ancien.s.close(4001)}
  const j={...base.fiche(compte),s,p:null,change:false,vivant:true,jetons:40,mots:5,t:Date.now()};joueurs.set(id,j);
  dire(s,{t:'etat',moi:id,joueurs:[...joueurs.values()].filter(q=>q.id!==id).map(vue),autos:[...autos]});tous({t:'arrive',j:vue(j)},id);
  s.on('pong',()=>j.vivant=true);s.on('error',()=>{});
  s.on('close',()=>{if(joueurs.get(id)===j){joueurs.delete(id);tous({t:'part',id});base.fait('UPDATE joueur SET vu=? WHERE id=?',Date.now(),id)}});
  s.on('message',(d,bin)=>{const t=Date.now();j.jetons=Math.min(40,j.jetons+(t-j.t)*.02);j.mots=Math.min(5,j.mots+(t-j.t)*.0006);j.t=t;if(bin||--j.jetons<0)return;let m;try{m=JSON.parse(d)}catch{return}
   if(m.t==='p'&&Array.isArray(m.p)){const [x,y,z,a,v,c]=m.p,p=[n(x,4000),n(y,500),n(z,4000),n(a,1e4),n(v,60),Number.isInteger(c)&&c>=-1&&c<4000?c:-1];if(p.includes(null))return;j.p=p;j.change=true;if(p[5]>=0)autos.set(p[5],[p[0],p[2],p[3]])}
   else if(m.t==='dit'){if(--j.mots<0)return dire(s,{t:'info',texte:'Doucement, attends un peu.'});const texte=base.texte(m.texte,160);if(!texte)return;for(const q of joueurs.values())if(q.id===id||j.p&&q.p&&Math.hypot(j.p[0]-q.p[0],j.p[2]-q.p[2])<PORTEE)dire(q.s,{t:'dit',id,pseudo:j.pseudo,texte})}
   else if(m.t==='geste'&&['salut','danse'].includes(m.g))tous({t:'geste',id,g:m.g},id)})}
 const pas=setInterval(()=>{const l=[];for(const j of joueurs.values())if(j.change){l.push([j.id,...j.p]);j.change=false}if(l.length)tous({t:'b',l})},100);
 const coeur=setInterval(()=>{for(const j of joueurs.values()){if(!j.vivant){j.s.terminate();continue}j.vivant=false;j.s.ping()}},20000);
 return {enLigne:()=>[...joueurs.values()].map(j=>({id:j.id,pseudo:j.pseudo})),prevenir(id,o){const j=joueurs.get(id);if(j)dire(j.s,o);return !!j},changer(id,perso){const j=joueurs.get(id);if(j){j.perso=perso;tous({t:'perso',id,perso},id)}},couper(id){joueurs.get(id)?.s.close(4003)},fermer(){clearInterval(pas);clearInterval(coeur);for(const j of joueurs.values())j.s.terminate();wss.close()}}
}
