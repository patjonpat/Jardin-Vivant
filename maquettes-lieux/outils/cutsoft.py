# Découpe des planches « à plat » de Chat où le magenta a teinté les bords (dé-mélange par la teinte du sol).
import sys,os,glob,json
import numpy as np
from PIL import Image
from scipy import ndimage
src,od=sys.argv[1],sys.argv[2]
P=np.array(Image.open(src).convert('RGB')).astype(float)
M=np.array([252,3,251.])
k=0.7  # rapport bleu/vert du sol propre
ex=np.where(P[...,0]>P[...,1]+20,P[...,2]-k*P[...,1],np.minimum(P[...,0],P[...,2])-P[...,1]-60)
a=1-np.clip(ex/(M[2]-k*M[1]),0,1)
a=np.where(a>.97,1,a)
aa=np.maximum(a,1e-3)[...,None]
C=np.clip((P-(1-aa)*M)/aa,0,255)
fg=a>.3
fg=ndimage.binary_opening(fg,iterations=1)
a=np.clip((a-.3)/.5,0,1)*fg
grp=ndimage.binary_dilation(fg,iterations=10)
lab,n=ndimage.label(grp);pieces=[]
for i,sl in enumerate(ndimage.find_objects(lab)):
    m=(lab[sl]==i+1)&fg[sl]
    if m.sum()<400:continue
    ys,xs=np.nonzero(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    Y0,X0=sl[0].start+y0,sl[1].start+x0
    A=np.dstack([C[Y0:Y0+y1-y0,X0:X0+x1-x0],a[Y0:Y0+y1-y0,X0:X0+x1-x0]*m[y0:y1,x0:x1]*255]).astype(np.uint8)
    pieces.append(((Y0,X0),A))
pieces.sort(key=lambda p:(p[0][0]//120,p[0][1]))
os.makedirs(od,exist_ok=True)
for f in glob.glob(od+'/*'):os.remove(f)
for j,(_,A) in enumerate(pieces):
    im=Image.fromarray(A,'RGBA');im.resize((A.shape[1]//2,A.shape[0]//2),Image.LANCZOS).save(f'{od}/{j:02d}.webp',quality=88,method=5)
print(len(pieces))
