"""shview.py cx cz rx rz m OUT [shore module]: water and marsh laid over the 1915 sheet"""
import sys,importlib;a=sys.argv[1:];sys.argv=sys.argv[:1];sys.path.insert(0,'/tmp/w');import wv,numpy as np
from PIL import Image,ImageDraw
import shore as _sh;so=importlib.import_module(a[6]);so.inside=_sh.inside
cx,cz,rx,rz,s=map(float,a[:5]);wv.view(cx,cz,rx,rz,s,a[5],0);I=np.array(Image.open(a[5]).convert('RGB')).astype(int);h,w=I.shape[:2];X,Z=np.meshgrid(cx-rx+np.arange(w)*s,cz+rz-np.arange(h)*s);W=so.water(X,Z);M=so.marsh(X,Z)
I[W]=I[W]*.55+np.array([220,40,40])*.45;I[M]=I[M]*.6+np.array([20,160,60])*.4;im=Image.fromarray(I.astype(np.uint8));g=ImageDraw.Draw(im)
import json
for n in('al','fb','sh','ni'):
    for l in json.load(open(f'/tmp/w/net/{n}/draw.json')):g.line([((x-cx+rx)/s,(cz+rz-z)/s) for x,z in l],fill='black',width=2)
im.save(a[5])
