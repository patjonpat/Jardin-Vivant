import glob,sys
from PIL import Image,ImageDraw
sp=sorted({p.split('/')[-2]:p.rsplit('/',1)[0] for p in glob.glob('/tmp/lots/*/*/stade-1.png')}.items())
W=256;out=Image.new('RGB',(W*5,W*len(sp)),(0,0,0))
d=ImageDraw.Draw(out)
for r,(n,dirp) in enumerate(sp):
    for s in range(5):
        bg=Image.new('RGBA',(W,W),(70,90,70,255) if s%2==0 else (200,190,170,255))
        im=Image.open(f'{dirp}/stade-{s+1}.png').convert('RGBA')
        bg.alpha_composite(im); out.paste(bg.convert('RGB'),(s*W,r*W))
    d.text((4,r*W+4),n,fill=(255,255,255))
out.save('/tmp/work/sheet.png'); print([n for n,_ in sp])
