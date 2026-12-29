"""Builds the overhead map: old sheets where there are any, drawn ground elsewhere, one paper and ink throughout.
  python3 build.py tiles [tx tz ...]    tiles of 16.384 km at 16 m a pixel (map/16_<tx>_<tz>.jpg), then the 64 m overview tiles
  python3 build.py look x0 z1 w h m out.png    one picture of any rectangle, for checking"""
import sys,os,json,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import distance_transform_edt
from grid import *
import sheets as S,drawn as D
OUT=os.environ.get('MAPOUT','/work/project/ride_map/ready');BLEND=520 # metres over which a sheet's edge fades into the drawn ground
EDGE=[-98304,-81920,98304,122000] # the whole drawn map, metres
NEAR=[[-3,-2,2,4],[0,-4,3,-1],[3,4,4,6]] # boxes of squares that get close-up tiles, west south east north; the rest only show in the 64 m overview. Same numbers in map.js.
def mosaic(X,Z,dpi=200):
    """Old sheets, and how far each point lies inside them (0 where there is none)."""
    A=np.zeros(X.shape+(3,),'f4');got=np.zeros(X.shape,bool)
    for k,q in S.SH.items():
        m=S.shown(k,X,Z)
        m&=~got
        if m.any():A[m]=S.sample(k,X[m],Z[m],dpi);got|=m
    return A,got
def calm(a,X,Z):
    """Open water away from the shore becomes clean paper, so a sheet's faint tint does not end in a straight edge. Lettering and lines stay."""
    if D._H is None:D._H=D.dem()
    from scipy.ndimage import map_coordinates
    lo,la=to_ll(X[::16,::16],Z[::16,::16]);off=map_coordinates(D._H[2],[(D.DN-la)/D.DR-.5,(lo-D.DW)/D.DR-.5],order=1,mode='nearest')
    if off.max()<600:return a
    y,x=np.indices(X.shape);f=map_coordinates(off,[y/16,x/16],order=1,mode='nearest');f=np.clip((f-600)/2400,0,1)[...,None]
    d=np.log(np.clip(a,4,255)/S.PAPER);e=np.abs(d).max(-1,keepdims=True);q=np.clip((e-.07)/.18,0,1);q=q*q*(3-2*q);return S.PAPER*np.exp(d*(1-f*(1-q)))
def picture(x0,z1,w,h,m=8,dpi=200):
    pad=int(np.ceil(BLEND/m))+2;W,H=int(w/m),int(h/m);X,Z=np.meshgrid(x0+(np.arange(-pad,W+pad)+.5)*m,z1-(np.arange(-pad,H+pad)+.5)*m)
    A,got=mosaic(X,Z,dpi);c=slice(pad,-pad)
    if got.all():return calm(A[c,c],X[c,c],Z[c,c]).clip(0,255)
    t=distance_transform_edt(got,sampling=m) if got.any() else np.zeros(got.shape)
    # slits narrower than 400 m between two sheets are printing gaps, so only a hair of fading there
    from scipy.ndimage import minimum_filter,maximum_filter
    r=int(200/m);wide=maximum_filter(minimum_filter((~got).astype('u1'),2*r+1),2*r+1)>0
    tw=distance_transform_edt(~wide,sampling=m) if wide.any() else np.full(got.shape,1e9)
    k=np.where(got,np.minimum(np.clip(tw/BLEND,0,1),np.clip(t/16,0,1)),0);k=k*k*(3-2*k)
    s=D.Sheet(x0-pad*m,z1+pad*m,X.shape[1]*m,X.shape[0]*m,m);D.ready();s.culture();s.letters(json.load(open(D.HERE+'/plan.json')));B=s.done();k=k[...,None].astype('f4')
    # inks multiply, so fade densities rather than colors
    return calm((np.exp(np.log(np.clip(A,4,255))*k+np.log(np.clip(B,4,255))*(1-k)))[c,c],X[c,c],Z[c,c]).clip(0,255)
def half(a,n):return a.reshape(a.shape[0]//n,n,a.shape[1]//n,n,3).mean((1,3))
def tile(t):
    x,z=t;p=picture(x*16384,(z+1)*16384,16384,16384,8)
    a=half(p,2);im=Image.fromarray(a.round().astype('u1'));os.makedirs(OUT,exist_ok=True)
    if any(a<=x<=c and b<=z<=d for a,b,c,d in NEAR):im.save(f'{OUT}/map16_{x}_{z}.jpg',quality=66,optimize=True,progressive=True)
    # the outermost 14 km thin out into bare paper, like a survey's unfinished edge
    X=(x+(np.arange(1024)+.5)/1024)*16384;Z=(z+1-(np.arange(1024)+.5)/1024)*16384;e=np.clip(np.minimum(np.minimum(EDGE[2]-X[None],EDGE[3]-Z[:,None]),Z[:,None]-EDGE[1])/14000,0,1)[...,None];e=e*e*(3-2*e);a=S.PAPER*np.exp(np.log(np.clip(a,4,255)/S.PAPER)*e)
    np.save(f'{WORK}/v/small_{x}_{z}.npy',half(a,4).astype('u1'));return t
def main():
    if sys.argv[1]=='look':
        x0,z1,w,h,m=map(float,sys.argv[2:7]);n=max(1,int(m//8));p=picture(x0,z1,w,h,m/n);Image.fromarray(half(p,n).round().astype('u1')).save(sys.argv[7]);return
    if D._H is None:D._H=D.dem()
    T=[tuple(map(int,a.split(','))) for a in sys.argv[2:]] or [(x,z) for x in range(-6,6) for z in range(-3,8)]
    with ProcessPoolExecutor(4) as p:
        for t in p.map(tile,T):print(t,flush=True)
    T=[(x,z) for x,z in T if EDGE[1]<=z*16384<EDGE[3] and EDGE[0]<=x*16384<EDGE[2]]
    for X in sorted({x//4 for x,z in T}):
        for Z in sorted({z//4 for x,z in T}):
            im=Image.new('RGB',(1024,1024),tuple(int(v) for v in S.PAPER))
            for i in range(4):
                for j in range(4):
                    f=f'{WORK}/v/small_{X*4+i}_{Z*4+j}.npy'
                    if os.path.exists(f):im.paste(Image.fromarray(np.load(f)),(i*256,(3-j)*256))
            im.save(f'{OUT}/map64_{X}_{Z}.jpg',quality=68,optimize=True,progressive=True)
if __name__=='__main__':main()
