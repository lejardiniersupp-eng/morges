// Drive characteristics, registration-free plates and a live dashboard.
const vehicleTypes=[
 {kind:'Coupé',max:48,accel:8.6,gears:6,region:'VD',type:'ch'},
 {kind:'Familiale',max:39,accel:6.4,gears:6,region:'FR',type:'fr'},
 {kind:'Berline',max:43,accel:7.2,gears:6,region:'JU',type:'ch'},
 {kind:'Citadine',max:35,accel:6.1,gears:5,region:'VD',type:'ch'},
 {kind:'Électrique',max:46,accel:9.4,gears:1,region:'JU',type:'ch'},
 {kind:'Break',max:40,accel:6.6,gears:6,region:'VD',type:'ch'},
 {kind:'Utilitaire',max:31,accel:5.1,gears:6,region:'JU',type:'ch'},
 {kind:'Compacte',max:38,accel:6.7,gears:5,region:'FR',type:'fr'}
];
const carSpecs=c=>vehicleTypes[(c?.id??0)%vehicleTypes.length];
const mileageKey='morges.vehicle-distance.v1';
let vehicleMiles={};
try{vehicleMiles=JSON.parse(localStorage.getItem(mileageKey)||'{}')||{}}catch{}
let lastMileageWrite=0;
function saveVehicleMiles(force=false){
 if(!force&&elapsed-lastMileageWrite<6)return;
 try{localStorage.setItem(mileageKey,JSON.stringify(vehicleMiles));lastMileageWrite=elapsed}catch{}
}
function autoDriveTick(c,metres){
 if(c?.index>=0&&Number.isFinite(metres)&&metres>.0001){
  vehicleMiles[c.index]=(vehicleMiles[c.index]||0)+metres;saveVehicleMiles()
 }
}
addEventListener('pagehide',()=>saveVehicleMiles(true));
let dashboard=null;
function drivingSetup(){
 if(dashboard||!document.body)return;
 const style=document.createElement('style');
 style.textContent=`
#meter{display:none!important}
#driveHUD{position:fixed;right:24px;bottom:28px;z-index:4;display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto auto;gap:5px 14px;align-items:center;width:224px;padding:14px 16px;background:linear-gradient(142deg,#14283aF5,#091624F2 78%);border:1px solid #d1ebf344;border-radius:14px;box-shadow:0 9px 30px #09111b59, inset 0 1px #ffffff10;color:#f1f5f4;font:600 12px system-ui,sans-serif;backdrop-filter:blur(10px);pointer-events:none}
#driveHUD[hidden]{display:none!important}#dashName{font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:#aec1c9;font-weight:800;white-space:nowrap}#dashDistance{color:#8598a2;font-size:10px;margin-top:2px;font-variant-numeric:tabular-nums}#dashSpeed{grid-row:1/3;grid-column:2;display:flex;gap:5px;align-items:baseline;font-variant-numeric:tabular-nums}#dashNumber{font-size:46px;line-height:1;letter-spacing:-2px;font-weight:900;font-style:italic}#dashUnit{font-size:11px;color:#acc0c9;font-weight:800}#dashStrip{grid-column:1/3;display:flex;align-items:center;gap:9px;margin-top:4px}#dashGear{width:32px;text-align:center;padding:4px 0;background:#ffe36a;color:#152332;font-size:12px;font-weight:950;border-radius:6px;font-variant-numeric:tabular-nums}#dashRev{flex:1;height:5px;border-radius:8px;background:#fff2;overflow:hidden}#dashRev>i{display:block;width:0;height:100%;border-radius:8px;background:linear-gradient(90deg,#64d3bd,#ffe36a 72%,#fa6161)}#dashScale{color:#849ba5;font-size:9px;font-variant-numeric:tabular-nums}#dashHint{grid-column:1/3;color:#94aab4;font-size:9px;letter-spacing:.4px}
@media(max-width:600px){#driveHUD{right:10px;bottom:95px;width:169px;padding:9px 11px;gap:4px 7px}#dashNumber{font-size:35px}#dashHint{font-size:8px}}`;
 document.head.append(style);
 dashboard=document.createElement('section');dashboard.id='driveHUD';dashboard.hidden=true;dashboard.setAttribute('aria-label','Compteur et tableau de bord');
 dashboard.innerHTML='<div><div id="dashName">Coupé</div><div id="dashDistance">ODO · 0,0 km</div></div><div id="dashSpeed"><b id="dashNumber">0</b><span id="dashUnit">km/h</span></div><div id="dashStrip"><b id="dashGear">P</b><div id="dashRev"><i></i></div><span id="dashScale">0</span></div><small id="dashHint">Léman · Tableau de bord</small>';
 document.body.append(dashboard)
}
function updateDash(c,speed){
 drivingSetup();if(!dashboard)return;
 dashboard.hidden=!c;if(!c)return;
 const spec=carSpecs(c),mps=Math.abs(speed),kph=Math.round(mps*3.6),mileage=(vehicleMiles[c.index]||0)/1000;
 const gear=speed<-.42?'R':mps<.5?'N':spec.gears===1?'D':String(Math.max(1,Math.min(spec.gears,Math.floor(mps/(spec.max/spec.gears))+1)));
 document.getElementById('dashName').textContent=spec.kind;
 document.getElementById('dashNumber').textContent=String(kph);
 document.getElementById('dashDistance').textContent='ODO · '+mileage.toFixed(1).replace('.',',')+' km';
 document.getElementById('dashGear').textContent=gear;
 document.getElementById('dashScale').textContent=Math.round(spec.max*3.6)+' MAX';
 const rpm=spec.gears===1?Math.max(0.08,Math.min(1,mps/spec.max)):.12+.82*(mps/spec.max);
 dashboard.querySelector('#dashRev i').style.width=Math.round(Math.min(1,rpm)*100)+'%';
}
drivingSetup();
