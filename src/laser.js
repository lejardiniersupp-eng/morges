// A short, optional, non-contact laser game with the one adult who joins the round.
const laserGame=(()=>{
 let opponent=null,time=0,score=0,chain=0,hit=0,active=null,target=null,roam=0,origin=null,record=0;
 try{record=Number(localStorage.getItem('morges.lumiere'))||0}catch{}
 const ui=document.createElement('div');ui.id='laser-game';ui.hidden=true;
 ui.innerHTML='<div id="laser-stats" class="card"></div><button id="laser-target" aria-label="Viser le capteur"></button><div id="pulse"></div>';
 document.body.append(ui);
 const styles=document.createElement('style');
 styles.textContent='#laser-game{position:fixed;inset:0;pointer-events:none;z-index:14}#laser-stats{position:absolute;left:50%;top:14%;transform:translateX(-50%);padding:11px 16px;color:white;background:#101f2efa;white-space:nowrap;border-radius:12px}#laser-target{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);border-radius:50%;background:#21e1c950;border:3px solid white;box-shadow:0 0 0 3px #008e89,0 0 18px #21e1c9;cursor:crosshair;padding:0}#laser-target:after{content:"";width:28%;aspect-ratio:1;border-radius:50%;background:#fff}#pulse{position:absolute;left:50%;bottom:0;height:3px;transform-origin:left center;box-shadow:0 0 15px #1de3e4;background:white}body:has(#laser-game:not([hidden])) :is(#meeting-panel,#binding,#pocket-toggle,#action){display:none!important}';
 document.head.append(styles);
 const dot=$('laser-target'),flash=$('pulse'),stats=$('laser-stats');
 function end(){
  if(!opponent)return;
  if(active)active.g.visible=false;opponent=null;ui.hidden=true;
  record=max(record,score);try{localStorage.setItem('morges.lumiere',record)}catch{}
  tell('Défi lumière · '+score+' pts · Record '+record)
 }
 function fire(){
  if(!opponent||mode||!target||hit>0)return;
  score+=10+chain*2;chain++;hit=.52;
  let dx=target.x-innerWidth/2,dy=target.y-innerHeight;
  flash.style.cssText='width:'+hypot(dx,dy)+'px;transform:rotate('+Math.atan2(dy,dx)+'rad);opacity:1';
  dot.hidden=true;roam+=2.1
 }
 dot.onpointerdown=e=>{e.stopPropagation();fire()};
 addEventListener('keydown',e=>{
  if(!opponent||mode)return;
  if(['escape','v','f','e','h','l'].includes(e.key.toLowerCase())){
   e.stopImmediatePropagation();e.preventDefault();end()
  }
 },true);
 function tick(dt){
  if(!opponent)return;
  time-=dt;hit-=dt;roam+=dt*1.73;
  if(time<=0||car||hypot(X-origin.x,Z-origin.z)>17){end();return}
  if(!active)active=person(false,21);
  opponent.g.visible=false;
  const ax=cos(origin.a),az=sin(origin.a);
  let phase=roam/2,step=Math.floor(phase),blend=clamp((phase-step-.55)/.45,0,1);
  let offset=(sin(step*2.27)*(1-blend)+sin((step+1)*2.27)*blend)*1.64,x=origin.x+ax*offset,z=origin.z+az*offset;
  if(obstacle(x,z,.39)||occupied(x,z,.39)){x=origin.x;z=origin.z}
  active.g.visible=true;active.pose(x,z,Math.atan2(X-x,z-Z),elapsed,.22);
  let p=new T.Vector3(x,groundY(x,z)+1.12,z).project(camera);
  target=p.z<1&&p.z> -1&&abs(p.x)<1&&abs(p.y)<1?{x:(1+p.x)*innerWidth*.5,y:(1-p.y)*innerHeight*.5}:null;
  dot.hidden=!target||hit>0;flash.style.opacity=String(clamp((hit-.34)*6,0,1));
  if(target){
   dot.style.left=target.x+'px';dot.style.top=target.y+'px';dot.style.width=dot.style.height=clamp(innerHeight*.052,28,60)+'px'
  }
  stats.textContent=Math.ceil(time)+' s  ·  '+score+' pts  ·  '+(target?'Clique sur le capteur':'Retrouve ton partenaire')+'  ·  L pour quitter'
 }
 return {
  begin(body){
   document.body.classList.remove('clean');
   origin={x:body.g.position.x,z:body.g.position.z,a:Math.atan2(body.g.position.x-X,Z-body.g.position.z)};
   bearing=origin.a;pitch=.093;camHigh=false;
   score=chain=hit=roam=0;opponent=body;time=25;ui.hidden=false;flash.style.opacity='0';dot.hidden=true
  },
  update(dt){if(active)active.g.visible=false;tick(dt);if(active&&!opponent)active.g.visible=false},
  running:()=>!!opponent
 }
})();
