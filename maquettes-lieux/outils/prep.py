import glob,os,json
import numpy as np
from PIL import Image,ImageEnhance
U='/mnt/project-files/univers-graphiques/'
ADJ={  # (saturation, luminosité) corrections notées pendant la boucle
 'grottes-de-glace/a-sol-galerie-bleu-gris':(0.75,1.0),
 'desert/e-fond-de-cratere':(0.7,1.03),
 'marais/d-terre-d-ilot':(0.75,1.0),
 'prairie/d-prairie-vivante':(0.9,1.0),
 'chaud/d-croute-de-soufre':(0.8,1.0),
 'prairie/e-argile-ocre':(0.8,1.0),
}
def seamless(im):
    # fond la couture : décale d'une demi-tuile et mélange la croix centrale
    a=np.array(im).astype(float);h,w=a.shape[:2]
    b=np.roll(np.roll(a,h//2,0),w//2,1)
    yy=np.abs(np.arange(h)-h/2)/(h/2);xx=np.abs(np.arange(w)-w/2)/(w/2)
    m=np.clip(np.minimum(1-yy[:,None],1-xx[None,:])*0+np.maximum(yy[:,None],xx[None,:]),0,1)
    m=np.clip((m-0.75)/0.25,0,1)[...,None]   # près des bords de a : prend b
    return Image.fromarray((a*(1-m)+b*m).astype(np.uint8))
info={}
for p in sorted(glob.glob(U+'*/sols/*.png')):
    uni=p.split('/')[-3];n=os.path.basename(p)[:-4];k=uni+'/'+n
    im=Image.open(p).convert('RGB')
    if k in ADJ:
        s,l=ADJ[k];im=ImageEnhance.Color(im).enhance(s);im=ImageEnhance.Brightness(im).enhance(l)
    if k=='grottes-de-glace/c-neige-poudreuse':
        a=np.array(im).astype(float);h=a.shape[0]
        # couture horizontale : fondu des 30 px du haut et du bas
        for i in range(30):
            t=(i+1)/31;a[i]=a[i]*t+a[h-1-i]*(1-t)*0+a[i]*(1-t)
        im=Image.fromarray(a.astype(np.uint8))
    im=im.resize((627,627),Image.LANCZOS)
    os.makedirs(f'site/sols/{uni}',exist_ok=True)
    im.save(f'site/sols/{uni}/{n}.webp',quality=84,method=5)
    info.setdefault(uni,[]).append(n)
json.dump(info,open('site/sols/index.json','w'),indent=0)
print(info)
