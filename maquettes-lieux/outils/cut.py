import sys,os,glob,json
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
U='/mnt/project-files/univers-graphiques/'
boards=sorted(glob.glob(U+"*/etape[345]*.png")) if len(sys.argv)<2 else [U+a for a in sys.argv[1:]]
DIL={"chaud/etape5-ce-qui-s-allume":2}
info=json.load(open("/home/claude/mq/pieces/info.json")) if len(sys.argv)>1 else {}

for src in boards:
    uni=src.split('/')[-2]; nm=os.path.basename(src)[:-4]
    key=uni+'/'+nm
    P=np.array(Image.open(src).convert('RGB')).astype(float)
    r,g,b=P[...,0],P[...,1],P[...,2]
    mag=np.clip(np.minimum(r,b)-g,0,255)
    LO=110 if uni=='tenebres' else 35
    a=np.clip((225-mag)/(225-LO),0,1)
    fg=a>0.08
    fg=ndimage.binary_opening(fg,iterations=1)
    M=np.array([252,3,251.])
    aa=np.maximum(a,1e-3)[...,None]
    rgb=np.where(((a>0)&(a<1))[...,None],(P-(1-aa)*M)/aa,P);rgb=np.clip(rgb,0,255)
    # reste de magenta sur le liseré : désature
    mag2=np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]
    rim=fg&~ndimage.binary_erosion(fg,iterations=3)
    bad=rim&(mag2>30)
    gray=rgb.mean(-1,keepdims=True)
    rgb[bad]=(gray[bad]*0.7)
    a=a*fg
    if uni in('grottes-de-glace','froid'):
        rgb[...,0]=np.minimum(rgb[...,0],rgb[...,1]+6)
    grp=ndimage.binary_dilation(fg,iterations=DIL.get(key,10))
    lab,k=ndimage.label(grp)
    objs=ndimage.find_objects(lab)
    pieces=[]
    for i,sl in enumerate(objs):
        m=(lab[sl]==i+1)&fg[sl]
        if m.sum()<400: continue
        ys,xs=np.nonzero(m)
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        Y0,X0=sl[0].start+y0,sl[1].start+x0
        A=np.dstack([rgb[Y0:Y0+y1-y0,X0:X0+x1-x0],(a[Y0:Y0+y1-y0,X0:X0+x1-x0]*m[y0:y1,x0:x1])*255]).astype(np.uint8)
        pieces.append(((Y0,X0),A))
    # ordre lecture : par rangées
    pieces.sort(key=lambda p:(p[0][0]//120,p[0][1]))
    od=f'/home/claude/mq/pieces/{uni}/{nm}';os.makedirs(od,exist_ok=True)
    for f in glob.glob(od+'/*'): os.remove(f)
    sheet=Image.open(src).convert('RGB');d=ImageDraw.Draw(sheet)
    lst=[]
    for j,((y,x),A) in enumerate(pieces):
        im=Image.fromarray(A,'RGBA')
        h,w=A.shape[:2]
        im.resize((max(1,w//2),max(1,h//2)),Image.LANCZOS).save(f'{od}/{j:02d}.webp',quality=88,method=5)
        lst.append([j,w,h])
        d.rectangle([x,y,x+w,y+h],outline=(0,255,0),width=3)
        d.rectangle([x,y,x+46,y+34],fill=(0,0,0));d.text((x+6,y+4),str(j),fill=(255,255,0),font_size=26)
    sheet.thumbnail((1400,1400));sheet.save(f'/home/claude/mq/sheets/{uni}--{nm}.jpg',quality=80)
    info[key]=lst
    print(key,len(lst))
json.dump(info,open('/home/claude/mq/pieces/info.json','w'))
