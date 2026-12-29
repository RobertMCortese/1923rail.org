"""Hand touches to the plant map, after fre_prep: the eucalyptus grove and garden at the Patterson place (extent approximate)."""
import json,numpy as np
from PIL import Image
f='/work/ride/plantsF2.png';L=json.load(open('/work/ride/lineF2.json'));a=np.array(Image.open(f));R=np.random.default_rng(4)
r,c=(50071-L['dz'])/12,(-4654-L['dx'])/12;J,I=np.mgrid[:a.shape[0],:a.shape[1]];d=np.hypot(J-r,I-c)*12;ang=np.arctan2(J-r,I-c)
edge=235+45*np.sin(ang*3+1)+25*np.sin(ang*5);g=(d>62)&(d<edge)&((I-c)<2.5);h=(d<=80)&~g
a[g]=np.stack([np.full(g.sum(),180),R.integers(70,120,g.sum()),R.integers(150,215,g.sum())],1);a[h]=[160,22,90];Image.fromarray(a).save(f);print(g.sum(),h.sum())
# The hills behind Niles and the Coyote Hills were grazed grass, with oaks and bay only in the gullies (old photographs of Niles Canyon and Essanay films show them bare)
from scipy.ndimage import uniform_filter,gaussian_filter
for k,y0 in(('N1',48),('F2',9)):
    f=f'/work/ride/plants{k}.png';a=np.array(Image.open(f));h=np.array(Image.open(f'/work/ride/height{k}.png')).astype(np.float32);H=(h[...,0]*256+h[...,1])/50-20
    H=H[::2,::2][:a.shape[0],:a.shape[1]];t=a[...,0]//10;t=t[:H.shape[0],:H.shape[1]];gz,gx=np.gradient(gaussian_filter(H,2),12);sl=np.hypot(gx,gz);gully=uniform_filter(H,17)-H>5
    b=(H>y0)&(sl>.06)&np.isin(t,[1,2,3,4,5,6,7,8,9,10,11,15,17])&~gully;n=gaussian_filter(R.random(H.shape),6);b&=n<np.quantile(n,.93)
    A=a[:H.shape[0],:H.shape[1]];A[b]=[0,4,40];Image.fromarray(a).save(f);print(k,b.sum())
# creekside trees do not grow on tidal marsh
for k in('F1','F2'):
    f=f'/work/ride/plants{k}.png';a=np.array(Image.open(f));h=np.array(Image.open(f'/work/ride/height{k}.png')).astype(np.float32);H=((h[...,0]*256+h[...,1])/50-20)[::2,::2][:a.shape[0],:a.shape[1]];A=a[:H.shape[0],:H.shape[1]]
    from scipy.ndimage import median_filter
    t=A[...,0]//10;near=uniform_filter((t==13).astype(np.float32),21)>.45;b=(t==14)&near&(gaussian_filter(H,3)<2.4);A[b]=[130,3,30];Image.fromarray(a).save(f);print(k,'marsh',b.sum())
