import random,json,math
ORE={'charbon':('n',[9,10,11],'m',[7,8],'g-filon-charbon'),
     'cuivre':('n',[3,4,5],'m',[2,3],'g-filon-cuivre'),
     'fer':('n',[6,7,8],'m',[4,5],'g-filon-fer'),
     'quartz':('n',[0,1,2],'m',[0,1],'g-filon-quartz'),
     'argile':('a',[4,5,6,7,8,9],'a',[0,1,2,3],'e-argile-ocre'),
     'argile2':('x',[0,1,2,3,4,5],'a',[0,1,2,3],'e-argile-ocre')}
SMALL={'argile2':('x',[6,7,8,9,10,11],(.8,1.0))}
def heap(ore,cx,cy,R=2.0,style='tas',seed=1):
  rnd=random.Random(seed);ob,oi,bb,bi,pat=ORE[ore];P=[];B=[]
  py=cy-.55
  big=[(-.55,-.75,.8),(.55,-.7,.85),(0,-.35,.95),(-1.0,-.1,.75),(1.0,-.05,.7),(-.4,.25,.8),(.5,.3,.75)]
  if style=='etale': big=[(x*1.5,y*1.2,s*.8) for x,y,s in big[:5]]
  W=1.0 if style=='tas' else 1.5
  P+=[[pat,cx,py,R*W+.5],[pat,cx+rnd.uniform(-.3,.3),py+rnd.uniform(-.2,.2),R*W]]
  for dx,dy,s in big:
    B.append(['p',ob,rnd.choice(oi),round(cx+dx+rnd.uniform(-.12,.12),2),round(cy+dy+rnd.uniform(-.08,.08),2),{'s':s}])
  if style=='etale':
    for k in range(4):
      a=rnd.uniform(0,6.28);d=rnd.uniform(1.6,2.6)
      B.insert(0,['p',bb,rnd.choice(bi),round(cx+math.cos(a)*d,2),round(py+math.sin(a)*d*.6+.3,2),{'flat':1,'s':.42}])
  n=9 if style=='tas' else 14
  for k in range(n):
    a=2*math.pi*k/n+rnd.uniform(-.3,.3);d=rnd.uniform(1.45,1.9)*W
    sb,si,sr=SMALL.get(ore,(ob,oi,(.3,.45)))
    B.append(['p',sb,rnd.choice(si),round(cx+math.cos(a)*d,2),round(py+math.sin(a)*d*.62+.45,2),{'s':round(rnd.uniform(*sr),2)}])
  for k in range(4):
    a=rnd.uniform(0,6.28);d=rnd.uniform(2.1,2.7)*W
    B.append(['p','o',rnd.choice([0,1,2,6,7,8]),round(cx+math.cos(a)*d,2),round(py+math.sin(a)*d*.62+.45,2),{'s':.42}])
  return P,B
if __name__=='__main__':
  P=[];B=[]
  spots=[('charbon',5,5,'tas'),('cuivre',15,5,'tas'),('fer',25,5,'tas'),('quartz',5,14.5,'tas'),('argile',15,14.5,'tas'),('charbon',25,14.5,'etale')]
  for i,(o,x,y,st) in enumerate(spots):
    p,b=heap(o,x,y,style=st,seed=i+3);P+=p;B+=b
  L={'k':'gisements-en-tas','uni':'prairie','nom':'Essai : gisements en tas','W':30,'H':20,'base':'a-sol-d-avant',
     'texte':"Essai de gisements en amoncellement plutôt qu'en traînée, composés avec les pièces existantes. En haut : charbon, cuivre, fer. En bas : quartz, argile, et un charbon plus étalé pour comparer.",
     'patches':P,'build':B,'plantes':[],'prairie':True,'palette':'toutes'}
  print(json.dumps(L,ensure_ascii=False))
