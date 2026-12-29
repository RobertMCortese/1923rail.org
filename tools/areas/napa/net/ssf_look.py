import sys,json,numpy as np,os
from lpmap import *
from PIL import ImageDraw
import shore
x0,x1,z0,z1,S=[float(v) for v in sys.argv[1:6]];o=sys.argv[6];wh=sys.argv[7] if len(sys.argv)>7 else 'town'
I=Image.fromarray(np.asarray(warp(x0,x1,z0,z1,S)).astype(np.uint8)).convert('RGB');g=ImageDraw.Draw(I);f=lambda p:((p[0]-x0)/S,(z1-p[1])/S)
if 'shore' in wh:
    for W in [shore.WEST]+shore.MARSH:g.line([f(p) for p in W]+[f(W[0])],fill=(255,0,200),width=2)
if 'town' in wh:
    for K,c in(('P4',(220,0,0)),('R3',(0,150,0)),('P5',(0,60,255))):
        d=json.load(open(f'/work/project/ride/town{K}.json'));l=json.load(open(f'/work/project/ride/line{K}.json'))
        for r in d['roads']:g.line([f((a+l['dx'],b+l['dz'])) for a,b in r['p']],fill=c,width=2)
if 'tiger' in wh:
    for k,G in json.load(open('/tmp/w/net/smt/streets.json')).items():
        for q in G:
            g.line([f(p) for p in q],fill=(0,60,255),width=1)
        p=f(G[0][len(G[0])//2])
        if 0<p[0]<I.width and 0<p[1]<I.height:g.text(p,k,fill=(200,0,0))
if "line" in wh and os.path.exists('/tmp/w/net/ssf/line.npz'):g.line([f(p) for p in np.load('/tmp/w/net/ssf/line.npz')['S']],fill=(255,0,0),width=2)
I.save(o)
if 'new' in wh:
    import pickle
    R,H=pickle.load(open('/tmp/w/net/ssf/roads.pkl','rb'));B=np.load('/tmp/w/net/ssf/belt.npz')
    for k,w,p in R:g.line([f(q) for q in p],fill=(0,60,255) if k=='street' else (0,150,0),width=2)
    for q in H:x,y=f(q);g.ellipse([x-3,y-3,x+3,y+3],outline=(255,0,255))
    for c in'ab':g.line([f(q) for q in B[c]],fill=(160,0,200),width=2)
    import shore_ssf as Y
    for q in [Y.SEA]+Y.FEN:g.line([f(p) for p in q],fill=(0,200,200),width=1)
    g.line([f(p) for p in np.load('/tmp/w/net/smt/line.npz')['S']],fill=(255,140,0),width=2)
    I.save(o)
