"""Geometry/source audit for the single mapped central arcade."""
import json, math, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
edges=json.loads((root/'data/public-edges.json').read_text(encoding='utf8'))
features={k:v for group in edges.values() for k,v in group.items()}
feature=features['w1055049202']['coordinates'] if isinstance(features['w1055049202'],dict) else features['w1055049202'][1]
expected=[[-140.12,-328.15],[-137.41,-330.45],[-136.04,-334.7],[-137.85,-337.48],[-155.6,-363.55],[-182.24,-393.14],[-185.34,-396.21]]
assert len(feature)==len(expected) and max(math.dist(a,b) for a,b in zip(feature,expected))<.02
city=json.loads((root/'tiles/city.json').read_text(encoding='utf8'))
flat=city['houses'][1516][1];poly=list(zip(flat[::2],flat[1::2]))
def segdist(p,a,b):
    dx, dz=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz+1e-9)))
    return math.dist(p,(a[0]+t*dx,a[1]+t*dz))
assert max(min(segdist(p,a,b) for a,b in zip(poly,poly[1:]+poly[:1])) for p in expected)<2.5
src=(root/'src/arcades.js').read_text(encoding='utf8')
assert "'Arcade piétonne du centre'" in src and 'groundY(x,z)' in src and '8.45' in src
assert 'buildCentralArcade();' in src
assert 'function arcadeFootprint(x,z,margin=0)' in src and 'function arcadeRoofAbove(x,z)' in src
print(f'Arcade audit OK: {len(expected)} surveyed points, {sum(math.dist(a,b) for a,b in zip(expected,expected[1:])):.1f} m, adjacent to house 1516')
