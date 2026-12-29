import sys,json,runpy
from PIL import Image,ImageDraw
i=sys.argv[1];x0,x1,z0,z1=map(int,sys.argv[2].split(','));k=float(sys.argv[3]);runpy.run_path('dv_ov.py')
im=Image.open(f'/tmp/w/net/dvr/m{i}.png').convert('RGB');d=ImageDraw.Draw(im)
R='/work/ride/';lp=json.load(open(R+'loop.json'));P=lp['parts'] if isinstance(lp,dict) else lp;q=[p for p in P if p.get('key')=='D1'][0]
for n,r in enumerate(json.load(open(R+'townD1.json'))['roads']):
    a=[((x+q['dx']-x0)/k,(z1-z-q['dz'])/k) for x,z in r['p']];d.line(a,fill=(0,170,0) if r['k']=='road' else (255,120,0),width=2);m=a[len(a)//2]
    if 0<m[0]<im.width and 0<m[1]<im.height:d.text(m,str(n),fill=(0,60,200))
im.save(f'/tmp/w/net/dvr/m{i}.png')
