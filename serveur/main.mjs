// Serveur de Morges en ligne : pages, comptes, sauvegardes, téléphone, propositions, présence en direct.
//   PORT=8860 DATA_DIR=./donnees node main.mjs
//   node main.mjs admin <nom> <mot de passe>     crée ou remet à neuf le compte d'administration
//   node main.mjs invitation [code]              affiche ou change le code d'invitation
import http from 'node:http';
import {createReadStream,readFileSync,statSync} from 'node:fs';
import {extname,join,normalize,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ouvrir,Refus} from './base.mjs';
import {direct} from './direct.mjs';
const ICI=fileURLToPath(new URL('.',import.meta.url)),TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.glb':'model/gltf-binary','.gz':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
const SURETE={'x-content-type-options':'nosniff','referrer-policy':'same-origin','x-frame-options':'DENY','permissions-policy':'camera=(), microphone=(), geolocation=()','content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
export function creer({dossier=process.env.DATA_DIR||join(ICI,'donnees'),racine=process.env.RACINE||join(ICI,'public'),sur=process.env.NODE_ENV==='production'}={}){
 const base=ouvrir(dossier),essais=new Map();let live;
 const ip=q=>{const r=q.socket.remoteAddress||'';return /^(::ffff:)?127\.|^::1$/.test(r)?String(q.headers['x-real-ip']||r):r};
 const limite=(q,nom,max,duree)=>{const k=nom+ip(q),t=Date.now(),l=(essais.get(k)||[]).filter(x=>t-x<duree);if(l.length>=max)throw new Refus(429,'Trop d’essais. Réessaie dans quelques minutes.');l.push(t);if(essais.size>2e4)essais.clear();essais.set(k,l)};
 const jeton=q=>/(?:^|;\s*)morges=([\w-]{20,80})/.exec(q.headers.cookie||'')?.[1],identifier=q=>base.sessionDe(jeton(q));
 const origineOk=q=>{const o=q.headers.origin;try{return !!o&&new URL(o).host===q.headers.host}catch{return false}};
 const temoin=(v,age)=>`morges=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${sur?'; Secure':''}`;
 const corps=(q,max)=>new Promise((ok,non)=>{let n=0;const l=[];q.on('data',d=>{n+=d.length;if(n>max){non(new Refus(413,'Trop volumineux.'));q.destroy()}else l.push(d)});q.on('end',()=>{try{ok(JSON.parse(Buffer.concat(l).toString('utf8')||'{}'))}catch{non(new Refus(400,'Requête illisible.'))}});q.on('error',non)});
 const envoyer=(r,s,d,h={})=>{r.writeHead(s,{...SURETE,'cache-control':'no-store',...h});r.end(d)},json=(r,s,o,h)=>envoyer(r,s,JSON.stringify(o),{'content-type':TYPES['.json'],...h});
 async function api(q,r,chemin,params){
  const m=q.method,ecrit=m!=='GET';
  if(ecrit&&(!origineOk(q)||!/^application\/json\b/.test(q.headers['content-type']||'')))throw new Refus(403,'Origine refusée.');
  if(chemin==='inscription'&&m==='POST'){limite(q,'i',30,36e5);const o=await base.inscrire(await corps(q,8e3));return json(r,200,{ok:true},{'set-cookie':temoin(o.jeton,60*86400)})}
  if(chemin==='connexion'&&m==='POST'){limite(q,'c',20,9e5);const o=await base.connecter(await corps(q,4e3));return json(r,200,{ok:true},{'set-cookie':temoin(o.jeton,60*86400)})}
  if(chemin==='deconnexion'&&m==='POST'){base.deconnecter(jeton(q));return json(r,200,{ok:true},{'set-cookie':temoin('',0)})}
  if(chemin==='sante')return json(r,200,{ok:true,enLigne:live.enLigne().length});
  const j=identifier(q);if(!j)throw new Refus(401,'Connecte-toi.');
  if(chemin==='moi'&&m==='GET')return json(r,200,{...base.fiche(j),admin:!!j.admin,sauvegarde:JSON.parse(j.sauvegarde),enLigne:live.enLigne().length,depot:base.reglage('depot','')});
  if(chemin==='moi'&&m==='DELETE'){const b=await corps(q,2e3);await base.connecter({pseudo:j.pseudo,mdp:b.mdp});live.couper(j.id);base.supprimer(j.id);return json(r,200,{ok:true},{'set-cookie':temoin('',0)})}
  if(chemin==='perso'&&m==='PUT'){const p=base.perso(j.id,await corps(q,4e3));live.changer(j.id,p);return json(r,200,p)}
  if(chemin==='sauvegarde'&&m==='POST'){base.sauver(j.id,await corps(q,3e6));return json(r,200,{ok:true})}
  if(chemin==='contacts'&&m==='GET'){const ici=new Set(live.enLigne().map(q=>q.id));return json(r,200,base.contacts(j.id).map(c=>({...c,enLigne:ici.has(c.id)})))}
  if(chemin==='contacts'&&m==='POST'){const a=base.ajouterContact(j.id,(await corps(q,500)).numero);live.prevenir(a.id,{t:'info',texte:j.pseudo+' a enregistré ton numéro ('+base.numero(j.id)+')'});return json(r,200,a)}
  if(chemin==='contacts'&&m==='DELETE'){base.oublierContact(j.id,(await corps(q,500)).numero);return json(r,200,{ok:true})}
  if(chemin==='messages'&&m==='GET')return json(r,200,base.fil(j.id,params.get('avec')));
  if(chemin==='messages'&&m==='POST'){limite(q,'m'+j.id,40,6e4);const b=await corps(q,3e3),o=base.ecrire(j.id,b.a,b.texte);live.prevenir(o.a,{t:'sms',de:j.pseudo,numero:base.numero(j.id),texte:o.texte,cree:o.cree});return json(r,200,{ok:true})}
  if(chemin==='propositions'&&m==='GET')return json(r,200,base.propositions(j.id));
  if(chemin==='propositions'&&m==='POST')return json(r,200,{ok:true,id:base.proposer(j.id,await corps(q,14e5))});
  if(chemin.startsWith('admin/')){if(!j.admin)throw new Refus(403,'Réservé à l’administration.');const quoi=chemin.slice(6);
   if(quoi==='tout'&&m==='GET')return json(r,200,{propositions:base.toutes(),invitation:base.reglage('invitation',''),depot:base.reglage('depot',''),enLigne:live.enLigne(),joueurs:base.tous('SELECT id,pseudo,admin,banni,cree,vu FROM joueur ORDER BY vu DESC')});
   if(quoi.startsWith('image/')&&m==='GET'){const i=base.image(quoi.slice(6));if(!i)throw new Refus(404,'Image absente.');return envoyer(r,200,i,{'content-type':'image/jpeg'})}
   if(m!=='POST')throw new Refus(405,'Méthode refusée.');const b=await corps(q,4e3);
   if(quoi==='juger'){const p=base.juger(Number(b.id),b.etat,b.reponse);live.prevenir(p.joueur,{t:'info',texte:'Ta proposition a été '+p.etat+' : '+p.texte.slice(0,60)});return json(r,200,{ok:true})}
   if(quoi==='invitation'){const c=base.texte(b.code,40)||Math.random().toString(36).slice(2,10);if(!/^[\w-]{4,40}$/.test(c))throw new Refus(400,'Code : lettres, chiffres et tirets, 4 au minimum.');base.poser('invitation',c);return json(r,200,{invitation:c})}
   if(quoi==='depot'){const u=base.texte(b.url,200);if(u&&!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(u))throw new Refus(400,'Adresse GitHub attendue.');base.poser('depot',u);return json(r,200,{ok:true})}
   const c=base.un('SELECT * FROM joueur WHERE id=?',Number(b.id));if(!c)throw new Refus(404,'Joueur introuvable.');if(c.admin)throw new Refus(400,'Compte d’administration protégé.');
   if(quoi==='suspendre'){base.fait('UPDATE joueur SET banni=? WHERE id=?',b.oui?1:0,c.id);if(b.oui){base.fait('DELETE FROM session WHERE joueur=?',c.id);live.couper(c.id)}return json(r,200,{ok:true})}
   if(quoi==='mdp'){await base.changerMdp(c.id,b.mdp);live.couper(c.id);return json(r,200,{ok:true})}
   if(quoi==='supprimer'){live.couper(c.id);base.supprimer(c.id);return json(r,200,{ok:true})}}
  throw new Refus(404,'Adresse inconnue.')
 }
 function page(q,r,chemin){
  if(q.method!=='GET'&&q.method!=='HEAD')throw new Refus(405,'Méthode refusée.');
  if(chemin==='/jeu'){const j=identifier(q);if(!j||j.perso==='{}')return envoyer(r,302,'',{location:'/'})}
  let f={'/':'index.html','/jeu':'jeu.html','/admin':'admin.html'}[chemin]||decodeURIComponent(chemin).slice(1);f=normalize(f).split(sep).join('/');
  if(f.startsWith('..')||f.startsWith('/')||f.includes('\0'))throw new Refus(404,'Introuvable.');
  const p=join(racine,f);let st;try{st=statSync(p);if(!st.isFile())throw 0}catch{throw new Refus(404,'Introuvable.')}
  const fige=/\.[0-9a-f]{10}\.\w+$/.test(f);r.writeHead(200,{...SURETE,'content-type':TYPES[extname(f)]||'application/octet-stream','content-length':st.size,'cache-control':fige?'public, max-age=31536000, immutable':'no-cache'});
  if(q.method==='HEAD')return r.end();createReadStream(p).on('error',()=>r.destroy()).pipe(r)
 }
 const serveur=http.createServer(async(q,r)=>{try{const u=new URL(q.url,'http://x');if(u.pathname.startsWith('/api/'))await api(q,r,u.pathname.slice(5),u.searchParams);else page(q,r,u.pathname)}catch(e){if(r.headersSent)return r.destroy();if(!(e instanceof Refus)&&!(e instanceof URIError))console.error(e);json(r,e.statut||(e instanceof URIError?400:500),{erreur:e instanceof Refus?e.message:'Erreur du serveur.'})}});
 live=direct(serveur,base,{identifier,origineOk});
 return {serveur,base,live,fermer:()=>new Promise(f=>{live.fermer();serveur.closeAllConnections();serveur.close(()=>{base.db.close();f()})})}
}
if(process.argv[1]&&normalize(fileURLToPath(import.meta.url))===normalize(process.argv[1])){
 const [,,ordre,a,b]=process.argv;
 if(ordre){const base=ouvrir(process.env.DATA_DIR||join(ICI,'donnees'));
  if(ordre==='admin'){const j=base.un('SELECT id FROM joueur WHERE cle=?',String(a).toLocaleLowerCase('fr'));if(j){await base.changerMdp(j.id,b);base.fait('UPDATE joueur SET admin=1,banni=0 WHERE id=?',j.id)}else await base.inscrire({pseudo:a,mdp:b},{admin:true});console.log('compte prêt : '+a)}
  else if(ordre==='invitation'){if(a)base.poser('invitation',a);console.log(base.reglage('invitation',''))}
  base.db.close()}
 else{const PORT=Number(process.env.PORT||8860),HOST=process.env.HOST||'127.0.0.1',s=creer();s.serveur.listen(PORT,HOST,()=>console.log(`Morges en ligne : http://${HOST}:${PORT}/`));for(const g of ['SIGTERM','SIGINT'])process.on(g,()=>s.fermer().then(()=>process.exit(0)))}
}
