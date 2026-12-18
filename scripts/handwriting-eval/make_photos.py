#!/usr/bin/env python3
"""Makes phone-style photos of handwritten exam requests, with the incidences each one asks for.

Usage: python3 make_photos.py --split heldout --out /tmp/hw-heldout [--per-font 4] [--seed 11]
Fonts listed in fonts.txt are downloaded from github.com/google/fonts into ~/.cache/radkit-fonts.
Writes <out>/q_###.jpg and <out>/cases.json ({file, lines, expect: [incidence ids], font, split}).
Synthetic handwriting is easier than a real doctor's: use it to compare versions, not as a promise.
"""
import argparse, json, os, random, urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('--split', choices=['tune', 'heldout'], default='heldout')
ap.add_argument('--out', required=True)
ap.add_argument('--per-font', type=int, default=4)
ap.add_argument('--seed', type=int, default=11)
args = ap.parse_args()
random.seed(args.seed)
here = os.path.dirname(os.path.abspath(__file__))
cache = os.path.expanduser('~/.cache/radkit-fonts')
os.makedirs(cache, exist_ok=True)
os.makedirs(args.out, exist_ok=True)

fonts = []
for line in open(os.path.join(here, 'fonts.txt')):
    if not line.strip() or line.startswith('#'):
        continue
    split, path = line.split()
    if split != args.split:
        continue
    name = os.path.basename(path).replace('%5Bwght%5D', '')
    local = os.path.join(cache, name)
    if not os.path.exists(local):
        urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/' + path, local)
    fonts.append((name, local))

dj = next((p for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/Library/Fonts/Arial Unicode.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf'] if os.path.exists(p)), None)
assert dj, 'needs a sans-serif system font for the printed form'

cases = [
 (["Rx genou droit F+P"], ["knee-ap","knee-lat"]),
 (["Radio thorax de face"], ["chest-pa"]),
 (["Thorax face + profil"], ["chest-pa","chest-lat"]),
 (["Cheville G face + profil","suspicion fracture"], ["ankle-ap","ankle-lat"]),
 (["Bassin de face"], ["pelvis-ap"]),
 (["Rachis lombaire F/P","lombalgie chronique"], ["lspine-ap","lspine-lat"]),
 (["Incidence de Blondeau"], ["sinus-blondeau"]),
 (["Epaule D face + profil de Lamy"], ["shoulder-ap","shoulder-y"]),
 (["Poignet G F+P + scaphoide"], ["wrist-pa","wrist-lat","wrist-scaphoid"]),
 (["ASP debout","occlusion ?"], ["abdomen-erect"]),
 (["Genoux en schuss + DFP 30"], ["knee-schuss","knee-skyline"]),
 (["Hanche D face + Lauenstein"], ["hip-ap","hip-lauenstein"]),
 (["Rachis cervical F+P","C1 C2 bouche ouverte"], ["cspine-ap","cspine-lat","cspine-odontoid"]),
 (["Crane face + profil"], ["skull-pa","skull-lat"]),
 (["Chest X-ray PA and lateral"], ["chest-pa","chest-lat"]),
 (["Right wrist AP + lateral"], ["wrist-pa","wrist-lat"]),
 (["Pied D face + 3/4"], ["foot-dp","foot-oblique"]),
 (["Coude G F+P"], ["elbow-ap","elbow-lat"]),
 (["Faux profil de Lequesne"], ["hip-lequesne"]),
 (["Main droite face + 3/4"], ["hand-pa","hand-oblique"]),
 (["Avant-bras G face + profil"], ["forearm-ap","forearm-lat"]),
 (["Thorax au lit"], ["chest-ap-bed"]),
 (["Incidence de Hirtz"], ["skull-hirtz"]),
 (["Calcaneum retro-tibial"], ["calcaneus-axial"]),
 (["Clavicule gauche face"], ["clavicle-ap"]),
 (["Genou G face + profil + defile"], ["knee-ap","knee-lat","knee-skyline"]),
]
out = []
for fi,(fn,fpath) in enumerate(fonts):
  for k in range(args.per_font):
    lines,exp=random.choice(cases)
    W,H=1500,2000
    paper=Image.new('RGB',(W,H),(random.randint(238,250),random.randint(236,248),random.randint(222,240)))
    d=ImageDraw.Draw(paper)
    pf=ImageFont.truetype(dj,30); sf=ImageFont.truetype(dj,24)
    d.text((80,70),"CENTRE HOSPITALIER",fill=(60,60,70),font=pf)
    d.text((80,115),"Demande d'examen d'imagerie",fill=(90,90,100),font=sf)
    d.text((80,220),"Nom : ______________   Prénom : ___________",fill=(90,90,100),font=sf)
    d.text((80,300),"Examen demandé :",fill=(70,70,80),font=sf)
    size=random.randint(66,96)
    f=ImageFont.truetype(fpath,size)
    ink=random.choice([(25,35,130),(20,20,25),(35,45,110)])
    y=360
    for ln in lines:
      # slight per-word jitter in baseline
      x=110+random.randint(0,50)
      for w in ln.split(' '):
        d.text((x,y+random.randint(-6,6)),w,fill=ink,font=f)
        x+=d.textlength(w+' ',font=f)
      y+=int(size*1.5)
    d.text((80,1700),"Signature et cachet",fill=(90,90,100),font=sf)
    paper=paper.rotate(random.uniform(-5,5),expand=True,fillcolor=(70,60,50),resample=Image.BICUBIC)
    # perspective: random quad
    w,h=paper.size; j=lambda: random.randint(0,70)
    paper=paper.transform((w,h),Image.QUAD,(j(),j(),j(),h-j(),w-j(),h-j(),w-j(),j()),resample=Image.BICUBIC,fillcolor=(70,60,50))
    table=Image.new('RGB',(1800,2400),(70,60,50))
    table.paste(paper,(150+random.randint(-60,60),150+random.randint(-60,60)))
    shade=Image.linear_gradient('L').resize(table.size).rotate(random.choice([0,90,180,270]))
    table=Image.composite(table,Image.blend(table,Image.new('RGB',table.size),random.uniform(0.25,0.5)),shade)
    table=table.filter(ImageFilter.GaussianBlur(random.uniform(0.6,1.6)))
    name=f"q_{len(out):03d}.jpg"; table.save(os.path.join(args.out,name),quality=random.randint(60,85))
    out.append({"file":name,"lines":lines,"expect":exp,"font":fn,"split":args.split})
json.dump(out, open(os.path.join(args.out, 'cases.json'), 'w'), indent=1)
print(f"{len(out)} photos in {args.out}")
