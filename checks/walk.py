"""Offline audit of the pedestrian source lines used by walking.js."""
import json,math
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

root=Path(__file__).resolve().parents[1]
city=json.loads((root/'tiles/city.json').read_text(encoding='utf8'))
roads=json.loads((root/'tiles/roads.json').read_text(encoding='utf8'))
shops=json.loads((root/'tiles/shops.json').read_text(encoding='utf8'))
paths=[]
for kind,_,flat in city['ways']:
    if kind=='path' and len(flat)>=4:
        pts=np.asarray(flat,dtype=float).reshape(-1,2)
        paths.extend((a,b) for a,b in zip(pts,pts[1:]) if .65<np.linalg.norm(b-a)<145)
paths.extend((np.asarray(p[:2],float),np.asarray(p[2:],float)) for p in roads['walk'] if .65<math.dist(p[:2],p[2:])<145)
for line in shops.get('axes',[]):
    pts=np.asarray(line,dtype=float)
    paths.extend((a,b) for a,b in zip(pts,pts[1:]) if .65<np.linalg.norm(b-a)<145)
assert len(paths)>2000,'Expected OSM footways and sidewalk lines'
segments=np.asarray(paths,dtype=float)
assert np.isfinite(segments).all()
lengths=np.linalg.norm(segments[:,1]-segments[:,0],axis=1)
assert (lengths>.6).all() and (lengths<146).all()

def distance(point,segment):
    a,b=segment;v=b-a;t=np.clip(np.dot(point-a,v)/(np.dot(v,v)+1e-9),0,1)
    return float(np.linalg.norm(point-(a+t*v)))

checks={'Port':(36,43),'Gare':(-180,-438),'Charpentiers':(105,-462),
        'Patinoire':(-678,-603),'Beausobre':(320,-1063),'Hôpital':(250,-1739)}
coverage={name:min(distance(np.array(xz,float),s) for s in paths) for name,xz in checks.items()}
for name,d in coverage.items():assert d<34.1,(name,d)

# Count exact/joinable endpoints without ever bridging the street carriageway.
endpoints=np.concatenate((segments[:,0],segments[:,1]));tree=cKDTree(endpoints)
parent=list(range(len(endpoints)))
def find(i):
    while parent[i]!=i:
        parent[i]=parent[parent[i]];i=parent[i]
    return i
for a,b in tree.query_pairs(1.72):
    ra,rb=find(a),find(b)
    if ra!=rb:parent[ra]=rb
roots={find(i) for i in range(len(endpoints))}
assert len(roots)<len(endpoints)-100,'Sidewalk/footway endpoints should form junctions'
print(f'{len(paths)} walk segments, {len(roots)} snapped endpoint groups, POI distance ≤ {max(coverage.values()):.1f} m')

# Match the runtime carriageway mask: center lines of vehicle ways plus half
# the mapped width and a 0.27 m margin. Grid indexing keeps this audit fast.
traffic={'minor','primary','secondary','tertiary','service','busway','motorway','track'}
roads_mask=[];bins={};cell=24.
for kind,width,flat in city['ways']:
    if kind not in traffic: continue
    pts=np.asarray(flat,dtype=float).reshape(-1,2)
    half=max(1.05,min(7.8,width*.5+.27))
    for a,b in zip(pts,pts[1:]):
        rid=len(roads_mask);roads_mask.append((a,b,half))
        for gx in range(math.floor((min(a[0],b[0])-half)/cell),math.floor((max(a[0],b[0])+half)/cell)+1):
            for gz in range(math.floor((min(a[1],b[1])-half)/cell),math.floor((max(a[1],b[1])+half)/cell)+1):
                bins.setdefault((gx,gz),[]).append(rid)
def in_road(p):
    for rid in bins.get((math.floor(p[0]/cell),math.floor(p[1]/cell)),()):
        a,b,half=roads_mask[rid];v=b-a;t=np.clip(np.dot(p-a,v)/(np.dot(v,v)+1e-9),0,1)
        if np.linalg.norm(p-(a+t*v)) < half: return True
    return False
accepted=0
for a,b in segments:
    n=max(2,math.ceil(np.linalg.norm(b-a)/.33))
    if not any(in_road(a+(b-a)*(j/n)) for j in range(n+1)): accepted+=1
rejected=len(segments)-accepted
assert accepted>1000 and rejected>0,'Expected both safe paths and road-overlap filtering'
print(f'Carriageway audit: {accepted} clear segments, {rejected} overlapping segments filtered (of {len(segments)})')
