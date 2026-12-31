// Facade materials are generated, while the triangle positions come from surveyed solids.
const architecture=new Map(),renderBlocks=[],materialBank=new Map();
function facade(kind){
 if(kind==='gareBureaux'||kind==='garePierre')return gareWallTexture(kind);
 if(kind.startsWith('site|'))return streetMaterial(kind);
 if(kind.startsWith('reel|'))return facadeReelle(kind);
 const tile=kind==='tiles'||kind==='slate',size=tile?512:1024,sheet=canvas(size),c=sheet.getContext('2d');
 const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const smooth=(a,b,x,y,w,h)=>{
  let g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(g,x,y,w,h)
 };
 if(kind==='temple'){
  rect('#f6ebcf',0,0,size,size);
  for(let y=0;y<size;y+=32){rect('#a4917044',0,y,size,1.6);for(let x=(y%64);x<size;x+=92)rect('#b1a69549',x,y,1,32)}
 }else if(kind==='charpentiers'||kind==='halles'){
  let hall=kind==='halles';rect(hall?'#e4ddce':'#b8c0c2',0,0,size,size);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   let x=i*size/6,y=j*256,w=size/6;
   smooth(pick(['#7993a5','#a0aeb7','#7a8e97']),pick(['#354959','#546671','#47515d']),x+5,y+5,w-10,243);
   if(hall&&rnd()<.44)rect('#9c8771',x+5,y+5,w-10,pick([110,210,242]));
   if(!hall){rect('#b5bcc0',x,y+151,w,96);rect('#859298',x,y+150,w,4);rect('#e1e2df',x+3,y,4,247)}
   rect(hall?'#e5dcc9':'#e4e7e3',x,y,hall?14:7,256);rect('#edf1ee',x,y+242,w,14);
   rect('#26354388',x+(hall?14:7),y+3,4,239);rect('#30383860',x,y,w,6)
  }
 }else if(tile){
  rect('#999999',0,0,512,512);
  for(let j=-1;j<18;j++)for(let i=-1;i<17;i++){
   let x=i*32+(j%2)*16,y=j*32;
   smooth('#9b9893',pick(['#fffbee','#e9e5da','#faf9f2','#d7d4cf']),x,y,30,29);
   rect('#686361',x,y+29,31,3);rect('#fff8eb',x+1,y,2,28)
  }
 }else if(kind==='flat'||kind==='canopy'){
  rect('#dfdfdf',0,0,size,size);
  for(let j=0;j<1024;j+=64){rect('#c0c1c2',j,0,2,1024);rect('#fffcf6',j+2,0,1,1024)}
 }else{
  const modern=['modern','halles','industrial'].includes(kind),historic=kind==='old'||kind==='station',castle=kind==='castle';
  rect(castle?'#dcc7a3':kind==='station'?'#f3dfbd':kind==='halles'?'#ebdcc2':'#fffef8',0,0,size,size);
  if(castle||historic)for(let j=0;j<64;j++)for(let i=-1;i<32;i++){
   rect('rgba(93,73,51,'+rnd()*(castle?.15:.048)+')',i*32+j%2*16,j*16,31,15)
  }
  let shutters=pick(['#455c58','#485c64','#655245','#555b4f','#813e32']);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   let x=i*256,y=j*256;
   if(kind==='halles'){rect('#c08c64',x+17,y,45,256);rect('#735d50',x+17,y,4,256)}
   if(modern||historic){
    rect('#807e7745',x,y+240,256,11);rect('#ebe7da',x,y+248,256,8);
    if(modern){rect('#c7c1b8',x,y,14,258);rect('#fffff7',x+5,y,18,256)}
   }
   let door=j===3&&i===1&&!castle,shop=j===3&&(historic||modern);
   let w=castle?45:shop?224:modern?165:102,h=castle?102:shop?214:door?201:modern?162:137;
   let u=x+(256-w)/2+(kind==='halles'?19:0),v=y+(door||shop?256-h:47);
   if(shop&&kind==='halles')u=x+23;
   if(castle&&i%2===0)continue;
   if(!modern&&!door&&!castle&&kind!=='low'){
    for(let side of [-1,1]){
     let t=side===1?u+w+8:u-54;
     rect('#463e394d',t+4,v+7,46,h);rect(shutters,t,v,46,h);
     for(let m=7;m<h-6;m+=5)rect('#ffffff29',t+4,v+m,38,2)
    }
   }
   rect('#342f2955',u-6,v-6,w+16,h+18);
   rect(castle?'#a48e71':'#f3ede0',u-7,v-8,w+14,h+15);
   rect('#524f4c',u-2,v-3,w+4,h+4);
   smooth(pick(['#3f5669','#697e89','#3e5360','#738894']),pick(['#29343c','#485356','#212931','#37424a']),u,v,w,h);
   rect('#111b28a1',u,v,w,9);rect('#1a191d4a',u,v,7,h);
   if(!castle){
    if(rnd()<.54){
     let s=Math.round(rnd()*h*.69);rect('#c0bcb1',u+3,v+3,w-6,s);
     for(let m=6;m<s;m+=5)rect('#63646588',u+4,v+m,w-8,1.7)
    }else{
     rect('#d5d5cf50',u+6,v+9,w*.14,h-12);rect('#faf6e630',u+w*.82,v+9,w*.16,h-13)
    }
    let div=modern||shop?'#414042':'#e5dfd2';
    rect(div,u,v+h*.28,w,5);rect(div,u+w*.5-2,v,4,h);
    if(modern||shop)for(let q of [.23,.77])rect(div,u+q*w,v,3,h);
    if(shop){
     rect('#282d34',u,v-24,w,27);
     for(let n=0;n<10;n++)rect('#fffde884',u+50+11*n,v-16,8,9)
    }
    if(door&&!shop){
     rect('#66432f',u,v+h*.62,w,h*.38);rect('#efdc98',u+w*.73,v+h*.53,12,5)
    }
   }
   if(!door&&!shop){
    rect('#433e3844',u-6,v+h+10,w+17,11);rect('#f3ede6',u-10,v+h,w+20,7)
   }
   if((kind==='modern'||kind==='halles')&&j<3&&i%2===0){
    rect('#58616a7c',x+23,y+157,218,76);
    for(let b=0;b<=215;b+=13)rect('#414343',x+23+b,y+156,3,78);
    rect('#292f32',x+23,y+156,219,5);rect('#f2e8da',x+17,y+230,239,12)
   }
  }
 }
 for(let j=0;j<44000;j++)rect(rnd()<.5?'#2016080e':'#ffffff14',rnd()*size,rnd()*size,1+rnd()*2,1+rnd()*3);
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 return tex
}
function material(kind){
 if(kind==='serre'&&!materialBank.has(kind))materialBank.set(kind,verreSerre());
 if(!materialBank.has(kind)){
  const tex=facade(kind);
  materialBank.set(kind,new T.MeshPhongMaterial({map:tex,vertexColors:true,side:T.DoubleSide,shininess:10,specular:0x0c1014}))
 }
 return materialBank.get(kind)
}
function displayBlock(geo,mat){
 geo.computeBoundingSphere();tasser(geo);
 let mesh=new T.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh);renderBlocks.push(mesh);return mesh
}
// Les listes de départ sont vidées aussitôt : gardées jusqu'au bout du chargement, elles doublaient la mémoire nécessaire.
function vider(o){for(const k in o)if(Array.isArray(o[k])||o[k] instanceof Flot)o[k]=[]}
// Un rectangle arrive en deux triangles, soit six points dont deux répétés : on n'en garde que quatre et leur ordre.
// La ville tient ainsi dans moitié moins de mémoire. Un lot qui donne déjà son ordre (arrays.i) passe tel quel.
function buffer(arrays){
 const g=new T.BufferGeometry(),A=[['position',3,arrays.p],['color',3,arrays.c],['uv',2,arrays.uv]].filter(q=>q[2]).map(([k,n,a])=>[k,n,a instanceof Flot?a.t.subarray(0,a.length):a]);
 if(arrays.i){for(const [k,n,a] of A)g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(arrays.i);vider(arrays);g.computeVertexNormals();return g}
 const total=arrays.p.length/3,pareil=(i,j)=>{for(const [,n,a] of A)for(let k=0;k<n;k++)if(a[i*n+k]!==a[j*n+k])return false;return true};
 const pris=new Uint32Array(total),ordre=total>65535?new Uint32Array(total):new Uint16Array(total);let n=0;
 for(let v=0;v<total;v+=3){
  const b=n;pris[n++]=v;pris[n++]=v+1;pris[n++]=v+2;ordre[v]=b;ordre[v+1]=b+1;ordre[v+2]=b+2;
  if(v+5>=total)continue;
  if(pareil(v+3,v+2)&&pareil(v+5,v)){pris[n++]=v+4;ordre[v+3]=b+2;ordre[v+4]=b+3;ordre[v+5]=b;v+=3}
  else if(pareil(v+3,v)&&pareil(v+4,v+2)){pris[n++]=v+5;ordre[v+3]=b;ordre[v+4]=b+2;ordre[v+5]=b+3;v+=3}
 }
 for(const [k,m,a] of A){const t=new Float32Array(n*m);for(let i=0,j=0;i<n;i++)for(let q=0,o=pris[i]*m;q<m;q++)t[j++]=a[o+q];g.setAttribute(k,new T.BufferAttribute(t,m))}
 vider(arrays);g.setIndex(new T.BufferAttribute(ordre,1));g.computeVertexNormals();return g
}
// Normales sur 4 octets au lieu de 12, couleurs sur 6 au lieu de 12 : aucune différence à l'œil.
function tasser(g){
 const {normal:n,color:c}=g.attributes;
 if(n?.array instanceof Float32Array&&n.itemSize===3){const a=n.array,t=new Int8Array(n.count*4);for(let i=0,j=0;i<a.length;i+=3,j+=4){t[j]=Math.round(a[i]*127);t[j+1]=Math.round(a[i+1]*127);t[j+2]=Math.round(a[i+2]*127)}g.setAttribute('normal',new T.BufferAttribute(t,4,true))}
 if(c?.array instanceof Float32Array&&c.itemSize===3){const a=c.array,t=new Uint16Array(a.length);let v=0,h=T.DataUtils.toHalfFloat(0);for(let i=0;i<a.length;i++){if(a[i]!==v)h=T.DataUtils.toHalfFloat(v=a[i]);t[i]=h}const q=new T.BufferAttribute(t,3);q.isFloat16BufferAttribute=true;g.setAttribute('color',q)}
}
// Deux pans levés séparément des corps de bâtiment. La photo 2026 et le
// raster de surface confirment le décrochement de hauteur. Fermer uniquement
// la partie découverte, en conservant les triangles de toit d'origine.
const ailesPleines=[];
function fermerAile(id,contour,bas,haut,niveaux,couleur,auSol){
 const m=models[id];
 if(!m||m[2]||!m[1].length||!contour.every(([x,z])=>m[0].some((n,i)=>i%3===0&&abs(n-x)<.03&&abs(m[0][i+1]-z)<.03)))return;
 const g={p:[],uv:[],c:[]},col=new T.Color(couleur);
 for(let i=0;i<contour.length;i++){
  const [x,z]=contour[i],[X,Z]=contour[(i+1)%contour.length],w=hypot(X-x,Z-z);
  const trav=max(1,Math.round(w/3.15));
  for(const [s,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const y=v?(contour[(i+s)%contour.length][2]??haut):bas,k=v?1:.82;
   g.p.push(s?X:x,y-372,s?Z:z);g.uv.push(s*trav/4,(y-haut)/niveaux/4);
   g.c.push(col.r*k,col.g*k,col.b*k)
  }
 }
 const mur=displayBlock(buffer(g),material('modern'));mur.name='Façade sous toiture '+id;
 if(auSol)ailesPleines.push([contour.flatMap(([x,z])=>[x,z]),haut-bas])
}
function bakeCity(){
 let a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3(),side=new T.Vector3();
 for(let [idx,[coords,tris,split,style,roof,y0]] of models.entries()){
  if(idx===1933&&abs(coords[0]-27.92)<.5)style='charpentiers';
  if(idx===2140&&style==='church')style='temple';
  const x=coords[0],z=coords[1];
  const [sampled,notes]=survey.records[idx];if(sampled)roof=sampled;
  let key=Math.floor(x/148)+':'+Math.floor(z/148);
  let maxH=-100;
  for(let i=2;i<coords.length;i+=3)maxH=max(maxH,coords[i]-y0);
  const tone=style==='old'?pick([0xffecc2,0xe8c7a8,0xeaba8d,0xe9decf,0xffdbc6]):style==='block'?pick([0xe3ddd4,0xc4b79c,0xead9c2,0xf2e8cf,0xd4c8bb,0xc1beb4]):style==='modern'?pick([0xe1dbcf,0xbcb8b1,0xaaa9a5,0xcdc9c0]):0xf8f6f1;
  const wallColor=new T.Color(tone),roofColor=new T.Color(...roof.map(value=>Math.pow(clamp(value/225,.11,.93),2.1)));
  function dest(kind){
   if(style==='serre')kind='serre';
   let k=key+'/'+kind;
   if(!architecture.has(k))architecture.set(k,{kind,p:[],uv:[],c:[]});
   return architecture.get(k)
  }
  // Place Dufour, la marquise courbe est un ensemble de faces sans
  // épaisseur. Suivre ses sommets mesurés et fermer le dessous et le nez.
  if(idx===1663&&abs(x+5.61)<.03&&abs(z+103.85)<.03){
   const f=dest('flat'),face=new T.Color('#c5bdb2'),larmier=new T.Color('#6f716d'),fond=new T.Color('#b5aea2');
   const vertex=(id,dy,tone)=>{
    const k=id*3,u=coords[k],v=coords[k+1];
    f.p.push(u,coords[k+2]-372+dy,v);f.uv.push(u/4,v/4+dy/4);f.c.push(tone.r,tone.g,tone.b)
   };
   // Épaisseur estimée de 22 cm. Aucun appui ajouté sur le passage.
   const arc=[73,68,63,54,33,10,6,4,1,0,2,3,5,7,8,26,38,53,56,62,66];
   for(let j=1;j<arc.length;j++){
    const p=arc[j-1],q=arc[j];
    for(const [top,bot,tone] of [[0,-.04,larmier],[-.04,-.22,face]]){
     vertex(p,top,tone);vertex(q,top,tone);vertex(p,bot,tone);
     vertex(p,bot,tone);vertex(q,top,tone);vertex(q,bot,tone)
    }
   }
   for(let i=split;i<tris.length;i+=3){
    const t=tris.slice(i,i+3);
    if(t.every(k=>k<=73&&abs(coords[k*3+2]-378.69)<.065))
     for(const k of t.reverse())vertex(k,-.22,fond)
   }
  }
  let kind=style==='church'?'old':style,walls=dest(kind);
  if(style==='station')y0=378.75;
  if(style==='castle')y0=374;
  if(style==='modern'&&x>-45&&x<340&&z>-430&&z<-100&&maxH<23&&idx!==1995)walls=dest('old');
  for(const rec of notes){
   if(rec[2]==='garage'&&maxH>5.8)rec[2]='mixedGarage';
   const family=rec[2];if(!family)continue;
   const [bg,trim]=paintChart[family]||['#ebe7df','#464745'];
   rec.mat=dest(['site',family,rec[6]||bg,rec[7]||trim].join('|'));
   rec.paint=new T.Color(rec[6]?0xffffff:[0xfffcf6,0xf5f4f3,0xeee6dc,0xe2e5e4,0xffedde,0xf3efdc,0xfffffc][rec[5]%7])
  }
  const reel=murReel(idx,coords,tris,split,y0,dest);
  const read=(v,i)=>v.set(coords[i*3],coords[i*3+2]-372,coords[i*3+1]);
  let floors=style==='halles'&&maxH>32?(maxH>48?17:12):max(1,Math.round(maxH/3.23)),storey=clamp(maxH/floors,2.78,3.91);
  for(let i=0;i<tris.length;i+=3){
   read(a,tris[i]);read(b,tris[i+1]);read(c,tris[i+2]);
   if(idx===1722&&i<split)for(let p of [a,b,c])p.y=max(8.45,p.y);
   if(idx===1974&&i<split)for(let p of [a,b,c])p.y=max(10.14,p.y);
   normal.subVectors(b,a).cross(side.subVectors(c,a)).normalize();
   let isRoof=i>=split,sloped=abs(normal.y)<.977,fac=walls,paint=wallColor;
   if(style==='temple'&&isRoof&&min(a.y,b.y,c.y)>29.7)continue;
   if(isRoof){
    fac=dest(sloped?style==='castle'?'slate':'tiles':'flat');paint=roofColor;
   }
   const site=(!isRoof&&notes.length)?localWall(notes,a,b,c):null;
   if(!isRoof&&reel&&!frontageGare(idx,a,b,c)){reel(a,b,c,normal);continue}
   if(site?.mat){fac=site.mat;paint=site.paint}
   const frontage=isRoof?null:frontageGare(idx,a,b,c);
   if(frontage){fac=dest(frontage);paint=new T.Color(0xffffff)}
   const floorPitch=site?.[4]||storey,family=site?.[2];
   const repeat=family==='atelier'?maxH:family==='chapel'?13.4:family==='arena'?22:family==='pavilion'?14.5:family==='garage'?12:floorPitch*4;
   let len=hypot(normal.x,normal.z),tx=len>.05?-normal.z/len:1,tz=len>.05?normal.x/len:0;
   if(tx<-.0001||abs(tx)<.0001&&tz<0){tx=-tx;tz=-tz}
   tx=Math.round(tx*1000)*.001;tz=Math.round(tz*1000)*.001;
   for(let v of [a,b,c]){
    fac.p.push(v.x,v.y,v.z);
    let u=(v.x-(site?.[0]??x))*tx+(v.z-(site?.[1]??z))*tz,ht=v.y+372-(site?.[3]??y0);
    if(isRoof)fac.uv.push(u/4,((v.z-z)*tx-(v.x-x)*tz)/4);
    else if(frontage==='gareBureaux')fac.uv.push(((v.x+228.74)*.751+(v.z+433.52)*.661)/14.75,(v.y-4.82)/19.85);
    else if(frontage==='garePierre')fac.uv.push(((v.x+186.21)*tx+(v.z+399.52)*tz)/14.36,(v.y-8.45)/18.96);
    else fac.uv.push(u/(style==='castle'?13.7:style==='halles'?12:family==='atelier'?20:family==='fins'?17.8:family==='glass'?9.6:13.2),ht/repeat);
    let ao=isRoof?1.12:clamp(.84+ht*.037,.72,1.0);
    fac.c.push(paint.r*ao,paint.g*ao,paint.b*ao)
   }
  }
 }
 for(let [k,group] of architecture){
  if(group.p.length)displayBlock(buffer(group),material(group.kind));
  architecture.delete(k)
 }
 // Au chemin de l'Alouette, les deux pignons ferment la toiture à deux
 // pans. La rive et le faîte reprennent les sommets du modèle d'origine.
 fermerAile(1109,[[460.06,-1247.51],[466.91,-1244.5,397.77],[473.77,-1241.49],[486.59,-1270.69],[479.74,-1273.7,397.77],[472.88,-1276.71]],384.11,393.34,3.22,'#dfddd6',true);
 // À l'est de la rue de Lausanne, le retour en L manquait entre la barre
 // le long des voies et l'aile basse. La base plonge sous le terrain.
 fermerAile(1200,[[506.91,-987.73],[526.15,-966.82],[536.79,-979.88],[522.21,-999.35]],374.45,392.61,3.26,'#d1cbc0',true);
 // À la Gracieuse, seul l'étage en retrait manque au-dessus du volume 2429.
 fermerAile(1241,[[1148.5,-1606.93],[1136.59,-1601.46],[1140.33,-1593.31],[1152.24,-1598.79]],390.77,394.04,3.27,'#ceccc4',false);
 models.length=0
}
bakeCity();
