"""How far each 1915 sheet lies off, square by square, read off today's streets."""
import sys,os;sys.path.insert(0,'/work/net');os.environ['LINE']='eb'
import json,numpy as np,lpmap
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,zoom
from concurrent.futures import ProcessPoolExecutor
S=json.load(open('/tmp/w/net/eb/streets.json'));L=[np.array(l) for v in S.values() for l in v if len(l)>1];C=np.array([l.mean(0) for l in L])
ALL=dict(lpmap.SH);G=5.;r=700;M=300
def job(q):
    k,cx,cz=q;lpmap.OFF={k:(0,0)};lpmap.FIELD={};lpmap.SH={k:ALL[k]};R=r+M
    near=np.hypot(*(C-[cx,cz]).T)<1500
    if near.sum()<120:return None
    A=lpmap.warp(cx-R,cx+R,cz-R,cz+R,G).astype(float)
    if (A.min(-1)>225).mean()>.9 :return None
    D=np.clip((150-A.max(-1))/70,0,1);D-=gaussian_filter(D,14)
    n=int(2*r/G);im=Image.new('F',(n,n),0);g=ImageDraw.Draw(im)
    for l in np.flatnonzero(near):g.line([((p[0]-cx+r)/G,(cz+r-p[1])/G) for p in L[l]],fill=1.,width=1)
    # two kerbs, 8 m either side: ring kernel
    T=np.array(im);K=gaussian_filter(T,2.2)-gaussian_filter(T,.8)*.5;K-=K.mean()
    f=np.fft.rfft2(D);N=D.shape;pad=np.zeros(N);pad[:n,:n]=K;c=np.fft.irfft2(f*np.conj(np.fft.rfft2(pad)),s=N)
    W=int(2*M/G);c=c[:W,:W];e=(np.linalg.norm(K)*np.linalg.norm(D)*r/R+1e-9);c=gaussian_filter(c/e,1)
    i=np.unravel_index(c.argmax(),c.shape);dy=(i[0]*G-M);dx=(i[1]*G-M);s=c.max();c2=c.copy();c2[max(0,i[0]-8):i[0]+9,max(0,i[1]-8):i[1]+9]=0
    return k,cx,cz,-dx if 0 else dx,-dy,float(s),float(c2.max())
if __name__=='__main__':
    Q=[(k,x,z) for k in('sf','cc') for x in range(-29000,-13500,1000) for z in range(69500,90000,1000)]
    with ProcessPoolExecutor(4) as ex:R=[x for x in ex.map(job,Q,chunksize=4) if x]
    json.dump(R,open('/tmp/w/net/eb/fit.json','w'));print(len(R))
    for x in R:
        if x[5]>x[6]*1.12:print(x[0],x[1],x[2],round(x[3]),round(x[4]),round(x[5],3),round(x[6],3))
