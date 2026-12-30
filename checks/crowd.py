"""Static guardrails for child-friendly pedestrian/vehicle proximity handling."""
from pathlib import Path
import runpy

root=Path(__file__).resolve().parents[1]
engine=(root/'src/engine.js').read_text(encoding='utf8')
walking=(root/'src/walking.js').read_text(encoding='utf8')
meet=(root/'src/rencontres.js').read_text(encoding='utf8')

# Preserve the existing route/GPS checks as part of the crowd regression test.
runpy.run_path(str(root/'checks/walk.py'))
import subprocess
# Run the actual game collision function against isolated, repeatable scenes.
fn=engine[engine.index('function humanPathBlocked'):engine.index('function blocked(')]
js='''const {abs,hypot,max}=Math,level=(x,z,y)=>y
const person={g:{visible:true,position:{x:1,z:0,y:0}}}
let peds=[person],window={morgesGuideBodies:[]}
function check(ok,msg){if(!ok)throw Error(msg)}
''' + fn + '''
for(let radius of [.76,1.65,1.75]){
 check(humanPathBlocked(-3,0,4,0,0,radius),'personne traversée')
 check(!humanPathBlocked(-3,0,4,0,5,radius),'personne sur un autre niveau')
 check(!humanPathBlocked(.6,0,.41,0,0,radius),'impossible de reculer')
 check(humanPathBlocked(.6,0,.88,0,0,radius),'approche autorisée')
}
peds=[];window.morgesGuideBodies=[person]
check(humanPathBlocked(-3,0,4,0,0,1.65),'guide traversé')
person.g.visible=false
check(!humanPathBlocked(-3,0,4,0,0,1.65),'guide invisible')
'''
subprocess.run(['node'],input=js,encoding='utf8',check=True)
assert 'window.morgesGuideBodies=guideBodies' in meet
assert 'humanPathBlocked(c.x,c.z,x,z,carY,1.75)' in engine
assert 'function walkHeight' in walking and 'walkGraph.clearLine' in walking
print('Crowd audit OK: swept collision, separation, reversing, guides, underpasses, GPS')
