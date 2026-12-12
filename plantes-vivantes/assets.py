import glob,base64,io,json
from PIL import Image
D={p.split('/')[-2]:p.rsplit('/',1)[0] for p in glob.glob('/tmp/lots/*/*/stade-1.png')}
out={}
for n,d in sorted(D.items()):
    out[n]=[]
    for s in range(1,6):
        b=open(f'{d}/stade-{s}.png','rb').read()
        out[n].append('data:image/png;base64,'+base64.b64encode(b).decode())
refs=[]
for p,t in [('ffda*/fumerolle/reference-source.png','Lot 01, Fumerolle'),('57f9*/givrine/reference-source.png','Lot 02, Givrine'),('d77*/planche-reference.png','Lot 03, Solarine, Coussinet de neige, Rongelichen'),('5bf8*/planche-reference.png','Lot 04, Spongieuse, Tourbière, Perlière')]:
    im=Image.open(glob.glob('/tmp/lots/'+p)[0]).convert('RGB'); im.thumbnail((1100,1100))
    bio=io.BytesIO(); im.save(bio,'JPEG',quality=78)
    refs.append([t,'data:image/jpeg;base64,'+base64.b64encode(bio.getvalue()).decode()])
json.dump({'sprites':out,'refs':refs},open('/tmp/build/assets.json','w'))
print(len(open('/tmp/build/assets.json').read())//1024,'KB')
