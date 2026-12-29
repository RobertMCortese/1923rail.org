"""The hills beyond the edge of each landscape round the bay (far*.png). The first version read the wrong picture and left them flat. usage: far_fix.py KEY..."""
import sys,json,numpy as np,os
from lp_base import *
from PIL import Image
import shore
try:import shore_fre as sf
except Exception:sf=None
a_,tf=dem();sm=np.load('/tmp/w/dem_sm.npy',mmap_mode='r') if os.path.exists('/tmp/w/dem_sm.npy') else None
if sm is None:sm=gaussian_filter(a_,3);np.save('/tmp/w/dem_sm.npy',sm)
M={p['key']:p for p in json.load(open('/work/ride/loop.json'))['parts'] if p.get('key')}
for K in sys.argv[1:]:
    m=M[K];C=6.;ox,oz,nx,nz=m['dx'],m['dz'],m['nx'],m['nz'];FW,FH=int((nx*C+18000)//60)+2,int((nz*C+18000)//60)+2;FX,FZ=np.meshgrid(-9000+np.arange(FW)*60.+ox,-9000+np.arange(FH)*60.+oz)
    lo_,la_=T.transform(FX+OX,FZ+OZ,direction='INVERSE');c,r=tf*(lo_,la_);hf=map_coordinates(sm,[r-.5,c-.5],order=1,mode='nearest');f=f'/work/ride/far{K}.png';o=np.array(Image.open(f)).astype(int);old=(o[...,0]*256+o[...,1])/50-10;assert old.shape==hf.shape,(old.shape,hf.shape)
    w=shore.water(FX,FZ)
    if sf and hasattr(sf,'water') and K in('F1','F2','N1'):w|=sf.water(FX,FZ)
    if K in('P5','K1','K2','K3'):w|=shore.inside(np.array([(-36950,77640),(-37560,77640),(-37600,77572),(-37760,77560),(-37900,77500),(-38010,77440),(-38080,77470),(-38110,77560),(-38265,77700),(-38265,79000),(-36950,79000)],float),FX,FZ)
    hf=np.where(w|(hf<.5),-4,np.where(abs(old-1.3)<.02,1.3,hf));q=np.clip((hf+10)*50,0,65535).astype(np.uint16);Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save(f,compress_level=9);print(K,hf.max().round(),(hf<0).mean().round(2),os.path.getsize(f))
