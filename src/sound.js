// Synthesized driving and walking effects. No external audio files.
let audio,motor,volume,noise,muted=false,stepIndex=-1;
function audioStart(){
 if(!window.AudioContext||muted)return;
 if(audio){if(audio.state==='suspended')audio.resume();return}
 audio=new AudioContext();
 motor=audio.createOscillator();motor.type='sawtooth';
 let low=audio.createBiquadFilter();low.type='lowpass';low.frequency.value=245;
 volume=audio.createGain();volume.gain.value=0;
 motor.connect(low).connect(volume).connect(audio.destination);motor.start();
 noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.12),audio.sampleRate);
 let data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**3
}
function sounds(){
 if(!audio)return;
 let now=audio.currentTime,active=!muted&&!mode&&!document.hidden&&document.hasFocus();
 let velocity=abs(speed);
 volume.gain.setTargetAtTime(car&&active?.034+velocity*.0012:0,now,.048);
 motor.frequency.setTargetAtTime(38+velocity*2.1+(velocity%10)*3.4+sin(elapsed*18),now,.065);
 let index=Math.floor(legTime/pi);
 if(active&&!car&&pace>.15&&index!==stepIndex){
  let src=audio.createBufferSource(),lp=audio.createBiquadFilter(),v=audio.createGain();
  const grass=meadowAt(X,Z),walk=X<-400&&Z<-528&&moulinSurface(X,Z)!==null;
  const wood=walk&&moulinRoadCut(X,Z),covered=roofAbove(X,Z,playerLevel)<100;
  src.buffer=noise;lp.frequency.value=(grass?1830:wood?390:walk?885:620)+Math.random()*98;
  lp.Q.value=wood?2.2:.66;v.gain.value=(grass?.052:wood?.23:.15)+.075*pace;
  src.playbackRate.value=(grass?.65:wood?.79:1.05)+Math.random()*.105;
  if(covered||wood){
   const echo=audio.createDelay(),tail=audio.createGain();echo.delayTime.value=wood?.024:.082;tail.gain.value=wood?.31:.19;
   v.connect(echo).connect(tail).connect(audio.destination)
  }
  src.connect(lp).connect(v).connect(audio.destination);src.start()
 }
 stepIndex=index
}
function toggleSound(){
 muted=!muted;if(!muted)audioStart();
 $('sound').textContent='Sons du jeu '+(muted?'désactivés':'activés')+' · U';
 if(!mode)tell(muted?'Son coupé':'Son activé')
}
$('sound').onclick=toggleSound;
addEventListener('pointerdown',audioStart);
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='u'&&!e.repeat)toggleSound();else audioStart()});
addEventListener('blur',()=>{if(audio)volume.gain.setTargetAtTime(0,audio.currentTime,.02)});
