# Portraits des dix corps, montrés dans le créateur avant et sans la 3D : tiles/personnages/<nom>.webp
#   python -X utf8 tools/portraits.py        à relancer si un modèle ou la pose debout change
import base64,io,subprocess,sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
S=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(S/'checks'));from launch import launch
CODE="""import {build} from 'esbuild';import {readFileSync} from 'node:fs';
const zones=JSON.parse(readFileSync('tiles/personnages/index.json')),corps={};for(const n in zones)corps[n]='data:model/gltf-binary;base64,'+readFileSync('tiles/personnages/'+n+'.glb').toString('base64');
const r=await build({stdin:{resolveDir:process.cwd(),contents:`import * as T from 'three';import {creerCorps} from './src/enligne/corps.mjs';const actifs=${JSON.stringify({zones,corps})};
const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});gl.setSize(600,1200);const s=new T.Scene(),c=new T.PerspectiveCamera(20,.5,.1,20);s.add(new T.HemisphereLight('#fff6ea','#5b6b78',2.3));const l=new T.DirectionalLight('#fff1dc',2.6);l.position.set(-2.2,3.6,-3.4);s.add(l);c.position.set(0,.96,-5.6);c.lookAt(0,.9,0);
window.portrait=async n=>{const p=await creerCorps({corps:n},actifs);p.g.rotation.y=.35;s.add(p.g);gl.render(s,c);const u=gl.domElement.toDataURL();p.liberer();return u};window.noms=Object.keys(actifs.corps)`},bundle:true,write:false,format:'esm',target:'es2022'});
process.stdout.write(r.outputFiles[0].text)"""
js=subprocess.run(['node','--input-type=module','-e',CODE],cwd=S,capture_output=True,check=True).stdout.decode()
with sync_playwright() as pw:
    b=launch(pw);p=b.new_page();p.set_content('<!doctype html><meta charset=utf-8>');p.add_script_tag(content=js,type='module');p.wait_for_function('window.noms')
    for n in p.evaluate('noms'):
        i=Image.open(io.BytesIO(base64.b64decode(p.evaluate('n=>portrait(n)',n).split(',')[1])));x0,y0,x1,y1=i.getbbox();c=(x0+x1)//2;d=max(x1-x0,1)//2+8
        i.crop((c-d,y0-8,c+d,y1+8)).resize((int(2*d*.62),int((y1-y0+16)*.62)),Image.LANCZOS).save(S/f'tiles/personnages/{n}.webp',quality=86,method=6);print(n,(S/f'tiles/personnages/{n}.webp').stat().st_size)
    b.close()
