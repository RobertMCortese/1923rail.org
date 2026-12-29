"""Close-up squares of the overhead map north of Stockton, from the same USGS sheets of 1908 to 1916 the line was traced from: python3 cct_map.py OUT RIDE i,j ..."""
import sys,os;sys.path[:0]=['/work/net']
import numpy as np,lpmap
from PIL import Image
from scipy.ndimage import gaussian_filter,minimum_filter,percentile_filter
OUT,RIDE=sys.argv[1:3];PAPER=np.array([248,241,212.])
for q in sys.argv[3:]:
    i,j=map(int,q.split(','));x0,z0=i*16384,j*16384;A=np.zeros((1024,1024,3));K=np.zeros((1024,1024))
    for a in range(4):
        for b in range(4):
            X,Z=x0+a*4096,z0+b*4096;w=lpmap.warp(X,X+4096,Z,Z+4096,4.);w=np.asarray(w).astype(float);w=np.repeat(w[...,None],3,2) if w.ndim==2 else w[...,:3];w=w[:1024,:1024];h,l=w.shape[:2]
            if h<1024 or l<1024:w=np.pad(w,((0,1024-h),(0,1024-l),(0,0)),constant_values=235)
            have=~((w==235).all(-1)|(w.max(-1)<1));c=w[2::4,2::4];p=np.dstack([percentile_filter(c[...,q],62,size=33,mode='nearest') for q in range(3)]);p=np.maximum(p,120).repeat(4,0).repeat(4,1)
            r=np.clip(w/p,0,1.02);r[~have]=1;r=r**1.5   # thin ink pales when it is made smaller
            r=r.reshape(256,4,256,4,3).mean((1,3));k=have.reshape(256,4,256,4).mean((1,3));y=slice(768-b*256,1024-b*256);A[y,a*256:a*256+256]=r;K[y,a*256:a*256+256]=k
    S=np.clip(gaussian_filter(minimum_filter((K>.4).astype(float),25),9),0,1)[...,None];base=np.full((1024,1024,3),PAPER);f=f'{RIDE}/map16_{i}_{j}.jpg'
    if os.path.exists(f):base=np.array(Image.open(f).convert('RGB')).astype(float)
    # Sacramento west of the sheets: the streets of the ride itself, in the same ink
    if (i,j)==(2,9) or (i,j)==(2,10):
        import json;from PIL import ImageDraw;D=Image.new('L',(4096,4096),0);d=ImageDraw.Draw(D);t=json.load(open('/work/net/ride/townCK.json'));l=json.load(open('/work/net/ride/lineCK.json'));P=lambda p:[((x+l['dx']-x0)/4,4096-(z+l['dz']-z0)/4) for x,z in p]
        for r in t['roads']:d.line(P(r['p']),fill=255,width=5);
        for r in t['roads']:d.line(P(r['p']),fill=0,width=2)
        for v in t['houses']:x,z=P([v[:2]])[0];d.rectangle((x-1,z-1,x+1,z+1),fill=255)
        for r in t.get('creeks',[]):d.line(P(r['p']),fill=120,width=6)
        g=np.asarray(D).reshape(1024,4,1024,4).mean((1,3))[...,None]/255;base=base*(1-g*.75)
    im=base*(1-S)+PAPER*A*S+np.random.default_rng(3).normal(0,.8,(1024,1024,1));Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f'{OUT}/map16_{i}_{j}.jpg',quality=82);print(q,(K>.4).mean().round(2),os.path.getsize(f'{OUT}/map16_{i}_{j}.jpg'),flush=True)
