"""The two close-up pictures of the mountain line, in the shared paper and ink: mapfull.jpg (8 m a pixel) and map1919.jpg (4 m)."""
import sys,numpy as np,build as B
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
def strip(a):
    x0,z1,w,h,m,dpi=a;return B.picture(x0,z1,w,h,m,dpi).round().astype('u1')
def make(f,x0,z1,w,h,m,dpi,q):
    H=1800 if m==4 else 3600
    with ProcessPoolExecutor(3) as p:A=np.vstack(list(p.map(strip,[(x0,z1-i,w,min(H,h-i),m,dpi) for i in range(0,h,H)])))
    Image.fromarray(A).save(f'{B.OUT}/{f}.jpg',quality=q,optimize=True,progressive=True);print(f,A.shape)
if __name__=='__main__':make('mapfull',-7600,13800,13000,30200,8,200,66);make('map1919',-200,13700,5500,12600,4,400,66)
