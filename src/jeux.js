// Aires de jeux : chaque équipement est à la place, à la taille et à l'orientation relevées sur la photo 2026, hauteur prise au laser
// (usine/releve.py). Les modèles sont génériques : la vue du ciel ne donne ni la marque ni les détails.
{
 const obst=(x,z,r)=>terraceObstacles.push([x,z,r]),bois='#b78a55',acier='#8b979c',rouge='#c8402f',bleu='#2f6ea6',jaune='#e3b23c',vert='#4b9a55';
 for(const [type,x,z,L0,W0,a,H,teinte] of mesures.jeux){
  const g=groundY(x,z),d=[cos(a),sin(a)],m=[-sin(a),cos(a)],P=(s,t,h)=>{const X=x+d[0]*s+m[0]*t,Z=z+d[1]*s+m[1]*t;return [X,g+h,Z]};
  const tige=(s,t,h,i,j,k,w,c)=>beam(P(s,t,h),P(i,j,k),w,w,c),bloc=(s,t,r)=>{const q=P(s,t,0);obst(q[0],q[2],r)};
  const plat=(s0,s1,t,y,w,h,c)=>beam(P(s0,t,y),P(s1,t,y),w,h,c);
  const glisse=(s,t,h,lg,sens=1,c=jaune)=>{const n=7;for(let i=0;i<n;i++){const f=i/n,e=(i+1)/n,y=q=>h*(1-q)**1.35+.22;beam(P(s+sens*lg*f,t,y(f)),P(s+sens*lg*e,t,y(e)),.5,.05,'#c7ced1');for(const k of [-.26,.26])beam(P(s+sens*lg*f,t+k,y(f)+.1),P(s+sens*lg*e,t+k,y(e)+.1),.05,.2,c)}};
  if(type==='balancoire'||type==='nid'){
   const h=clamp(H>1.4?H:2.3,2,3),L=clamp(L0,2.4,7)/2,n=type==='nid'?1:max(2,Math.round(L*2/1.9));
   for(const s of [-L,L]){for(const t of [-.85,.85])tige(s,t,0,s,0,h,.1,bois);bloc(s,.8,.12);bloc(s,-.8,.12)}plat(-L,L,0,h,.11,.11,bois);
   for(let i=0;i<n;i++){const s=-L+2*L*(i+.5)/n;if(type==='nid'){for(let k=0;k<12;k++){const q=k*tau/12,e=(k+1)*tau/12;tige(s+cos(q)*.55,sin(q)*.55,.55,s+cos(e)*.55,sin(e)*.55,.55,.07,rouge);if(k%3===0)tige(s+cos(q)*.55,sin(q)*.55,.55,s+cos(q)*.25,0,h,.018,'#555')}for(let k=-2;k<3;k++)plat(s-.45,s+.45,k*.18,.52,.03,.02,'#444')}
    else{for(const k of [-.23,.23])tige(s+k,0,.5,s+k,0,h,.018,'#666c6f');plat(s-.25,s+.25,0,.48,.2,.05,i%2?'#2b2f31':rouge)}bloc(s,0,.32)}
  }else if(type==='toboggan'){
   const h=clamp(H,1,3.2),L=clamp(L0,1.8,6);glisse(-L/2+.5,0,h,L-.5,1,teinte);for(let i=1;i<5;i++)plat(-L/2-.05-i*0,-L/2+.02,0,h*i/5,.5,.05,acier);for(const t of [-.27,.27])tige(-L/2-.35,t,0,-L/2+.45,t,h+.75,.06,acier);for(let i=1;i<6;i++){const s=-L/2-.35+.8*i/6*.8;tige(s,-.27,h*i/6,s,.27,h*i/6,.05,acier)}
   for(let s=-L/2;s<L/2;s+=.5)bloc(s,0,.3)
  }else if(type==='tour'||type==='cabane'){
   const L=clamp(L0,1.4,7),W=clamp(W0,1.2,4.5),h=clamp(H,1.9,4.6),plancher=type==='cabane'?.25:min(1.45,h*.45),n=type==='cabane'?1:max(1,Math.round(L/2.6)),c=1.35;
   for(let i=0;i<n;i++){
    const s=n===1?0:-L/2+c/2+(L-c)*i/(n-1),t=(i%2?1:-1)*max(0,(W-c)/2)*(n>1?1:0),y=plancher+(i%2)*.35;
    for(const p of [-1,1])for(const q of [-1,1]){pole(P(s+p*c/2,t+q*c/2,0),(i%2?h-.5:h-.7),.1,bois);bloc(s+p*c/2,t+q*c/2,.12)}
    plat(s-c/2,s+c/2,t,y,c,.08,'#a47a49');for(const q of [-1,1])for(let k=0;k<5;k++)pole(P(s-c/2+c*(k+.5)/5,t+q*c/2,y),.72,.05,[rouge,jaune,vert,bleu][(i+k)%4]);
    if(i%2===0){const e=h-.7,A=P(s-c*.65,t-c*.65,e),B=P(s+c*.65,t-c*.65,e),C=P(s+c*.65,t+c*.65,e),D=P(s-c*.65,t+c*.65,e),S=P(s,t,h);for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])face(p,q,S,S,teinte)}
    if(i>0){const s2=-L/2+c/2+(L-c)*(i-1)/(n-1),t2=((i-1)%2?1:-1)*(W-c)/2;for(const q of [-.3,.3])beam(P(s2+c/2,t2+q,plancher+((i-1)%2)*.35),P(s-c/2,t+q,y),.25,.06,'#a47a49');beam(P(s2+c/2,t2-.45,plancher+.8),P(s-c/2,t-.45,y+.8),.04,.04,'#555');beam(P(s2+c/2,t2+.45,plancher+.8),P(s-c/2,t+.45,y+.8),.04,.04,'#555')}
    bloc(s,t,.6)
   }
   if(type==='tour'){glisse(n===1?c/2:L/2,(n>1?((n-1)%2?1:-1)*(W-c)/2:0),plancher+((n-1)%2)*.35,2.2,1,jaune);const s=-L/2+(n===1?L/2-c/2:0),t=n===1?0:-(W-c)/2;for(let i=0;i<5;i++)tige(s-.7+i*.14,t-.3,plancher*i/5+.1,s-.7+i*.14,t+.3,plancher*i/5+.1,.05,bois);for(const q of [-.3,.3])tige(s-.75,t+q,0,s,t+q,plancher+.1,.06,bois)}
  }else if(type==='filet'){
   const h=clamp(H,2,6),r=clamp(max(L0,W0)/2,1.2,4.5);pole(P(0,0,0),h,.14,acier);bloc(0,0,.4);const N=6;for(let k=0;k<N;k++){const q=k*tau/N,e=(k+1)*tau/N;tige(cos(q)*r,sin(q)*r,.05,0,0,h,.035,rouge);for(let i=1;i<6;i++){const f=1-i/6;tige(cos(q)*r*f,sin(q)*r*f,h*(i/6),cos(e)*r*f,sin(e)*r*f,h*(i/6),.025,rouge)}bloc(cos(q)*r*.7,sin(q)*r*.7,.3)}
  }else if(type==='ressort'){
   for(let i=0;i<5;i++)pole(P(0,0,i*.08),.05,.2-(i%2)*.04,'#3c4448');plat(-.4,.4,0,.52,.22,.12,teinte);beam(P(.28,0,.5),P(.42,0,.95),.2,.3,teinte);tige(.2,-.24,.78,.2,.24,.78,.04,'#333');bloc(0,0,.32)
  }else if(type==='bascule'){
   const L=clamp(L0,2,3.6)/2;pole(P(0,0,0),.5,.22,acier);beam(P(-L,0,.32),P(L,0,.72),.16,.1,teinte);for(const s of [-L+.25,L-.25])tige(s,-.2,.5+s*.12+.25,s,.2,.5+s*.12+.25,.04,'#333');for(let s=-L;s<=L;s+=.5)bloc(s,0,.2)
  }else if(type==='tourniquet'){
   const r=clamp(max(L0,W0)/2,.8,1.8);for(let k=0;k<16;k++){const q=k*tau/16,e=(k+1)*tau/16;face(P(0,0,.24),P(cos(q)*r,sin(q)*r,.24),P(cos(e)*r,sin(e)*r,.24),P(0,0,.24),k%4<2?rouge:'#d9d6cc');tige(cos(q)*r,sin(q)*r,.2,cos(e)*r,sin(e)*r,.2,.08,acier)}for(let k=0;k<4;k++){const q=k*pi/2;tige(cos(q)*r*.85,sin(q)*r*.85,.24,cos(q)*r*.85,sin(q)*r*.85,.95,.045,acier);tige(cos(q)*r*.85,sin(q)*r*.85,.95,0,0,.95,.045,acier)}pole(P(0,0,0),.98,.1,acier);bloc(0,0,r*.85)
  }else if(type==='bac_a_sable'){
   const L=clamp(L0,1.5,8)/2,W=clamp(W0,1.5,8)/2;face(P(-L,-W,.06),P(L,-W,.06),P(L,W,.06),P(-L,W,.06),'#dcc79a');for(const t of [-W,W])plat(-L-.1,L+.1,t,.15,.22,.3,bois);for(const s of [-L,L])beam(P(s,-W,.15),P(s,W,.15),.22,.3,bois)
  }else if(type==='poutres'||type==='escalade'){
   const L=clamp(L0,1.5,9)/2,h=type==='escalade'?clamp(H,1.6,3.4):.45,n=max(2,Math.round(L));for(let i=0;i<=n;i++){const s=-L+2*L*i/n;for(const t of [-W0*.3,W0*.3]){pole(P(s,t,0),h,.1,i%2?bois:acier);bloc(s,t,.12)}if(type==='escalade')tige(s,-W0*.3,h,s,W0*.3,h,.06,acier)}for(const t of [-W0*.3,W0*.3])plat(-L,L,t,h,.1,.1,type==='escalade'?bleu:bois);
   if(type==='escalade')for(let k=1;k<5;k++)plat(-L,-L+2*L/n,-W0*.3,h*k/5,.04,.04,rouge)
  }else if(type==='table_ping_pong'){
   const r=a;plat(-1.37,1.37,0,.73,1.52,.07,'#8d9a98');for(const s of [-.8,.8])beam(P(s,-.5,.35),P(s,.5,.35),.22,.7,'#a5a7a2');beam(P(0,-.8,.84),P(0,.8,.84),.02,.15,'#5a666a');for(const s of [-1,0,1])bloc(s,0,.75)
  }else if(type==='table'){
   plat(-.9,.9,0,.73,.75,.06,bois);for(const t of [-.68,.68])plat(-.9,.9,t,.45,.28,.05,bois);for(const s of [-.6,.6])beam(P(s,-.7,.3),P(s,.7,.3),.08,.1,'#7c5a35');for(const s of [-.5,.5])bloc(s,0,.7)
  }else if(type==='banc'){
   const L=clamp(L0,1.3,3)/2;for(let k=0;k<3;k++)plat(-L,L,-.16+k*.15,.45,.12,.045,bois);for(let k=0;k<2;k++)plat(-L,L,.24+k*.04,.64+k*.17,.04,.12,bois);for(const s of [-L*.75,L*.75]){pole(P(s,0,0),.43,.08,'#4b565c');tige(s,.2,.4,s,.29,.88,.05,'#4b565c');bloc(s,0,.28)}bloc(0,0,.28)
  }else if(type==='panier_basket'){
   pole(P(-.6,0,0),3.2,.14,'#6a7478');bloc(-.6,0,.15);tige(-.6,0,3.1,.2,0,3.2,.09,'#6a7478');beam(P(.22,-.9,3.35),P(.22,.9,3.35),.05,1.05,'#eef0ee');for(let k=0;k<10;k++){const q=k*tau/10,e=(k+1)*tau/10;tige(.52+cos(q)*.23,sin(q)*.23,3.05,.52+cos(e)*.23,sin(e)*.23,3.05,.03,'#e2582b')}
  }else if(type==='but'){
   const w=clamp(L0,2,5)/2;for(const s of [-w,w]){pole(P(s,0,0),2,.09,'#eceeec');bloc(s,0,.1);tige(s,0,2,s,.9,.05,.05,'#c9cfcf')}plat(-w,w,0,2,.09,.09,'#eceeec')
  }else if(type==='trampoline_sol'){
   const r=clamp(max(L0,W0)/2,.6,1.6);face(P(-r,-r*.8,.07),P(r,-r*.8,.07),P(r,r*.8,.07),P(-r,r*.8,.07),'#2a2e30');for(const t of [-r*.8,r*.8])plat(-r,r,t,.06,.25,.1,bleu);for(const s of [-r,r])beam(P(s,-r*.8,.06),P(s,r*.8,.06),.25,.1,bleu)
  }else if(type==='tyrolienne'){
   const L=clamp(L0,8,30)/2;for(const s of [-L,L]){for(const t of [-.9,.9])tige(s,t,0,s,0,3.4,.14,bois);bloc(s,0,.4)}tige(-L,0,3.4,L,0,3.1,.03,'#4b5358');tige(-L*.5,0,.9,-L*.5,0,3.3,.03,'#333');pole(P(-L*.5,0,.75),.08,.35,rouge)
  }else if(type==='jeu_d_eau')for(let k=0;k<5;k++){const q=k*tau/5;pole(P(cos(q)*L0*.3,sin(q)*W0*.3,0),1.6+.4*(k%3),.12,[bleu,jaune,rouge,vert,'#49a6b8'][k]);bloc(cos(q)*L0*.3,sin(q)*W0*.3,.15)}
 }
 for(let [key,attrs] of pieces){displayBlock(buffer(attrs),streetMat);pieces.delete(key)}
}
