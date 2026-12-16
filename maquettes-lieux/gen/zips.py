import re,json,base64,io,os,shutil,zipfile
from PIL import Image
PK='/home/claude/mqwork/pack/'
OUT='/tmp/zips/'
def assets(uni):
    s=open(PK+f'a-{uni}.js').read();A={}
    for m in re.finditer(r'"([^"]+\.webp)":\s*"data:image/webp;base64,([^"]+)"',s): A[m.group(1)]=m.group(2)
    return A
def img(b64): return Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGBA')
# planche -> (dossier, libellés {indice: (nom, type)})
D='debout';F='à plat'
def rng(a,b,nom,t): return {i:(nom,t) for i in range(a,b+1)}
SETS={
'prairie':[
 ('decors-b1','front-de-prairie',{**rng(4,6,'front stade 1 (touffes)',F),**rng(7,9,'front stade 2 (plaques)',F),**rng(10,12,'front stade 3 (îlots presque pleins)',F)}),
 ('decors-b2','mares',{0:('mare moyenne',F),1:('petite mare',F)}),
 ('decors-sup','rochers-et-grande-mare',{0:('rocher moussu A',D),1:('rocher moussu B',D),2:('grande mare avec anse',F)}),
 ('decors-b3b','gisements-bandes',{0:('quartz bande',F),1:('quartz bande',F),2:('cuivre bande',F),3:('cuivre bande',F),4:('fer bande',F),5:('fer bande',F),7:('charbon bande',F),8:('charbon bande',F)}),
 ('decors-b4','gisements-affleurements',{**rng(0,2,'quartz affleurement',D),**rng(3,5,'cuivre affleurement',D),**rng(6,8,'fer affleurement',D),**rng(9,11,'charbon affleurement',D)}),
 ('decors-amas','argile-amas',{**rng(0,5,'amas de glaise',D),**rng(6,11,'éclat de glaise',D)}),
 ('decors-c1','epars-sol-pauvre',{**rng(0,2,'caillou',D),**rng(3,5,'brindilles',F),**rng(6,8,'touffe sèche',D)}),
 ('decors-c2a','flore-prairie',{**rng(0,2,'trèfle',F),**rng(3,5,'herbe',F),**rng(6,8,'rosette',F)}),
 ('decors-c2b','flore-complementaire',{**rng(0,2,'feuilles tombées',F),**rng(3,5,'herbe sèche',D),**rng(6,8,'jeunes pousses',D)}),
 ('decors-d','groupes',{0:('galets',D),1:('pierre plate',D),2:('touffe entre pierres',D),3:('brindilles et feuilles',F),4:('terre et herbe',F),5:('groupe de quartz',D),6:('groupe de charbon',D),7:('creux humide et galets',F),8:('humus et racines',F),9:('pierre moussue',D)}),
 ('etape3-grands-elements','grands-elements',{5:('souche',D)}),
],
'marais':[
 ('decors-b0','ilots',{i:('îlot plat',F) for i in range(0,8)}),
 ('decors-b1','plaques-de-rive',{**rng(0,5,'plaque de rive (vase)',F),**rng(6,8,'plaque de tourbe',F),**rng(9,11,'plaque de vase noire',F)}),
 ('decors-b2','traces',{**rng(0,2,'craquelure de tourbe',F),**rng(3,5,'tache de vase',F),**rng(6,8,'nappe de lentilles (dérive animée par le jeu)',F),**rng(9,11,'débris végétaux',F)}),
 ('decors-c2','flore-sauvage',{**rng(0,2,'joncs',D),**rng(3,5,'carex',D),**rng(6,8,'herbes couchées',F),**rng(9,11,'touffe de marais',D)}),
 ('decors-c1','epars-de-vase',{**rng(0,2,'brindille noircie',F),**rng(3,5,'cailloux mouillés',F),**rng(6,8,'mousse de vase',F),**rng(9,11,'motte de tourbe',F)}),
 ('decors-d','groupes',{0:('souche couchée dans la vase',D),1:('joncs autour d’une flaque',D),2:('amas de tourbe et racines',D),3:('bois mort et végétation',D),4:('racines et lentilles',D),5:('débris flottants',F)}),
 ('etape4-petits-elements','petits-elements',{3:('nénuphars',F),4:('nénuphars',F),5:('nénuphars',F),9:('lentilles',F),10:('lentilles',F),11:('lentilles',F)}),
 ('etape3-grands-elements','grands-elements',{7:('souche',D)}),
],
'tenebres':[
 ('decors-e','modules-de-paroi',{0:('pied de paroi droit A (module à aligner)',D),1:('pied de paroi droit B (module à aligner)',D),2:('angle rentrant',D),3:('éperon rocheux',D),4:('angle sortant',D),5:('éboulis au pied de paroi',D),6:('entrée de grotte',D)}),
 ('decors-d','groupes',{0:('pied de falaise, racines',D),1:('bord de flaque',F),2:('fissure et racines',D),3:('fissure de paroi qui suinte',D),4:('affleurement moussu',D),5:('petite flaque',F)}),
 ('decors-c1','epars',{**rng(0,2,'roches',D),**rng(3,4,'éboulis',F),5:('débris et racine',F),**rng(6,8,'racines',F)}),
 ('decors-c2','flore-du-sol-noir',{**rng(0,2,'herbe étiolée',D),**rng(3,5,'mousse rase',F),**rng(6,8,'fougère chétive',D)}),
 ('decors-b2','lisiere-avec-la-prairie',{**rng(0,2,'lisière, rang du bas (le plus vivant)',F),**rng(3,5,'lisière, rang du milieu',F),**rng(6,8,'lisière, rang du haut (le plus clairsemé)',F)}),
 ('decors-b1','traces-du-sol',{i:('trace du sol noir',F) for i in range(0,13)}),
 ('etape4-racines','racines',{1:('racine',F),2:('racine',F),3:('racine',F)}),
 ('etape5-veines','veines-qui-s-allument',{0:('veine A éteinte',D),1:('veine A allumée',D),2:('veine B éteinte',D),3:('veine B allumée',D),4:('veine C éteinte',D),5:('veine C allumée',D)}),
],
}
SOLS={'prairie':['a-sol-d-avant','a-sol-d-avant-variante','b-reprise-1','d-prairie-vivante','e-argile-ocre','f-vase-de-mare','g-filon-charbon','g-filon-cuivre','g-filon-fer','g-filon-quartz'],
 'marais':['c-eau-libre','a-vase-brune','b-vase-noire','d-terre-d-ilot','e-tourbe'],
 'tenebres':['a-sol-noir-humide','b-sol-de-clairiere','c-sol-de-grotte','d-sol-du-puits','e-roche-sombre']}
PLANTES={'prairie':['solarine','fraichelle','calaminaire','rose-des-sables','rosebrume','spongieuse','vanniere','perliere','lanterne','clavaire'],
 'marais':['spongieuse','tourbiere','respirante','vanniere'],
 'tenebres':['perliere','clavaire','tisseuse','heliante','lanterne']}
NOMS={'prairie':'La prairie','marais':'Le Marais','tenebres':'Les Ténèbres'}
AP=assets('plantes')
for uni in SETS:
    A=assets(uni); root=OUT+f'jardin-vivant-{uni}/'; shutil.rmtree(root,ignore_errors=True); os.makedirs(root)
    inv={'univers':NOMS[uni],'echelle':'1 case = 64 px','pied':'une pièce se pose par le milieu de son bord bas (son pied)','sols':[],'pieces':[],'plantes':[]}
    for dirn,nom,labels in SETS[uni]:
        os.makedirs(root+'sprites/'+nom,exist_ok=True)
        for i,(lab,t) in sorted(labels.items()):
            k=f'pieces/{uni}/{dirn}/{i:02d}.webp'
            if k not in A: print('manque',k); continue
            im=img(A[k]); fn=f'sprites/{nom}/{i:02d}.png'; im.save(root+fn)
            inv['pieces'].append({'fichier':fn,'nom':lab,'type':t,'px':list(im.size),'cases':[round(im.size[0]/64,1),round(im.size[1]/64,1)]})
    os.makedirs(root+'sols')
    for n in SOLS[uni]:
        k=f'sols/{uni}/{n}.webp'
        if k not in A: print('manque',k); continue
        im=img(A[k]).convert('RGB'); im.save(root+f'sols/{n}.png'); inv['sols'].append({'fichier':f'sols/{n}.png','px':list(im.size),'nom':n})
    os.makedirs(root+'plantes')
    for sp in PLANTES[uni]:
        for st in range(1,6):
            k=f'plantes/{sp}/stade-{st}.webp'
            if k not in AP: continue
            im=img(AP[k]); im=im.resize((205,205),Image.LANCZOS); fn=f'plantes/{sp}-stade-{st}.png'; im.save(root+fn)
            inv['plantes'].append({'fichier':fn,'espece':sp,'stade':st,'px':[205,205],'pied':[102,192]})
    json.dump(inv,open(root+'inventaire.json','w'),ensure_ascii=False,indent=1)
    print(uni,len(inv['pieces']),'pièces',len(inv['sols']),'sols',len(inv['plantes']),'plantes')
