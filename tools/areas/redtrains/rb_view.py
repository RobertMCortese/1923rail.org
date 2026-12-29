"""rb_view.py cx cz rx rz m_per_px OUT name1 name2..: 1915 sheet with streets of the federal file drawn on it"""
import sys,json;a=sys.argv[1:];sys.argv=sys.argv[:1];sys.path.insert(0,'/tmp/w');import wv,numpy as np
from PIL import Image,ImageDraw
cx,cz,rx,rz,s=map(float,a[:5]);wv.view(cx,cz,rx,rz,s,a[5],0);im=Image.open(a[5]);g=ImageDraw.Draw(im);S=json.load(open('/tmp/w/net/rb/streets.json'));C=['red','blue','green','magenta','orange','cyan','black']
for k,n in enumerate(a[6:]):
    for l in(json.load(open(n[1:])) if n[0]=='@' else S.get(n,[])):g.line([((x-cx+rx)/s,(cz+rz-z)/s) for x,z in l],fill=C[k%7],width=2)
    g.text((60+k*110,30),n[-16:],fill=C[k%7])
im.save(a[5])
