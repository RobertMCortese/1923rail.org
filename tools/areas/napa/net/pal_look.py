import sys,json,numpy as np,os
from lpmap import *
x0,x1,z0,z1,S=[float(v) for v in sys.argv[1:6]];o=sys.argv[6];wh=sys.argv[7]
I=Image.fromarray(np.asarray(warp(x0,x1,z0,z1,S)).astype(np.uint8)).convert('RGB');g=ImageDraw.Draw(I);f=lambda p:((p[0]-x0)/S,(z1-p[1])/S)
if 'p2' in wh:
    d=json.load(open('/work/ride/townP2.json'));l=json.load(open('/work/ride/lineP2.json'))
    for r in d['roads']:g.line([f((a+l['dx'],b+l['dz'])) for a,b in r['p']],fill=(0,60,255) if r['k']=='street' else (0,150,0),width=2)
    for h in d['houses']:x,y=f((h[0]+l['dx'],h[1]+l['dz']));g.ellipse([x-2,y-2,x+2,y+2],fill=(255,0,255))
if 'tiger' in wh:
    for k,G in json.load(open('/tmp/w/net/pal/streets.json')).items():
        for q in G:g.line([f(p) for p in q],fill=(0,60,255),width=1)
        p=f(max(G,key=len)[len(max(G,key=len))//2]);g.text(p,k,fill=(200,0,0))
if 'line' in wh:
    for k,c in(('a',(255,0,0)),('b',(255,140,0))):
        if os.path.exists(f'/tmp/w/net/pal/{k}.npz'):g.line([f(p) for p in np.load(f'/tmp/w/net/pal/{k}.npz')['S']],fill=c,width=3)
if 'new' in wh:
    import pickle
    R,H=pickle.load(open('/tmp/w/net/pal/roads.pkl','rb'))
    for k,w,p in R:g.line([f(q) for q in p],fill=(0,60,255) if k=='street' else (0,150,0),width=2)
    for q in H:x,y=f(q);g.ellipse([x-2,y-2,x+2,y+2],fill=(255,0,255))
I.save(o)
