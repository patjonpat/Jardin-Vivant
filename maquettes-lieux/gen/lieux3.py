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
# Logique : la Spongieuse fabrique ses îlots. Les plus vieux, près de la rive, sont grands et couverts de
# tourbe et d'herbes ; la colonie s'avance sur l'eau en îlots de plus en plus jeunes et petits.
# L'eau reste libre entre eux (chenaux) ; les lentilles s'amassent dans les eaux calmes à l'abri des îlots.
W,H=34,22
P=[['a-vase-brune',2.4,9,5.4],['a-vase-brune',2.8,18.6,4.2],['b-vase-noire',29.2,4.2,4],['e-tourbe',27.6,18,4]]
B=[]
def ilot(cx,cy,taille,seed,stades):
    r=random.Random(seed);b=[]
    big={3:[7,8,6],2:[5,4,6],1:[3,2,1]}[taille];sc={3:1.75,2:1.45,1:1.15}[taille]
    b.append(['p','f',r.choice(big),cx,cy+.3,{'flat':1,'s':sc}])
    if taille>=2:
        b+= [['p','h',r.choice([6,7,8]),round(cx+r.uniform(-1.6,-1.0),2),round(cy+r.uniform(-.1,.4),2),{'flat':1,'s':.7}],
             ['p','h',r.choice([6,7,8]),round(cx+r.uniform(1.0,1.6),2),round(cy+r.uniform(.1,.5),2),{'flat':1,'s':.6}]]
        b+= [['p','e',r.choice([6,7,8]),round(cx+r.uniform(-1.2,1.2),2),round(cy+r.uniform(.4,.8),2),{'flat':1,'s':.7}] for _ in range(taille)]
        b+= [['p','c',r.choice([6,7,8]),round(cx+r.uniform(-1.4,1.4),2),round(cy+r.uniform(.5,.9),2),{'flat':1,'s':.7}]]
        b+= [['p','c',r.choice([0,1,2,3,4,5]),round(cx+r.uniform(-1.3,-.6)*(1 if k else -1),2),round(cy-.35+r.uniform(-.1,.1),2),{'s':.75}] for k in range(taille-1)]
    for k,st in enumerate(stades):
        b.append(['p','c',r.choice([6,7,8]),round(cx+(k-(len(stades)-1)/2)*1.1+r.uniform(-.3,.3),2),round(cy+.55,2),{'s':.6}])
    pl=[]
    for k,st in enumerate(stades):
        pl.append(['spongieuse',round(cx+(k-(len(stades)-1)/2)*1.1+r.uniform(-.2,.2),2),round(cy+.15+r.uniform(-.15,.15),2),st])
    return b,pl
PL=[]
# rive gauche : vase, plaques de rive, joncs en trois bouquets (pas en ligne)
B+=[['ln','h',[0,1,2,3,4,5],7.2,2.6,7.6,20.6,3.2,{'flat':1,'s':.9,'j':.5}],
    ['cl','c',[0,1,2,3,4,5],6.8,4,1.6,4,{'s':.9}],['cl','c',[0,1,2,9,10,11],7.4,12.4,1.4,3,{'s':.9}],['cl','c',[3,4,5,9],6.8,19,1.6,4,{'s':.9}],
    ['cl','c',[6,7,8],8.4,8,1.4,2,{'flat':1,'s':.9}],['cl','c',[6,7,8],8.6,16,1.4,2,{'flat':1,'s':.9}],
    ['cl','t',[3,4,5],3,9,2.6,4,{'flat':1,'s':.9}],['cl','e',[0,1,2,3,4,5],3,9.6,3,6,{'flat':1,'s':.75}],['cl','e',[3,4,9,10],3,18.4,2.4,4,{'flat':1,'s':.75}],
    ['p','d',0,3.4,5.4,{'s':.95}],['p','d',3,3,14.4,{'s':.9}],['p','g',7,2.2,20.4]]
# l'archipel des Spongieuses : des vieux îlots près de la rive aux jeunes vers le large
for (cx,cy,t,st,sd) in [(11,6.6,3,[5,4],1),(11.6,15.4,3,[5,3],2),(15.4,10.8,2,[4,3],3),(18.6,7,2,[3],4),(19.2,14.6,2,[3,2],5),(22.4,10.6,1,[2],6),(23.4,5.2,1,[1],7),(24.2,14.4,1,[1],8)]:
    b,pl=ilot(cx,cy,t,sd,st);B+=b;PL+=pl
# lentilles amassées à l'abri des îlots, nénuphars dans l'anse calme du sud
B+=[['cl','t',[6,7,8],13.4,8.8,1.4,2,{'flat':1,'s':.8}],['cl','t',[6,7,8],15.4,13.4,1.2,2,{'flat':1,'s':.8}],['cl','t',[6,7,8],20.6,9,1.2,1,{'flat':1,'s':.75}],
    ['cl','p',[9,10,11],13.6,9,1.8,4,{'flat':1}],['cl','p',[9,10,11],16,13.6,1.6,3,{'flat':1}],['cl','p',[9,10,11],20.8,11.8,1.4,2,{'flat':1}],
    ['cl','p',[3,4,5],16.6,19.4,2,4,{'flat':1}],['p','d',5,14.4,18.6,{'flat':1,'s':.9}]]
# vase noire du nord-est : la Respirante dans ses joncs
B+=[['cl','h',[9,10,11],29.2,4.4,3,3,{'flat':1,'s':.8}],['cl','c',[0,1,2,9,10,11],29.2,4.4,4.4,6,{'r0':3.2,'s':.85}],['p','d',4,26.2,2,{'s':.9}],['cl','e',[0,2,10],29.2,4.8,3.6,3,{'r0':2.6,'flat':1,'s':.75}]]
# butte de tourbe du sud-est : la Tourbière
B+=[['cl','h',[6,7,8],27.6,18,3.2,4,{'flat':1,'s':.8}],['cl','t',[0,1,2],27.6,18.4,2.6,3,{'flat':1,'s':.8}],['cl','c',[3,4,5],27.6,18,4.4,5,{'r0':3.3,'s':.85}],
    ['cl','e',[9,10,11],27.6,18,3.6,3,{'r0':2.4,'flat':1,'s':.75}],['p','d',2,31.4,20.4,{'s':.9}]]
PL+=[['vanniere',9,10.6,5],['vanniere',17.2,12.6,4],['respirante',29.4,3.9,5],['respirante',27.8,5.4,4],['tourbiere',27.2,17.6,5],['tourbiere',29.2,18.8,4],['tourbiere',25.8,19.2,3]]
marais=L('marais','Le Marais',W,H,'c-eau-libre',
 "Le Marais est d'abord de l'eau. La Spongieuse y fabrique ses îlots : les plus vieux, près de la rive gauche, sont couverts de tourbe et d'herbes ; la colonie s'avance vers le large en îlots de plus en plus jeunes. Entre eux, l'eau reste libre et les lentilles s'amassent à l'abri. La Vannière tend sa nasse dans les chenaux. Au nord-est, la vase noire de la Respirante ; au sud-est, la butte de la Tourbière.",
 P,B,PL,['spongieuse','tourbiere','respirante','vanniere'])

# ---------------- TÉNÈBRES ----------------
# Logique en bandes, du nord au sud : la falaise (mur, grotte, fissure qui suinte) ; à son pied, la bande
# d'éboulis ; puis le noir, presque vide, que seules deux lumières trouent (le puits à droite, la clairière
# des Lanternes à gauche) ; enfin la lisière par où la prairie revient. Chaque plante vit là où est sa lumière :
# l'Héliante dans le puits, les Lanternes dans la clairière, la Tisseuse entre les deux (le crépuscule),
# la Clavaire et la Perlière dans le noir humide, près de l'eau de la fissure.
W,H=34,22
P=[['c-sol-de-grotte',8,5,3.4],['c-sol-de-grotte',20,5,3.6],['c-sol-de-grotte',30,5,3],['b-sol-de-clairiere',8.6,12.4,3.4],['d-sol-du-puits',24.6,11.4,2.2]]
B=[
 # 1. la falaise
 ['p','k',2,1.4,4.4,{'s':.9}],['ln','k',[0,1],4.4,3.8,11.6,3.8,3.5,{'j':.08}],['p','k',6,15,4,{'s':.95}],['ln','k',[0,1],18.4,3.8,22,3.8,3.5,{'j':.08}],
 ['p','d',3,25.4,4.7,{'s':1.5}],['ln','k',[0,1],28.6,3.8,32,3.8,3.4,{'j':.08}],['p','k',2,33,4.6,{'s':.85}],
 # 2. au pied : éboulis, et l'eau de la fissure qui fait vivre mousses et fougères
 ['p','k',5,7.4,5.8,{'s':.8}],['p','k',5,20.2,5.8,{'s':.75}],['cl','c',[3,4],12,6,3,3,{'flat':1,'s':.9}],['cl','c',[0,1,2],18,6.4,3,3,{'s':.85}],['cl','c',[0,2],30,6.4,2,2,{'s':.8}],
 ['p','d',5,26,6.4,{'flat':1,'s':1.2}],['cl','e',[3,4,5],26,7,2.4,3,{'flat':1,'s':.75}],['cl','e',[6,7,8],26,7.2,2.8,3,{'r0':1.4,'s':.6}],
 ['p','d',0,3.2,6,{'s':1.4}],
 # 3. la clairière des Lanternes (gauche) : les racines du pied de falaise y descendent vers la lumière
 ['cl','r',[1,2,3],6.4,9.4,2.6,3,{'flat':1}],['cl','c',[6,7,8],8.6,12.4,3.8,4,{'r0':2.4,'flat':1,'s':.9}],
 ['cl','e',[3,4,5],8.6,12.4,3.4,3,{'r0':1.8,'flat':1,'s':.75}],['cl','e',[0,1,2],8.6,12.4,3.8,5,{'r0':2.4,'s':.6}],
 # 4. le puits (droite) : un rond nu, une couronne de fougères au bord du jour
 ['cl','e',[6,7,8],24.6,11.4,3.4,5,{'r0':2.6,'s':.6}],['cl','e',[3,5],24.6,11.4,3,2,{'r0':2.5,'flat':1,'s':.7}],
 # 5. la flaque du noir, où vivent Clavaires et Perlières
 ['p','d',1,17,14.4,{'flat':1,'s':1.2}],['cl','e',[3,4],17,14.6,2.4,2,{'r0':1.7,'flat':1,'s':.7}],
 # 6. la lisière : la prairie revient par le sud
 ['ln','f',[0,1,2],1,21.4,33,21.4,2.6,{'flat':1,'j':.5}],['ln','f',[3,4,5],2,20.2,32,20.2,3.4,{'flat':1,'j':.6}],['ln','f',[6,7,8],4,18.9,30,18.9,5,{'flat':1,'j':.9}],
 ['cl','e',[0,1,2],8,18,3,3,{'s':.6}],['cl','e',[0,2],26,18,3,3,{'s':.6}],
]
tenebres=L('tenebres','Les Ténèbres',W,H,'a-sol-noir-humide',
 "Le lieu se lit du nord au sud. La falaise du massif ferme le fond ; elle s'ouvre sur une grotte, et une fissure y suinte dans sa flaque. À son pied, les éboulis. Puis le noir, presque vide, que deux lumières trouent : le puits à droite, un rond de jour froid où se dresse l'Héliante ; la clairière à gauche, que les Lanternes vivantes éclairent au crépuscule. La Tisseuse vit entre les deux, la Clavaire et la Perlière dans le noir humide. Au sud, la prairie revient par la lisière.",
 P,B,
 [['heliante',24.2,11.2,5],['heliante',25.4,12,3],['lanterne',8,12,5],['lanterne',10,13.4,4],['lanterne',7,14,3],['tisseuse',15.6,11.2,5],['tisseuse',19.4,10.2,3],['clavaire',16,14.6,5],['clavaire',18.4,15.2,3],['perliere',26.6,7.6,4],['perliere',14.4,6.8,3]],
 ['perliere','clavaire','tisseuse','heliante','lanterne'],amb=.58,lights=[[24.6,11.4,2.7,1]])

print(',\n'.join(J(x) for x in (prairie,tenebres,marais))+',')
