"""Contrôles hors ligne des accès publics et des points inscrits dans le moteur."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from launch import launch
import json,sys
folder=Path(__file__).resolve().parent
with sync_playwright() as pw:
    b=launch(pw)
    page=b.new_page(offline=True,viewport={'width':900,'height':560})
    errors=[]
    page.on('pageerror',lambda e:(errors.append(str(e)),print(str(e),flush=True)))
    page.goto((folder/'test.html').as_uri())
    # Sur le moteur logiciel, attendre le premier chargement avec le même
    # délai que la version autonome et faire remonter les erreurs du jeu.
    page.wait_for_function("!!window.testAPI || document.querySelector('#load')?.textContent.startsWith('Chargement impossible')", timeout=180000)
    assert page.evaluate("!!window.testAPI"), (page.locator('#load').text_content(),errors)
    result=page.evaluate("testAPI.trottoirs()")
    (folder/'trottoirs.json').write_text(json.dumps(result,indent=1),encoding='utf8')
    print("Tronçons",len(result["all"]),"Hauteur de marche maximale",max(q[3] for q in result["tests"]), "Obstacles",[q for q in result["tests"] if q[1]],"Surface",result["area"],flush=True)
    assert len(result['all'])>=200      # relevé 2026 : passages disparus retirés, manquants ajoutés
    assert not errors
    assert result['area']>30000 and result['ways']>300 and all(result['signals'])
    if 'strict' in sys.argv:
        assert not result['grassOnCrossings'],result['grassOnCrossings']
        assert result['ailes']==2
        assert not result['bordsRoute'],result['bordsRoute']
        assert not result['pavementOnPaint'],result['pavementOnPaint']
        # Un profil sous ombre remplace l'ancien point OSM sans le doubler.
        for ident,nombre in [(1,6),(8,5),(20,4),(23,6),(31,6),(33,6),(42,4),(61,5),(63,3),(95,10),(98,5),(100,4),(128,7),(133,4),(134,4),(164,8),(16,7),(26,6),(28,15),(30,7),(45,5),(62,6),(64,6),(70,9),(72,7),(85,6),(88,9)]:
            assert [q[3] for q in result['all'] if q[0]==ident]==[nombre],ident
        # Recoupement avec les triangles porteurs. Les bandes ne doivent
        # disparaître ni dans un trottoir ni dans le talus.
        profils=json.loads((folder.parent/'data/raccords-rive.json').read_text(encoding='utf8'))
        rives=dict(result['rives'])
        assert len(profils)==len(rives)==len(result['rives'])
        assert result['all'][rives[261]][3]==16
        for ident,nombre in [(25,10),(47,7),(51,7),(52,4),(53,4),(73,5),(92,6),(102,7),(103,7),(104,5),(192,4),(207,14),(208,5),(210,5),(211,6),(212,9),(262,6)]:
            assert result['all'][rives[ident]][3]==nombre,ident
        for ident,nombre in [(106,5),(109,5),(111,4),(116,4),(129,8),(136,5),(137,5),(138,5),(142,9),
                             (144,14),(145,5),(150,6),(161,6),(162,7),(188,6),(219,4),(220,4),(236,7),(245,6),(254,7)]:
            assert result['all'][rives[ident]][3]==nombre,(ident,result['all'][rives[ident]])
        # Échantillons de surface à 50 cm, au centre des axes dégagés.
        for ident,ref in [(109,386.51),(136,385.52),(137,385.77),(138,386.25),(142,379.70)]:
            x,z=result['all'][rives[ident]][1:3]
            h=372+page.evaluate('p=>testAPI.sol(...p)[0]',[x,z])
            print('Altitude',ident,round(h,3),ref,flush=True)
            assert abs(h-ref)<.14,(ident,h,ref)
        assert result['all'][rives[262]][0]==-1
        assert len({rives[i] for i in (208,262,210,211)})==4
        assert not any(q[0]==158 for q in result['all']),"double comptage de Marcelin"
        centres=set()
        for q in profils:
            segment=result['all'][rives[q['id']]]
            assert segment[3]==q['nombre'],(q['id'],segment)
            centres.add(tuple(segment[1:3]))
        for raw,x,z,t,s,h in result['pavementOnPaint']:
            assert (x,z) not in centres,('recouvrement en rive',raw,x,z,t,s,h)
            if raw in (32,37,77,105,117,157,159,163,168,172,178,183,18,24,50,59,60,79,81,89,94,110,118) or any(((x-a)**2+(z-b)**2)<3 for a,b in [(419.98,-1173.62),(-834.6,73.75),(-1158.96,347.21),(-1138.80,331.03),(-1021.51,129.29),(-1045.9,99.46),(-1606.58,16.16)]):
                raise AssertionError(('trottoir sur peinture',raw,x,z,t,s,h))
        assert result['link']
        tour=page.evaluate("testAPI.anneauWarnery()")
        print('Tours du giratoire',tour,flush=True)
        assert not tour['obstacles'] and len(tour['circuits'])==2
        assert all(angle>=6.283 and deviation<.08 and saut<.03 for _,angle,deviation,saut in tour['circuits'])
        # Points de visite ajoutés sur la carte. Tous doivent être accessibles
        # à pied, dont les deux rives de Warnery et le carrefour de Vufflens.
        for i,rue in enumerate(['Warnery','Monod','Grand-Rue','Vufflens','Moulin'],83):
            état=page.evaluate('''i=>{document.querySelector('[data-view="'+i+'"]').click();return testAPI.pos()}''',i)
            assert not état[5] and état[3] is None and rue in état[8],(i,état)
            if i in (83,84,86):
                assert page.evaluate("p=>testAPI.sol(...p)[1]",état[:2]) is not None,état
        assert abs(result['cimePontNeuf']-5.87)<.055
        routes=page.evaluate("testAPI.routes()")
        assert len(routes)==11 and all(r[1]>0 and r[2]==0 and r[4]<.5 for r in routes),[r for r in routes if r[2] or r[4]>=.5]
        spots=page.evaluate("testAPI.gareDetail().spots")
        assert not any(s[-1] for s in spots),[s for s in spots if s[-1]]
        assert result['est']==dict(islands=5,lights=5,clear=True,cycle=True,stops=True),result['est']
        assert page.evaluate("testAPI.streetAudit().badWalks")==0
        assert not errors
        assert all(n==0 and h<.26 for _,n,_,h,_ in result['tests'])
        # Traversées avec les commandes et les collisions du personnage à vitesse de marche.
        import math
        segments=[]
        for n in [78,79,94,140,146,174,182,187,213,218,126,156,230,91,157,163,139,154,155,135,222,133,134,130,127,223,228,229,112,115,67,191,199,197,198,196,96,120,124,195,201,4,5,11,12,21,22,34,39,68,81,227,50,59,60,189,190,193,194,200,205,206,65,110,101,66,90,89,87,18,24,118,209,204,48,55,27,203,202,244,168,178,172,257,183,77,105,117,159,32,37]+[i for i in rives if i not in (156,182)]:
            if n in rives:
                _,x,z,_,width,a=result['all'][rives[n]]
            elif n>=188:
                px,pz={244:(419.03,-1173.92),257:(1120.33,-1603.48),209:(-834.11,73.77),204:(-1060.69,43.64),203:(-1052.52,.63),202:(-1045.65,-.09),189:(-1579.14,-106.81),190:(-1606.58,16.16),193:(-1262.09,125.84),194:(-1185.08,144.64),200:(-1156.39,164.7),205:(-1045.9,99.46),206:(-1021.51,129.29),
                       195:(-1158.98,347.22),201:(-1137.85,330.24),227:(23.85,-738.52),191:(-1493.76,743.56),196:(-1165.24,504.48),197:(-1192.56,509.97),198:(-1184.67,512.28),199:(-1175.25,671.6),
                       223:(-199.93,-706.72),228:(18.98,-417.56),229:(-8.95,-331.94),213:(-757.47,-611.43),218:(-625.14,-515.85),222:(-406.12,-796.5),230:(70.04,-1162.84)}[n]
                _,x,z,_,width,a=next(q for q in result['all'] if math.hypot(q[1]-px,q[2]-pz)<(1.7 if n in (190,205,201,227) else .6))
            else:
                _,x,z,_,width,a=next(q for q in result['all'] if q[0]==n)
            for sign in [-1,1]:
                dx,dz=-math.sin(a)*sign,math.cos(a)*sign
                d=width/2+.25
                start=[x-d*dx,z-d*dz,math.atan2(dx,-dz)]
                segments.append((n,sign,[*start,math.ceil(2*d/.0225)+11],x+d*dx,z+d*dz))
        # Marcher d'un trottoir à l'autre sur l'ensemble de la traversée,
        # au-delà du contrôle de chaque demi-chaussée pris isolément.
        def seuil(n,sens,t=0):
            _,x,z,_,w,a=result['all'][rives[n]]
            d=sens*(w/2+.32)
            return (x+t*math.cos(a)-d*math.sin(a),z+t*math.sin(a)+d*math.cos(a))
        def terrasse(t,d):
            return (-317.92+t*math.cos(-.371)-d*math.sin(-.371),-533.72+t*math.sin(-.371)+d*math.cos(-.371))
        # Contrôle de la continuité de chaque trottoir du giratoire. Une
        # déviation vers la voie doit échouer même si la marche reste libre.
        cheminements=[[[-423,-450.99],[-420.3,-449],[-418,-446.87],[-416,-444.69],[-415.24,-443.19],[-414.94,-441.13],[-414.68,-436.32],[-413.92,-432.23],[-414.05,-429],[-414.64,-426.4],[-416.05,-422.6],[-418.56,-416.6]],[[-411,-407],[-407,-411.25],[-403,-415.15],[-399,-419.45],[-395,-423.8],[-391,-427.6]]]
        liaisons=[] 
        for cote,chemin in zip(('talus','écran A1'),cheminements):
            points=[]
            for n,((x,z),(u,v)) in enumerate(zip(chemin,chemin[1:])):
                m=math.ceil(math.hypot(u-x,v-z)/.27)
                points.extend([(x+(u-x)*j/m,z+(v-z)*j/m) for j in range(m+1)])
                liaisons.append((f'Warnery {cote} {n}',(x,z),(u,v)))
            appuis=page.evaluate('pts=>testAPI.controleChemin(pts)',points)
            erreurs=[r for r in appuis if r[2] is None or r[2]<0 or r[2]>.28 or r[3]]
            assert not erreurs,(cote,erreurs)
        liaisons+=[
            ('Warnery 109–138',seuil(109,1),seuil(138,-1)),
            ('Monod 137–136',seuil(137,-1),seuil(136,1)),
            ('Marcelin 219–220',seuil(219,-1),seuil(220,1)),
            ('Saint-Louis 111–116',seuil(111,-1),seuil(116,1)),
            ('Moulin, accès à la terrasse',terrasse(.68,5.2),terrasse(.68,1.36)),
            ('Moulin, allée de la terrasse',terrasse(.68,3.47),terrasse(4.85,3.47)),
            ('Riond-Bosson 210–211',seuil(210,-1),seuil(211,1)),
            ('Longeraie 73–103',seuil(73,1,-1),seuil(103,1,-.25)),
            ('Bonjean 104–102',seuil(104,-1),seuil(102,-1)),
            ('Gottaz 208–262',seuil(208,1),seuil(262,-1)),
            ('Guisan parking 128',seuil(128,-1,-1.5),seuil(128,1,1.65)),
            ('Place Dufour 98–71',seuil(98,1,-1),seuil(71,-1)),
            ('Riond-Bosson 45–17',seuil(45,-1,-2),seuil(17,1,1.47)),
            ('Zizelettes 19',seuil(19,-1,3.65),seuil(19,1,-3.52)),
            ('Angle de la Gare 85',seuil(85,-1,1.18),seuil(85,1,-3.25)),
            ('Dufour 70',seuil(70,-1,.46),seuil(70,1,-1.86)),
            ('Guisan 72',seuil(72,-1,-1.29),seuil(72,1,.35)),
            ('Gracieuse 173–259',seuil(173,-1),seuil(259,1)),
            ('Gracieuse 177–256',seuil(177,-1),seuil(256,1)),
            ('Gracieuse 176–260',seuil(176,-1),seuil(260,1)),
            ('Diagonale 214–49',seuil(214,-1,-.08),seuil(49,1,4.65)),
            ('Diagonale 76–226',seuil(76,-1,-.89),seuil(226,1,.44))]
        # Trajet libre entre les deux terrasses et à l'avant du quai couvert.
        def quai(t,s):
            a=-.738
            return -365.63+t*math.cos(a)-s*math.sin(a),-797.5+t*math.sin(a)+s*math.cos(a)
        def rive(x,z,a,t0,t1,s):
            def pt(t):return (x+t*math.cos(a)-s*math.sin(a),z+t*math.sin(a)+s*math.cos(a))
            return (pt(t0),pt(t1))
        for name,p,q in liaisons+[('Couronne devant vitrine',*rive(-33.39,-233.88,.5937,3.75,16.13,-5.68)),
                         ('Couronne côté chaussée',*rive(-33.39,-233.88,.5937,5.5,16.13,.06)),
                         ('Marché ouest',(181.42,-348.02),(195.56,-367.41)),
                         ('Marché est',(184.49,-345.78),(198.63,-365.17)),
                         ('Grand-Rue 19–23',(206.1,-379.2),(199.3,-368.7)),('terrasse Savoie',*rive(242.81,-343.27,-1.4135,-1.68,8.3,-5.49)),
                         ('Cart nord',*rive(-199.93,-706.72,.4034,-8,1.8,-3.82)),
                         ('Cart sud',*rive(-199.93,-706.72,.4034,-8,2.91,3.97)),
                         ('Noyers',*rive(-1493.76,743.56,1.0797,-1.85,7.85,3.91)),
                         ('refuge Pâquis',(103.37,-495.99),(109.22,-485.51)),
                         ('refuge La Tour',(-339.51,-757.91),(-345.66,-748.22)),('Grand-Rue',(220,-403),(209,-387)),('abri La Tour',quai(.8,3.95),quai(9.8,3.95))]:
            for sign,(a,target) in enumerate(((p,q),(q,p))):
                dx,dz=target[0]-a[0],target[1]-a[1]
                segments.append((name,sign,[*a,math.atan2(dx,-dz),math.ceil(math.hypot(dx,dz)/.0225)+11],*target))
        # Une seule évaluation pour éviter une image WebGL entre chaque tronçon.
        ends=page.evaluate("list=>list.map(args=>testAPI.walk(...args))",[s[2] for s in segments])
        for (n,sign,start,x,z),end in zip(segments,ends,strict=True):
            assert end[5]<.26,(n,sign,end)
            error=math.hypot(end[0]-x,end[1]-z)
            print('Marche',n,sign,'écart',round(error,3),flush=True)
            assert error<.15,(n,start,end)
        # La diagonale à travers le mobilier doit être déviée, contrairement
        # aux deux cheminements du marché à 1,90 m de l'axe de la Grand-Rue.
        end=page.evaluate("testAPI.walk(181.2,-348.2,.56444983365,1058)")
        assert math.hypot(end[0]-193.8,end[1]+368.1)>.25,end
        for n in (67,96,120,124):
            i=next(i for i,q in enumerate(result['all']) if q[0]==n)
            assert result['all'][i][3]==0 and result['origins'][i].startswith("Zone 30 sans zébra")
        for n,count in [(32,9),(37,9),(77,8),(105,7),(117,13),(157,4),(159,10),(163,8),(168,11),(172,4),(178,10),(183,14),(18,14),(24,6),(27,11),(48,6),(55,4),(79,7),(89,6),(94,11),(118,6),(50,5),(59,7),(60,6),(110,10),(4,14),(5,12),(22,9),(126,7),(135,10),(154,6),(156,8)]:
            assert next(p[3] for p in result['all'] if p[0]==n)==count
        for p,t in zip(result['all'],result['tests'],strict=True):
            if p[0] in (126,135,156) or math.hypot(p[1]+406.12,p[2]+796.5)<.45:
                assert all(.02<h<.12 for h in t[-1]),(p,t)
            if p[0] in (127,130,67,4,12,22,34,81,50,59,60,110,18,24,27,48,55,79,89,94,118) or math.hypot(p[1]+199.93,p[2]+706.72)<.4:
                assert all(.01<h<.16 for h in t[-1]),(p,t)
        for i,centre,count in [(244,(419.03,-1173.92),18),(257,(1120.33,-1603.48),4),(209,(-834.11,73.77),6),(202,(-1045.65,-.09),4),(203,(-1052.52,.63),3),(204,(-1060.69,43.64),5),(189,(-1579.14,-106.81),7),(190,(-1606.58,16.16),7),(205,(-1045.9,99.46),7),(227,(23.85,-738.52),6),(195,(-1158.98,347.22),12),(201,(-1137.85,330.24),12)]:
            spans=[p for p in result['all'] if math.hypot(p[1]-centre[0],p[2]-centre[1])<1.7]
            assert len(spans)==1 and spans[0][3]==count,(i,spans)
        # Zones précédemment barrées par quatre mâts et une barrière de parking.
        # Pour le 77, sonder toutes les barres depuis les deux extrémités.
        for ident,samples in [(178,[[1.5,-2.24]]),(37,[[-2.95,1.94]]),(105,[[-.98,-3.04]]),(176,[[-1.23,-.25]]),
                              (77,[[t,s] for s in [-3.44,-2.4,-1.5,0,2,3.44] for t in [-.6,0,.6]])]:
            probes=page.evaluate("([id,pts])=>testAPI.obstacleRive(id,pts)",[ident,samples])
            for q in probes:
                assert not q[8] and not q[10],(ident,q)
        runs=page.evaluate('testAPI.essaisRives()')
        print('Voiture sur marquage',runs,flush=True)
        assert len(runs)==108 and all(d>3.8 and jump<.06 for n,sign,d,jump in runs),runs
        assert result['marcelin'] and result['laTour']==1
        assert not errors
    b.close()
