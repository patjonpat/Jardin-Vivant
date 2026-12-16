# Compose les trois lieux finis (prairie, Marais, Ténèbres) avec les sprites validés.
import json,random,sys
sys.path.insert(0,'/home/claude/mqwork/gen')
from tas import heap
J=lambda v:json.dumps(v,ensure_ascii=False)
def L(k,nom,W,H,base,texte,patches,build,plantes,palette,**kw):
    d=dict(k=k,nom=nom,W=W,H=H,base=base,texte=texte,patches=patches,build=build,plantes=plantes,palette=palette);d.update(kw);return d

# ---------------- PRAIRIE ----------------
W,H=34,22
P=[];B=[]
P+=[['a-sol-d-avant-variante',26,6,5],['a-sol-d-avant-variante',20,19,4],['a-sol-d-avant-variante',4,3,3.5]]
# argile au bord de la mare (l'eau et la glaise vont ensemble)
p,b=heap('argile2',16.6,9.2,R=1.6,seed=41);P+=p;B+=b
# crête du nord-est : charbon et fer au pied des rochers
p,b=heap('charbon',25.4,4.2,R=1.9,style='etale',seed=42);P+=p;B+=b
p,b=heap('fer',30.6,7.4,R=1.4,seed=43);P+=p;B+=b
p,b=heap('quartz',27.6,12.4,R=1.3,seed=44);P+=p;B+=b
p,b=heap('cuivre',25.6,18.2,R=1.9,seed=45);P+=p;B+=b
p,b=heap('cuivre',30.4,16.4,R=1.1,seed=46);P+=p;B+=b
B+=[
 # la première prairie, autour de la grande mare : front en trois stades
 ['cl','f',[10,11,12],10,11,7.4,18,{'r0':6.2,'flat':1}],['cl','f',[7,8,9],10,11,8.9,20,{'r0':7.4,'flat':1}],['cl','f',[4,5,6],10,11,10.6,20,{'r0':8.9,'flat':1}],
 ['p','r',2,10,12.6,{'flat':1,'s':.85}],
 ['cl','q',[0,1,2,3,4,5,6,7,8],10,11,6.2,26,{'r0':4.4,'s':.45,'flat':1}],
 ['cl','u',[6,7,8],10,11,6.6,8,{'r0':5.2,'s':.4}],['cl','u',[0,1,2],10,11,6,5,{'r0':4.8,'s':.42,'flat':1}],
 ['p','w',7,4.8,15.6,{'flat':1,'s':.6}],['p','w',8,5.4,7.2,{'flat':1,'s':.6}],['p','w',4,14.4,5.6,{'flat':1,'s':.55}],
 ['p','g',5,4.2,9.2],['cl','q',[3,4,5],4.2,9.6,1.4,3,{'s':.42,'flat':1}],
 # rochers de la crête et de la plaine
 ['p','r',1,28.6,9.6,{'s':1.05}],['p','r',0,21.6,6.4,{'s':.95}],['p','r',0,32,12.6,{'s':.8}],
 ['p','w',9,22.6,14.2,{'s':.6}],['p','w',2,19.8,2.6,{'s':.6}],['p','w',1,31.6,3.2,{'s':.6}],['p','w',0,23.2,10.4,{'s':.55}],
 # petite mare de la plaine, bordée de flore sèche
 ['p','h',1,19.6,16.4,{'flat':1,'s':.9}],['cl','u',[3,4,5],19.6,16.2,2.6,4,{'r0':1.9,'s':.45}],
 # épars : de plus en plus nombreux loin de la prairie
 ['cl','o',[0,1,2,6,7,8,8],21,11,3.2,9,{'s':.45}],['cl','o',[3,4,5],21,11,3.2,3,{'s':.45,'flat':1}],
 ['cl','o',[0,1,2,6,7,8,8],30,1.8,2.6,7,{'s':.45}],['cl','o',[0,1,2,6,7,8],16,20.4,2.6,6,{'s':.45}],['cl','o',[3,4,5],16,20.4,2.6,2,{'s':.45,'flat':1}],
 ['cl','o',[6,7,8,8,0],27.6,21,2.4,6,{'s':.45}],['cl','o',[0,6,7,8],1.8,20.4,1.6,4,{'s':.45}],['cl','o',[0,1,6,7,8],2.4,2.2,2,5,{'s':.45}],['cl','o',[3,4,5],11.6,1.4,2.2,3,{'s':.45,'flat':1}],
 ['cl','u',[3,4,5],32,20,1.6,3,{'s':.45}],['cl','u',[3,4,5],13,20.6,2,3,{'s':.45}],
]
prairie=L('prairie','La prairie',W,H,'a-sol-d-avant',
 "La première prairie entoure la grande mare ; son front s'avance sur le sol d'avant en touffes, puis en plaques. La glaise affleure au bord de l'eau. Au nord-est, la crête rocheuse garde le charbon et le fer ; le quartz se cache près du grand rocher, le cuivre plus bas. Faites naître la prairie au doigt : toutes les plantes peuvent y être essayées.",
 P,B,[],'toutes',prairieAt=[[10,11,6.4],[4.2,17.6,2.6]],prairie=True)

# ---------------- MARAIS ----------------
W,H=34,22
P=[['a-vase-brune',2.6,8,5.6],['a-vase-brune',3.4,18.4,4.4],['a-vase-brune',6,13,3],['b-vase-noire',29,4.4,4.2],['e-tourbe',26.4,18,4.2]]
B=[
 # rive gauche : plaques de rive, puis joncs et herbes couchées sur la berge
 ['ln','h',[0,1,2,3,4,5],7.4,2.4,7.8,21,2.9,{'flat':1,'s':.9,'j':.5}],
 ['ln','c',[0,1,2,3,4,5,9,10,11],6.6,1.6,7,21.4,1.5,{'j':.8,'s':.9}],['ln','c',[6,7,8],8.4,3,8.8,20.6,2.5,{'j':.6,'flat':1,'s':.9}],
 ['cl','t',[3,4,5],3,8.6,3,5,{'flat':1,'s':.9}],['cl','t',[3,4,5],3.6,18.4,2.6,3,{'flat':1,'s':.9}],
 ['cl','e',[0,1,2,3,4,5,6,7,8],3,9,3.4,10,{'flat':1,'s':.75}],['cl','e',[3,4,5,6,7,8,9],3.6,18,2.8,6,{'flat':1,'s':.75}],
 ['p','d',0,3.6,5.2,{'s':.95}],['p','d',1,5.4,14.6,{'s':.95}],['p','d',3,2.6,12.2,{'s':.9}],['p','g',7,2.4,16],
 # îlots de Spongieuse au milieu de l'eau, reliés par des lentilles qui dérivent
 ['p','f',7,15.4,9.6,{'flat':1,'s':1.7}],['p','f',4,20.4,13.4,{'flat':1,'s':1.6}],['p','f',3,13,15,{'flat':1,'s':1.6}],['p','f',6,22.6,8.4,{'flat':1,'s':1.3}],['p','f',0,11,6,{'flat':1,'s':1.3}],
 ['cl','t',[6,7,8],17,11.6,9,8,{'r0':5,'flat':1,'s':.8}],
 ['cl','p',[9,10,11],17,11.6,9.6,12,{'flat':1,'r0':2.4}],['cl','p',[3,4,5],17,11.6,11,12,{'flat':1,'r0':3}],
 ['p','d',5,16.6,18.4,{'flat':1,'s':.9}],['cl','t',[9,10,11],11,19.6,2.4,2,{'flat':1,'s':.8}],
 # vase noire du nord-est : la Respirante, débris et joncs
 ['cl','h',[9,10,11],29,4.6,3.4,4,{'flat':1,'s':.8}],['cl','c',[0,1,2,9,10,11],29,4.6,4.6,7,{'r0':3.4,'s':.85}],
 ['p','d',4,25,2,{'s':.9}],['cl','t',[9,10,11],29,4.6,4.4,3,{'r0':3.2,'flat':1,'s':.8}],['cl','e',[0,2,10],29,4.6,4.4,3,{'r0':3.2,'flat':1,'s':.75}],
 # butte de tourbe du sud-est : la Tourbière, craquelures et mottes
 ['cl','h',[6,7,8],26.4,18,3.6,4,{'flat':1,'s':.8}],['cl','t',[0,1,2],26.4,18.4,2.8,3,{'flat':1,'s':.8}],
 ['cl','c',[0,1,2,3,4,5],26.4,18,4.6,8,{'r0':3.4,'s':.85}],['cl','e',[9,10,11],26.4,18,4,4,{'r0':2.6,'flat':1,'s':.75}],
 ['p','d',2,30.6,20.4,{'s':.9}],['p','d',3,22.2,21,{'s':.9}],
 ['cl','c',[3,4,5],32.6,11,1.8,3,{'s':.85}],['cl','c',[0,1,2],20,1.4,2,3,{'s':.85}],
]
marais=L('marais','Le Marais',W,H,'c-eau-libre',
 "Le Marais est d'abord de l'eau. Sur la rive gauche, une vase brune où l'on avance d'un pas, bordée de joncs. Au milieu, la Spongieuse fait des îlots qui tiennent tant qu'elle vit, et les lentilles dérivent entre eux ; la Vannière tend sa nasse entre îlot et rive. Au nord-est, la vase noire où perce la Respirante ; au sud-est, la butte de tourbe de la Tourbière.",
 P,B,
 [['spongieuse',15.4,9.2,5],['spongieuse',20.4,13,4],['spongieuse',13,14.6,4],['spongieuse',11,5.8,3],['vanniere',9.6,9.8,5],['vanniere',18,15.6,4],['respirante',29.2,4,5],['respirante',27.4,5.6,4],['tourbiere',26,17.6,5],['tourbiere',28,18.8,4],['tourbiere',24.6,19.4,3]],
 ['spongieuse','tourbiere','respirante','vanniere'])

# ---------------- TÉNÈBRES ----------------
W,H=34,22
P=[['c-sol-de-grotte',6,4.8,3.2],['c-sol-de-grotte',17,4.8,3.4],['c-sol-de-grotte',28,4.8,3.2],['b-sol-de-clairiere',9.4,12.6,3.6],['d-sol-du-puits',24,11.2,2.2],['e-roche-sombre',30.6,15.6,3],['e-roche-sombre',2.6,15,2.4]]
B=[
 # traces du sol noir
 ['p','h',0,13.6,8.6,{'flat':1,'s':.8}],['p','h',1,19,15.4,{'flat':1,'s':.8}],['p','h',2,30,12.6,{'flat':1,'s':.7}],['p','h',4,6,6.2,{'flat':1,'s':.8}],['p','h',5,21,6.2,{'flat':1,'s':.8}],['p','h',7,17,10,{'flat':1,'s':.8}],['p','h',8,4.6,11.6,{'flat':1,'s':.7}],['p','h',9,27.6,8.6,{'flat':1,'s':.7}],['p','h',10,12,5.6,{'flat':1,'s':.7}],
 # lisière avec la prairie, en bas : la vie revient par le sud
 ['ln','f',[0,1,2],1,21.4,33,21.4,2.6,{'flat':1,'j':.5}],['ln','f',[3,4,5],2,20.2,32,20.2,3.2,{'flat':1,'j':.6}],['ln','f',[6,7,8],3,18.9,31,18.9,4.4,{'flat':1,'j':.8}],
 # le mur du fond : modules gris, entrée de grotte, fissure qui suinte, éperon dans la trouée
 ['ln','k',[0,1],3.4,3.8,11.6,3.8,3.4,{'j':.12}],['p','k',6,14.2,4,{'s':.95}],['ln','k',[0,1],17.6,3.8,23,3.8,3.4,{'j':.12}],['p','d',3,26,4.7,{'s':1.5}],['p','d',5,26.6,6.4,{'flat':1,'s':1.2}],['ln','k',[0,1],29.4,3.8,32,3.8,3.4,{'j':.1}],
 ['p','k',2,1.4,4.4,{'s':.9}],['p','k',2,33,4.6,{'s':.85}],['p','d',0,4.4,5.8,{'s':1.5}],
 ['p','k',4,1.2,9.4,{'s':.85}],['p','k',5,32.6,9.6,{'s':.85}],['p','k',4,33,14.2,{'s':.8}],['p','k',3,32.8,18,{'s':.7}],['p','k',5,1.4,17.2,{'s':.8}],['p','k',3,16,5,{'s':.8}],
 ['lit','v',0,1,10.6,4.9,'#b27bff',{'r':1.8}],['lit','v',2,3,21.4,4.9,'#b27bff',{'r':1.8}],['lit','v',4,5,1.6,12.4,'#b27bff',{'r':1.8}],
 # éboulis et roches au pied du mur
 ['cl','c',[0,1,2,3,4],17,6.2,13,8,{'s':.9}],['cl','c',[3,4],9,7.2,4,3,{'flat':1,'s':.9}],
 # la clairière des Lanternes, à gauche : racines, mousses, herbes étiolées
 ['cl','r',[1,2,3],9.4,12.6,4.4,6,{'r0':3.2,'flat':1}],['cl','c',[5,6,7,8],9.4,12.6,5.6,5,{'r0':3.4,'flat':1,'s':.9}],
 ['cl','e',[3,4,5],9.4,12.6,4.4,4,{'r0':1.6,'flat':1,'s':.8}],['cl','e',[0,1,2,6,7,8],9.4,12.6,5,9,{'r0':2,'s':.6}],
 ['p','d',2,3.4,12.6,{'s':1.3}],
 # le puits de lumière, à droite : un rond de jour, nu, bordé de fougères
 ['cl','e',[3,4,5],24,11.2,2.8,2,{'r0':2.2,'flat':1,'s':.7}],['cl','e',[6,7,8],24,11.2,3.6,4,{'r0':2.8,'s':.6}],
 ['p','d',4,29.6,11.2,{'s':1.3}],['cl','c',[0,1,2],30.4,15.6,2.4,3,{'s':.9}],
 # la flaque du centre-bas
 ['p','d',1,19.6,16.4,{'flat':1,'s':1.3}],['cl','e',[0,1,7],19.6,16.2,3,3,{'r0':2,'s':.6}],
 ['cl','c',[6,7,8],15,15,4,3,{'flat':1,'s':.9}],['cl','e',[0,2,6,8],4.4,17.4,2,3,{'s':.6}],
]
tenebres=L('tenebres','Les Ténèbres',W,H,'a-sol-noir-humide',
 "Au pied de la falaise du massif, le noir. Le mur du fond s'ouvre sur une grotte ; plus loin, une fissure suinte dans sa flaque. À droite, un puits de lumière : un rond de jour net et froid, où l'Héliante se dresse. À gauche, la clairière que les Lanternes vivantes éclairent au crépuscule. En bas, la prairie revient par la lisière. Les veines de la roche s'allument quand on les touche.",
 P,B,
 [['heliante',23.4,11,5],['heliante',24.8,11.8,4],['lanterne',8.6,12.2,5],['lanterne',10.8,13.8,4],['lanterne',7,14.2,3],['tisseuse',12.4,10.8,5],['tisseuse',6.4,10.6,3],['clavaire',5.6,16.2,5],['clavaire',14.4,16.4,4],['perliere',28.4,15,5],['perliere',18,17.6,4],['perliere',21.6,8.6,3]],
 ['perliere','clavaire','tisseuse','heliante','lanterne'],amb=.58,lights=[[24,11.2,2.7,1]])

print(',\n'.join(J(x) for x in (prairie,tenebres,marais))+',')
