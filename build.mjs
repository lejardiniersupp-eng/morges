import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const source=file=>readFileSync(file,'utf8');
// Le tracé de la rue est toujours requis par commerces.js. Les observations
// bâtiment par bâtiment sont chargées lorsqu'elles ont été produites.
const relevesRue=existsSync('src/maisonsRue.js')?['maisonsRue']:[];
const files=['core','climate','paving','access','ground','gare','ilotSud','quartierHalles','survey','facadesRue',...relevesRue,...(relevesRue.length&&existsSync('src/placeVille.js')?['placeVille']:[]),'facadesGare','facades','architecture','landmarks','arcades','moulin','lully','gardens','vignes','haies','sols','voies','bassins','terrains','solaires','serres','verges','riviere','pontMolliau','snack','vestibule','pontNeuf','chateauRue','saux','tolochenaz','petitBois','saintDomingue','refuges','mesures','lonay','placeGare','pontons','chanel','signauxPietons','traversees','trottoirs','rivesPlantees','warnery','bellevue','marcelinFeux','laTour','tourCart','giratoireLonay','grossePierre','gracieuseFeux','signage','templeShops','croiseeTemple',...(relevesRue.length?[]:['pavesTemple']),'district','solRue','savoie','quais','entrances','places','lieux','arrets','jeux','vitrines','vraies','commerces','ilotSudDessin','quartierHallesDessin','parois','separations','busUrbains','models','people','meadows','engine','objets','walking','enligne','autos','busMbc','sound','phone','laser','rencontres','vue','tactile','ui'];
const doubles=files.filter((name,i)=>files.indexOf(name)!==i);
if(doubles.length)throw new Error("Modules chargés deux fois : "+doubles.join(", "));
const chunks=files.map((name,i)=>'\n// src/'+name+'.js\nawait souffle('+(i/files.length).toFixed(3)+(process.argv.includes('--test')?',"'+name+'"':'')+');\n'+source('src/'+name+'.js')).join('\n').replaceAll('new T.CanvasTexture(','toileTexture('); // src/core.js : dessins vidés après envoi, réduits sur téléphone
const test=process.argv.includes('--test');
const entry=(test?"import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';\n":"")+source('src/start.js').replace('/* GAME */',chunks+(test?'\n'+source('checks/qa.js')+'\n'+source('tools/sector.js'):''));
const DONNEES={rues:'tiles/rues.json',voirie:'tiles/voirie.json',mesures:'tiles/mesures.json',trottoirs:'tiles/trottoirs.json',moulin:'tiles/moulin.json',verges:'tiles/verges.json',footways:'tiles/footways.json',street:'tiles/street.json',gardens:'tiles/gardens.json',survey:'tiles/survey.json',shops:'tiles/shops.json',places:'tiles/places.json',city:'tiles/city.json',buildings:'tiles/buildings.json',roads:'tiles/roads.json',alt:'tiles/smooth.bin',alps:'tiles/horizon.bin',ortho:'tiles/ortho.jpg',actor:'tiles/player.glb',ped:'tiles/pedestrian.glb',coupe:'tiles/coupe.glb',sky:'data/sky.hdr',asphalt:'data/road.jpg'};
// Version en ligne : le code, les pages et chaque fichier de données partent séparément dans serveur/public/ (noms à empreinte, gardés par le navigateur).
if(process.argv.includes('--enligne')){
 const {createHash}=await import('node:crypto'),{mkdirSync,rmSync,readdirSync}=await import('node:fs'),P=test?'serveur/essai/':'serveur/public/';rmSync(P+'f',{recursive:true,force:true});mkdirSync(P+'f',{recursive:true});
 const poser=(nom,b)=>{const [n,...e]=nom.split('.'),f='f/'+n+'.'+createHash('sha256').update(b).digest('hex').slice(0,10)+'.'+e.join('.');writeFileSync(P+f,b);return '/'+f};
 const jeu={},corps={},portraits={};let total=0;
 for(const [n,f] of Object.entries(DONNEES)){const b=readFileSync(f),z=gzipSync(b,{level:9});jeu[n]=[poser(n+'.gz',z),z.length];total+=z.length}
 for(const f of readdirSync('tiles/personnages').filter(f=>f.endsWith('.glb')))corps[f.slice(0,-4)]=poser('corps-'+f,readFileSync('tiles/personnages/'+f));
 for(const n in corps)portraits[n]=poser('portrait-'+n+'.webp',readFileSync('tiles/personnages/'+n+'.webp'));
 const actifs={jeu,total,corps,zones:JSON.parse(source('tiles/personnages/index.json'))},o={bundle:true,write:false,target:'es2022',minify:true,format:'esm',legalComments:'inline'};
 const code=async(e,n)=>poser(n+'.js',(await build({stdin:{contents:e,resolveDir:process.cwd(),sourcefile:n+'.js'},...o})).outputFiles[0].text);
 const donnees=(id,d)=>'<script type="application/json" id="'+id+'">'+JSON.stringify(d).replaceAll('<','\\u003c')+'</script>';
 const page=source('src/index.html').split('<script>/* LICENSE */')[0].replace('<style>','<link rel="icon" href="/icone.svg"><style>');
 writeFileSync(P+'jeu.html',page+donnees('en-ligne',actifs)+'\n<script type="module" src="'+await code(entry,'jeu')+'"></script></body></html>');
 const precharger=Object.values(jeu).map(q=>q[0]);
 for(const [h,e] of [['index','accueil'],['admin','admin']]){const html=source('src/enligne/'+h+'.html').replace('<!-- STYLE -->','<style>'+source('src/enligne/site.css')+'</style>').replace('<!-- CODE -->',donnees('actifs',e==='accueil'?{corps,portraits,zones:actifs.zones,precharger}:{})+'\n<script type="module" src="'+await code(source('src/enligne/'+e+'.mjs').replaceAll("'./","'./src/enligne/"),e)+'"></script>');writeFileSync(P+h+'.html',html)}
 writeFileSync(P+'icone.svg',source('src/enligne/icone.svg'));writeFileSync(P+'robots.txt','User-agent: *\nDisallow: /\n');
 console.log('serveur/public',Math.round(total/1024)+' Ko de données');process.exit(0)
}
const js=await build({stdin:{contents:entry,resolveDir:process.cwd(),sourcefile:'Morges.js'},bundle:true,write:false,target:'es2022',minify:true,legalComments:'inline'});
let packageData={};
for(let [name,file] of Object.entries(DONNEES)){
 packageData[name]=gzipSync(readFileSync(file),{level:9}).toString('base64')
}
const html=source('src/index.html').split('<script>/* LICENSE */')[0]+'\n<!-- '+source('node_modules/three/LICENSE')+' -->\n<script id="assets" type="application/json">'+JSON.stringify(packageData)+'</script>\n<script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body></html>';
const output=test?'checks/test.html':process.argv.includes('--candidate')?'checks/sortie.html':'../Morges.html';
writeFileSync(output,html);
console.log(output,Math.round(html.length/1024),'KiB');
