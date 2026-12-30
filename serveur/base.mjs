// Comptes, sessions, sauvegardes, contacts, messages et propositions, dans un seul fichier SQLite.
import {mkdirSync,readFileSync,rmSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {DatabaseSync} from 'node:sqlite';
import {PSEUDO,nettoyer} from '../src/enligne/apparence.mjs';
const derive=promisify(scrypt),empreinte=j=>createHash('sha256').update(j).digest('hex'),plie=s=>s.normalize('NFKC').toLocaleLowerCase('fr').replace(/\s+/g,' ').trim();
export class Refus extends Error{constructor(statut,texte){super(texte);this.statut=statut}}
export function ouvrir(dossier){
 mkdirSync(join(dossier,'images'),{recursive:true});const db=new DatabaseSync(join(dossier,'morges.sqlite'));
 db.exec(`PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;PRAGMA busy_timeout=4000;
 CREATE TABLE IF NOT EXISTS joueur(id INTEGER PRIMARY KEY AUTOINCREMENT,pseudo TEXT NOT NULL,cle TEXT NOT NULL UNIQUE,mdp TEXT NOT NULL,perso TEXT NOT NULL,sauvegarde TEXT NOT NULL DEFAULT '{}',admin INTEGER NOT NULL DEFAULT 0,banni INTEGER NOT NULL DEFAULT 0,cree INTEGER NOT NULL,vu INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS session(jeton TEXT PRIMARY KEY,joueur INTEGER NOT NULL REFERENCES joueur(id) ON DELETE CASCADE,expire INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS contact(joueur INTEGER NOT NULL REFERENCES joueur(id) ON DELETE CASCADE,ami INTEGER NOT NULL REFERENCES joueur(id) ON DELETE CASCADE,cree INTEGER NOT NULL,PRIMARY KEY(joueur,ami));
 CREATE TABLE IF NOT EXISTS message(id INTEGER PRIMARY KEY AUTOINCREMENT,de INTEGER NOT NULL REFERENCES joueur(id) ON DELETE CASCADE,a INTEGER NOT NULL REFERENCES joueur(id) ON DELETE CASCADE,texte TEXT NOT NULL,cree INTEGER NOT NULL,lu INTEGER NOT NULL DEFAULT 0);
 CREATE INDEX IF NOT EXISTS message_a ON message(a,lu);CREATE INDEX IF NOT EXISTS message_de ON message(de,a);
 CREATE TABLE IF NOT EXISTS proposition(id INTEGER PRIMARY KEY AUTOINCREMENT,joueur INTEGER NOT NULL REFERENCES joueur(id) ON DELETE CASCADE,genre TEXT NOT NULL,texte TEXT NOT NULL,x REAL,z REAL,rue TEXT,image TEXT,etat TEXT NOT NULL DEFAULT 'nouvelle',reponse TEXT NOT NULL DEFAULT '',cree INTEGER NOT NULL,juge INTEGER);
 CREATE TABLE IF NOT EXISTS reglage(cle TEXT PRIMARY KEY,valeur TEXT NOT NULL);`);
 const q=s=>db.prepare(s),un=(s,...a)=>q(s).get(...a),tous=(s,...a)=>q(s).all(...a),fait=(s,...a)=>q(s).run(...a);
 const reglage=(cle,defaut)=>{const r=un('SELECT valeur FROM reglage WHERE cle=?',cle);if(r)return r.valeur;fait('INSERT INTO reglage VALUES(?,?)',cle,defaut);return defaut};
 const poser=(cle,v)=>fait('INSERT INTO reglage VALUES(?,?) ON CONFLICT(cle) DO UPDATE SET valeur=excluded.valeur',cle,v);
 reglage('invitation',randomBytes(6).toString('base64url'));
 const hacher=async m=>{const s=randomBytes(16);return s.toString('hex')+':'+(await derive(m,s,32)).toString('hex')},verifier=async(m,h)=>{const [s,k]=h.split(':'),c=await derive(m,Buffer.from(s,'hex'),32);return timingSafeEqual(c,Buffer.from(k,'hex'))};
 const motDePasse=m=>{m=String(m??'');if(m.length<8||m.length>200)throw new Refus(400,'Mot de passe : 8 caractères au minimum.');return m};
 const numero=id=>String(1000+id),session=id=>{const j=randomBytes(32).toString('base64url');fait('DELETE FROM session WHERE expire<?',Date.now());fait('INSERT INTO session VALUES(?,?,?)',empreinte(j),id,Date.now()+60*864e5);return j};
 const texte=(t,n)=>String(t??'').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,'').trim().slice(0,n);
 const fiche=j=>({id:j.id,pseudo:j.pseudo,numero:numero(j.id),perso:nettoyer(JSON.parse(j.perso)),aFaire:j.perso==='{}'});
 const FAUX='00000000000000000000000000000000:'+'00'.repeat(32);
 return {db,un,tous,fait,reglage,poser,numero,fiche,texte,
  async inscrire({pseudo,mdp,invitation,perso},{admin=false}={}){
   pseudo=String(pseudo??'').normalize('NFC').replace(/\s+/g,' ').trim();if(!PSEUDO.test(pseudo))throw new Refus(400,'Nom : 2 à 20 caractères (lettres, chiffres, espace, point, tiret, apostrophe).');
   if(!admin&&String(invitation??'')!==reglage('invitation',''))throw new Refus(403,'Il faut le lien d’invitation pour créer un compte.');
   const h=await hacher(motDePasse(mdp)),t=Date.now();
   if(un('SELECT 1 x FROM joueur WHERE cle=?',plie(pseudo)))throw new Refus(409,'Ce nom est déjà pris.');
   const r=fait('INSERT INTO joueur(pseudo,cle,mdp,perso,admin,cree,vu) VALUES(?,?,?,?,?,?,?)',pseudo,plie(pseudo),h,perso===undefined?'{}':JSON.stringify(nettoyer(perso)),admin?1:0,t,t);return {id:Number(r.lastInsertRowid),jeton:session(Number(r.lastInsertRowid))}},
  async connecter({pseudo,mdp}){const j=un('SELECT * FROM joueur WHERE cle=?',plie(String(pseudo??'')));const ok=await verifier(String(mdp??'').slice(0,200),j?.mdp||FAUX);if(!j||!ok)throw new Refus(401,'Nom ou mot de passe incorrect.');if(j.banni)throw new Refus(403,'Ce compte est suspendu.');return {id:j.id,jeton:session(j.id)}},
  sessionDe(jeton){if(!jeton)return null;const j=un('SELECT j.* FROM session s JOIN joueur j ON j.id=s.joueur WHERE s.jeton=? AND s.expire>?',empreinte(jeton),Date.now());return j&&!j.banni?j:null},
  deconnecter(jeton){if(jeton)fait('DELETE FROM session WHERE jeton=?',empreinte(jeton))},
  async changerMdp(id,mdp){fait('UPDATE joueur SET mdp=? WHERE id=?',await hacher(motDePasse(mdp)),id);fait('DELETE FROM session WHERE joueur=?',id)},
  perso(id,p){const o=nettoyer(p);fait('UPDATE joueur SET perso=? WHERE id=?',JSON.stringify(o),id);return o},
  sauver(id,s){if(!s||typeof s!=='object'||Array.isArray(s))throw new Refus(400,'Sauvegarde illisible.');const o=JSON.parse(un('SELECT sauvegarde FROM joueur WHERE id=?',id).sauvegarde);for(const [k,v] of Object.entries(s))if(/^morges\.[\w.-]{1,40}$/.test(k)&&typeof v==='string')o[k]=v;if(JSON.stringify(o).length>4e6)throw new Refus(413,'Sauvegarde trop lourde.');fait('UPDATE joueur SET sauvegarde=?,vu=? WHERE id=?',JSON.stringify(o),Date.now(),id)},
  contacts(id){return tous(`SELECT j.id,j.pseudo,j.perso,j.vu,(SELECT count(*) FROM message m WHERE m.de=j.id AND m.a=? AND m.lu=0) nonlus,(SELECT texte FROM message m WHERE (m.de=j.id AND m.a=?) OR (m.a=j.id AND m.de=?) ORDER BY id DESC LIMIT 1) dernier FROM joueur j WHERE j.id IN (SELECT ami FROM contact WHERE joueur=? UNION SELECT de FROM message WHERE a=?) ORDER BY j.pseudo`,id,id,id,id,id).map(j=>({...fiche(j),vu:j.vu,nonlus:j.nonlus,dernier:j.dernier||'',enregistre:!!un('SELECT 1 x FROM contact WHERE joueur=? AND ami=?',id,j.id)}))},
  ajouterContact(id,num){const n=Number(num)-1000;const j=Number.isInteger(n)&&n!==id&&un('SELECT * FROM joueur WHERE id=? AND banni=0',n);if(!j)throw new Refus(404,'Ce numéro n’existe pas.');fait('INSERT OR IGNORE INTO contact VALUES(?,?,?)',id,j.id,Date.now());return fiche(j)},
  oublierContact(id,num){fait('DELETE FROM contact WHERE joueur=? AND ami=?',id,Number(num)-1000)},
  fil(id,num){const a=Number(num)-1000;fait('UPDATE message SET lu=1 WHERE a=? AND de=? AND lu=0',id,a);return tous('SELECT * FROM (SELECT id,de,texte,cree FROM message WHERE (de=? AND a=?) OR (de=? AND a=?) ORDER BY id DESC LIMIT 60) ORDER BY id',id,a,a,id).map(m=>({moi:m.de===id,texte:m.texte,cree:m.cree}))},
  ecrire(id,num,t){const a=Number(num)-1000;t=texte(t,400);if(!t)throw new Refus(400,'Message vide.');if(!Number.isInteger(a)||a===id||!un('SELECT 1 x FROM joueur WHERE id=? AND banni=0',a))throw new Refus(404,'Destinataire introuvable.');const c=Date.now();fait('INSERT INTO message(de,a,texte,cree) VALUES(?,?,?,?)',id,a,t,c);return {a,texte:t,cree:c}},
  proposer(id,p){const t=texte(p.texte,2000),genre=['bug','bâtiment','commerce','idée','autre'].includes(p.genre)?p.genre:'autre';if(t.length<5)throw new Refus(400,'Décris ta proposition en quelques mots.');if(un("SELECT count(*) n FROM proposition WHERE joueur=? AND cree>?",id,Date.now()-864e5).n>=40)throw new Refus(429,'40 propositions par jour au maximum.');
   let image=null;const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(p.image||'');if(m){const b=Buffer.from(m[1],'base64');if(b.length<900e3&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff){image=randomBytes(12).toString('hex')+'.jpg';writeFileSync(join(dossier,'images',image),b)}}
   const n=v=>Number.isFinite(v)&&Math.abs(v)<5000?Math.round(v*10)/10:null;return Number(fait('INSERT INTO proposition(joueur,genre,texte,x,z,rue,image,cree) VALUES(?,?,?,?,?,?,?,?)',id,genre,t,n(p.x),n(p.z),texte(p.rue,80),image,Date.now()).lastInsertRowid)},
  propositions(id){return tous('SELECT id,genre,texte,rue,etat,reponse,cree FROM proposition WHERE joueur=? ORDER BY id DESC LIMIT 50',id)},
  toutes(){return tous('SELECT p.*,j.pseudo FROM proposition p JOIN joueur j ON j.id=p.joueur ORDER BY (p.etat=\'nouvelle\') DESC,p.id DESC LIMIT 500')},
  juger(id,etat,reponse){if(!['nouvelle','acceptée','refusée','faite'].includes(etat))throw new Refus(400,'État inconnu.');const r=fait('UPDATE proposition SET etat=?,reponse=?,juge=? WHERE id=?',etat,texte(reponse,600),Date.now(),id);if(!r.changes)throw new Refus(404,'Proposition introuvable.');return un('SELECT joueur,genre,texte,etat FROM proposition WHERE id=?',id)},
  image(nom){const f=join(dossier,'images',nom);return /^[0-9a-f]{24}\.jpg$/.test(nom)&&existsSync(f)?readFileSync(f):null},
  supprimer(id){for(const p of tous('SELECT image FROM proposition WHERE joueur=? AND image IS NOT NULL',id))rmSync(join(dossier,'images',p.image),{force:true});fait('DELETE FROM joueur WHERE id=?',id)}}
}
