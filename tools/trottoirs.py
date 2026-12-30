"""Maillage des trottoirs d'après les tracés publics OSM et la chaussée jouable."""
import json, math
from pathlib import Path
from collections import Counter
import shapely as sh
from shapely.geometry import LineString, Polygon, box, Point
import numpy as np

studio=Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((studio/name).read_text(encoding='utf8'))
city=read('tiles/city.json')
# Largeurs et trottoirs lus sur la photo 2026 (usine/rues.py).
rues={int(k):v for k,v in read('tiles/rues.json').items()} if (studio/'tiles/rues.json').exists() else {}
for n,r in rues.items():city['ways'][n][1]=r[0]
features={k:v for group in read('data/public-edges.json').values() for k,v in group.items()}
bounds=box(-2027,-2119,1639,1179)
def parts(shape):
    if shape.is_empty:return
    if shape.geom_type=="Polygon":yield shape
    elif hasattr(shape,'geoms'):
        for g in shape.geoms:yield from parts(g)
def poly(points):
    return Polygon(list(zip(points[::2],points[1::2]))).buffer(0)
def merge(arr):
    return sh.union_all(arr,grid_size=.015)
def line(points):
    return LineString(points)
roads=[];widths=[];masks=[];service=[]
for k,w,p,*_ in city['ways']:
    if k not in ('primary','minor','secondary','tertiary','busway','service','motorway'):continue
    way=line(list(zip(p[::2],p[1::2])))
    if not way.intersects(bounds):continue
    if k!='service':
        roads.append(way);widths.append(w)
    else: service.append(way)
    masks.append(way.buffer(w*.5+.04,quad_segs=3))
index=sh.STRtree(roads)
# Keep detailed arcade, underpass, forecourt, wood footbridge and special station geometry intact.
skip=[box(-266,-532,-149,-434),box(-1305,371,-1261,436),box(-1256,455,-1210,490),
      box(-1827,732,-1770,798),box(-300,-519,-211,-445),
      line([(-184,-405),(-145,-360),(-119,-327)]).buffer(14),
      line([(-15,-406),(48,-365)]).buffer(9),
      line([(-208,-383),(-222,-366)]).buffer(4)]
# A few wider mouths verified from street level. Distances are estimates, in metres.
extra={1:5.7,2:7.55,7:9.2,8:6.54,10:5.52,148:7.2,13:9.8,14:11.6,15:6.1,16:7.1,46:12,107:7.9,151:8.1,152:7.9,159:9.7,170:8.89,178:10.8,179:7.4,183:14.03}
zebra=read('tiles/verges.json')['zebra']
for i,w in extra.items():
    x,z,a,_=zebra[i]
    if i==148:x,z=361.88,-733.82
    u,v=math.cos(a),math.sin(a)
    masks.append(line([(x-u*2.15,z-v*2.15),(x+u*2.15,z+v*2.15)]).buffer(w*.5,cap_style=2))
# Match paintedApproaches, including the curved flare on both ends.
for i,w,d,shift in [(182,9.64,2.095,1.13),(184,16.6,2.07,0),(185,11.55,2.07,0),(186,11.64,2.07,0)]:
    x,z,a,_=zebra[i]
    u,v=math.cos(a),math.sin(a)
    x-=shift*v
    z+=shift*u
    s=w/2+.04
    r=min(s,widths[index.nearest(Point(x,z))]/2)
    reach=15 if i==184 else 7.5
    # Sample the cubic used by the ground material to avoid kerbs through paint.
    edge=[]
    for j in range(13):
        t=j/12
        q=1-t
        edge.append((q**3*d+3*q*q*t*4.5+3*q*t*t*reach*.587+t**3*reach,
                     (q*q*q+3*q*q*t)*s+(3*q*t*t+t**3)*r))
    side=[(-t,b) for t,b in reversed(edge)]+edge
    masks.append(Polygon([(x+t*u-b*v,z+t*v+b*u) for t,b in side+[(t,-b) for t,b in reversed(side)]]))
black=merge(skip)
# Le moteur retire déjà ces emprises au chargement. L'ancien volume 1902
# laissait une lacune au milieu du chemin Warnery malgré son retrait visuel.
disparues={i for i,_ in read('tiles/mesures.json')['maisons']['disparues']}
buildings=merge([poly(h[1]) for i,h in enumerate(city['houses']) if i not in disparues and len(h[1])>=6])
road=merge(masks)
explicit=[];derived=[];stones=[];inputs=[]
types=Counter()
for key,(tags,points) in features.items():
    if len(points)<2 or tags.get('tunnel')=='yes' or tags.get('bridge')=='yes' or tags.get('indoor')=='yes':continue
    hw=tags.get('highway')
    walk=hw=='footway' and tags.get('footway')=='sidewalk'
    side=tags.get('sidewalk')
    if not walk and (side not in ('left','right','both') or hw not in ('residential','primary','secondary','tertiary','unclassified','living_street')):continue
    axis=line(points)
    if axis.length<.65 or not axis.intersects(bounds):continue
    if walk:
        g=axis.buffer(.97,quad_segs=3)
        explicit.append(g)
        if tags.get('surface')=='paving_stones':stones.append(g)
        types['tracé']+=1
    else:
        match=index.nearest(axis.interpolate(.5,normalized=True))
        if roads[match].distance(axis.interpolate(.5,normalized=True))>1.6:continue
        half=widths[match]/2
        for sign in ([-1,1] if side=='both' else [1 if side=='right' else -1]):
            # z grows south, so the positive Shapely offset is to the traveller's right.
            strip=axis.buffer(sign*(half+1.95),single_sided=True,quad_segs=4)
            strip=strip.difference(axis.buffer(max(.4,half-.29),quad_segs=3,cap_style=2))
            derived.append(strip)
        types[side]+=1
    inputs.append(key)
# Only the sidewalk sides seen in Street View are extended next to these four junctions.
for k,signs in [(128681548,[-1,1]),(110956141,[-1]),(110004586,[1]),(24302817,[-1,1]),(110018332,[-1])]:
    points=features['w'+str(k)][1]
    if k==128681548:points=points[-4:]
    if k==110018332:points=points[9:15]
    if k==110004586:points=points[-5:]
    if k==24302817:points=[q for q in points if math.dist(q,(786,-1315))<37]
    if len(points)<2:continue
    axis=line(points);half=widths[index.nearest(axis.interpolate(.5,normalized=True))]*.5
    for sign in signs:
        derived.append(axis.buffer(sign*(half+1.72),single_sided=True).difference(axis.buffer(half-.15,cap_style=2)))
# Only short stretches visible beside the crossings in the 2014–2024 views.
# Use the carriageway outline so the kerb follows the flared mouth.
for i,start,end,signs,breadth in [
 (0,-12,10,[-1,1],1.86),(1,-11,17,[1],1.32),(2,-7,18,[-1,1],1.48),
 (3,-15,5,[-1],1.63),(3,-8,5,[1],1.63),(7,-2,28,[1],1.55),
 (8,-9,6,[1],1.61),(8,-3,3,[-1],1.39),(9,-10,2,[1],1.26),
 (9,-5,12,[-1],1.39),(10,-9,9,[-1,1],1.36),
 (175,-12,6,[1],1.58),(187,-11,5,[-1],1.48)]:
    x,z,a,_=zebra[i]
    axis=line([(x+math.cos(a)*t,z+math.sin(a)*t) for t in (start,end)])
    for sign in signs:
        patch=axis.buffer(6.2*sign,single_sided=True).intersection(road.buffer(breadth,quad_segs=4))
        derived.append(patch)
        if i==8 and sign==-1:stones.append(patch)
# Avenue Henry-Warnery, du parking à la traversée du parc.
# Seul le côté nord possède un trottoir continu. Au sud, l'herbe rejoint la route.
x,z,a=-625.14,-515.85,.4633
axis=line([(x+t*math.cos(a),z+t*math.sin(a)) for t in (-16,15)])
derived.append(axis.buffer(-5.66,single_sided=True).intersection(road.buffer(1.52,quad_segs=4)))
# Limites lues dans SWISSIMAGE 2026. Chaque coupe est donnée en mètres
# (avancement, rive gauche, rive droite) dans le repère du passage.
# Une seule enveloppe pour le matériau, le bord de chaussée et la marche.
aprons=[]
def raccord(x,z,a,sections,left,right,replace=False):
    global road
    u,v=math.cos(a),math.sin(a)
    def at(t,s):return (x+t*u-s*v,z+t*v+s*u)
    g=[at(t,s) for t,s,_ in sections]
    d=[at(t,s) for t,_,s in sections]
    asphalt=Polygon(g+d[::-1])
    aprons.append([round(c,3) for pt in g+d[::-1] for c in pt])
    for side,path,breadth in ((-1,g,left),(1,d,right)):
        if not breadth:continue
        strip=line(path).buffer(side*breadth,single_sided=True,quad_segs=5)
        if replace:road=road.difference(strip)
        derived.append(strip)
    road=road.union(asphalt)
raccord(-4.46,-1097.5,-.1753,[(-7.7,-4.83,5.4),(-6,-4.54,5.21),(-4,-3.91,5.1),(-2,-3.56,4.21),(0,-3.48,3.94),(2.2,-3.51,4.04),(4,-3.87,4.55),(6,-4.36,6)],3.32,1.49,True)
raccord(12.08,-1108.79,-1.0837,[(-3.8,-5.12,4.46),(-2,-4.96,4.00),(0,-4.74,3.78),(2.25,-4.47,3.62),(5,-3.94,3.68),(7,-3.61,3.84)],2.18,1.53)
raccord(-375.31,-786.17,-1.0759,[(-7.55,-7.42,6.2),(-5.7,-8.2,7.3),(-3.5,-6.12,6.24),(-2,-5.43,5.52),(0,-4.97,4.95),(1.1,-4.33,4.28),(2.45,-3.48,3.44),(5,-3.21,3.57)],1.61,1.85)
raccord(-406.12,-796.5,.6314,[(-14,-4.07,3.9),(-10,-3.67,3.49),(-2,-3.46,3.44),(2,-3.48,3.45),(4.35,-3.61,3.6)],2.35,2.24,True)
raccord(82.8,-1007.6,.84,[(-5,-3.68,3.8),(-2.2,-4.43,4.38),(2.18,-4.36,4.42),(4.3,-4.24,4.72)],1.82,0)
raccord(122.61,-965.17,.8618,[(-5,-2.82,4.28),(-2.22,-3.07,4.21),(2.3,-3.1,4.04)],1.8,1.63)
raccord(132.96,-1238.4,.5023,[(-8,-3.46,2.98),(-2.5,-3.51,3.06),(1.95,-3.4,3.36),(4,-3.16,4.08)],1.84,1.82,True)
# La Tour : prolongement des deux quais, repli du quai de l'abri.
raccord(-365.63,-797.5,-.738,[(-6,-3.34,3.34),(1,-3.39,3.31),(4,-3.4,3.29),(12.9,-3.45,3.24)],1.56,2.1)
# Profils en mètres dans le repère de chaque passage, relevés sur SWISSIMAGE.
# Les demi-traversées du giratoire n’ont un trottoir que sur la rive extérieure.
raccord(-340.63,-755.65,.4585,[(-8,-2.18,2.58),(-4,-2.14,2.07),(0,-2.12,2),(2,-2.12,2),(4.4,-2.28,2.28),(6.85,-2.77,2.62)],2.06,0,True)
raccord(-344.25,-750.13,.6357,[(-8,-2.14,2.11),(-4,-1.98,2),(0,-1.92,2),(2,-1.98,2.27),(5,-2.24,3.86)],0,1.79,True)
raccord(-327.56,-720.99,1.4862,[(-5.6,-5.87,5.84),(-3,-4.94,5.14),(-1.7,-4.68,4.99),(1.96,-4.68,4.61),(4,-4.54,4.48),(9,-4.52,4.31)],1.67,1.82,True)
raccord(-305.5,-741.67,-.0109,[(-2.12,-5.78,5.63),(0,-5.53,5.39),(2.18,-5.19,5.12),(5.5,-4.58,5.03),(9,-3.5,5.04)],1.49,1.81,True)
# Cart. Fin de trottoir avant le débouché, mur de soutènement en retrait.
raccord(-199.93,-706.72,.4034,[(-10,-3.04,2.98),(-4,-2.92,2.93),(1.9,-2.96,2.93),(3.7,-3.51,3.13),(4.87,-4.36,3.22)],1.52,1.67,True)
# Sortie de parking, chapelle et rue Louis-de-Savoie.
raccord(18.98,-417.56,.6306,[(-4.22,-2.54,2.55),(.44,-2.53,2.64),(2.3,-2.48,2.96)],1.34,1.73)
raccord(-8.95,-331.94,-1.2109,[(-9,-5.07,4.99),(-2,-5.05,4.96),(2.25,-5.04,4.93),(8,-5.02,4.91)],1.84,2.09,True)
raccord(242.81,-343.27,-1.4135,[(-5.4,-3.99,5.11),(-3.45,-3.95,4.39),(-2,-3.87,4.27),(1.42,-3.85,4.23),(5.34,-3.79,4.19),(8.8,-3.85,4.23)],2.15,1.51,True)
# Tolochenaz : l'accès industriel bordé d'herbe n'a qu'un accotement étroit côté clôture.
raccord(-1493.76,743.56,1.0797,[(-5.9,-5.25,4.89),(-3.9,-3.91,3.85),(-1.95,-3.36,3.19),(1.8,-3.05,3.06),(8.6,-3.03,3.03)],0,1.62,True)
raccord(-1192.56,509.97,-.4665,[(-8.4,-5.14,4.36),(-4,-4.91,4.11),(1,-4.87,4.02),(2,-4.84,4.56)],0,1.91)
raccord(-1184.67,512.28,1.0783,[(-1,-3.56,3.6),(1.29,-3.53,3.59),(2.91,-3.76,3.97)],1.79,1.77)
# Grand carrefour de la Petite Caroline. Ne pas étirer les bordures sur les
# deux débouchés adjacents. Les t et s se réfèrent au point de mesure brut.
raccord(-1047.18,692.4,-1.1322,[(-2.1,-6.85,7.81),(0,-7.34,7.63),(1.55,-8.76,7.94),(2.67,-9.01,8.38)],1.51,1.48,True)
raccord(-1053.3,676.74,.2306,[(-2.24,-6.09,7),(-.88,-6.5,7.4),(.1,-6.71,8.34),(1.57,-7.04,9)],1.78,0,True)
# Molliau, sortie sur la voie basse et traversée en face du mur du cimetière.
raccord(-984.19,703,.3296,[(-5.67,-2.58,2.2),(-1.47,-2.61,2.39),(1.41,-2.78,3.87)],1.39,1.16,True)
raccord(-950.28,694.79,-.9974,[(-5.72,-5.01,4.86),(-2.1,-4.78,4.8),(1.99,-4.81,4.81),(2.56,-4.87,4.83)],1.42,0,True)
# Prélionne : côté talus une attente de quelques mètres, pas une promenade.
raccord(-1313.15,-287.39,-.641,[(-10.6,-2.96,2.94),(-2,-2.91,2.84),(1.53,-2.96,2.86),(4.5,-3.23,3.03)],1.51,0,True)
raccord(-1313.15,-287.39,-.641,[(-1.44,-2.91,2.84),(1.58,-2.96,2.86)],0,1.41,True)
# Plantées : quai nord en biais et rive sud plus rectiligne.
raccord(-1502.58,-157.27,-.583,[(-11.92,-2.48,5.96),(-5.96,-2.46,5.93),(-2.3,-2.72,5.9),(0,-3.6,5.88),(1.62,-4.25,5.86),(5.22,-5.5,5.87),(8,-6.28,5.88)],1.96,1.72,True)
# Cart. Côté mur, seul le bord éclairé est lisible dans l'orthophoto.
raccord(23.85,-738.52,-.5845,[(-7,-1.79,5.64),(-2.44,-1.8,5.5),(2.3,-1.84,5.32),(6,-1.78,5.32)],1.83,0,True)
# Banc-Vert, les bords s'ouvrent avant la rue transversale.
raccord(-185.19,-710.36,-1.1634,[(-2.37,-5.41,5.35),(-.57,-5.09,5.0),(2.13,-5.07,4.86),(4,-5.84,5.19)],1.57,1.53,True)
# Secteur de la terrasse. On réserve un passage public devant les tables.
def pave_local(x,z,a,points):
    u,v=math.cos(a),math.sin(a)
    return Polygon([(x+t*u-s*v,z+t*v+s*u) for t,s in points])
terrasse=pave_local(242.81,-343.27,-1.4135,[(-3.3,-4.1),(-2.8,-7.11),(.2,-11.62),(8.1,-10.8),(10.5,-6.5),(8.6,-3.89)])
derived.append(terrasse)
# Pâquis, terre-plein au droit du STOP et liaison entre les deux traversées.
for pts in [
 [(-1.73,-2.52),(1.81,-2.52),(1.1,-4.59),(-1.7,-4.45)],
 [(-1.81,2.5),(2.44,2.5),(2.41,5.06),(-1.62,5.18)],
 [(2.41,2.5),(10.02,2.91),(10.04,3.73),(2.41,5.06)],
 [(-6.2,8.31),(2.1,8.32),(6,8.5),(5.85,10.19),(-6.22,10.22)]]:
    zone=pave_local(104.89,-493.11,-.4887,pts)
    derived.append(zone)
    road=road.difference(zone)
# Deux accès de Paderewski. L'attente entre les deux traversées est
# une seule capsule, et non deux rectangles traversant les voies.
def paderewski(t,s):
    return (-1148.415+t*math.cos(.882)-s*math.sin(.882),
            338.73+t*math.sin(.882)+s*math.cos(.882))
for a,b in [(-19.52,-5.41),(6.62,20.42)]:
    zone=Polygon([paderewski(t,s) for t,s in [(-1.72,a),(2.1,a),(2.1,b),(-1.72,b)]])
    road=road.union(zone)
    aprons.append([round(v,3) for xy in list(zone.exterior.coords)[:-1] for v in xy])
for zone in [line([paderewski(-.08,-3.5),paderewski(-.09,4.82)]).buffer(1.68,quad_segs=8),
             pave_local(-1148.415,338.73,.882,[(-1.47,-25),(.14,-25),(.24,-22.17),(.69,-21.25),(1.82,-20.58),(1.83,-19.72),(-1.47,-19.72)]),
             pave_local(-1148.415,338.73,.882,[(-1.82,20.56),(.75,20.56),(-.21,21.62),(-.53,22.85),(-.56,25.39),(-1.88,25.39)])]:
    derived.append(zone)
    road=road.difference(zone)
# Les débouchés à proximité d'une autre voie ne doivent pas la recouvrir.
road=road.buffer(0)
# Côtés où l'usine a vu un trottoir que la carte ne connaît pas.
connus=merge(explicit+derived).buffer(1.1)
cases=[line([c[:2],c[2:]]) for c in read('tiles/cases.json')] if (studio/'tiles/cases.json').exists() else []
for n,(w,g,d,_) in rues.items():
    k,_,p,*_r=city['ways'][n];axis=line(list(zip(p[::2],p[1::2])))
    if not axis.intersects(bounds):continue
    for sign,large in ((-1,g),(1,d)):
        if not large:continue
        strip=axis.buffer(sign*(w/2+large),single_sided=True,quad_segs=4).difference(axis.buffer(w/2-.12,quad_segs=3,cap_style=2)).difference(connus)
        # une ligne de place en travers du trottoir supposé : ce sont des cases, pas un trottoir
        a0=np.array(axis.interpolate(.45,normalized=True).coords[0])-np.array(axis.interpolate(.4,normalized=True).coords[0]);a0/=max(np.hypot(*a0),.01)
        croisent=[c for c in cases if strip.intersects(c) and abs(np.dot(np.subtract(c.coords[1],c.coords[0])/c.length,a0))<.92]
        if len(croisent)>=3:strip=strip.difference(merge([c.buffer(2.4) for c in croisent]))
        for q in parts(strip):
            if q.area>7*large*.8 and not q.buffer(-.42).is_empty:derived.append(q);types['vu sur photo']+=1
# Bordures mesurées dans le nuage laser 2025 (usine/voirie_surfaces.py) : elles remplacent largeurs et retouches.
def maille(s,c=2.4):
    # Une surface large suit le relief : découpe en carreaux là où elle dépasse 2,3 m.
    coeur=s.buffer(-1.15)
    if coeur.is_empty:return fines([s])
    x0,z0,x1,z1=coeur.bounds;K=[b for i in range(int(x0//c),int(x1//c)+1) for j in range(int(z0//c),int(z1//c)+1) if (b:=box(i*c,j*c,i*c+c,j*c+c)).intersects(coeur)]
    return fines([q for g in [*(s.intersection(b) for b in K),s.difference(merge(K))] for q in parts(g) if q.geom_type=='Polygon' and q.area>.01])
def fines(L,c=.8):
    # À l'arrivée d'un passage piéton, le palier colle au terrain au centimètre.
    r=[]
    for s in L:
        if not s.intersects(arrivees):r.append(s);continue
        x0,z0,x1,z1=s.intersection(arrivees).bounds;K=[b for i in range(int(x0//c),int(x1//c)+1) for j in range(int(z0//c),int(z1//c)+1) if (b:=box(i*c,j*c,i*c+c,j*c+c)).intersects(arrivees)]
        r+=[q for g in [*(s.intersection(b) for b in K),s.difference(merge(K))] for q in parts(g) if q.geom_type=='Polygon' and q.area>.004]
    return r
raccords=read('data/raccords-rive.json')
if (studio/'tiles/voirie.json').exists():
    voirie=read('tiles/voirie.json');arrivees=merge([Point(p).buffer(1.1,quad_segs=2) for p in voirie.get('arrivees',[])]);rings=lambda s:Polygon(np.reshape(s[0],(-1,2)),[np.reshape(t,(-1,2)) for t in s[1:]]).buffer(0)
    road=merge([rings(s) for s in voirie['routes']]).buffer(.05).buffer(-.05);mesures_t=merge([rings(s) for s in voirie['trottoirs']])
    autres=merge([line(list(zip(p[::2],p[1::2]))).buffer(w*.5+.04,quad_segs=3) for k,w,p,*_ in city['ways'] if k in ('service','motorway') and len(p)>=4])
    libre=merge(explicit).difference(merge([mesures_t.buffer(1.4),autres])).difference(road.buffer(.3))
    derived=[mesures_t,terrasse.difference(road)];explicit=[q for q in parts(libre) if q.area>8 and not q.buffer(-.55).is_empty];aprons=[]
    # Les arbres et les ombres masquent des bordures. Les petits rectangles
    # générés au bout des bandes ne sont pas toujours de vrais trottoirs.
    # Recaler uniquement les emprises confrontées à une vue ou à la photo 2026.
    # t suit la voie et s va de gauche à droite, avant recentrage des barres.
    def reprise(x,z,a,sol,rives=()):
        global road,arrivees
        zone=pave_local(x,z,a,sol)
        trot=[pave_local(x,z,a,q) for q in rives]
        if trot:
            derived.extend(trot)
            road=road.difference(merge(trot))
        road=road.union(zone)
        aprons.append([round(v,3) for xy in list(zone.exterior.coords)[:-1] for v in xy])
        arrivees=arrivees.union(zone.buffer(1.65,quad_segs=2))
    def rectangle(t0,t1,s0,s1):
        return [(t0,s0),(t1,s0),(t1,s1),(t0,s1)]
    # Deux trottoirs le long de la rue du Centre, le premier rejoint l'escalier.
    reprise(-1606.58,16.16,-.6647,rectangle(-1.85,1.85,-1.95,4.83),[
        [(-14,-3.14),(-7,-2.58),(-1.6,-1.95),(2,-1.95),(4,-2.23),(6,-3.07),(8.6,-4.54),(9,-6.17),(5,-4.94),(-3,-3.94),(-14,-4.65)],
        [(-15,4.34),(-7,4.45),(-2,4.79),(1,4.83),(4,5.08),(4,6.55),(-15,5.82)]])
    # Chemin des Plantées. Le palier ouest s'arrête au départ des marches.
    reprise(-1588.5,-45.62,1.557,rectangle(-1.68,1.68,-2.92,3.23),[
        [(-13,-3.55),(-5,-3.21),(2,-2.92),(5,-2.7),(5,-3.82),(-13,-4.94)],
        [(-13,3.28),(2.7,3.23),(2.7,5.77),(-2,5.58),(-5,4.75),(-13,4.61)]])
    reprise(-1543.66,-127.32,-.6258,rectangle(-1.7,1.7,-2.07,3.4),[
        [(-1.65,-1.98),(1.65,-2.15),(1.65,-6.72),(-1.65,-6.72)]])
    # Le terre-plein est entre les deux traversées du Stade. L'approche
    # depuis le parking reste de plain-pied sur la zone hachurée.
    reprise(-1591.28,-97.57,.8245,[(-2.7,-3.58),(.5,-3.58),(1.8,-3.16),(2.35,-2.1),(2.5,3.7),(1.66,3.7),(-1.6,2.57),(-2.7,2.47)],[
        [(1.56,-3.55),(1.68,-11.52),(3.28,-11.55),(4.24,-10.61),(4.24,-4.55),(3.59,-3.68),(2.6,-3.28)],
        [(-2,2.48),(1.55,3.31),(3.6,4.17),(4.15,5.67),(-2,4.03)]])
    reprise(-1579.14,-106.81,.8115,rectangle(-4.88,1.64,-3.77,3.75))
    # Rue de Lausanne et Rosemont : éviter que la rive avale les bandes.
    reprise(249.09,-526.79,-1.5488,[(-15,-2.36),(-9,-3.85),(-4,-4.22),(3,-4.21),(9,-3.8),(14,-2.35),
        (14,4.65),(8,5.92),(3,6.05),(-6,6.04),(-11,5.77),(-15,3.6)],[
        [(-9,-3.83),(-4,-4.19),(4,-4.12),(9,-3.79),(9,-5.4),(-9,-5.81)],
        rectangle(-10,9,5.86,7.35)])
    reprise(-185.19,-710.36,-1.1634,rectangle(-2.29,2.29,-4.95,4.95))
    reprise(-1045.9,99.46,-1.4164,rectangle(-1.51,1.51,-4.55,2.42),[
        [(-7,-4.72),(-2.5,-4.65),(1,-4.55),(5,-4.23),(8,-4.3),(8,-5.65),(3,-5.55),(-7,-5.95)]])
    # La Gottaz : le trottoir détecté au laser barrait la bretelle.
    reprise(-1021.51,129.29,-.3491,[(-6,-1.92),(1.6,-1.94),(2.98,1.94),(-6,1.94)],[
        rectangle(-6,1.58,-3.4,-1.91),rectangle(-3.55,2.91,1.92,3.42)])
    # Accès route de Lully 5, cheminement très clair séparé par des potelets.
    def pt194(t,s):
        return (-1185.08+t*math.cos(.5707)-s*math.sin(.5707),144.64+t*math.sin(.5707)+s*math.cos(.5707))
    def pt200(t,s):
        return (-1156.39+t*math.cos(.8035)-s*math.sin(.8035),164.70+t*math.sin(.8035)+s*math.cos(.8035))
    allee=line([pt194(-9,-3.18),pt194(0,-3.12),pt194(14,-3.12),pt194(25,-2.91),pt200(-3.8,-4.18),pt200(-2,-3.75),pt200(0,-3.72)]).buffer(.73,quad_segs=4)
    derived.append(allee)
    road=road.difference(allee)
    reprise(-1185.08,144.64,.5707,rectangle(-1.84,1.84,-2.41,2.41))
    reprise(-1156.39,164.7,.8035,rectangle(-1.69,1.69,-2.93,2.93))
    # Les bandes de ces débouchés restent en pleine chaussée.
    for x,z,a,d,s in [(200.27,-494.14,.2552,2.1,3.4),(238.93,-550.45,.4982,2.11,3.37),
                      (151.84,-512.58,.9825,2.45,2.31),(144.2,-514.28,-1.0579,2.14,5.59),
                      (230.15,-689.68,-1.1014,2.14,3.86)]:
        reprise(x,z,a,rectangle(-d,d,-s,s))
    # Sortie de La Gottaz. Le débouché s'évase devant le triangle d'attente.
    # La rive gauche s'incurve jusqu'au feu. La ligne d'arrêt est à t=-5.5.
    reprise(-834.6,73.75,-1.5344,
        [(-14,-6.3),(-10,-4.15),(-7,-3.19),(-4,-2.65),(-1,-2.45),(2.61,-2.76),
         (3.95,-3.51),(2.3,3.9),(.65,3.43),(-3.25,3.44),(-6,3.03),(-10,2.2),(-14,.41)],[
        [(-14,-6.3),(-10,-4.15),(-7,-3.19),(-4,-2.65),(-1,-2.45),(2.61,-2.76),
         (3.95,-3.51),(6.42,-14),(4.52,-14),(2,-5.98),(-1.34,-4.16),(-7,-4.77),(-14,-8.13)],
        [(-10,2.2),(-6,3.03),(-3.25,3.44),(.65,3.43),(2.3,3.9),(.03,13.2),(-10,2.48)]])
    # Accès 18, dernier trait raccourci près de la courbe de la rive.
    reprise(-846.01,-87.92,.8641,[(-10,-6.85),(-3.2,-6.99),(8,-6.92),(8,4.89),(4,4.86),(1.78,5.55),(.32,6.82),(-1.77,9.4),(-3.08,12.4),(-9,12.4)],[
        [(-10,-6.85),(-3.2,-6.99),(8,-6.92),(8,-9.02),(-10,-8.97)],
        [(-3.08,12.4),(-1.77,9.4),(.32,6.82),(1.78,5.55),(4,4.86),(8,4.89),
         (8,6.37),(4,6.41),(2.54,6.89),(.62,8.25),(-1.54,12.4)]])
    # Refuges séparés du trottoir. Les deux nez sont modélisés dans refuges.js.
    reprise(-1173.95,-401.73,-.6028,[
        (-11,-4.04),(-2.3,-3.93),(2.25,-3.93),(11,-4.05),
        (11,3.24),(5.6,3.93),(2.2,4.09),(-2.2,4.12),(-11,3.90)],[
        [(-11,-5.34),(-1.67,-5.34),(-1.49,-3.88),(1.5,-3.88),(1.75,-5.34),(12,-5.34),(12,-6.5),(-11,-6.5)],
        [(-11,3.9),(-.1,4.18),(5.6,3.93),(11,3.24),(11,4.46),(5.6,5.25),(-.1,5.52),(-11,5.17)]])
    reprise(167.86,-597.72,.826,[
        (-11,-4.05),(-3,-4.11),(2.44,-4.12),(4.9,-4.65),(4.9,4.61),(2.45,4.21),(-3.14,4.01),(-11,3.61)],[
        [(-11,-4.05),(-3,-4.11),(2.44,-4.12),(4.9,-4.65),(4.9,-6.18),(2.3,-5.55),(-11,-5.45)],
        [(-11,3.61),(-3.14,4.01),(2.45,4.21),(4.9,4.61),(4.9,6.45),(-11,5.26)]])
    # Devant les commerces, le zébra traverse deux textures de pierre.
    reprise(.93,-217.42,-.6958,rectangle(-1.69,1.69,-2.93,2.93))
    # Gare. La seconde traversée est oblique par rapport à sa ligne de guidage.
    # L'exclusion de la gare mord sur le palier. Rouvrir uniquement son emprise.
    black=black.difference(pave_local(-195.41,-431,.7161,rectangle(-2.25,2.14,-6.53,-3.42)))
    reprise(-195.41,-431,.7161,[(-9.72,-3.56),(-2.18,-3.44),(2.18,-3.44),
        (2.18,3.44),(-2.18,3.44),(-6.5,3.09),(-9.72,3.12)],[
        rectangle(-2.25,2.14,-6.53,-3.42),[(-10,3.13),(-6.5,3.09),(-2.18,3.44),(2.18,3.44),(2.18,9.97),(-10,9.8)]])
    reprise(-184.3,-428.69,-.832,[(-1.34,-5.37),(2.82,-5.37),(1.82,5.37),(-2.61,5.37)])
    # Les deux entrées de Paderewski partagent un palier en capsule.
    attente=line([paderewski(-.08,-3.5),paderewski(-.09,4.82)]).buffer(1.68,quad_segs=8)
    derived.append(attente)
    road=road.difference(attente)
    reprise(-1158.98,347.22,.8885,[(-1.67,-6.94),(1.69,-6.94),(1.69,5.35),(.09,6.91),(-1.67,6.91)])
    reprise(-1137.85,330.24,.878,rectangle(-1.67,1.67,-5.76,8.21))
    # Les ombres, hachures et lignes cyclables divisent certaines chaussées
    # en plusieurs polygones laser. Restituer les bords relevés sur SWISSIMAGE
    # dans le même repère que les rangs bruts, sans boucher les refuges.
    reprise(419.98,-1173.62,-1.262,[
        (-3.42,-8.82),(-2.06,-10.79),(1.28,-10.79),(2.65,-9.56),
        (5.33,8.84),(-2.43,8.84),(-8.4,9.21),(-8.4,-8.71)],[
        [(-9,-8.85),(-3.42,-8.82),(-2.06,-10.79),(1.28,-10.79),
         (3.9,-13.2),(-.48,-13.45),(-3.8,-11.12),(-9,-11.19)],
        [(-3,8.84),(2.21,8.84),(4,10.42),(-3,10.42)]])
    reprise(518.03,-910.23,-.865,rectangle(-1.78,1.78,-6.59,6.57),[
        rectangle(-5.9,5.86,-8.84,-6.58),rectangle(-1.8,1.78,6.56,8.4)])
    # À Lonay les bandes obliques se prolongent jusqu’à la bande cyclable.
    reprise(883.29,-1169.97,1.2555,[(-11,-1.64),(-3.15,-2.02),(-1.62,-2.96),(3.14,-2.96),(9,-3.28),
        (9,5.83),(-.24,6.93),(-5.23,6.93),(-11,7.22)],[
        [(-5.98,-2.12),(-1.33,-2.96),(3.01,-2.96),(7.59,-2.99),
         (7.59,-5.55),(-.64,-5.28),(-1.26,-3.35),(-5.98,-2.74)]])
    # Séparateur entre le 172 et le 257 conservé. Ne pas fusionner les deux voies.
    reprise(1115.93,-1608.49,-.6775,[(-2.66,-1.31),(-1.72,-1.97),
        (2.24,-1.97),(2.22,1.97),(-2.66,1.97)],[
        [(-2.79,-1.29),(-1.72,-1.97),(2.24,-1.97),(4.26,-2.1),(4.26,-4.12),(-2.51,-3.89)]])
    reprise(742.83,-1067.75,-.5023,rectangle(-1.72,1.72,-6.64,6.63))
    # Centre. Débouchés évasés, une barre raccourcie sur la pointe du 105.
    reprise(-8.3,-297.74,.5927,[(-5.32,-2.93),(4.94,-2.91),(4.94,3.82),
        (2.45,5.28),(-.82,5.56),(-2.32,6.5),(-3.65,9.51)],[
        [(-5.32,-2.93),(4.94,-2.91),(4.94,-3.97),(-5.32,-4.12)],
        [(-2.32,6.5),(-.82,5.56),(2.45,5.28),(2.84,7.18),(-2.73,8.14)]])
    reprise(-134.92,-104.42,1.2689,[(-4.06,-2.32),(-1.71,-2.84),(.19,-3.38),
        (2.16,-3.5),(1.39,3.52),(-.63,3.39),(-2.04,2.52),(-4.06,2.18)])
    reprise(-677.23,-177.14,.8313,[(-9,-1.93),(-5.15,-3.67),(-2.17,-5.98),(-.42,-6.78),(1.97,-7.37),
        (1.44,7.83),(-.27,7.73),(-2.26,6.51),(-5.83,4.47),(-9,4.1)])
    # Nord et ouest. Le passage sous les arbres du 157 est distinct du 91.
    reprise(-597.4,-928.94,-.51,[(-3.9,-1.8),(-1.63,-3.28),(-.04,-4.41),
        (1.81,-4.52),(1.81,5.47),(-3.3,5.47)],[
        [(-3.9,-1.8),(-1.63,-3.28),(-.04,-4.41),(1.81,-4.52),
         (1.87,-6.46),(.34,-6.47),(-1.91,-4.61),(-3.99,-3.68)]])
    reprise(79.09,-996.85,-.6215,rectangle(-1.58,1.62,-1.98,1.98))
    reprise(95.62,-1259.59,.4938,[(-2.38,-3.97),(-.13,-3.97),(2.24,-2.94),
        (2.28,3.93),(-2.24,3.93)])
    reprise(-1228.32,-541.93,-.4369,[(-6.38,-4.23),(-2.18,-3.94),(2.43,-3.94),(9.38,-3.93),
        (9.38,1.36),(5.67,1.64),(3.83,2.05),(1.74,2.45),
        (.39,3.82),(-1.17,4.95),(-2.31,5.16),(-3.87,8.04),(-6.38,8.07)],[
        [(-2.31,5.16),(-1.17,4.95),(.39,3.82),(1.74,2.45),(4.16,1.63),
         (4.49,3.01),(1.87,4.13),(-.55,6.17),(-2.11,8.17),(-3.52,7.36)]])
    reprise(-946.65,-529.79,-.4774,[
        (-10,-4.13),(-1.77,-4.21),(10,-4.14),(10,6.14),(2.83,6.11),
        (1.71,4.34),(-.94,4.32),(-2.61,3.01),(-5.74,2.18),(-10,2.09)],[
        [(-10,2.09),(-5.74,2.18),(-2.61,3.01),(-.94,4.32),(1.71,4.34),
         (2.83,6.11),(3.59,7.67),(1.93,8.05),(.88,6.53),(-2.84,4.6),(-10,3.69)]])
    # La terrasse est au bord du passage de la Couronne, avec le cheminement
    # devant la façade côté nord et les places en épi au-delà des tables.
    couronne=pave_local(-33.39,-233.88,.5937,[(2.96,-4.82),(16.79,-5.15),(16.6,-.35),(4.4,-.08)])
    reprise(-33.39,-233.88,.5937,
        [(3.32,.55),(5.8,-.12),(16.8,-.27),(24,-.6),(35.7,-1.4),
         (35.7,4.56),(22.6,4.42),(9.27,5.14),(4,5.4)],
        [[(2.83,-6.82),(18.12,-7.1),(18.08,-5.14),(16.79,-5.15),
          (16.6,-.35),(4.4,-.08),(2.96,-1.82)]])
    # Plantées, 22. Reculer le bord du quai jusqu’à la première bande,
    # sans modifier les deux nez de l’îlot ni couper la plateforme du bus.
    reprise(-1502.58,-157.27,-.583,rectangle(-1.74,1.75,-3.59,-1.47),[
        [(-1.74,-3.59),(1.75,-3.59),(1.75,-5.42),(-1.74,-5.42)]])
    # Groupes lus sur l'orthophoto, y compris les deux moitiés des passages
    # obliques. La chaussée et la découpe des trottoirs suivent le même tracé.
    for r in raccords:
        contour=r['sol']
        if isinstance(contour[0],(float,int)):contour=rectangle(*contour)
        zone=Polygon(contour)
        assert zone.is_valid and zone.area>1,r['id']
        if 'bandes' in r:
            # Englober les coins des bandes, même les amorces de moins d'un mètre.
            marques=[box(lo-.04,s-.29,hi+.04,s+.29) for s,lo,hi in r['bandes']]
            assert len(marques)==r['nombre'] and all(m.intersects(zone) for m in marques),r['id']
            zone=zone.union(merge(marques))
            assert zone.geom_type=='Polygon',r['id']
        reprise(r['x'],r['z'],r['a'],list(zone.exterior.coords)[:-1],r.get('trottoirs',()))
    # Entre Monod et l'A1, le masque laser prolongeait le trottoir
    # derrière l'écran antibruit, jusque sur la bande d'arrêt d'urgence.
    black=black.union(Polygon([(-415,-400.62),(-389,-427.1),(-385,-423),(-411,-396.6)]))
raw=merge(explicit+derived).intersection(bounds)
safe=raw.difference(road).difference(buildings).difference(black)
# Opening filters out millimetre slivers at tangent contacts and driveway corners.
safe=safe.buffer(-.24,quad_segs=2).buffer(.24,quad_segs=2).difference(road).simplify(.04)
pavers=merge(stones)
serviceArea=merge([s.buffer(2.82,quad_segs=2) for s in service])
sh.prepare(road);sh.prepare(pavers);sh.prepare(serviceArea)
# Quantized positions, a curb marker for edges close to a street, dropped threshold at driveways.
mesh=[];m2=0;boundary=road.boundary
margin=boundary.buffer(.32,quad_segs=2);sh.prepare(margin)
for shape in parts(safe):
    if shape.area<1.4 or shape.length>shape.area*4:continue
    shape=sh.segmentize(shape,1.65)
    if not shape.is_valid:continue
    coords=[];indices={};tri=[];edge=[]
    def vid(pt):
        key=round(pt[0]*100),round(pt[1]*100)
        if key not in indices:
            indices[key]=len(coords)//3
            coords.extend([*key,int(sh.contains_xy(serviceArea,*pt))])
        return indices[key]
    for ring in [shape.exterior,*shape.interiors]:
        p=list(ring.coords)
        for a,b in zip(p,p[1:]):
            i,j=vid(a),vid(b)
            if i!=j:edge.extend((i,j,int(sh.contains_xy(margin,(a[0]+b[0])/2,(a[1]+b[1])/2))))
    for tr in (t for q in (maille(shape) if 'maille' in globals() else [shape]) for t in sh.constrained_delaunay_triangles(q).geoms):
        ids=[vid(p) for p in list(tr.exterior.coords)[:3]]
        if len(set(ids))==3:tri.extend(ids)
    if not tri:continue
    mid=shape.representative_point()
    # Séparer la rive pavée de la terrasse du trottoir bitumé voisin sans
    # créer de bordures le long des arêtes intérieures du maillage.
    if ('couronne' in globals() and shape.intersects(couronne)) or shape.intersects(box(229,-355,252,-334)) or shape.intersects(box(-52.12,-267.36,-42.36,-259.57)) or ('allee' in globals() and shape.intersects(allee)):
        surf=[[],[],[],[],[]]
        for j in range(0,len(tri),3):
            ids=tri[j:j+3]
            x,z=[sum(coords[3*i+d] for i in ids)/300 for d in (0,1)]
            t,s=.15665*(x-242.81)-.98765*(z+343.27),.98765*(x-242.81)+.15665*(z+343.27)
            surf[4 if 'allee' in globals() and sh.contains_xy(allee,x,z) else 3 if (-51.66<x<-42.48 and -267.28<z<-259.69 and z<(-259.7-.12*(x+47))) or (s<-6.15 and sh.contains_xy(terrasse,x,z)) or ('couronne' in globals() and sh.contains_xy(couronne,x,z)) else int((-5.7<t<10.2 and -10<s<-3.6) or sh.contains_xy(pavers,x,z))].extend(ids)
        for kind,ids in enumerate(surf):
            if not ids:continue
            links=edge if not any(surf[:kind]) else []
            used=sorted(set(ids+links[::3]+links[1::3]))
            ix={i:k for k,i in enumerate(used)}
            mesh.append([kind,[v for i in used for v in coords[i*3:i*3+3]],[ix[i] for i in ids],[ix[v] if k%3!=2 else v for k,v in enumerate(links)]])
    else:mesh.append([int(sh.contains_xy(pavers,mid.x,mid.y)),coords,tri,edge])
    m2+=shape.area
out=studio/'tiles/trottoirs.json'
out.write_text(json.dumps({'mesh':mesh,'aprons':aprons,'raccords':[{k:v for k,v in r.items() if k not in ('sol','trottoirs')} for r in raccords],'ways':inputs,'area':round(m2)},separators=(',',':')),encoding='utf8')
print(types,len(mesh),'surfaces',round(m2),'m²',sum(len(t[2]) for t in mesh)//3,'triangles',out.stat().st_size,'octets')
