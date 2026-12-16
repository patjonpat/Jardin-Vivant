#!/usr/bin/env python3
"""Compose une scène du Jardin vivant à partir des sprites du paquet.

Usage :  python composer.py ma-scene.json rendu.png

Le fichier JSON décrit la scène (coordonnées en cases, 1 case = 64 px) :
{
  "largeur": 34, "hauteur": 22,
  "sol": "sols/a-sol-d-avant.png",                       # texture répétée sur toute la carte
  "taches": [ {"sol": "sols/d-prairie-vivante.png", "x": 10, "y": 11, "r": 6} ],   # sols posés en taches douces
  "pieces": [ {"f": "sprites/rochers-et-grande-mare/00.png", "x": 21.6, "y": 6.4, "echelle": 1.0} ],
  "plantes": [ {"f": "plantes/solarine-stade-5.png", "x": 12, "y": 8} ],
  "graine": 1
}
- Une pièce se pose par le MILIEU DE SON BORD BAS (son pied) : (x, y) est l'endroit où elle touche le sol.
- Les pièces « à plat » (voir inventaire.json) sont dessinées d'abord, puis tout ce qui est debout,
  du fond vers l'avant (par y croissant), plantes comprises.
- Une plante (205 × 205 px) a son pied à (102, 192) dans l'image.
"""
import json, sys, random, os
from PIL import Image, ImageFilter, ImageDraw

CS = 64
ICI = os.path.dirname(os.path.abspath(__file__))

def charge(p):
    return Image.open(os.path.join(ICI, p)).convert('RGBA')

def pave(tex, W, H, ox=0, oy=0):
    out = Image.new('RGBA', (W, H))
    tw, th = tex.size
    for y in range(-(oy % th), H, th):
        for x in range(-(ox % tw), W, tw):
            out.paste(tex, (x, y))
    return out

def tache(W, H, cx, cy, r, rnd):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for _ in range(14):
        a = rnd.uniform(0, 6.283); dd = rnd.uniform(0, r * .5)
        x = (cx + dd * __import__('math').cos(a)) * CS; y = (cy + dd * .8 * __import__('math').sin(a)) * CS
        rr = r * rnd.uniform(.45, .8) * CS
        d.ellipse([x - rr, y - rr * .8, x + rr, y + rr * .8], fill=255)
    return m.filter(ImageFilter.GaussianBlur(r * CS * .18))

def main(src, dst):
    S = json.load(open(src)); rnd = random.Random(S.get('graine', 1))
    inv = json.load(open(os.path.join(ICI, 'inventaire.json')))
    plat = {p['fichier'] for p in inv['pieces'] if p['type'] == 'à plat'}
    W, H = int(S['largeur'] * CS), int(S['hauteur'] * CS)
    img = pave(charge(S['sol']), W, H)
    for t in S.get('taches', []):
        tex = pave(charge(t['sol']), W, H, rnd.randrange(600), rnd.randrange(600))
        img.paste(tex, (0, 0), tache(W, H, t['x'], t['y'], t['r'], rnd))
    objets = []
    for p in S.get('pieces', []):
        objets.append((0 if p['f'] in plat or p.get('plat') else 1, p['y'], p['f'], p['x'], p.get('echelle', 1), 'piece'))
    for p in S.get('plantes', []):
        objets.append((1, p['y'], p['f'], p['x'], p.get('echelle', 1), 'plante'))
    objets.sort(key=lambda o: (o[0], o[1]))
    for _, y, f, x, s, kind in objets:
        im = charge(f)
        if s != 1: im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        if kind == 'plante':
            px, py = x * CS - 102 * s, y * CS - 192 * s
        else:
            px, py = x * CS - im.width / 2, y * CS - im.height
        img.alpha_composite(im, (round(px), round(py)))
    img.convert('RGB').save(dst)
    print('rendu :', dst, img.size)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
