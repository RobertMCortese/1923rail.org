import numpy as np
from pyproj import Transformer
from scipy.ndimage import map_coordinates
from PIL import Image
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);ox,oz=map(round,T.transform(-122.002,37.106))
S=240;X0,Z0,W,H=-50000,-72000,750,1160
X,Z=np.meshgrid(X0+np.arange(W)*S+ox,Z0+np.arange(H)*S+oz);lo,la=T.transform(X,Z,direction='INVERSE');o=np.zeros(X.shape)
for t in ['n37w122','n38w122','n38w123','n37w123','n37w121','n38w121','n39w122','n39w123','n39w121']:
    d=np.load(f'/tmp/w/wide/{t}.npz');a=np.where(d['a']<-100,0,d['a']);l,b,r,u=d['b'];n=450
    m=(lo>=int(t[4:])*-1)&(lo<int(t[4:])*-1+1)&(la<int(t[1:3]))&(la>=int(t[1:3])-1)
    o[m]=map_coordinates(a,[(u-la[m])/(u-b)*n-.5,(lo[m]-l)/(r-l)*n-.5],order=1,mode='nearest')
o=np.maximum(o,0);q=np.clip((o+10)*30,0,65535).astype(np.uint16)
Image.fromarray(np.dstack([q>>8,q&255,q*0]).astype(np.uint8)).save('/work/net/wide2/wide.png',compress_level=9)
Image.fromarray((np.clip(o/1300,0,1)**.6*255).astype(np.uint8)[::-1]).save('/tmp/w/wide/look2.png');print(o.max(),(o<.5).mean())
