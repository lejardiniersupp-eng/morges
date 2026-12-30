// Réglages d'un personnage : liste blanche commune au créateur, au jeu et au serveur. Aucune dépendance.
export const CORPS={tim:'Barbu, t-shirt',noa:'Jeune homme',costume:'Homme en costume',prof:'Homme en veste',papi:'Homme âgé',rocker:'Blouson de cuir',pull:'Femme en pull',sport:'Femme sportive',tailleur:'Femme en tailleur',mamie:'Femme âgée'};
export const TEINTES={
 peau:['','#f3d3bf','#e5b596','#cf9671','#b07850','#8a5a3b','#6a4229','#47291a'],
 cheveux:['','#17130f','#3a2618','#6b4527','#a5713a','#d3ab63','#b5482a','#8f9192','#e8e4da','#6a3fa0','#2f7fb8','#d9578f'],
 haut:['','#f2f0ea','#1e2125','#7c838a','#b8322f','#d9772a','#e2b53a','#3f8a4d','#2b6fb3','#23345f','#7a4a9c','#c96a93','#8a6242'],
 bas:['','#1b1d21','#565b61','#2f466e','#6f8fb5','#8a6a45','#c9b78f','#4d5f3c','#7a2b30','#ece8de'],
 chaussures:['','#f2f0ea','#17181a','#6b4128','#b8322f','#2b6fb3','#3f8a4d','#d9a83a']};
export const COIFFES={aucun:'Rien',casquette:'Casquette',bonnet:'Bonnet',chapeau:'Chapeau'};
export const SACS={aucun:'Rien',dos:'Sac à dos'};
export const LUNETTES={aucun:'Rien',vue:'De vue',soleil:'De soleil'};
export const PSEUDO=/^[\p{L}\p{N}][\p{L}\p{N} ._'-]{1,19}$/u;
const parmi=(v,L,d)=>L.includes(v)?v:d,borne=(v,a,b,d)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.min(b,Math.max(a,Math.round(+v*100)/100)):d;
export function nettoyer(p){p=p&&typeof p==='object'?p:{};const o={corps:parmi(p.corps,Object.keys(CORPS),'tim')};
 for(const k in TEINTES)o[k]=parmi(p[k],TEINTES[k],'');
 o.coiffe=parmi(p.coiffe,Object.keys(COIFFES),'aucun');o.couleurCoiffe=parmi(p.couleurCoiffe,TEINTES.haut,'#23345f')||'#23345f';o.sac=parmi(p.sac,Object.keys(SACS),'aucun');o.lunettes=parmi(p.lunettes,Object.keys(LUNETTES),'aucun');
 o.taille=borne(p.taille,1.5,2.02,1.76);o.carrure=borne(p.carrure,.86,1.24,1);return o}
export function hasard(){const u=L=>L[Math.random()*L.length|0],p=n=>Math.random()<n;
 // Des tenues qui vont ensemble : un haut de couleur, un bas et des chaussures neutres, des cheveux naturels.
 return nettoyer({corps:u(Object.keys(CORPS)),peau:p(.4)?'':u(TEINTES.peau),cheveux:p(.45)?'':u(TEINTES.cheveux.slice(1,p(.12)?undefined:9)),haut:p(.35)?'':u(TEINTES.haut),bas:p(.35)?'':u(['#1b1d21','#565b61','#2f466e','#6f8fb5','#8a6a45','#c9b78f']),chaussures:p(.5)?'':u(['#17181a','#6b4128']),
  coiffe:p(.3)?u(Object.keys(COIFFES)):'aucun',couleurCoiffe:u(['#1e2125','#7c838a','#b8322f','#23345f','#8a6242','#f2f0ea']),sac:p(.25)?'dos':'aucun',lunettes:p(.25)?u(Object.keys(LUNETTES)):'aucun',taille:1.6+Math.random()*.3,carrure:.93+Math.random()*.18})}
