"""The Berkeley campus of 1923: lawns and scattered live oaks, with the eucalyptus grove at its west end, instead of one solid grove. python3 campus.py RIDE"""
import sys,re,json,numpy as np
from PIL import Image
from matplotlib.path import Path
R=sys.argv[1];C=json.loads(re.search(r'"campus":(\[\[.*?\]\])',open(R+'/eblines.js').read()).group(1));P=Path(C);seen=set()
for p in json.load(open(R+'/loop.json'))['parts']:
    k=p.get('key')
    if not k or k in seen:continue
    seen.add(k);x0,z0=p['dx'],p['dz']
    if x0>-23142 or z0>85170 or x0+p['nx']*6<-24136 or z0+p['nz']*6<84586:continue
    f=f'{R}/plants{k}.png';a=np.array(Image.open(f).convert('RGB'));z,x=np.mgrid[0:a.shape[0],0:a.shape[1]];X=x*12+x0;Z=z*12+z0
    m=P.contains_points(np.c_[X.ravel(),Z.ravel()]).reshape(X.shape)&(a[...,0]//10==18)&~((X<-23930)&(Z<84950))
    if m.any():a[m]=(50,14,20);Image.fromarray(a).save(f,compress_level=9);print(k,int(m.sum()))
