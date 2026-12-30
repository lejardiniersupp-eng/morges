// Second joueur simulé pour checks/enligne.py : ordres JSON sur l'entrée, événements JSON sur la sortie.
import {createRequire} from 'node:module';import {createInterface} from 'node:readline';
const WebSocket=createRequire(new URL('../serveur/package.json',import.meta.url))('ws'),[,,U,pseudo,invitation]=process.argv,dire=o=>console.log(JSON.stringify(o));
const r=await fetch(U+'/api/inscription',{method:'POST',headers:{'content-type':'application/json',origin:U},body:JSON.stringify({pseudo,mdp:'motdepasse1',invitation,perso:{corps:'costume',haut:'#2b6fb3',cheveux:'#d9578f'}})});
if(!r.ok)throw Error(await r.text());const cookie=r.headers.get('set-cookie').split(';')[0];
const w=new WebSocket(U.replace('http','ws')+'/ws',{headers:{cookie,origin:U}});
w.on('open',()=>dire({t:'pret'}));w.on('message',d=>{const m=JSON.parse(d);dire(m)});w.on('close',c=>dire({t:'ferme',c}));
createInterface({input:process.stdin}).on('line',async l=>{const m=JSON.parse(l);if(m.api){const q=await fetch(U+'/api/'+m.api,{method:m.methode||'GET',headers:{cookie,origin:U,...(m.corps?{'content-type':'application/json'}:{})},body:m.corps?JSON.stringify(m.corps):undefined});dire({t:'api',s:q.status,o:await q.json()})}else w.send(l)}).on('close',()=>process.exit());
